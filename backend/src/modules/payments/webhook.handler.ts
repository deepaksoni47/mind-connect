import crypto from "crypto";
import {
  paymentService,
  type PaymentGateway,
  type WebhookEvent,
} from "./payment.service";
import { env } from "../../config";

function timingSafeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "hex");
  const bBuf = Buffer.from(b, "hex");
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function verifySignature(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return timingSafeEqual(expected, signature);
}

function resolveGateway(
  headers: Record<string, string | string[] | undefined>,
): PaymentGateway {
  const gateway = headers["x-gateway"];
  if (gateway === "stripe" || gateway === "razorpay") {
    return gateway;
  }
  throw Object.assign(new Error("Missing gateway header"), { status: 400 });
}

function resolveSignature(
  headers: Record<string, string | string[] | undefined>,
  gateway: PaymentGateway,
): string {
  const headerName =
    gateway === "stripe" ? "stripe-signature" : "x-razorpay-signature";
  const value = headers[headerName];
  if (typeof value !== "string") {
    throw Object.assign(new Error("Missing webhook signature"), {
      status: 400,
    });
  }
  return value;
}

function resolveSecret(gateway: PaymentGateway): string {
  if (gateway === "stripe") {
    if (!env.stripeWebhookSecret) {
      throw Object.assign(new Error("Stripe webhook secret missing"), {
        status: 500,
      });
    }
    return env.stripeWebhookSecret;
  }

  if (!env.razorpayWebhookSecret) {
    throw Object.assign(new Error("Razorpay webhook secret missing"), {
      status: 500,
    });
  }
  return env.razorpayWebhookSecret;
}

export async function handlePaymentWebhook(
  rawBody: string,
  headers: Record<string, string | string[] | undefined>,
) {
  const gateway = resolveGateway(headers);
  const signature = resolveSignature(headers, gateway);
  const secret = resolveSecret(gateway);

  if (!verifySignature(rawBody, signature, secret)) {
    throw Object.assign(new Error("Invalid webhook signature"), {
      status: 401,
    });
  }

  const event = JSON.parse(rawBody) as WebhookEvent;
  return paymentService.handleWebhook(event, rawBody, gateway);
}
