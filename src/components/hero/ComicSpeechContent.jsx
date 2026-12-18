import { memo } from 'react';
import './comic-speech.css';

function renderComicText(text) {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code key={idx} className="comic-reply-code">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

const ComicSpeechContent = memo(function ComicSpeechContent({
  isThinking,
  statusText,
  reply,
  onAction,
  onFeedback,
  onRegenerate,
}) {
  if (isThinking) {
    return (
      <div className="comic-reply-thinking">
        <span className="comic-reply-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {statusText && <span className="comic-reply-status">{statusText}</span>}
      </div>
    );
  }

  if (!reply) return null;

  return (
    <div className="comic-reply-body">
      <p className="comic-reply-text">{renderComicText(reply.text)}</p>
      {reply.action && (
        <button
          type="button"
          className="comic-reply-action"
          onClick={() => onAction(reply.action)}
        >
          <span>{reply.action.label}</span>
          <span aria-hidden="true">→</span>
        </button>
      )}
      {reply.userPrompt && (
        <div className="comic-reply-feedback" role="group" aria-label="Rate this response">
          <button
            type="button"
            className={`comic-reply-fb ${reply.feedback === 'up' ? 'is-active' : ''}`}
            onClick={() => onFeedback(reply.id, 'up')}
            aria-label="Helpful response"
            aria-pressed={reply.feedback === 'up'}
            title="Helpful"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 10v12" />
              <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
            </svg>
          </button>
          <button
            type="button"
            className={`comic-reply-fb ${reply.feedback === 'down' ? 'is-active is-down' : ''}`}
            onClick={() => onFeedback(reply.id, 'down')}
            aria-label="Not helpful response"
            aria-pressed={reply.feedback === 'down'}
            title="Not helpful"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 14V2" />
              <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
            </svg>
          </button>
          {reply.feedback === 'up' && <span className="comic-reply-note">Thanks!</span>}
          {reply.feedback === 'down' && (
            <button
              type="button"
              className="comic-reply-retry"
              onClick={() => onRegenerate(reply.id, reply.userPrompt, reply.text)}
            >
              Try another answer
            </button>
          )}
        </div>
      )}
    </div>
  );
});

export default ComicSpeechContent;
