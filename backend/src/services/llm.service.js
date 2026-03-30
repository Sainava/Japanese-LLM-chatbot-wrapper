import { env } from "../config/env.js";
import { buildSystemPrompt, buildUserPrompt } from "../config/llm.config.js";
import { normalizeLearningResponse } from "./responseFormatter.service.js";

const MAX_TRANSIENT_RETRIES = 2;

export async function generateJapaneseLearningResponse(userMessage, level = "N5", history = []) {
  // Fallback makes local development work even before connecting a real LLM.
  if (!env.llmApiUrl || !env.llmApiKey) {
    return {
      japanese: `「${userMessage}」を日本語で言うと、練習中です。`,
      romaji: "... o nihongo de iu to, renshuu-chuu desu.",
      explanation:
        `Set LLM_API_URL and LLM_API_KEY in backend/.env to enable real model responses for ${level}.`
    };
  }

  const systemPrompt = buildSystemPrompt(level);
  const userPrompt = buildUserPrompt(userMessage, level, history);

  const response = await callModelApiWithRetry(systemPrompt, userPrompt);

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => "");
    if (response.status === 429) {
      if (isOpenRouterEndpoint(env.llmApiUrl)) {
        throw createHttpError(
          "OpenRouter quota or rate limit reached. Check credits/limits in OpenRouter dashboard, then retry.",
          429
        );
      }

      throw createHttpError(
        "Provider quota or rate limit reached. Check API quota/billing, then retry.",
        429
      );
    }

    if (response.status === 401 || response.status === 403) {
      if (isOpenRouterEndpoint(env.llmApiUrl)) {
        throw createHttpError(
          "OpenRouter authorization failed. Verify LLM_API_KEY and model access permissions.",
          response.status
        );
      }

      throw createHttpError(
        "Model provider authorization failed. Verify LLM_API_KEY and permissions.",
        response.status
      );
    }

    throw createHttpError(
      `LLM API request failed (${response.status}): ${errorPayload.slice(0, 200)}`,
      502
    );
  }

  const data = await response.json();
  const rawText = extractModelText(data);

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = extractJsonObject(rawText);
  }

  return normalizeLearningResponse(parsed);
}

async function callModelApiWithRetry(systemPrompt, userPrompt) {
  let lastResponse;

  for (let attempt = 0; attempt <= MAX_TRANSIENT_RETRIES; attempt += 1) {
    try {
      const response = await callModelApi(systemPrompt, userPrompt);
      lastResponse = response;

      if (response.ok || !isTransientStatus(response.status) || attempt === MAX_TRANSIENT_RETRIES) {
        return response;
      }
    } catch (error) {
      if (!isRetryableNetworkError(error) || attempt === MAX_TRANSIENT_RETRIES) {
        throw error;
      }
    }

    await sleep(backoffMs(attempt));
  }

  return lastResponse;
}

async function callModelApi(systemPrompt, userPrompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.llmTimeoutMs);

  try {
    if (isNativeGeminiEndpoint(env.llmApiUrl)) {
      const nativePayload = {
        generationConfig: {
          temperature: 0.4
        },
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
          }
        ]
      };

      const urlWithKey = appendApiKeyToUrl(env.llmApiUrl, env.llmApiKey);
      return await fetch(urlWithKey, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(nativePayload),
        signal: controller.signal
      });
    }

    const openAiCompatiblePayload = {
      model: env.llmModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.4
    };

    return await fetch(env.llmApiUrl, {
      method: "POST",
      headers: buildOpenAiCompatibleHeaders(),
      body: JSON.stringify(openAiCompatiblePayload),
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }
}

function isTransientStatus(status) {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

function isRetryableNetworkError(error) {
  return error?.name === "AbortError" || error instanceof TypeError;
}

function backoffMs(attempt) {
  const base = 600;
  const jitter = Math.floor(Math.random() * 150);
  return base * 2 ** attempt + jitter;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function isNativeGeminiEndpoint(url) {
  return url.includes("generativelanguage.googleapis.com") && url.includes(":generateContent");
}

function isOpenRouterEndpoint(url) {
  return typeof url === "string" && url.includes("openrouter.ai");
}

function buildOpenAiCompatibleHeaders() {
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${env.llmApiKey}`
  };

  if (isOpenRouterEndpoint(env.llmApiUrl)) {
    if (env.openRouterSiteUrl) {
      headers["HTTP-Referer"] = env.openRouterSiteUrl;
    }

    if (env.openRouterSiteName) {
      headers["X-OpenRouter-Title"] = env.openRouterSiteName;
    }
  }

  return headers;
}

function appendApiKeyToUrl(url, apiKey) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}key=${encodeURIComponent(apiKey)}`;
}

function extractModelText(data) {
  const openAiContent = data?.choices?.[0]?.message?.content;
  if (typeof openAiContent === "string") {
    return openAiContent;
  }

  if (Array.isArray(openAiContent)) {
    return openAiContent.map((part) => part?.text || "").join("\n");
  }

  const nativeGeminiContent = data?.candidates?.[0]?.content?.parts;
  if (Array.isArray(nativeGeminiContent)) {
    return nativeGeminiContent.map((part) => part?.text || "").join("\n");
  }

  return "{}";
}

function extractJsonObject(text) {
  if (typeof text !== "string") {
    return {};
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return {};
  }

  const candidate = text.slice(firstBrace, lastBrace + 1);

  try {
    return JSON.parse(candidate);
  } catch {
    return {};
  }
}
