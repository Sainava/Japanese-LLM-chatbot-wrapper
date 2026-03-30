export function normalizeLearningResponse(raw) {
  if (!raw || typeof raw !== "object") {
    return fallbackResponse();
  }

  const japanese = typeof raw.japanese === "string" ? raw.japanese : "";
  const romaji = typeof raw.romaji === "string" ? raw.romaji : "";
  const explanation = typeof raw.explanation === "string" ? raw.explanation : "";

  if (!japanese || !romaji || !explanation) {
    return fallbackResponse();
  }

  return {
    japanese,
    romaji,
    explanation
  };
}

export function isValidLearningResponse(value) {
  if (!value || typeof value !== "object") {
    return false;
  }

  return (
    typeof value.japanese === "string" &&
    typeof value.romaji === "string" &&
    typeof value.explanation === "string" &&
    value.japanese.trim() !== "" &&
    value.romaji.trim() !== "" &&
    value.explanation.trim() !== ""
  );
}

function fallbackResponse() {
  return {
    japanese: "今日は日本語を勉強します。",
    romaji: "Kyou wa nihongo o benkyou shimasu.",
    explanation: "Polite sentence meaning 'Today I study Japanese.'"
  };
}
