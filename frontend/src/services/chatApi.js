const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

export async function sendChatMessage(userInput, level, history = []) {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message: userInput, level, history })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to get response from server");
  }

  const data = await response.json();

  if (!isValidLearningResponse(data)) {
    throw new Error("Received invalid response format from server");
  }

  return data;
}

function isValidLearningResponse(value) {
  if (!value || typeof value !== "object") return false;

  return (
    typeof value.japanese === "string" &&
    typeof value.romaji === "string" &&
    typeof value.explanation === "string" &&
    value.japanese.trim() !== "" &&
    value.romaji.trim() !== "" &&
    value.explanation.trim() !== ""
  );
}
