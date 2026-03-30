import ChatBox from "../components/ChatBox";
import InputBar from "../components/InputBar";
import { useChat } from "../hooks/useChat";
import "../styles/chat.css";

function ChatPage() {
  const { messages, isLoading, level, setLevel, sendMessage, regenerateLastResponse, canRegenerate } = useChat();

  return (
    <main className="chat-page">
      <section className="chat-card">
        <header>
          <h1>Japanese Learning Assistant</h1>
          <p>Send an English sentence and get Japanese, romaji, and explanation.</p>
          <p>Current level: {level}</p>
        </header>

        <ChatBox messages={messages} isLoading={isLoading} />
        <InputBar
          onSend={sendMessage}
          onRegenerate={regenerateLastResponse}
          canRegenerate={canRegenerate}
          disabled={isLoading}
          level={level}
          onLevelChange={setLevel}
        />
      </section>
    </main>
  );
}

export default ChatPage;
