import crypto from "crypto";
import { PaymentIntentModel } from "./payment.model";
import { TransactionLogModel } from "./transaction.model";
import { ChatSessionModel } from "../chat/chat.model";
import { assignmentService } from "../support/assignment.service";
import { MessageModel } from "../chat/message.model";
import { CounselorProfileModel } from "../support/counselor.model";
import { env } from "../../config";
import { recordAuditEvent } from "../../shared/observability";
import { counselorBookingService } from "../counselor-booking/booking.service";

export type PaymentGateway = "stripe" | "razorpay";

export type CreateIntentPayload = {
  chatId: string;
  counselorId: string;
  amount: number;
  currency: string;
  gateway: PaymentGateway;
};

export type CreateIntentResult = {
  paymentIntentId: string;
  gateway: PaymentGateway;
  clientSecret: string;
};

export type WebhookEvent = {
  type: string;
  id?: string;
  data?: {
    object?: {
      id?: string;
      status?: string;
      amount?: number;
      currency?: string;
    };
  };
};

function createServiceError(message: string, status = 400): Error {
  const error = new Error(message) as Error & { status?: number };
  error.status = status;
  return error;
}

function randomGatewayId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(12).toString("hex")}`;
}

function ensureGatewayConfig(gateway: PaymentGateway) {
  if (gateway === "stripe" && !env.stripeSecretKey) {
    throw createServiceError("Stripe secret key is required", 500);
  }
  if (gateway === "razorpay" && !env.razorpayKeySecret) {
    throw createServiceError("Razorpay key secret is required", 500);
  }
}

async function ensureCounselor(counselorId: string) {
  const counselor = await CounselorProfileModel.findOne({
    userId: counselorId,
    $and: [
      { $or: [{ licenseVerified: true }, { isVerified: true }] },
      { $or: [{ isSuspended: { $ne: true } }, { isActive: true }] },
    ],
  }).exec();

  if (!counselor) {
    throw createServiceError("Counselor not available", 404);
  }
}

export const paymentService = {
  async createIntent(
    payload: CreateIntentPayload,
  ): Promise<CreateIntentResult> {
    if (payload.amount <= 0) {
      throw createServiceError("Amount must be positive", 400);
    }

    const chat = await ChatSessionModel.findById(payload.chatId).exec();
    if (!chat) {
      throw createServiceError("Chat not found", 404);
    }

    if (chat.status === "blocked") {
      throw createServiceError("Cannot pay for blocked chat", 409);
    }

    await ensureCounselor(payload.counselorId);
    ensureGatewayConfig(payload.gateway);

    const gatewayPaymentId = randomGatewayId(
      payload.gateway === "stripe" ? "pi" : "rzp",
    );

    const intent = await PaymentIntentModel.create({
      chatId: chat._id,
      counselorId: payload.counselorId,
      amount: payload.amount,
      currency: payload.currency.toLowerCase(),
      gateway: payload.gateway,
      gatewayPaymentId,
      status: "created",
    });

    // Client secret is opaque; do not expose internal IDs.
    const clientSecret = `${gatewayPaymentId}_secret_${crypto
      .randomBytes(8)
      .toString("hex")}`;

    return {
      paymentIntentId: intent._id.toString(),
      gateway: payload.gateway,
      clientSecret,
    };
  },

  async handleWebhook(
    event: WebhookEvent,
    rawPayload: string,
    gateway: PaymentGateway,
  ) {
    const gatewayPaymentId = event.data?.object?.id;
    if (!gatewayPaymentId) {
      throw createServiceError("Missing gateway payment id", 400);
    }

    const intent = await PaymentIntentModel.findOne({
      gatewayPaymentId,
    }).exec();
    if (!intent) {
      throw createServiceError("Payment intent not found", 404);
    }

    if (event.id) {
      const existingLog = await TransactionLogModel.findOne({
        eventId: event.id,
      }).exec();
      if (existingLog) {
        return intent;
      }
    }

    await TransactionLogModel.create({
      paymentIntentId: intent._id,
      eventType: event.type,
      rawPayload,
      eventId: event.id,
    });

    const eventAmount = event.data?.object?.amount;
    const eventCurrency = event.data?.object?.currency;

    if (
      typeof eventAmount === "number" &&
      Math.round(eventAmount) !== Math.round(intent.amount)
    ) {
      throw createServiceError("Webhook amount mismatch", 400);
    }

    if (typeof eventCurrency === "string") {
      const normalized = eventCurrency.toLowerCase();
      if (normalized !== intent.currency) {
        throw createServiceError("Webhook currency mismatch", 400);
      }
    }

    const status = resolveStatus(event.type, event.data?.object?.status);
    if (!status) {
      return intent;
    }

    if (intent.status === status) {
      return intent;
    }

    intent.status = status;
    await intent.save();

    await recordAuditEvent({
      eventType: `payment_${status}`,
      entityType: "payment_intent",
      entityId: intent._id.toString(),
      metadata: {
        chatId: intent.chatId?.toString(),
        bookingId: intent.bookingId?.toString(),
        counselorId: intent.counselorId.toString(),
        gateway: intent.gateway,
      },
    });

    if (status === "paid") {
      if (intent.bookingId) {
        await counselorBookingService.confirmBookingFromPayment(
          intent.bookingId.toString(),
        );
      } else if (intent.chatId) {
        const chat = await ChatSessionModel.findById(intent.chatId).exec();
        if (chat && chat.status !== "blocked") {
          const assignment = await assignmentService.assignCounselor(
            chat._id.toString(),
          );
          if (assignment) {
            await MessageModel.create({
              chatId: chat._id,
              senderType: "ai",
              content:
                "Your counselor session is confirmed and ready to begin.",
            });
          }
        }
      }
    }

    if (status === "refunded") {
      if (intent.bookingId) {
        await counselorBookingService.expireBookingFromPayment(
          intent.bookingId.toString(),
          "refunded",
        );
      } else if (intent.chatId) {
        await assignmentService.releaseAssignments(intent.chatId.toString());
        const chat = await ChatSessionModel.findById(intent.chatId).exec();
        if (chat && chat.status === "active") {
          chat.status = "ended";
          chat.endedAt = new Date();
          await chat.save();
        }
      }
    }

    if (status === "failed" && intent.bookingId) {
      await counselorBookingService.expireBookingFromPayment(
        intent.bookingId.toString(),
        "failed",
      );
    }

    return intent;
  },

  async refundPayment(intentId: string, amount?: number) {
    const intent = await PaymentIntentModel.findById(intentId).exec();
    if (!intent) {
      throw createServiceError("Payment intent not found", 404);
    }

    if (intent.status !== "paid") {
      throw createServiceError("Only paid intents can be refunded", 409);
    }

    // Refunds are gateway-driven; we mark intent as refunded after request.
    intent.status = "refunded";
    await intent.save();

    await TransactionLogModel.create({
      paymentIntentId: intent._id,
      eventType: "refund_requested",
      rawPayload: JSON.stringify({ amount: amount ?? intent.amount }),
    });

    await recordAuditEvent({
      eventType: "payment_refund_requested",
      entityType: "payment_intent",
      entityId: intent._id.toString(),
      metadata: {
        amount: amount ?? intent.amount,
      },
    });

    if (intent.chatId) {
      await assignmentService.releaseAssignments(intent.chatId.toString());
    }

    return intent;
  },
};

function resolveStatus(eventType: string, gatewayStatus?: string) {
  const normalized = eventType.toLowerCase();
  if (normalized.includes("succeed") || normalized.includes("paid")) {
    return "paid" as const;
  }
  if (normalized.includes("fail")) {
    return "failed" as const;
  }
  if (normalized.includes("refund")) {
    return "refunded" as const;
  }
  if (gatewayStatus === "failed") {
    return "failed" as const;
  }
  return null;
}
