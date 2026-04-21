import dotenv from "dotenv";
dotenv.config();

export const env = {
  port: parseInt(process.env.PORT || "4000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "dev-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  databaseUrl: process.env.DATABASE_URL || "",
  groqApiKey: process.env.GROQ_API_KEY || "",
  journalEncryptionKey: process.env.JOURNAL_ENCRYPTION_KEY || "",
  corsOrigin: process.env.CORS_ORIGIN?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean) || ["http://localhost:3000"],
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
  counselorSessionAmount: parseInt(
    process.env.COUNSELOR_SESSION_AMOUNT || "1000",
    10,
  ),
  counselorSessionCurrency: process.env.COUNSELOR_SESSION_CURRENCY || "INR",
  counselorSessionGateway: (process.env.COUNSELOR_SESSION_GATEWAY ||
    "stripe") as "stripe" | "razorpay",
  counselorBookingLockMinutes: parseInt(
    process.env.COUNSELOR_BOOKING_LOCK_MINUTES || "15",
    10,
  ),
  counselorSessionEarlyMinutes: parseInt(
    process.env.COUNSELOR_SESSION_EARLY_MINUTES || "5",
    10,
  ),
  counselorSessionLateMinutes: parseInt(
    process.env.COUNSELOR_SESSION_LATE_MINUTES || "15",
    10,
  ),
  counselorSessionNotifyMinutes: parseInt(
    process.env.COUNSELOR_SESSION_NOTIFY_MINUTES || "10",
    10,
  ),
} as const;
