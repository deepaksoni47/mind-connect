import { v4 as uuidv4 } from "uuid";
import { CounselorBookingModel } from "../models";
import { CounselorBookingRequest, CounselorBookingResponse } from "../types";

export const counselorService = {
  createBooking(
    userId: string,
    payload: CounselorBookingRequest,
  ): CounselorBookingResponse {
    const bookingId = uuidv4();
    CounselorBookingModel.create({
      bookingId,
      userId,
      preferredDay: payload.preferredDay,
      preferredTime: payload.preferredTime,
      concerns: payload.concerns,
      status: "requested",
      createdAt: new Date().toISOString(),
    });
    return { bookingId, status: "requested" };
  },
};
