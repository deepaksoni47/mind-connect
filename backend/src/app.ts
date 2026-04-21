import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config";
import routes from "./routes";
import { errorMiddleware } from "./middlewares";
import { requestLogger } from "./shared/observability";

const app = express();

if (env.nodeEnv === "production") {
  app.set("trust proxy", 1);
}

// ──── Global middleware ─────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    // Production only allows configured frontend origins.
    origin: (origin, callback) => {
      if (env.nodeEnv !== "production") {
        callback(null, true);
        return;
      }

      if (!origin) {
        callback(null, true);
        return;
      }

      if (env.corsOrigin.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
// Webhook requires raw body for signature verification.
app.use("/api/v1/payments/webhook", express.raw({ type: "application/json" }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(requestLogger);

// ──── Health check ──────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// ──── API routes ────────────────────────────────────────────
app.use("/api/v1", routes);
// Legacy aliases for older clients.
app.use("/api", routes);
app.use("/", routes);

// ──── Error handler (must be last) ──────────────────────────
app.use(errorMiddleware);

export default app;
