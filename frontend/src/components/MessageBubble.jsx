function MessageBubble({ role, content }) {
  const isUser = role === "user";

  return (
    <div className={`message-row ${isUser ? "user" : "assistant"}`}>
      <div className="message-bubble">
        {isUser ? (
          <p>{content.text}</p>
        ) : (
          <>
            <p className="jp-line">{content.japanese}</p>
            <p className="romaji-line">{content.romaji}</p>
            <p className="explanation-line">{content.explanation}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default MessageBubble;
