# Japanese Learning Assistant

Monorepo containing:
- `frontend`: React + Vite chat UI
- `backend`: Node.js + Express API that returns structured Japanese learning responses

## Quick Start

### 1) Backend
```bash
cd backend
npm install
npm run dev
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```

The frontend expects backend at `http://localhost:5001` by default.

## OpenRouter Setup

1. Create an API key: https://openrouter.ai/settings/keys
2. In `backend/.env`, set:

```env
LLM_API_KEY=your_openrouter_api_key_here
LLM_API_URL=https://openrouter.ai/api/v1/chat/completions
LLM_MODEL=openrouter/auto
LLM_TIMEOUT_MS=20000
OPENROUTER_SITE_URL=http://localhost:5173
OPENROUTER_SITE_NAME=Japanese Learning Assistant
```

Notes:
- OpenRouter attribution headers are optional, but useful for app identification.
- You can set a specific model (for example `openai/gpt-5.2`) instead of `openrouter/auto`.
- The backend also still supports Gemini endpoints if you switch URL/model.
- Keep your API key private and never commit `.env`.

## Security and Housekeeping

The backend includes:
- `helmet` security headers middleware.
- `morgan` request logging (`tiny` format).
- Global IP rate limit for all routes.
- Stricter IP rate limit on `/api/chat`.

Rate limit env tuning in `backend/.env`:

```env
GLOBAL_RATE_WINDOW_MS=900000
GLOBAL_RATE_MAX=120
CHAT_RATE_WINDOW_MS=60000
CHAT_RATE_MAX=10
```

## Prompt Leveling

- Frontend lets learner choose `N5` (beginner) or `N4` (intermediate).
- Backend receives `level` in `POST /api/chat` and applies level-specific prompt rules.
- Prompt engineering templates enforce strict JSON output and concise explanations.

## Response Shape

Backend returns:
```json
{
  "japanese": "今日は日本語を勉強します。",
  "romaji": "Kyou wa nihongo o benkyou shimasu.",
  "explanation": "Polite present tense sentence meaning 'Today I study Japanese.'"
}
```
