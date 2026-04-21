import { startSession, Types, type ClientSession } from "mongoose";
import { SessionBookingModel } from "./booking.model";
import { PaymentIntentModel } from "../payments/payment.model";
import { ChatSessionModel } from "../chat/chat.model";
import { counselorAvailabilityService } from "../counselor-availability/availability.service";
import { recordAuditEvent } from "../../shared/observability";
import { env } from "../../config";
import {
  createBookingPaymentIntent,
  type BookingPaymentProvider,
} from "./booking.payment";
import { sessionEvents } from "../counselor-session-start/sessionStart.events";

export type BookingRequestPayload = {
  counselorId: string;
  requestedBySessionId: string;
  scheduledAt: Date;
  durationMinutes: number;
};

export type BookingRequestResult = {
  bookingId: string;
  payment: {
    provider: BookingPaymentProvider;
    clientSecret: string;
  };
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

function isValidObjectId(value: string): boolean {
  return Types.ObjectId.isValid(value);
}

function getBookingEnd(start: Date, durationMinutes: number): Date {
  return new Date(start.getTime() + durationMinutes * 60_000);
}

function getGatewayProvider(): BookingPaymentProvider {
  const provider = env.counselorSessionGateway;
  if (provider !== "stripe" && provider !== "razorpay") {
    throw createServiceError("Payment gateway unavailable", 500);
  }
  return provider;
}

function buildOverlapQuery(
  counselorId: Types.ObjectId,
  start: Date,
  end: Date,
  now: Date,
  excludeBookingId?: Types.ObjectId,
) {
  const query: Record<string, unknown> = {
    counselorId,
    scheduledAt: { $lt: end },
    $expr: {
      $gt: [
        {
          $add: ["$scheduledAt", { $multiply: ["$durationMinutes", 60_000] }],
        },
        start,
      ],
    },
    $or: [
      { status: "confirmed" },
      { status: "pending", expiresAt: { $gt: now } },
    ],
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return query;
}

async function expireStaleBookings(
  counselorId: Types.ObjectId,
  now: Date,
  session?: ClientSession,
) {
  await SessionBookingModel.updateMany(
    {
      counselorId,
      status: "pending",
      expiresAt: { $lt: now },
    },
    { $set: { status: "expired" } },
    session ? { session } : undefined,
  ).exec();
}

export const counselorBookingService = {
  async requestBooking(
    payload: BookingRequestPayload,
  ): Promise<BookingRequestResult> {
    const now = new Date();

    if (!isValidObjectId(payload.counselorId)) {
      throw createServiceError("Invalid counselor", 400);
    }

    if (payload.scheduledAt <= now) {
      throw createServiceError("Booking must be in the future", 400);
    }

    const available = await counselorAvailabilityService.isCounselorAvailable(
      payload.counselorId,
      payload.scheduledAt,
    );

    if (!available) {
      throw createServiceError("Booking unavailable", 409);
    }

    const counselorObjectId = new Types.ObjectId(payload.counselorId);
    const session = await startSession();
    const expiresAt = new Date(
      now.getTime() + env.counselorBookingLockMinutes * 60_000,
    );

    let bookingId = "";
    let paymentClientSecret = "";
    let paymentProvider: BookingPaymentProvider = "stripe";

    try {
      await session.withTransaction(async () => {
        await expireStaleBookings(counselorObjectId, now, session);

        const requestedEnd = getBookingEnd(
          payload.scheduledAt,
          payload.durationMinutes,
        );
        // Prevent double-booking by rejecting any overlapping pending/confirmed slot.
        const overlap = await SessionBookingModel.findOne(
          buildOverlapQuery(
            counselorObjectId,
            payload.scheduledAt,
            requestedEnd,
            now,
          ),
        )
          .session(session)
          .exec();

        if (overlap) {
          throw createServiceError("Booking unavailable", 409);
        }

        const [booking] = await SessionBookingModel.create(
          [
            {
              counselorId: counselorObjectId,
              requestedBySessionId: payload.requestedBySessionId,
              scheduledAt: payload.scheduledAt,
              durationMinutes: payload.durationMinutes,
              status: "pending",
              createdAt: now,
              expiresAt,
            },
          ],
          { session },
        );

        const provider = getGatewayProvider();
        const payment = createBookingPaymentIntent(
          env.counselorSessionAmount,
          env.counselorSessionCurrency.toLowerCase(),
          provider,
        );

        await PaymentIntentModel.create(
          [
            {
              bookingId: booking._id,
              counselorId: counselorObjectId,
              amount: env.counselorSessionAmount,
              currency: env.counselorSessionCurrency.toLowerCase(),
              gateway: payment.provider,
              gatewayPaymentId: payment.gatewayPaymentId,
              status: "created",
            },
          ],
          { session },
        );

        booking.paymentIntentId = payment.gatewayPaymentId;
        await booking.save({ session });

        bookingId = booking._id.toString();
        paymentClientSecret = payment.clientSecret;
        paymentProvider = payment.provider;
      });
    } finally {
      session.endSession();
    }

    if (bookingId) {
      await recordAuditEvent({
        eventType: "session_booking_requested",
        entityType: "session_booking",
        entityId: bookingId,
        performedBy: payload.requestedBySessionId,
        metadata: {
          scheduledAt: payload.scheduledAt.toISOString(),
          durationMinutes: payload.durationMinutes,
        },
      });
    }

    return {
      bookingId,
      payment: {
        provider: paymentProvider,
        clientSecret: paymentClientSecret,
      },
    };
  },

  async confirmBookingFromPayment(bookingId: string): Promise<void> {
    if (!isValidObjectId(bookingId)) {
      return;
    }

    const session = await startSession();
    const now = new Date();

    type ConfirmedBooking = {
      id: string;
      counselorId: string;
      requestedBySessionId: string;
      scheduledAt: Date;
      durationMinutes: number;
    };

    let confirmedBooking: ConfirmedBooking | null = null;

    let createdSessionId: string | null = null;
    let createdSessionScheduledAt: Date | null = null;
    let createdSessionCounselorId: string | null = null;

    try {
      await session.withTransaction(async () => {
        const booking = await SessionBookingModel.findById(bookingId)
          .session(session)
          .exec();

        if (!booking) {
          return;
        }

        if (booking.status === "confirmed") {
          confirmedBooking = {
            id: booking._id.toString(),
            counselorId: booking.counselorId.toString(),
            requestedBySessionId: booking.requestedBySessionId,
            scheduledAt: booking.scheduledAt,
            durationMinutes: booking.durationMinutes,
          };
          return;
        }

        if (booking.status === "expired" || booking.status === "cancelled") {
          return;
        }

        if (booking.expiresAt && booking.expiresAt < now) {
          booking.status = "expired";
          await booking.save({ session });
          return;
        }

        const available =
          await counselorAvailabilityService.isCounselorAvailable(
            booking.counselorId.toString(),
            booking.scheduledAt,
          );

        if (!available) {
          booking.status = "expired";
          await booking.save({ session });
          return;
        }

        const requestedEnd = getBookingEnd(
          booking.scheduledAt,
          booking.durationMinutes,
        );

        // Re-check overlaps during confirmation to reduce race conditions.
        const overlap = await SessionBookingModel.findOne(
          buildOverlapQuery(
            booking.counselorId,
            booking.scheduledAt,
            requestedEnd,
            now,
            booking._id,
          ),
        )
          .session(session)
          .exec();

        if (overlap && overlap.status === "confirmed") {
          booking.status = "expired";
          await booking.save({ session });
          return;
        }

        booking.status = "confirmed";
        booking.confirmedAt = now;
        await booking.save({ session });

        const [chatSession] = await ChatSessionModel.create(
          [
            {
              type: "counselor",
              counselorId: booking.counselorId,
              bookingId: booking._id,
              participants: [
                {
                  id: booking.requestedBySessionId,
                  role: "anonymous",
                },
              ],
              createdBy: {
                id: booking.requestedBySessionId,
                role: "anonymous",
              },
              scheduledAt: booking.scheduledAt,
              status: "scheduled",
              riskLevel: 0,
            },
          ],
          { session },
        );

        createdSessionId = chatSession._id.toString();
        createdSessionScheduledAt = booking.scheduledAt;
        createdSessionCounselorId = booking.counselorId.toString();

        await SessionBookingModel.updateMany(
          {
            _id: { $ne: booking._id },
            counselorId: booking.counselorId,
            status: "pending",
            scheduledAt: { $lt: requestedEnd },
            $expr: {
              $gt: [
                {
                  $add: [
                    "$scheduledAt",
                    { $multiply: ["$durationMinutes", 60_000] },
                  ],
                },
                booking.scheduledAt,
              ],
            },
          },
          { $set: { status: "expired" } },
          { session },
        ).exec();

        confirmedBooking = {
          id: booking._id.toString(),
          counselorId: booking.counselorId.toString(),
          requestedBySessionId: booking.requestedBySessionId,
          scheduledAt: booking.scheduledAt,
          durationMinutes: booking.durationMinutes,
        };
      });
    } finally {
      session.endSession();
    }

    if (!confirmedBooking) {
      return;
    }

    const bookingForAudit: ConfirmedBooking = confirmedBooking;

    await recordAuditEvent({
      eventType: "session_booking_confirmed",
      entityType: "session_booking",
      entityId: bookingForAudit.id,
      performedBy: bookingForAudit.requestedBySessionId,
      metadata: {
        scheduledAt: bookingForAudit.scheduledAt.toISOString(),
        durationMinutes: bookingForAudit.durationMinutes,
      },
    });

    if (
      createdSessionId &&
      createdSessionScheduledAt &&
      createdSessionCounselorId
    ) {
      const scheduledAt = createdSessionScheduledAt as Date;
      sessionEvents.emit("session:upcoming", {
        sessionId: createdSessionId,
        counselorId: createdSessionCounselorId,
        scheduledAt: scheduledAt.toISOString(),
      });
    }
  },

  async expireBookingFromPayment(
    bookingId: string,
    reason: "failed" | "refunded",
  ): Promise<void> {
    if (!isValidObjectId(bookingId)) {
      return;
    }

    const booking = await SessionBookingModel.findById(bookingId).exec();
    if (!booking || booking.status !== "pending") {
      return;
    }

    booking.status = "expired";
    await booking.save();

    await recordAuditEvent({
      eventType: "session_booking_expired",
      entityType: "session_booking",
      entityId: booking._id.toString(),
      performedBy: booking.requestedBySessionId,
      metadata: {
        reason,
      },
    });
  },

  // Simplified booking request for user-friendly frontend
  async createBookingRequest(payload: {
    requestedBySessionId: string;
    preferredDay: string;
    preferredTime: string;
    concerns?: string;
  }): Promise<{ bookingId: string; status: string }> {
    const now = new Date();

    const availableCounselors =
      await counselorAvailabilityService.findAvailableCounselors(
        payload.preferredDay,
        payload.preferredTime,
      );

    if (availableCounselors.length > 0) {
      // Pick the first available counselor (or could be randomized)
      const assignedCounselorId = availableCounselors[0];

      // Calculate next scheduled date for the preferred day/time
      const daysMap: Record<string, number> = {
        sunday: 0,
        monday: 1,
        tuesday: 2,
        wednesday: 3,
        thursday: 4,
        friday: 5,
        saturday: 6,
      };

      const targetDayOfWeek = daysMap[payload.preferredDay.toLowerCase()];
      if (targetDayOfWeek !== undefined) {
        const [reqHour, reqMinute] = payload.preferredTime
          .split(":")
          .map(Number);
        let daysUntilTarget = (targetDayOfWeek - now.getDay() + 7) % 7;

        if (
          daysUntilTarget === 0 &&
          (now.getHours() > reqHour ||
            (now.getHours() === reqHour && now.getMinutes() >= reqMinute))
        ) {
          daysUntilTarget = 7; // It has already passed today, so next week
        }

        const scheduledAt = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + daysUntilTarget,
          reqHour,
          reqMinute,
          0,
          0,
        );

        const session = await startSession();
        let bookingId = "";
        let chatSessionId = "";

        try {
          await session.withTransaction(async () => {
            const [booking] = await SessionBookingModel.create(
              [
                {
                  counselorId: new Types.ObjectId(assignedCounselorId),
                  requestedBySessionId: payload.requestedBySessionId,
                  scheduledAt,
                  durationMinutes: 60,
                  status: "confirmed",
                  confirmedAt: now,
                  createdAt: now,
                  metadata: {
                    preferredDay: payload.preferredDay,
                    preferredTime: payload.preferredTime,
                    concerns: payload.concerns,
                  },
                },
              ],
              { session },
            );

            bookingId = booking._id.toString();

            const [chatSession] = await ChatSessionModel.create(
              [
                {
                  type: "counselor",
                  counselorId: assignedCounselorId,
                  bookingId: booking._id,
                  participants: [
                    { id: payload.requestedBySessionId, role: "anonymous" },
                  ],
                  createdBy: {
                    id: payload.requestedBySessionId,
                    role: "anonymous",
                  },
                  scheduledAt,
                  status: "scheduled",
                  riskLevel: 0,
                },
              ],
              { session },
            );

            chatSessionId = chatSession._id.toString();
          });
        } finally {
          session.endSession();
        }

        if (bookingId && chatSessionId) {
          await recordAuditEvent({
            eventType: "session_booking_confirmed",
            entityType: "session_booking",
            entityId: bookingId,
            performedBy: payload.requestedBySessionId,
            metadata: {
              scheduledAt: scheduledAt.toISOString(),
              durationMinutes: 60,
            },
          });

          sessionEvents.emit("session:upcoming", {
            sessionId: chatSessionId,
            counselorId: assignedCounselorId,
            scheduledAt: scheduledAt.toISOString(),
          });

          return { bookingId, status: "confirmed" };
        }
      }
    }

    // Fallback if no counselor is available
    const booking = await SessionBookingModel.create({
      requestedBySessionId: payload.requestedBySessionId,
      scheduledAt: now, // Placeholder
      durationMinutes: 60,
      status: "requested",
      createdAt: now,
      metadata: {
        preferredDay: payload.preferredDay,
        preferredTime: payload.preferredTime,
        concerns: payload.concerns,
      },
    });

    await recordAuditEvent({
      eventType: "counselor_booking_requested",
      entityType: "session_booking",
      entityId: booking._id.toString(),
      performedBy: payload.requestedBySessionId,
      metadata: {
        preferredDay: payload.preferredDay,
        preferredTime: payload.preferredTime,
      },
    });

    return {
      bookingId: booking._id.toString(),
      status: "requested",
    };
  },
};
