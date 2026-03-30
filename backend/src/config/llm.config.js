const baseGuardrails = [
  "You are a Japanese tutor that teaches through short translations.",
  "Always return valid JSON only.",
  "Never include markdown fences, extra keys, or commentary outside JSON.",
  "JSON schema: { japanese: string, romaji: string, explanation: string }.",
  "Keep explanation in simple English and max 2 sentences.",
  "Prefer polite and natural Japanese."
];

const levelInstructions = {
  N5: [
    "Level target: JLPT N5 beginner.",
    "Use very common vocabulary and simple grammar.",
    "Prefer present tense and short sentence patterns when possible.",
    "Avoid advanced particles or nuanced expressions."
  ],
  N4: [
    "Level target: JLPT N4 intermediate.",
    "Use practical everyday vocabulary with slightly richer grammar.",
    "You may use connected clauses and common N4 structures.",
    "Keep wording clear, not literary."
  ]
};

export function buildSystemPrompt(level) {
  const selectedLevel = levelInstructions[level] ? level : "N5";
  return [...baseGuardrails, ...levelInstructions[selectedLevel]].join(" ");
}

export function buildUserPrompt(userMessage, level, history = []) {
  const memoryBlock = buildMemoryBlock(history);

  return [
    `User level: ${level}.`,
    memoryBlock,
    `Source sentence (English): ${userMessage}`,
    "Task: Convert the source sentence into Japanese learning output.",
    "Return only JSON with japanese, romaji, explanation."
  ]
    .filter(Boolean)
    .join(" ");
}

function buildMemoryBlock(history) {
  if (!Array.isArray(history) || history.length === 0) {
    return "";
  }

  const serialized = history
    .map((item, index) => `[${index + 1}] ${item.role}: ${item.content}`)
    .join(" ");

  return `Conversation memory (recent context): ${serialized}`;
}
