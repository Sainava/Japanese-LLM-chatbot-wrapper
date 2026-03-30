import { useState } from "react";

function InputBar({ onSend, onRegenerate, canRegenerate, disabled, level, onLevelChange }) {
  const [text, setText] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;

    await onSend(trimmed);
    setText("");
  };

  return (
    <div className="composer">
      <form className="input-bar" onSubmit={handleSubmit}>
        <select
          value={level}
          onChange={(event) => onLevelChange(event.target.value)}
          disabled={disabled}
          aria-label="Japanese level"
        >
          <option value="N5">N5 Beginner</option>
          <option value="N4">N4 Intermediate</option>
        </select>
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Type in English (e.g., I am studying Japanese today)"
          disabled={disabled}
        />
        <button type="submit" disabled={disabled || !text.trim()}>
          Send
        </button>
      </form>
      <button
        type="button"
        className="regenerate-button"
        onClick={onRegenerate}
        disabled={disabled || !canRegenerate}
      >
        Regenerate Last Response
      </button>
    </div>
  );
}

export default InputBar;
