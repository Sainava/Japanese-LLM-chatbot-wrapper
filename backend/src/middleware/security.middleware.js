import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export const securityHeaders = helmet({
  contentSecurityPolicy: false
});

export const requestLogger = morgan("tiny");

export const globalRateLimiter = rateLimit({
  windowMs: env.globalRateWindowMs,
  max: env.globalRateMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests from this IP. Please try again in a moment."
  }
});

export const chatRateLimiter = rateLimit({
  windowMs: env.chatRateWindowMs,
  max: env.chatRateMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Chat rate limit reached. Please wait a bit before sending another message."
  }
});
