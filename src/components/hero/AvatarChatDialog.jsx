import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useOptionalLenis } from '../../contexts/LenisContext';
import { getScrollTarget } from '../../utils/scrollTarget';
import { openMail } from '../../utils/mailto';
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
const VIEWPORT_MARGIN = 12;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function renderFormattedText(text) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="avatar-chat-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

const ChatMessageItem = memo(function ChatMessageItem({ msg, onActionClick, onFeedback, onRegenerate }) {
  if (msg.sender === 'user') {
    return (
      <div className="avatar-chat-row avatar-chat-row--user">
        <div className="avatar-chat-user-pill">
          <p>{msg.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="avatar-chat-row avatar-chat-row--bot">
      <div className="avatar-chat-speech-card">
        <p>{renderFormattedText(msg.text)}</p>
        {msg.action && (
          <button
            type="button"
            className="avatar-chat-action-btn"
            onClick={() => onActionClick(msg.action)}
          >
            <span>{msg.action.label}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
      {msg.userPrompt && (
        <div className="avatar-chat-feedback" role="group" aria-label="Rate this response">
          <button
            type="button"
            className={`avatar-chat-fb-btn ${msg.feedback === 'up' ? 'is-active' : ''}`}
            onClick={() => onFeedback(msg.id, 'up')}
            aria-label="Helpful response"
            aria-pressed={msg.feedback === 'up'}
            title="Helpful"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 10v12" />
              <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
            </svg>
          </button>
          <button
            type="button"
            className={`avatar-chat-fb-btn ${msg.feedback === 'down' ? 'is-active is-down' : ''}`}
            onClick={() => onFeedback(msg.id, 'down')}
            aria-label="Not helpful response"
            aria-pressed={msg.feedback === 'down'}
            title="Not helpful"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 14V2" />
              <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
            </svg>
          </button>
          {msg.feedback === 'up' && <span className="avatar-chat-fb-note">Thanks!</span>}
          {msg.feedback === 'down' && (
            <button
              type="button"
              className="avatar-chat-fb-retry"
              onClick={() => onRegenerate(msg.id, msg.userPrompt, msg.text)}
            >
              Try another answer
            </button>
          )}
        </div>
      )}
    </div>
  );
});

const QuickPromptsStrip = memo(function QuickPromptsStrip({ prompts, disabled, onSelect }) {
  if (!prompts || prompts.length === 0) return null;
  return (
    <div className="avatar-chat-prompts-wrap">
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
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedSearchIdx, setSelectedSearchIdx] = useState(-1);
  const [isTyping, setIsTyping] = useState(false);
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [resetSpinCount, setResetSpinCount] = useState(0);
  const [isResetSpinning, setIsResetSpinning] = useState(false);
  const [typingStatus, setTypingStatus] = useState('Chat or search · Ctrl+K');

  const moverRef = useRef(null);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const wasOpenRef = useRef(false);
  const replyTimerRef = useRef(null);
  const speakTimerRef = useRef(null);
  const userTypingTimerRef = useRef(null);
  const resetSpinTimerRef = useRef(null);
  const lastBotTextRef = useRef('');
  const lastIntentIdRef = useRef(null);
  const initializedRef = useRef(false);
  const lastPokeTsRef = useRef(0);

  // Mutable 60fps spring-damped drag state (zero React re-renders while moving)
  const dragRef = useRef({
    active: false,
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    tilt: 0,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    minX: -600,
    maxX: 600,
    minY: -400,
    maxY: 400,
    rafId: 0,
    lastTs: 0,
  });

  const lenisCtx = useOptionalLenis();
  const navigate = useNavigate();
  const location = useLocation();

  // Live merged portfolio search matches while typing
  const searchMatches = useMemo(() => {
    const trimmed = inputValue.trim();
    if (trimmed.length < 2) return [];
    return searchPortfolio(trimmed, 3);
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

  const startDragLoop = useCallback(() => {
    const d = dragRef.current;
    if (d.rafId) return;
    d.lastTs = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - d.lastTs) / 1000, 0.05);
      d.lastTs = now;

      const prevX = d.x;
      const followSpeed = d.active ? 24 : 14;
      const ease = 1 - Math.exp(-followSpeed * dt);

      d.x += (d.targetX - d.x) * ease;
      d.y += (d.targetY - d.y) * ease;

      const vx = (d.x - prevX) / Math.max(dt, 0.008);
      const targetTilt = d.active ? clamp(vx * 0.0022, -2.2, 2.2) : 0;
      d.tilt += (targetTilt - d.tilt) * (1 - Math.exp(-14 * dt));

      if (moverRef.current) {
        moverRef.current.style.transform = `translate3d(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px, 0) rotate(${d.tilt.toFixed(2)}deg)`;
      }

      const settled =
        !d.active &&
        Math.abs(d.targetX - d.x) < 0.15 &&
        Math.abs(d.targetY - d.y) < 0.15 &&
        Math.abs(d.tilt) < 0.02;

      if (settled) {
        d.x = d.targetX;
        d.y = d.targetY;
        d.tilt = 0;
        if (moverRef.current) {
          moverRef.current.style.transform = `translate3d(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px, 0)`;
        }
        d.rafId = 0;
        return;
      }

      d.rafId = requestAnimationFrame(tick);
    };

    d.rafId = requestAnimationFrame(tick);
  }, []);

  const handleHeaderPointerDown = useCallback(
    (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target?.closest?.('button')) return;

      const mover = moverRef.current;
      if (!mover) return;

      const rect = mover.getBoundingClientRect();
      const d = dragRef.current;
      const baseLeft = rect.left - d.x;
      const baseTop = rect.top - d.y;

      d.minX = VIEWPORT_MARGIN - baseLeft;
      d.maxX = window.innerWidth - VIEWPORT_MARGIN - rect.width - baseLeft;
      d.minY = VIEWPORT_MARGIN - baseTop;
      d.maxY = window.innerHeight - VIEWPORT_MARGIN - rect.height - baseTop;

      d.active = true;
      d.startX = e.clientX;
      d.startY = e.clientY;
      d.originX = d.targetX;
      d.originY = d.targetY;

      setIsDragging(true);
      startDragLoop();
    },
    [startDragLoop]
  );

  const handleHeaderDoubleClick = useCallback(
    (e) => {
      if (e.target?.closest?.('button')) return;
      const d = dragRef.current;
      d.targetX = 0;
      d.targetY = 0;
      startDragLoop();
    },
    [startDragLoop]
  );

  useEffect(() => {
    if (!shouldRender) return undefined;

    const onPointerMove = (e) => {
      const d = dragRef.current;
      if (!d.active) return;
      const nextX = d.originX + (e.clientX - d.startX);
      const nextY = d.originY + (e.clientY - d.startY);
      d.targetX = clamp(nextX, d.minX, d.maxX);
      d.targetY = clamp(nextY, d.minY, d.maxY);
      startDragLoop();
    };

    const onPointerUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      setIsDragging(false);
      startDragLoop();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [shouldRender, startDragLoop]);

  useEffect(() => {
    if (shouldRender && moverRef.current) {
      const d = dragRef.current;
      moverRef.current.style.transform = `translate3d(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px, 0)`;
    }
  }, [shouldRender]);

  const triggerSpeakPulse = useCallback((durationMs = 1250) => {
    setIsSpeaking(true);
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    speakTimerRef.current = setTimeout(() => {
      setIsSpeaking(false);
    }, durationMs);
  }, []);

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
        raf2 = requestAnimationFrame(() => {
          setVisualState('open');
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    onChatStateChange?.({ phase: 'idle' });
    setIsUserTyping(false);

    if (!shouldRender) return undefined;

    if (reducedMotion) {
      setShouldRender(false);
      setVisualState('closing');
      return undefined;
    }

    setVisualState('closing');
    const exitTimer = setTimeout(() => {
      setShouldRender(false);
    }, EXIT_DURATION_MS);

    return () => clearTimeout(exitTimer);
  }, [isOpen, shouldRender, onChatStateChange]);

  // Seed initial funny greeting on first open
  useEffect(() => {
    if (!isOpen) return;
    if (!initializedRef.current) {
      const greeting = getInitialGreeting(openZone);
      const mood = greeting.mood || 'happy';
      lastBotTextRef.current = greeting.text;
      setMessages([
        {
          id: `bot-init-${Date.now()}`,
          sender: 'bot',
          text: greeting.text,
          mood,
        },
      ]);
      initializedRef.current = true;
      const speakMs = Math.min(2400, 950 + greeting.text.length * 14);
      triggerSpeakPulse(speakMs);
      onChatStateChange?.({ phase: 'answering', mood, textLength: greeting.text.length });
    }
  }, [isOpen, openZone, onChatStateChange, triggerSpeakPulse]);

  // React live inside the open bubble when the user pokes another part of the 2D avatar
  useEffect(() => {
    if (!isOpen || !pokeEvent || !initializedRef.current) return;
    if (pokeEvent.ts === lastPokeTsRef.current) return;
    lastPokeTsRef.current = pokeEvent.ts;

    const reaction = getLivePokeReaction(pokeEvent.zone, lastBotTextRef.current);
    const mood = reaction.mood || 'happy';
    lastBotTextRef.current = reaction.text;
    setMessages((prev) => [
      ...prev,
      {
        id: `bot-poke-${pokeEvent.ts}`,
        sender: 'bot',
        text: reaction.text,
        mood,
      },
    ]);
    const speakMs = Math.min(2200, 900 + reaction.text.length * 14);
    triggerSpeakPulse(speakMs);
    onAvatarReply?.(mood);
    onChatStateChange?.({ phase: 'answering', mood, textLength: reaction.text.length });
  }, [isOpen, pokeEvent, onAvatarReply, onChatStateChange, triggerSpeakPulse]);

  // Focus input + Escape & outside-click dismissal
  useEffect(() => {
    if (!isOpen) return undefined;

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 90);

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
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      if (userTypingTimerRef.current) clearTimeout(userTypingTimerRef.current);
      if (resetSpinTimerRef.current) clearTimeout(resetSpinTimerRef.current);
      if (dragRef.current.rafId) cancelAnimationFrame(dragRef.current.rafId);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !shouldRender) {
      wasOpenRef.current = false;
      return undefined;
    }

    const justOpened = !wasOpenRef.current;
    wasOpenRef.current = true;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const instant = justOpened || reducedMotion;

    const scrollToBottom = () => {
      const container = messagesContainerRef.current;
      if (!container) return;
      const targetTop = Math.max(0, container.scrollHeight - container.clientHeight);
      if (instant || typeof container.scrollTo !== 'function') {
        container.scrollTop = targetTop;
      } else {
        container.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    };

    // Wait two frames so newly mounted bubbles / resized suggestion trays finish layout
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      scrollToBottom();
      raf2 = requestAnimationFrame(scrollToBottom);
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [messages, isTyping, isOpen, shouldRender, searchMatches.length, relatedSuggestions.length]);

  const executePortfolioItem = useCallback(
    (item) => {
      setInputValue('');
      onClose();

      if (item.href) {
        if (item.href.startsWith('mailto:')) {
          openMail();
        } else {
          window.open(item.href, '_blank', 'noopener,noreferrer');
        }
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

  const handleInputChange = useCallback(
    (e) => {
      const nextVal = e.target.value;
      setInputValue(nextVal);

      if (userTypingTimerRef.current) clearTimeout(userTypingTimerRef.current);

      if (nextVal.trim().length > 0) {
        setIsUserTyping(true);
        onChatStateChange?.({ phase: 'listening', textLength: nextVal.length });
        userTypingTimerRef.current = setTimeout(() => {
          setIsUserTyping(false);
          onChatStateChange?.({ phase: 'idle' });
        }, 1200);
      } else {
        setIsUserTyping(false);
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
      setIsUserTyping(false);

      const userMsg = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInputValue('');
      setIsTyping(true);
      setTypingStatus(getTypingStatus());
      onChatStateChange?.({ phase: 'thinking' });

      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      const delayMs = 420 + Math.min(text.length * 8, 250);

      replyTimerRef.current = setTimeout(() => {
        const reply = generateAvatarReply(text, lastBotTextRef.current, {
          lastIntentId: lastIntentIdRef.current,
        });
        let action = reply.action;

        // If no explicit action from chat engine, attach top fuzzy search match when relevant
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
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'bot',
            text: reply.text,
            mood,
            action,
            userPrompt: text,
            feedback: null,
          },
        ]);
        setIsTyping(false);
        setTypingStatus('Chat or search · Ctrl+K');
        const speakMs = Math.min(2600, 1000 + reply.text.length * 14);
        triggerSpeakPulse(speakMs);
        onAvatarReply?.(mood);
        onChatStateChange?.({ phase: 'answering', mood, textLength: reply.text.length });
      }, delayMs);
    },
    [isTyping, onAvatarReply, onChatStateChange, triggerSpeakPulse]
  );

  const handleInputKeyDown = (e) => {
    if (!searchMatches.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSearchIdx((prev) => (prev + 1) % searchMatches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSearchIdx((prev) => (prev <= 0 ? searchMatches.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && selectedSearchIdx >= 0) {
      e.preventDefault();
      executePortfolioItem(searchMatches[selectedSearchIdx]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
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
  };

  const handleFeedback = useCallback(
    (msgId, rating) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, feedback: m.feedback === rating ? null : rating } : m
        )
      );
      if (rating === 'up') {
        onAvatarReply?.('happy');
      }
    },
    [onAvatarReply]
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
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? { ...m, text: alt.text, mood, action, feedback: null }
            : m
        )
      );
      triggerSpeakPulse(Math.min(2400, 950 + alt.text.length * 14));
      onAvatarReply?.(mood);
      onChatStateChange?.({ phase: 'answering', mood, textLength: alt.text.length });
    },
    [onAvatarReply, onChatStateChange, triggerSpeakPulse]
  );

  const handleReset = useCallback(() => {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    if (userTypingTimerRef.current) clearTimeout(userTypingTimerRef.current);
    setIsTyping(false);
    setIsUserTyping(false);
    setTypingStatus('Chat or search · Ctrl+K');
    if (resetSpinTimerRef.current) clearTimeout(resetSpinTimerRef.current);
    setResetSpinCount((c) => c + 1);
    setIsResetSpinning(true);
    resetSpinTimerRef.current = setTimeout(() => {
      setIsResetSpinning(false);
    }, 430);
    const greeting = getInitialGreeting('default');
    const mood = greeting.mood || 'happy';
    lastBotTextRef.current = greeting.text;
    lastIntentIdRef.current = null;
    setMessages([
      {
        id: `bot-reset-${Date.now()}`,
        sender: 'bot',
        text: greeting.text,
        mood,
      },
    ]);
    triggerSpeakPulse(1200);
    onChatStateChange?.({ phase: 'answering', mood, textLength: greeting.text.length });
    inputRef.current?.focus();
  }, [onChatStateChange, triggerSpeakPulse]);

  if (!shouldRender) return null;

  const subtitleText = isDragging
    ? 'Double-click header to recenter'
    : isTyping
      ? typingStatus
      : isUserTyping
        ? 'Watching you type...'
        : isSpeaking
          ? 'Speaking...'
          : 'Chat or search · Ctrl+K';

  const modalContent = (
    <div className="avatar-chat-stage">
      <div ref={moverRef} className="avatar-chat-mover">
        <div
          ref={dialogRef}
          className={`avatar-chat-dialog ${isDragging ? 'avatar-chat-dialog--dragging' : ''}`}
          data-state={visualState}
          role="dialog"
          aria-labelledby="avatar-chat-title"
        >
          <div className="avatar-chat-shell">
            {/* Compact Draggable Header */}
            <div
              className="avatar-chat-header"
              onPointerDown={handleHeaderPointerDown}
              onDoubleClick={handleHeaderDoubleClick}
              title="Drag to move · Double-click to reset position"
            >
              <span className="avatar-chat-grip" aria-hidden="true" />

              <div className="avatar-chat-identity">
                <div
                  className={`avatar-chat-wave ${isTyping || isSpeaking ? 'avatar-chat-wave--speaking' : ''}`}
                  aria-hidden="true"
                >
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="avatar-chat-meta">
                  <div className="avatar-chat-title-row">
                    <h2 id="avatar-chat-title" className="avatar-chat-title">
                      Bikash
                    </h2>
                  </div>
                  <p className="avatar-chat-status" aria-live="polite">
                    {subtitleText}
                  </p>
                </div>
              </div>

              <div
                className="avatar-chat-actions"
                onPointerDown={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="avatar-chat-icon-btn avatar-chat-icon-btn--reset"
                  onClick={handleReset}
                  aria-label="Reset conversation"
                  title="Start fresh"
                >
                  <svg
                    key={resetSpinCount}
                    className={isResetSpinning ? 'avatar-chat-reset-svg--spin' : undefined}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="avatar-chat-icon-btn avatar-chat-icon-btn--close"
                  onClick={onClose}
                  aria-label="Close chat dialog"
                  title="Close (Esc)"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Live Speech Feed */}
            <div ref={messagesContainerRef} className="avatar-chat-messages" data-lenis-prevent>
              {messages.map((msg) => (
                <ChatMessageItem
                  key={msg.id}
                  msg={msg}
                  onActionClick={executePortfolioItem}
                  onFeedback={handleFeedback}
                  onRegenerate={handleRegenerate}
                />
              ))}

              {isTyping && (
                <div className="avatar-chat-row avatar-chat-row--bot" aria-label="Avatar is typing">
                  <div className="avatar-chat-typing">
                    <div className="avatar-chat-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="avatar-chat-typing-label">{typingStatus}</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} className="avatar-chat-end" aria-hidden="true" />
            </div>

            {/* Merged Instant Search & Related Suggestions (shown only when typing related text) */}
            {searchMatches.length > 0 ? (
              <div className="avatar-chat-search-results" role="listbox" aria-label="Quick search results">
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

            {/* Compact Glass Pill Composer */}
            <div className="avatar-chat-composer">
              <form className="avatar-chat-form" onSubmit={handleSubmit}>
                <input
                  ref={inputRef}
                  type="text"
                  className="avatar-chat-input"
                  value={inputValue}
                  onChange={handleInputChange}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Chat or search site..."
                  aria-label="Message Bikash's avatar"
                  maxLength={240}
                  autoComplete="off"
                />
                <button
                  type="submit"
                  className="avatar-chat-send"
                  disabled={!inputValue.trim() || isTyping}
                  aria-label="Send message"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M3.4 20.4l17.45-7.48a1 1 0 0 0 0-1.84L3.4 3.6a.993.993 0 0 0-1.39.91L2 9.12c0 .5.37.93.87.99L14.5 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export default AvatarChatDialog;
