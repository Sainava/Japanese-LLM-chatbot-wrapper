import { useState } from "react";
import { sendChatMessage } from "../services/chatApi";

const initialMessage = {
  id: crypto.randomUUID(),
  role: "assistant",
  content: {
    japanese: "こんにちは。英語の文を送ってください。",
    romaji: "Konnichiwa. Eigo no bun o okutte kudasai.",
    explanation: "Hello. Send an English sentence and I will help you learn Japanese."
  }
};

export function useChat() {
  const [messages, setMessages] = useState([initialMessage]);
  const [isLoading, setIsLoading] = useState(false);
  const [level, setLevel] = useState("N5");

  const appendAssistantMessage = (data) => {
    const assistantMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: {
        japanese: data.japanese,
        romaji: data.romaji,
        explanation: data.explanation
      }
    };

    setMessages((previous) => [...previous, assistantMessage]);
  };

  const appendErrorMessage = (error) => {
    const errorMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: {
        japanese: "すみません、エラーが発生しました。",
        romaji: "Sumimasen, era ga hassei shimashita.",
        explanation: error.message || "Something went wrong."
      }
    };

    setMessages((previous) => [...previous, errorMessage]);
  };

  const sendMessage = async (text) => {
    const memory = buildConversationMemory(messages);
    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: { text }
    };

    setMessages((previous) => [...previous, userMessage]);
    setIsLoading(true);

    try {
      const data = await sendChatMessage(text, level, memory);
      appendAssistantMessage(data);
    } catch (error) {
      appendErrorMessage(error);
    } finally {
      setIsLoading(false);
    }
  };

  const regenerateLastResponse = async () => {
    if (isLoading) return;

    const lastUserIndex = findLastUserIndex(messages);
    if (lastUserIndex === -1) return;

    const lastUserMessage = messages[lastUserIndex];
    const preservedMessages = messages.slice(0, lastUserIndex + 1);
    const memory = buildConversationMemory(messages.slice(0, lastUserIndex));

    setMessages(preservedMessages);
    setIsLoading(true);

    try {
      const data = await sendChatMessage(lastUserMessage.content.text, level, memory);
      appendAssistantMessage(data);
    } catch (error) {
      appendErrorMessage(error);
    } finally {
      setIsLoading(false);
    }
  };

  const canRegenerate = findLastUserIndex(messages) !== -1;

  return {
    messages,
    isLoading,
    level,
    setLevel,
    sendMessage,
    regenerateLastResponse,
    canRegenerate
  };
}

function findLastUserIndex(messages) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role === "user") {
      return index;
    }
  }

  return -1;
}

function buildConversationMemory(messages) {
  return messages
    .filter((message) => message.role === "user" || message.role === "assistant")
    .slice(-4)
    .map((message) => {
      if (message.role === "user") {
        return {
          role: "user",
          content: message.content.text || ""
        };
      }

      return {
        role: "assistant",
        content: `Japanese: ${message.content.japanese} | Romaji: ${message.content.romaji} | Explanation: ${message.content.explanation}`
      };
    });
}
