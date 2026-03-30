import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5001,
  llmApiUrl: process.env.LLM_API_URL || "https://openrouter.ai/api/v1/chat/completions",
  llmApiKey: process.env.LLM_API_KEY || "",
  llmModel: process.env.LLM_MODEL || "openrouter/auto",
  llmTimeoutMs: Number(process.env.LLM_TIMEOUT_MS) || 20000,
  openRouterSiteUrl: process.env.OPENROUTER_SITE_URL || "",
  openRouterSiteName: process.env.OPENROUTER_SITE_NAME || "",
  allowedOrigin: process.env.ALLOWED_ORIGIN || "http://localhost:5173",
  globalRateWindowMs: Number(process.env.GLOBAL_RATE_WINDOW_MS) || 15 * 60 * 1000,
  globalRateMax: Number(process.env.GLOBAL_RATE_MAX) || 120,
  chatRateWindowMs: Number(process.env.CHAT_RATE_WINDOW_MS) || 60 * 1000,
  chatRateMax: Number(process.env.CHAT_RATE_MAX) || 10
};
