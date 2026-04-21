import crypto from "crypto";

export type BookingPaymentProvider = "stripe" | "razorpay";

export type BookingPaymentIntent = {
  provider: BookingPaymentProvider;
  gatewayPaymentId: string;
  clientSecret: string;
};

function randomGatewayId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(12).toString("hex")}`;
}

export function createBookingPaymentIntent(
  amount: number,
  currency: string,
  provider: BookingPaymentProvider,
): BookingPaymentIntent {
  if (amount <= 0) {
    throw Object.assign(new Error("Invalid payment amount"), { status: 400 });
  }

  const gatewayPaymentId = randomGatewayId(
    provider === "stripe" ? "pi" : "rzp",
  );
  const clientSecret = `${gatewayPaymentId}_secret_${crypto
    .randomBytes(8)
    .toString("hex")}`;

  return {
    provider,
    gatewayPaymentId,
    clientSecret,
  };
}
