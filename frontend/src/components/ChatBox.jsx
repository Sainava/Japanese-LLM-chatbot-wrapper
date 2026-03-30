import MessageBubble from "./MessageBubble";

function ChatBox({ messages, isLoading }) {
  return (
    <div className="chat-box" aria-live="polite">
      {messages.map((message) => (
        <MessageBubble key={message.id} role={message.role} content={message.content} />
      ))}
      {isLoading && (
        <div className="message-row assistant">
          <div className="message-bubble loading">Thinking...</div>
        </div>
      )}
    </div>
  );
}

export default ChatBox;
