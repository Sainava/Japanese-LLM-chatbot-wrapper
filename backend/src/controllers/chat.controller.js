import { generateJapaneseLearningResponse } from "../services/llm.service.js";
import { isValidLearningResponse } from "../services/responseFormatter.service.js";

export async function handleChatRequest(req, res, next) {
  try {
    const { message, level, history } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required and must be a string" });
    }

    const selectedLevel = level === "N4" ? "N4" : "N5";
    const normalizedHistory = normalizeHistory(history);
    const result = await generateJapaneseLearningResponse(message.trim(), selectedLevel, normalizedHistory);

    if (!isValidLearningResponse(result)) {
      return res.status(502).json({ error: "Invalid response schema from language model" });
    }

    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

function normalizeHistory(history) {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .filter((item) => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
    .slice(-4)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 600)
    }))
    .filter((item) => item.content.length > 0);
}
