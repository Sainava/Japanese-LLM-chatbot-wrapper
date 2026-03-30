import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import chatRoutes from "./routes/chat.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import {
  chatRateLimiter,
  globalRateLimiter,
  requestLogger,
  securityHeaders
} from "./middleware/security.middleware.js";

const app = express();

app.set("trust proxy", 1);
app.use(requestLogger);
app.use(securityHeaders);
app.use(globalRateLimiter);

app.use(
  cors({
    origin: env.allowedOrigin
  })
);
app.use(express.json({ limit: "200kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/chat", chatRateLimiter, chatRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
