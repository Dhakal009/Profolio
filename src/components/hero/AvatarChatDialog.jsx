import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useOptionalLenis } from '../../contexts/LenisContext';
import { getScrollTarget } from '../../utils/scrollTarget';
import { openMail } from '../../utils/mailto';
import ComicSpeechContent from './ComicSpeechContent';
import {
  generateAvatarReply,
  getInitialGreeting,
  getLivePokeReaction,
  getRelatedSuggestions,
  getTypingStatus,
} from './avatarChatEngine';
import { findNavigationMatch, searchPortfolio } from './avatarSearchEngine';
import './avatar-chat-dialog.css';

const EXIT_DURATION_MS = 180;
const COMPOSER_MAX_HEIGHT = 112;

const QuickPromptsStrip = memo(function QuickPromptsStrip({ prompts, disabled, onSelect }) {
  if (!prompts || prompts.length === 0) return null;
  return (
    <div className="avatar-chat-tray">
      <div className="avatar-chat-prompts" role="group" aria-label="Related suggestions">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="avatar-chat-chip"
            onClick={() => onSelect(prompt)}
            disabled={disabled}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
});

function AvatarChatDialog({
  isOpen,
  openZone = 'default',
  pokeEvent = null,
  onClose,
  onAvatarReply,
  onChatStateChange,
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [visualState, setVisualState] = useState(isOpen ? 'open' : 'closing');
  const [currentReply, setCurrentReply] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [selectedSearchIdx, setSelectedSearchIdx] = useState(-1);
  const [isTyping, setIsTyping] = useState(false);
  const [typingStatus, setTypingStatus] = useState('Thinking...');
  const [avatarVisible, setAvatarVisible] = useState(
    () => typeof window !== 'undefined' && Boolean(window.__avatar2DVisible)
  );

  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const lastHeightRef = useRef('');
  const replyTimerRef = useRef(null);
  const userTypingTimerRef = useRef(null);
  const currentReplyRef = useRef(null);
  const lastBotTextRef = useRef('');
  const lastIntentIdRef = useRef(null);
  const initializedRef = useRef(false);
  const lastPokeTsRef = useRef(0);

  const lenisCtx = useOptionalLenis();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    currentReplyRef.current = currentReply;
  }, [currentReply]);

  // Track whether the 2D avatar in the Hero is currently visible on screen
  useEffect(() => {
    const onAvatarVis = (e) => setAvatarVisible(Boolean(e.detail?.visible));
    window.addEventListener('avatar-2d:visibility', onAvatarVis);
    setAvatarVisible(Boolean(window.__avatar2DVisible));
    return () => window.removeEventListener('avatar-2d:visibility', onAvatarVis);
  }, []);

  // Live merged portfolio search matches while typing
  const searchMatches = useMemo(() => {
    const trimmed = inputValue.trim();
    return trimmed.length < 2 ? [] : searchPortfolio(trimmed, 3);
  }, [inputValue]);

  // Contextual prompt suggestions — shown only when typing related text
  const relatedSuggestions = useMemo(() => {
    const trimmed = inputValue.trim();
    if (trimmed.length < 2 || searchMatches.length > 0) return [];
    return getRelatedSuggestions(trimmed, 3);
  }, [inputValue, searchMatches.length]);

  useEffect(() => {
    setSelectedSearchIdx(-1);
  }, [searchMatches]);

  // Auto-expand single-row textarea as message grows (skips redundant style writes)
  const resizeTextarea = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;

    if (!el.value) {
      if (lastHeightRef.current !== '') {
        el.style.height = '';
        el.style.overflowY = 'hidden';
        lastHeightRef.current = '';
      }
      return;
    }

    el.style.height = 'auto';
    const scrollH = el.scrollHeight;
    if (!scrollH) {
      el.style.height = '';
      el.style.overflowY = 'hidden';
      lastHeightRef.current = '';
      return;
    }

    const nextHeight = `${Math.min(scrollH, COMPOSER_MAX_HEIGHT)}px`;
    el.style.height = nextHeight;
    el.style.overflowY = scrollH > COMPOSER_MAX_HEIGHT ? 'auto' : 'hidden';
    lastHeightRef.current = nextHeight;
  }, []);

  useEffect(() => {
    if (shouldRender) resizeTextarea();
  }, [inputValue, shouldRender, resizeTextarea]);

  // Smooth mount / enter / exit animation lifecycle
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (isOpen) {
      setShouldRender(true);
      if (reducedMotion) {
        setVisualState('open');
        return undefined;
      }
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisualState('open'));
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    onChatStateChange?.({ phase: 'idle' });
    if (!shouldRender) return undefined;

    if (reducedMotion) {
      setShouldRender(false);
      setVisualState('closing');
      return undefined;
    }

    setVisualState('closing');
    const exitTimer = setTimeout(() => setShouldRender(false), EXIT_DURATION_MS);
    return () => clearTimeout(exitTimer);
  }, [isOpen, shouldRender, onChatStateChange]);

  // Seed initial comic greeting on first open, or re-display last reply on reopen
  useEffect(() => {
    if (!isOpen) return;
    if (!initializedRef.current) {
      const greeting = getInitialGreeting(openZone);
      const mood = greeting.mood || 'happy';
      const replyObj = {
        id: `bot-init-${Date.now()}`,
        text: greeting.text,
        mood,
        action: null,
        userPrompt: null,
        feedback: null,
      };
      lastBotTextRef.current = greeting.text;
      currentReplyRef.current = replyObj;
      setCurrentReply(replyObj);
      initializedRef.current = true;
      onChatStateChange?.({
        phase: 'answering',
        mood,
        textLength: greeting.text.length,
        reply: replyObj,
      });
    } else if (currentReplyRef.current) {
      const prev = currentReplyRef.current;
      onChatStateChange?.({
        phase: 'answering',
        mood: prev.mood || 'happy',
        textLength: prev.text.length,
        reply: prev,
      });
    }
  }, [isOpen, openZone, onChatStateChange]);

  // React live in the comic bubble when the user pokes another part of the 2D avatar
  useEffect(() => {
    if (!isOpen || !pokeEvent || !initializedRef.current) return;
    if (pokeEvent.ts === lastPokeTsRef.current) return;
    lastPokeTsRef.current = pokeEvent.ts;

    const reaction = getLivePokeReaction(pokeEvent.zone, lastBotTextRef.current);
    const mood = reaction.mood || 'happy';
    const replyObj = {
      id: `bot-poke-${pokeEvent.ts}`,
      text: reaction.text,
      mood,
      action: null,
      userPrompt: null,
      feedback: null,
    };
    lastBotTextRef.current = reaction.text;
    setCurrentReply(replyObj);
    onAvatarReply?.(mood);
    onChatStateChange?.({
      phase: 'answering',
      mood,
      textLength: reaction.text.length,
      reply: replyObj,
    });
  }, [isOpen, pokeEvent, onAvatarReply, onChatStateChange]);

  // Focus input + Escape & outside-click dismissal
  useEffect(() => {
    if (!isOpen) return undefined;

    const focusTimer = setTimeout(() => inputRef.current?.focus(), 80);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const onPointerDown = (e) => {
      const target = e.target;
      if (!target) return;
      if (dialogRef.current?.contains(target)) return;
      if (target.closest?.('.avatar-hit-zone') || target.closest?.('.avatar-quip')) return;
      onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      if (userTypingTimerRef.current) clearTimeout(userTypingTimerRef.current);
    };
  }, []);

  const executePortfolioItem = useCallback(
    (item) => {
      setInputValue('');
      onClose();

      if (item.href) {
        if (item.href.startsWith('mailto:')) openMail();
        else window.open(item.href, '_blank', 'noopener,noreferrer');
        return;
      }

      if (item.route && !item.target) {
        if (item.route === '/' && location.pathname === '/') {
          if (lenisCtx?.lenis) lenisCtx.scrollTo(0, { duration: 0.85, force: true });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate(item.route);
        }
        return;
      }

      if (item.target) {
        if (location.pathname !== '/') {
          navigate('/', { state: { scrollTo: item.target } });
          return;
        }
        setTimeout(() => {
          const el = document.getElementById(item.target);
          if (!el) return;
          if (lenisCtx?.lenis) {
            lenisCtx.start();
            lenisCtx.scrollTo(getScrollTarget(el), { offset: -40, duration: 0.9, force: true });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 60);
      }
    },
    [lenisCtx, location.pathname, navigate, onClose]
  );

  const handleFeedback = useCallback(
    (msgId, rating) => {
      setCurrentReply((prev) => {
        if (!prev || prev.id !== msgId) return prev;
        const updated = { ...prev, feedback: prev.feedback === rating ? null : rating };
        onChatStateChange?.({ phase: 'feedback', reply: updated });
        return updated;
      });
      if (rating === 'up') onAvatarReply?.('happy');
      else if (rating === 'down') onAvatarReply?.('tired');
    },
    [onAvatarReply, onChatStateChange]
  );

  const handleRegenerate = useCallback(
    (msgId, userPrompt, previousText) => {
      const alt = generateAvatarReply(userPrompt, previousText, {
        lastIntentId: lastIntentIdRef.current,
      });
      let action = alt.action;
      if (!action) {
        const [topHit] = searchPortfolio(userPrompt, 1);
        if (topHit) {
          action = {
            label: topHit.title,
            route: topHit.route,
            target: topHit.target,
            href: topHit.href,
          };
        }
      }
      lastBotTextRef.current = alt.text;
      lastIntentIdRef.current = alt.intentId || lastIntentIdRef.current;
      const mood = alt.mood || 'happy';
      const nextReply = {
        id: msgId,
        text: alt.text,
        mood,
        action: action || null,
        userPrompt,
        feedback: null,
      };
      setCurrentReply(nextReply);
      onAvatarReply?.(mood);
      onChatStateChange?.({
        phase: 'answering',
        mood,
        textLength: alt.text.length,
        reply: nextReply,
      });
    },
    [onAvatarReply, onChatStateChange]
  );

  // Sync interactive buttons inside InteractiveAvatar2D's comic bubble
  useEffect(() => {
    const onAction = (e) => {
      if (e.detail) executePortfolioItem(e.detail);
    };
    const onFb = (e) => {
      if (e.detail?.id && e.detail?.rating) handleFeedback(e.detail.id, e.detail.rating);
    };
    const onRegen = (e) => {
      if (e.detail?.id && e.detail?.userPrompt) {
        handleRegenerate(e.detail.id, e.detail.userPrompt, e.detail.previousText);
      }
    };

    window.addEventListener('avatar-chat:action', onAction);
    window.addEventListener('avatar-chat:feedback', onFb);
    window.addEventListener('avatar-chat:regenerate', onRegen);
    return () => {
      window.removeEventListener('avatar-chat:action', onAction);
      window.removeEventListener('avatar-chat:feedback', onFb);
      window.removeEventListener('avatar-chat:regenerate', onRegen);
    };
  }, [executePortfolioItem, handleFeedback, handleRegenerate]);

  const handleInputChange = useCallback(
    (e) => {
      const nextVal = e.target.value;
      setInputValue(nextVal);
      if (userTypingTimerRef.current) clearTimeout(userTypingTimerRef.current);

      if (nextVal.trim().length > 0) {
        onChatStateChange?.({ phase: 'listening', textLength: nextVal.length });
        userTypingTimerRef.current = setTimeout(() => {
          onChatStateChange?.({ phase: 'idle' });
        }, 1200);
      } else {
        onChatStateChange?.({ phase: 'idle' });
      }
    },
    [onChatStateChange]
  );

  const sendMessage = useCallback(
    (rawText) => {
      const text = rawText.trim();
      if (!text || isTyping) return;

      if (userTypingTimerRef.current) clearTimeout(userTypingTimerRef.current);

      const nextStatus = getTypingStatus();
      setInputValue('');
      setIsTyping(true);
      setTypingStatus(nextStatus);
      onChatStateChange?.({ phase: 'thinking', statusText: nextStatus });

      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      const delayMs = 420 + Math.min(text.length * 8, 250);

      replyTimerRef.current = setTimeout(() => {
        const reply = generateAvatarReply(text, lastBotTextRef.current, {
          lastIntentId: lastIntentIdRef.current,
        });
        let action = reply.action;
        if (!action) {
          const [topHit] = searchPortfolio(text, 1);
          if (topHit) {
            action = {
              label: topHit.title,
              route: topHit.route,
              target: topHit.target,
              href: topHit.href,
            };
          }
        }

        lastBotTextRef.current = reply.text;
        lastIntentIdRef.current = reply.intentId || null;
        const mood = reply.mood || 'happy';
        const replyObj = {
          id: `bot-${Date.now()}`,
          text: reply.text,
          mood,
          action: action || null,
          userPrompt: text,
          feedback: null,
        };
        setCurrentReply(replyObj);
        setIsTyping(false);
        onAvatarReply?.(mood);
        onChatStateChange?.({
          phase: 'answering',
          mood,
          textLength: reply.text.length,
          reply: replyObj,
        });
      }, delayMs);
    },
    [isTyping, onAvatarReply, onChatStateChange]
  );

  const submitCurrentInput = useCallback(() => {
    if (selectedSearchIdx >= 0 && searchMatches[selectedSearchIdx]) {
      executePortfolioItem(searchMatches[selectedSearchIdx]);
      return;
    }
    const directNav = findNavigationMatch(inputValue);
    if (directNav) {
      executePortfolioItem(directNav);
      return;
    }
    sendMessage(inputValue);
  }, [executePortfolioItem, inputValue, searchMatches, selectedSearchIdx, sendMessage]);

  const handleInputKeyDown = useCallback(
    (e) => {
      if (searchMatches.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedSearchIdx((prev) => (prev + 1) % searchMatches.length);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedSearchIdx((prev) => (prev <= 0 ? searchMatches.length - 1 : prev - 1));
          return;
        }
      }
      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent?.isComposing) {
        e.preventDefault();
        submitCurrentInput();
      }
    },
    [searchMatches.length, submitCurrentInput]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      submitCurrentInput();
    },
    [submitCurrentInput]
  );

  if (!shouldRender) return null;

  const showFallbackComic = !avatarVisible && (isTyping || Boolean(currentReply));
  const hasText = inputValue.trim().length > 0;

  return createPortal(
    <div className="avatar-chat-stage">
      <div
        ref={dialogRef}
        className="avatar-chat-dialog"
        data-state={visualState}
        role="dialog"
        aria-label="Ask Bikash's avatar"
      >
        {showFallbackComic && (
          <div
            key={isTyping ? 'thinking' : currentReply?.id}
            className="avatar-chat-comic"
            role="status"
            aria-live="polite"
            aria-label={isTyping ? 'Avatar is typing' : "Bikash's reply"}
          >
            <ComicSpeechContent
              isThinking={isTyping}
              statusText={typingStatus}
              reply={currentReply}
              onAction={executePortfolioItem}
              onFeedback={handleFeedback}
              onRegenerate={handleRegenerate}
            />
          </div>
        )}

        {searchMatches.length > 0 ? (
          <div
            className="avatar-chat-tray avatar-chat-search-results"
            role="listbox"
            aria-label="Quick search results"
          >
            {searchMatches.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === selectedSearchIdx}
                className={`avatar-chat-search-item ${idx === selectedSearchIdx ? 'is-selected' : ''}`}
                onClick={() => executePortfolioItem(item)}
              >
                <span className="avatar-chat-search-left">
                  <span className="avatar-chat-search-cat">{item.category}</span>
                  <span className="avatar-chat-search-title">{item.title}</span>
                </span>
                <span className="avatar-chat-search-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        ) : relatedSuggestions.length > 0 ? (
          <QuickPromptsStrip
            prompts={relatedSuggestions}
            disabled={isTyping}
            onSelect={sendMessage}
          />
        ) : null}

        <form className="avatar-chat-form" onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            rows={1}
            className="avatar-chat-input"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            placeholder="Ask Bikash anything..."
            aria-label="Message Bikash's avatar"
            maxLength={500}
            autoComplete="off"
          />
          <div className="avatar-chat-bar-actions">
            <button
              type="submit"
              className="avatar-chat-send"
              disabled={!hasText || isTyping}
              aria-label="Send message"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3.4 20.4l17.45-7.48a1 1 0 0 0 0-1.84L3.4 3.6a.993.993 0 0 0-1.39.91L2 9.12c0 .5.37.93.87.99L14.5 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z" />
              </svg>
            </button>
            <button
              type="button"
              className="avatar-chat-close"
              onClick={onClose}
              aria-label="Close chat dialog"
              title="Close (Esc)"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default AvatarChatDialog;
