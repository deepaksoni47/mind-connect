import { BookingStatus } from "../types";

export interface CounselorBooking {
  bookingId: string;
  userId: string;
  preferredDay: string;
  preferredTime: string;
  concerns?: string;
  status: BookingStatus;
  createdAt: string;
}

const bookings = new Map<string, CounselorBooking>();

export const CounselorBookingModel = {
  create(booking: CounselorBooking): CounselorBooking {
    bookings.set(booking.bookingId, booking);
    return booking;
  },

  findById(bookingId: string): CounselorBooking | undefined {
    return bookings.get(bookingId);
  },

  findByUserId(userId: string): CounselorBooking[] {
    return [...bookings.values()].filter((b) => b.userId === userId);
  },
};
