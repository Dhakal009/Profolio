import { useCallback, useEffect, useRef, useState } from 'react';
import ComicSpeechContent from './ComicSpeechContent';
import './interactive-avatar.css';

const AVATAR_DECK_STORAGE_KEY = 'avatar-quip-deck-v1';
const AVATAR_LAST_STORAGE_KEY = 'avatar-quip-last-v1';

const FIRST_OPEN_WELCOMES = [
  {
    text: "Welcome to my website! Yes, I drew a 2D version of myself just to stare at you. Scroll down to explore—or click me to chat.",
    mood: 'smug',
  },
  {
    text: "Oh look, a real human! Welcome to my website. Scroll down for the 3D project tunnel, or click me to chat if you're feeling brave.",
    mood: 'cheeky',
  },
  {
    text: "Welcome to my website! Try scrolling down to judge my work, use the bottom dock, or click me to chat. I promise I only roast gently.",
    mood: 'happy',
  },
];

const WELCOME_BACK_QUIPS = [
  {
    text: "Welcome back! Missed my face already? How can I help you—click to chat, or explore the 3D Projects & Resume in the dock.",
    mood: 'smug',
  },
  {
    text: "Oh, you're back! How can I help you? Click to chat—or go break the live demos in Projects, I dare you.",
    mood: 'cheeky',
  },
  {
    text: "Welcome back, scroll survivor! How can I help you? Click to chat and I'll teleport you straight to Skills, Projects, or Resume.",
    mood: 'happy',
  },
  {
    text: "Back at the top again? How can I help you—click to chat! Hint: press Ctrl+K anytime or try clicking my empty pockets.",
    mood: 'cheeky',
  },
  {
    text: "Welcome back! Still haven't checked out the 3D tunnel or booped my nose? Click to chat and tell me what you're hunting for.",
    mood: 'smug',
  },
];

const GREETINGS_AND_JOKES = [
  // Sarcastic explore hints
  { text: "Hint: scroll down for the 3D tunnel—way cooler than staring at my pixels.", mood: 'smug' },
  { text: "Click me to chat! Cheaper than therapy and faster than reading the page.", mood: 'cheeky' },
  { text: "Psst—press Ctrl+K or click me. I literally know where everything is hidden.", mood: 'cheeky' },
  { text: "There's a whole dock at the bottom, in case scrolling feels too 2015.", mood: 'smug' },
  { text: "Pro tip: the Projects section has live demos you can actually poke around in.", mood: 'happy' },
  { text: "Try dragging my head or booping my nose. Yes, real dev hours went into that.", mood: 'cheeky' },
  { text: "Click my pockets if you want a brutally honest financial update.", mood: 'tired' },
  { text: "Need the Resume or Skills fast? Click to chat—I'm basically a sarcastic GPS.", mood: 'smug' },

  // Friendly & sarcastic greetings
  { text: "Hey! Glad you're here—click to chat before I start talking to myself.", mood: 'happy' },
  { text: "Welcome in, grab a coffee! Or just click me for a bad dev joke.", mood: 'happy' },
  { text: "Hope your code compiles today! (No guarantees on Fridays.)", mood: 'cheeky' },
  { text: "May your builds always be green and your PRs uncontested.", mood: 'happy' },

  // Confident / smug dev humor
  { text: 'Scroll down, the good stuff is below!', mood: 'smug' },
  { text: 'It works on my machine! (Please do not check prod.)', mood: 'smug' },
  { text: 'Dockerized, caffeinated, and mildly sarcastic.', mood: 'smug' },
  { text: 'I speak fluent JS, YAML, and passive-aggressive commit messages.', mood: 'smug' },
  { text: 'Zero warnings. Well, if you ignore the console.', mood: 'smug' },
  { text: '60fps or I rewrite the whole component at 2 AM.', mood: 'smug' },
  { text: 'I center divs on the first try. Usually. Sometimes.', mood: 'smug' },
  { text: 'I wrote clean code once. Then the requirements changed.', mood: 'smug' },
  { text: 'Senior dev tip: delete the code, zero bugs guaranteed.', mood: 'smug' },
  { text: 'Trust me, I am an engineer. *quietly Googles CSS flexbox*', mood: 'smug' },

  // Relatable tired dev jokes
  { text: 'Dark mode saves lives. Light mode is a flashbang.', mood: 'tired' },
  { text: '404: Sleep not found. 200: Coffee found.', mood: 'tired' },
  { text: 'CSS: Centering Since Sunrise.', mood: 'tired' },
  { text: 'Debugging: being both the detective and the culprit.', mood: 'tired' },
  { text: 'Works in dev. Breaks in prod. Classic.', mood: 'tired' },
  { text: '99 little bugs in the code... patch one, 127 bugs in the code.', mood: 'tired' },
  { text: 'My favorite design pattern is pretending the deadline is next week.', mood: 'tired' },
  { text: 'Why did the dev go broke? Used up all his cache.', mood: 'tired' },
  { text: 'Cache invalidation stole my entire weekend.', mood: 'tired' },
  { text: 'npm install... time to brew a whole pot of coffee.', mood: 'tired' },

  // Cheeky & playful jokes
  { text: 'No bugs, only undocumented surprise features!', mood: 'cheeky' },
  { text: 'Git push --force and pray? Never! (Okay, once.)', mood: 'cheeky' },
  { text: 'I turned espresso into React components and bad puns.', mood: 'cheeky' },
  { text: 'sudo make me a sandwich. Still waiting.', mood: 'cheeky' },
  { text: 'There is no place like 127.0.0.1.', mood: 'cheeky' },
  { text: 'I only deploy on Fridays. Just kidding, I value my weekend!', mood: 'cheeky' },
  { text: "Don't click my pockets... seriously, it's embarrassing.", mood: 'cheeky' },
  { text: 'AI wrote the boilerplate, I brought the sarcasm.', mood: 'cheeky' },
  { text: "Knock knock. Who's there? Race condition!", mood: 'cheeky' },
];

const LINE_BY_TEXT = new Map(GREETINGS_AND_JOKES.map((item) => [item.text, item]));

function shuffleTexts(texts, avoidFirstText) {
  const arr = [...texts];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirstText && arr.length > 1 && arr[0] === avoidFirstText) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function readPersistedState() {
  try {
    const rawDeck = localStorage.getItem(AVATAR_DECK_STORAGE_KEY);
    const lastText = localStorage.getItem(AVATAR_LAST_STORAGE_KEY) || '';
    if (rawDeck) {
      const parsed = JSON.parse(rawDeck);
      if (Array.isArray(parsed)) {
        // Keep only texts that still exist in GREETINGS_AND_JOKES
        const valid = parsed.filter((t) => typeof t === 'string' && LINE_BY_TEXT.has(t));
        if (valid.length > 0) {
          return { deck: valid, lastText };
        }
      }
    }
    return {
      deck: shuffleTexts(GREETINGS_AND_JOKES.map((l) => l.text), lastText),
      lastText,
    };
  } catch {
    return {
      deck: shuffleTexts(GREETINGS_AND_JOKES.map((l) => l.text), ''),
      lastText: '',
    };
  }
}

function savePersistedState(deck, lastText) {
  try {
    localStorage.setItem(AVATAR_DECK_STORAGE_KEY, JSON.stringify(deck));
    if (lastText) {
      localStorage.setItem(AVATAR_LAST_STORAGE_KEY, lastText);
    }
  } catch {
    // Ignore storage errors in private/restricted browsers
  }
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function InteractiveAvatar2D() {
  const stageRef = useRef(null);
  const torsoRef = useRef(null);
  const leftCollarRef = useRef(null);
  const rightCollarRef = useRef(null);
  const leftPocketFlapRef = useRef(null);
  const rightPocketFlapRef = useRef(null);
  const armsRef = useRef(null);
  const rightForearmRef = useRef(null);
  const leftHandRef = useRef(null);
  const finger1Ref = useRef(null);
  const finger2Ref = useRef(null);
  const finger3Ref = useRef(null);
  const neckRef = useRef(null);
  const headRef = useRef(null);
  const backHairRef = useRef(null);
  const earsRef = useRef(null);
  const faceFeaturesRef = useRef(null);
  const eyesGroupRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const leftEyelidRef = useRef(null);
  const rightEyelidRef = useRef(null);
  const leftLowerLidRef = useRef(null);
  const rightLowerLidRef = useRef(null);
  const leftBrowRef = useRef(null);
  const rightBrowRef = useRef(null);
  const mustacheRef = useRef(null);
  const chinBeardRef = useRef(null);
  const mouthRef = useRef(null);
  const smirkRef = useRef(null);
  const sadMouthRef = useRef(null);
  const talkMouthRef = useRef(null);
  const yawnMouthRef = useRef(null);
  const cheekGlowRef = useRef(null);
  const inViewRef = useRef(true);
  const sunglassesRef = useRef(null);
  const lensShineLeftRef = useRef(null);
  const lensShineRightRef = useRef(null);
  const frontHairRef = useRef(null);
  const bangLeftRef = useRef(null);
  const bangRightRef = useRef(null);
  const dizzyHaloRef = useRef(null);
  const dizzyOrb1Ref = useRef(null);
  const dizzyOrb2Ref = useRef(null);

  const [sparkleBurst, setSparkleBurst] = useState(false);
  const [brokeFx, setBrokeFx] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isCharging, setIsCharging] = useState(false);
  const [hoverZone, setHoverZone] = useState('none'); // 'none' | 'face' | 'hair' | 'hand' | 'torso'
  const [quip, setQuip] = useState('');
  const [quipVisible, setQuipVisible] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatBubble, setChatBubble] = useState(null);
  const chatOpenRef = useRef(false);

  useEffect(() => {
    chatOpenRef.current = chatOpen;
  }, [chatOpen]);

  const lineDeckRef = useRef(null);
  const lastLineRef = useRef('');
  const hasScrolledAwayRef = useRef(false);
  const welcomeBackIdxRef = useRef(0);
  const lastReturnTsRef = useRef(0);
  const quipTimerRef = useRef(null);
  const autoGreetTimerRef = useRef(null);
  const reactionResetTimerRef = useRef(null);
  const sparkleTimerRef = useRef(null);
  const brokeTimerRef = useRef(null);
  const holdTimerRef = useRef(null);
  const comboRef = useRef({ count: 0, lastTs: 0 });
  const wiggleRef = useRef({ lastX: 0, lastDir: 0, flips: 0, lastFlipTs: 0, cooldownUntil: 0 });
  const dragRef = useRef({ active: false, moved: false, charged: false, startX: 0, startY: 0 });

  // Mutable animation state updated at 60fps without React re-renders
  const animRef = useRef({
    targetMx: 0,
    targetMy: 0,
    targetProximity: 0,
    mx: 0,
    my: 0,
    headMx: 0,
    headMy: 0,
    eyeMx: 0,
    eyeMy: 0,
    proximity: 0,
    faceHoverTarget: 0,
    faceHoverVal: 0,
    handHoverTarget: 0,
    handHoverVal: 0,
    hairHoverTarget: 0,
    hairHoverVal: 0,
    nodVal: 0,
    nodVel: 0,
    hairVal: 0,
    hairVel: 0,
    armVal: 0,
    armVel: 0,
    browTarget: 0,
    browVal: 0,
    hoverVal: 0,
    hoverTarget: 0,
    smileTarget: 0,
    smileVal: 0,
    blinkVal: 1,
    blinkTimer: 2.2,
    blinkPhase: 0,
    winkPhase: 0,
    winkVal: 1,
    talkRemaining: 0,
    talkOpen: 0,
    prevMx: 0,
    prevMy: 0,
    hairLagX: 0,
    hairLagY: 0,
    hairLagVx: 0,
    hairLagVy: 0,
    saccadeX: 0,
    saccadeY: 0,
    saccadeTargetX: 0,
    saccadeTargetY: 0,
    saccadeTimer: 1.6,
    doubleBlinkPending: false,
    dragX: 0,
    dragY: 0,
    dragVx: 0,
    dragVy: 0,
    dragTargetX: 0,
    dragTargetY: 0,
    shakeVal: 0,
    shakeVel: 0,
    dizzyRemaining: 0,
    dizzyVal: 0,
    dizzyPhase: 0,
    leftPocketVal: 0,
    leftPocketVel: 0,
    rightPocketVal: 0,
    rightPocketVel: 0,
    brokeTarget: 0,
    brokeVal: 0,
    smugTarget: 0,
    smugVal: 0,
    tiredTarget: 0,
    tiredVal: 0,
    cheekyTarget: 0,
    cheekyVal: 0,
    chatGazeTargetX: 0,
    chatGazeTargetY: 0,
    chatGazeX: 0,
    chatGazeY: 0,
    chatTiltTarget: 0,
    chatTiltVal: 0,
    yawnPhase: 0,
    yawnVal: 0,
    idleYawning: false,
    lastActiveTime: 0,
    time: 0,
  });

  useEffect(() => {
    const s = animRef.current;
    s.hoverTarget = hoverZone !== 'none' ? 1 : 0;
    s.faceHoverTarget = hoverZone === 'face' ? 1 : 0;
    s.handHoverTarget = hoverZone === 'hand' ? 1 : 0;
    s.hairHoverTarget = hoverZone === 'hair' ? 1 : 0;
  }, [hoverZone]);

  const markActive = useCallback(() => {
    const s = animRef.current;
    s.lastActiveTime = s.time;
    // Immediately wake up from continuous idle yawning when mouse moves or user clicks
    if (s.idleYawning) {
      s.idleYawning = false;
      s.yawnPhase = 0;
      if (lastLineRef.current === '*yawn*...') {
        setQuipVisible(false);
      }
    }
  }, []);

  const scheduleExpressionReset = useCallback((durationMs) => {
    if (reactionResetTimerRef.current) clearTimeout(reactionResetTimerRef.current);
    reactionResetTimerRef.current = setTimeout(() => {
      const s = animRef.current;
      s.smugTarget = 0;
      s.tiredTarget = 0;
      s.cheekyTarget = 0;
      s.browTarget = 0;
      s.smileTarget = 0;
      s.chatGazeTargetX = 0;
      s.chatGazeTargetY = 0;
      s.chatTiltTarget = 0;
    }, durationMs);
  }, []);

  const showNextQuip = useCallback(
    (customText, customMood) => {
      let text = customText;
      let mood = customMood || 'happy';

      if (!text) {
        if (!lineDeckRef.current || lineDeckRef.current.length === 0) {
          const restored = readPersistedState();
          if (lineDeckRef.current === null) {
            lineDeckRef.current = restored.deck;
            if (!lastLineRef.current && restored.lastText) {
              lastLineRef.current = restored.lastText;
            }
          } else {
            lineDeckRef.current = shuffleTexts(
              GREETINGS_AND_JOKES.map((l) => l.text),
              lastLineRef.current
            );
          }
        }
        const nextText = lineDeckRef.current.shift();
        const picked = LINE_BY_TEXT.get(nextText) || GREETINGS_AND_JOKES[0];
        text = picked.text;
        mood = picked.mood;
        savePersistedState(lineDeckRef.current, text);
      }
      lastLineRef.current = text;

      // Apply distinct facial expression for each text mood
      const s = animRef.current;
      s.smugTarget = mood === 'smug' ? 1 : 0;
      s.tiredTarget = mood === 'tired' ? 1 : 0;
      s.cheekyTarget = mood === 'cheeky' ? 1 : 0;
      if (mood === 'happy') {
        s.smileTarget = 1;
        s.browTarget = 0.5;
      } else if (mood === 'smug') {
        s.smileTarget = 0.9;
        s.browTarget = 0.3;
      } else if (mood === 'tired') {
        s.smileTarget = 0;
        s.browTarget = -0.35;
      } else if (mood === 'cheeky') {
        s.smileTarget = 1.15;
        s.browTarget = 0.95;
      }

      // Sync speaking mouth duration & bubble duration cleanly to phrase length
      const isYawn = mood === 'yawn';
      const talkSec = isYawn ? 0 : clamp(0.75 + text.length * 0.032, 0.9, 2.2);
      const bubbleMs = isYawn ? 2300 : clamp(Math.round(talkSec * 1000 + 2100), 3200, 6200);

      setQuip(text);
      setQuipVisible(true);
      s.talkRemaining = talkSec;
      if (!isYawn && mood !== 'broke') {
        scheduleExpressionReset(bubbleMs);
      }

      if (quipTimerRef.current) clearTimeout(quipTimerRef.current);
      if (!isYawn) {
        quipTimerRef.current = setTimeout(() => {
          setQuipVisible(false);
        }, bubbleMs);
      }

      // Reset the automatic chat bubble timer cleanly after this bubble finishes
      if (autoGreetTimerRef.current) clearTimeout(autoGreetTimerRef.current);
      if (!isYawn) {
        autoGreetTimerRef.current = setTimeout(() => {
          if (inViewRef.current && !document.hidden && !animRef.current.idleYawning && !chatOpenRef.current) {
            animRef.current.nodVel += 1.6;
            showNextQuip();
          } else {
            const retry = () => {
              if (inViewRef.current && !document.hidden && !animRef.current.idleYawning && !chatOpenRef.current) {
                animRef.current.nodVel += 1.6;
                showNextQuip();
              } else {
                autoGreetTimerRef.current = setTimeout(retry, 4000);
              }
            };
            autoGreetTimerRef.current = setTimeout(retry, 4000);
          }
        }, bubbleMs + 8500);
      }

      return bubbleMs;
    },
    [scheduleExpressionReset]
  );

  // Automatic sarcastic "Welcome to my website" greeting on first load
  useEffect(() => {
    autoGreetTimerRef.current = setTimeout(() => {
      if (!inViewRef.current || chatOpenRef.current) return;
      const welcome =
        FIRST_OPEN_WELCOMES[Math.floor(Math.random() * FIRST_OPEN_WELCOMES.length)];
      animRef.current.nodVel += 2.1;
      showNextQuip(welcome.text, welcome.mood);
    }, 1400);

    return () => {
      if (autoGreetTimerRef.current) clearTimeout(autoGreetTimerRef.current);
    };
  }, [showNextQuip]);

  const showNextQuipRef = useRef(showNextQuip);
  useEffect(() => {
    showNextQuipRef.current = showNextQuip;
  }, [showNextQuip]);

  const triggerSparkles = useCallback(() => {
    setSparkleBurst(false);
    requestAnimationFrame(() => {
      setSparkleBurst(true);
    });
    if (sparkleTimerRef.current) clearTimeout(sparkleTimerRef.current);
    sparkleTimerRef.current = setTimeout(() => setSparkleBurst(false), 850);
  }, []);

  // Track rapid 3-click combo easter egg
  const registerTapCombo = useCallback(() => {
    const now = performance.now();
    if (now - comboRef.current.lastTs < 950) {
      comboRef.current.count += 1;
    } else {
      comboRef.current.count = 1;
    }
    comboRef.current.lastTs = now;

    if (comboRef.current.count >= 3) {
      comboRef.current.count = 0;
      animRef.current.armVel += 5.2;
      animRef.current.nodVel += 3.5;
      animRef.current.winkPhase = 0.01;
      triggerSparkles();
      showNextQuip("Haha, hey! I'm here!");
      return true;
    }
    return false;
  }, [showNextQuip, triggerSparkles]);

  const openChatDialog = useCallback((zone = 'default') => {
    setQuipVisible(false);
    window.dispatchEvent(
      new CustomEvent('avatar-chat:open', { detail: { zone, fromAvatar: true } })
    );
  }, []);

  const handleChatStateChange = useCallback(
    ({ phase, mood = 'happy', textLength = 40, reply = null, statusText = '' } = {}) => {
      const s = animRef.current;

      if (phase === 'listening') {
        if (reactionResetTimerRef.current) clearTimeout(reactionResetTimerRef.current);
        s.brokeTarget = 0;
        s.smugTarget = 0;
        s.tiredTarget = 0;
        s.cheekyTarget = 0;
        s.browTarget = 0.62;
        s.smileTarget = 0.62;
        s.chatGazeTargetX = 2.4;
        s.chatGazeTargetY = 0.5;
        s.chatTiltTarget = 2.6;
        if (Math.abs(s.nodVel) < 1.2) {
          s.nodVel += 0.45;
        }
        return;
      }

      if (phase === 'thinking') {
        if (reactionResetTimerRef.current) clearTimeout(reactionResetTimerRef.current);
        if (quipTimerRef.current) clearTimeout(quipTimerRef.current);
        setQuipVisible(false);
        setChatBubble({ type: 'thinking', statusText: statusText || 'Thinking...' });
        s.brokeTarget = 0;
        s.tiredTarget = 0;
        s.cheekyTarget = 0;
        s.smugTarget = 0.9;
        s.browTarget = 0.5;
        s.smileTarget = 0.25;
        s.chatGazeTargetX = 2.1;
        s.chatGazeTargetY = -2.2;
        s.chatTiltTarget = -2.8;
        s.shakeVel += 1.4;
        return;
      }

      if (phase === 'answering') {
        if (quipTimerRef.current) clearTimeout(quipTimerRef.current);
        setQuipVisible(false);
        if (reply && reply.text) {
          setChatBubble({ type: 'reply', ...reply });
        }
        s.brokeTarget = 0;
        s.chatGazeTargetX = 1.4;
        s.chatGazeTargetY = 0;
        s.chatTiltTarget = 0;
        s.nodVel += 2.3;
        const talkSec = clamp(1.0 + textLength * 0.016, 1.15, 2.7);
        s.talkRemaining = talkSec;
        s.smugTarget = mood === 'smug' ? 1 : 0;
        s.tiredTarget = mood === 'tired' ? 1 : 0;
        s.cheekyTarget = mood === 'cheeky' ? 1 : 0;
        if (mood === 'cheeky') {
          s.winkPhase = 0.01;
          s.browTarget = 0.92;
          s.smileTarget = 1.15;
          triggerSparkles();
        } else if (mood === 'smug') {
          s.browTarget = 0.4;
          s.smileTarget = 0.9;
        } else if (mood === 'tired') {
          s.browTarget = -0.35;
          s.smileTarget = 0;
        } else {
          s.browTarget = 0.55;
          s.smileTarget = 1.05;
        }
        scheduleExpressionReset(Math.round(talkSec * 1000 + 650));
        return;
      }

      if (phase === 'feedback' && reply) {
        setChatBubble((prev) =>
          prev && prev.type === 'reply' && prev.id === reply.id
            ? { ...prev, feedback: reply.feedback }
            : prev
        );
        if (reply.feedback === 'up') {
          s.smileTarget = 1.15;
          s.browTarget = 0.7;
          s.nodVel += 2.2;
          triggerSparkles();
          scheduleExpressionReset(1400);
        } else if (reply.feedback === 'down') {
          s.tiredTarget = 1;
          s.smileTarget = 0;
          s.browTarget = -0.4;
          s.shakeVel += 3.2;
          scheduleExpressionReset(1400);
        }
        return;
      }

      // 'idle'
      if (!chatOpenRef.current) {
        setChatBubble(null);
      }
      s.chatGazeTargetX = 0;
      s.chatGazeTargetY = 0;
      s.chatTiltTarget = 0;
      s.smugTarget = 0;
      s.tiredTarget = 0;
      s.cheekyTarget = 0;
      s.browTarget = 0;
      s.smileTarget = 0;
    },
    [scheduleExpressionReset, triggerSparkles]
  );

  const handleComicAction = useCallback((action) => {
    window.dispatchEvent(new CustomEvent('avatar-chat:action', { detail: action }));
  }, []);

  const handleComicFeedback = useCallback((id, rating) => {
    window.dispatchEvent(new CustomEvent('avatar-chat:feedback', { detail: { id, rating } }));
  }, []);

  const handleComicRegenerate = useCallback((id, userPrompt, previousText) => {
    window.dispatchEvent(
      new CustomEvent('avatar-chat:regenerate', { detail: { id, userPrompt, previousText } })
    );
  }, []);

  // Sync live 2D facial expressions & comic reply bubble with the global AvatarChatDialog
  useEffect(() => {
    const onChatState = (e) => {
      handleChatStateChange(e.detail || { phase: 'idle' });
    };
    const onChatVisibility = (e) => {
      const open = Boolean(e.detail?.open);
      setChatOpen(open);
      if (open) {
        setQuipVisible(false);
      } else {
        setChatBubble(null);
      }
    };

    window.addEventListener('avatar-chat:state', onChatState);
    window.addEventListener('avatar-chat:visibility', onChatVisibility);
    return () => {
      window.removeEventListener('avatar-chat:state', onChatState);
      window.removeEventListener('avatar-chat:visibility', onChatVisibility);
    };
  }, [handleChatStateChange]);

  const handleFaceClick = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (dragRef.current.moved || dragRef.current.charged) return;
      if (registerTapCombo()) return;
      animRef.current.brokeTarget = 0;
      setBrokeFx(false);
      animRef.current.nodVel += 1.8;
      animRef.current.smileTarget = 1;
      scheduleExpressionReset(1400);
      openChatDialog('face');
    },
    [openChatDialog, registerTapCombo, scheduleExpressionReset]
  );

  const handleEarClick = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (dragRef.current.moved || dragRef.current.charged) return;
      animRef.current.brokeTarget = 0;
      setBrokeFx(false);
      animRef.current.shakeVel += 12.5;
      animRef.current.browTarget = 0.9;
      animRef.current.smileTarget = 1;
      scheduleExpressionReset(1400);
      openChatDialog('ear');
    },
    [openChatDialog, scheduleExpressionReset]
  );

  const handleNoseBoop = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (dragRef.current.moved || dragRef.current.charged) return;
      animRef.current.brokeTarget = 0;
      setBrokeFx(false);
      animRef.current.nodVel -= 4.2;
      animRef.current.browTarget = 1;
      animRef.current.smileTarget = 1;
      triggerSparkles();
      scheduleExpressionReset(1400);
      openChatDialog('nose');
    },
    [openChatDialog, scheduleExpressionReset, triggerSparkles]
  );

  const handleContextMenu = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      animRef.current.brokeTarget = 0;
      setBrokeFx(false);
      animRef.current.armVel += 4.5;
      animRef.current.nodVel += 2.6;
      triggerSparkles();
      const ms = showNextQuip();
      scheduleExpressionReset(ms);
    },
    [scheduleExpressionReset, showNextQuip, triggerSparkles]
  );

  const handlePocketClick = useCallback(
    (side) => (e) => {
      e?.stopPropagation?.();
      if (dragRef.current.moved || dragRef.current.charged) return;
      if (side === 'left') {
        animRef.current.leftPocketVel += 11;
      } else {
        animRef.current.rightPocketVel += 11;
      }
      setBrokeFx(false);
      requestAnimationFrame(() => setBrokeFx(true));
      animRef.current.brokeTarget = 1;
      animRef.current.smileTarget = 0;
      animRef.current.nodVel += 2.6;
      if (brokeTimerRef.current) clearTimeout(brokeTimerRef.current);
      brokeTimerRef.current = setTimeout(() => {
        animRef.current.brokeTarget = 0;
        setBrokeFx(false);
      }, 2200);
      openChatDialog('pocket');
    },
    [openChatDialog]
  );

  const handleDoubleClick = useCallback(
    (e) => {
      e?.stopPropagation?.();
      animRef.current.brokeTarget = 0;
      setBrokeFx(false);
      animRef.current.armVel += 5.8;
      animRef.current.nodVel += 3.4;
      animRef.current.winkPhase = 0.01;
      animRef.current.smileTarget = 1;
      triggerSparkles();
      scheduleExpressionReset(1400);
      openChatDialog('face');
    },
    [openChatDialog, scheduleExpressionReset, triggerSparkles]
  );

  const handleHairClick = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (dragRef.current.moved || dragRef.current.charged) return;
      if (registerTapCombo()) return;
      animRef.current.nodVel += 2.2;
      animRef.current.browTarget = 0.9;
      animRef.current.smileTarget = 1;
      scheduleExpressionReset(1000);
      openChatDialog('hair');
    },
    [openChatDialog, registerTapCombo, scheduleExpressionReset]
  );

  const handleHandClick = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (dragRef.current.moved || dragRef.current.charged) return;
      if (registerTapCombo()) return;
      animRef.current.brokeTarget = 0;
      setBrokeFx(false);
      animRef.current.armVel += 4.2;
      animRef.current.nodVel += 2.4;
      animRef.current.smileTarget = 1;
      animRef.current.winkPhase = 0.01;
      scheduleExpressionReset(1400);
      openChatDialog('hand');
    },
    [openChatDialog, registerTapCombo, scheduleExpressionReset]
  );

  const handleTorsoClick = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (dragRef.current.moved || dragRef.current.charged) return;
      if (registerTapCombo()) return;
      animRef.current.brokeTarget = 0;
      setBrokeFx(false);
      animRef.current.nodVel += 3.2;
      animRef.current.armVel += 4.4;
      animRef.current.smileTarget = 1;
      scheduleExpressionReset(1400);
      openChatDialog('torso');
    },
    [openChatDialog, registerTapCombo, scheduleExpressionReset]
  );

  // Elastic drag-tilt + long-press power-up charge on mouse / touch
  const handlePointerDown = useCallback((e) => {
    markActive();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = {
      active: true,
      moved: false,
      charged: false,
      startX: e.clientX,
      startY: e.clientY,
    };
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      if (dragRef.current.active && !dragRef.current.moved) {
        dragRef.current.charged = true;
        setIsCharging(true);
        animRef.current.armVel += 5;
        animRef.current.browTarget = 1;
      }
    }, 480);
  }, [markActive]);

  useEffect(() => {
    const onWindowPointerMove = (e) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (!dragRef.current.moved && Math.hypot(dx, dy) > 8) {
        dragRef.current.moved = true;
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
        setIsCharging(false);
        setIsDragging(true);
          animRef.current.browTarget = 0.85;
      }
      if (dragRef.current.moved) {
        animRef.current.dragTargetX = clamp(dx * 0.24, -36, 36);
        animRef.current.dragTargetY = clamp(dy * 0.16, -18, 22);
      }
    };

    const onWindowPointerUp = () => {
      if (!dragRef.current.active) return;
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      const wasDragged = dragRef.current.moved;
      const wasCharged = dragRef.current.charged;
      dragRef.current.active = false;
      setIsDragging(false);
      setIsCharging(false);
      animRef.current.dragTargetX = 0;
      animRef.current.dragTargetY = 0;
      if (wasCharged) {
        animRef.current.armVel += 6.5;
        animRef.current.nodVel += 3.2;
        animRef.current.smileTarget = 1;
        triggerSparkles();
        showNextQuip('Full stack power! Ready!');
        setTimeout(() => {
          dragRef.current.charged = false;
          animRef.current.browTarget = 0;
          animRef.current.smileTarget = 0;
        }, 120);
      } else if (wasDragged) {
        animRef.current.nodVel += 2.2;
        animRef.current.smileTarget = 1;
        showNextQuip('Haha, hey there!');
        setTimeout(() => {
          dragRef.current.moved = false;
          animRef.current.browTarget = 0;
          animRef.current.smileTarget = 0;
        }, 120);
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
  }, [showNextQuip, triggerSparkles]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleFaceClick();
      }
    },
    [handleFaceClick]
  );

  useEffect(() => {
    return () => {
      if (quipTimerRef.current) clearTimeout(quipTimerRef.current);
      if (reactionResetTimerRef.current) clearTimeout(reactionResetTimerRef.current);
      if (sparkleTimerRef.current) clearTimeout(sparkleTimerRef.current);
      if (brokeTimerRef.current) clearTimeout(brokeTimerRef.current);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;

    const stackSection = stageEl.closest('.stack-section');
    let stackActive = stackSection ? stackSection.dataset.stackActive !== 'false' : true;
    let inView = true;
    let rafId = 0;
    let lastTs = performance.now();
    let lastDrawTs = 0;
    let lastInteractTs = performance.now();

    // Skip redundant SVG DOM attribute writes when values haven't changed since last frame
    const attrCache = new WeakMap();
    const setAttr = (el, attr, val) => {
      if (!el) return;
      let map = attrCache.get(el);
      if (!map) {
        map = Object.create(null);
        attrCache.set(el, map);
      }
      if (map[attr] === val) return;
      map[attr] = val;
      el.setAttribute(attr, val);
    };

    const applyTransforms = (s) => {
      // Organic multi-harmonic breathing (natural inhale/exhale asymmetry + subtle occasional deep sigh)
      const breathPhase = s.time * 1.18;
      const sighEnvelope = reducedMotion
        ? 0
        : Math.pow(Math.max(0, Math.sin(s.time * 0.21 - 0.7)), 6) * 0.55;
      const rawBreath = (Math.sin(breathPhase - Math.sin(breathPhase) * 0.22) + 1) * 0.5;
      const breath = reducedMotion ? 0 : (Math.pow(rawBreath, 1.3) * 2 - 1) * (1 + sighEnvelope);
      const rawBreathLag = (Math.sin(breathPhase - 0.42 - Math.sin(breathPhase - 0.42) * 0.22) + 1) * 0.5;
      const breathLag = reducedMotion ? 0 : (Math.pow(rawBreathLag, 1.3) * 2 - 1) * (1 + sighEnvelope);

      // Subtle living weight-shift & posture micro-sway (multi-frequency so it never loops mechanically)
      const microSway = reducedMotion
        ? 0
        : Math.sin(s.time * 0.48) * 0.52 +
          Math.sin(s.time * 0.91 + 1.3) * 0.22 +
          Math.sin(s.time * 1.63 + 2.7) * 0.08;
      const idleTilt = reducedMotion
        ? 0
        : Math.sin(s.time * 0.37 + 0.8) * 0.85 + Math.sin(s.time * 0.79 + 2.1) * 0.35;

      // 1. Torso: organic breathing + weighted pointer lean + subtle posture shift
      if (torsoRef.current) {
        const tx = s.mx * 5.8 + s.dragX * 0.48 + microSway * 1.1;
        const ty = s.my * 2.6 - breath * 2.1 - s.hoverVal * 1.6 + s.dragY * 0.36 + s.brokeVal * 5.0;
        const rot = s.mx * 1.8 + s.dragX * 0.24 + microSway * 0.55 - s.brokeVal * 1.0;
        const chestScaleX = 1 + breath * 0.0048 - s.brokeVal * 0.008;
        const chestScaleY = 1 + breath * 0.0034 - s.brokeVal * 0.006;
        torsoRef.current.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) translate(280 560) rotate(${rot.toFixed(2)}) scale(${chestScaleX.toFixed(4)}, ${chestScaleY.toFixed(4)}) translate(-280 -560)`
        );
      }

      // 1b. Structured jacket lapels (very subtle settle) + interactive pocket flap pops
      if (leftCollarRef.current) {
        const lcRot = -(breathLag * 0.35 + s.armVal * 0.8);
        leftCollarRef.current.setAttribute('transform', `rotate(${lcRot.toFixed(2)} 216 330)`);
      }
      if (rightCollarRef.current) {
        const rcRot = breathLag * 0.35 + s.armVal * 0.8;
        rightCollarRef.current.setAttribute('transform', `rotate(${rcRot.toFixed(2)} 344 330)`);
      }
      if (leftPocketFlapRef.current) {
        const lpScaleY = clamp(1 - s.leftPocketVal * 0.45, 0.45, 1.1);
        setAttr(
          leftPocketFlapRef.current,
          'transform',
          `translate(173 454) scale(1, ${lpScaleY.toFixed(3)}) translate(-173 -454)`
        );
      }
      if (rightPocketFlapRef.current) {
        const rpScaleY = clamp(1 - s.rightPocketVal * 0.45, 0.45, 1.1);
        setAttr(
          rightPocketFlapRef.current,
          'transform',
          `translate(387 454) scale(1, ${rpScaleY.toFixed(3)}) translate(-387 -454)`
        );
      }

      // 2. Crossed arms: soft breathing lift + understated click flex
      if (armsRef.current) {
        const ax = s.mx * 1.8;
        const ay = s.my * 1.0 - breathLag * 1.1 - s.armVal * 3.2;
        const aScale = 1 + s.armVal * 0.009;
        armsRef.current.setAttribute(
          'transform',
          `translate(${ax.toFixed(2)}, ${ay.toFixed(2)}) translate(280 540) scale(${aScale.toFixed(4)}) translate(-280 -540)`
        );
      }

      // 2b. Right forearm subtle breathing settle
      if (rightForearmRef.current) {
        const rfY = -breathLag * 0.55 - s.armVal * 0.9;
        const rfRot = breathLag * 0.25;
        rightForearmRef.current.setAttribute(
          'transform',
          `translate(0, ${rfY.toFixed(2)}) rotate(${rfRot.toFixed(2)} 190 554)`
        );
      }

      // 2c. Resting crossed-arm hand + relaxed sequential finger tap
      if (leftHandRef.current) {
        const lhX = s.mx * 0.85;
        const lhY = -breathLag * 0.65 - s.handHoverVal * 0.9;
        leftHandRef.current.setAttribute(
          'transform',
          `translate(${lhX.toFixed(2)}, ${lhY.toFixed(2)})`
        );
      }

      // Gentle human finger tap wave (active subtly at rest, slightly livelier on hand hover)
      const tapEnvelope = reducedMotion
        ? 0
        : Math.max(
            s.handHoverVal * 0.95,
            Math.pow(Math.max(0, Math.sin(s.time * 0.52)), 4) * 0.62
          );
      const tapFreq = s.time * 5.4;
      if (finger1Ref.current) {
        const f1 = Math.pow(Math.max(0, Math.sin(tapFreq)), 2) * tapEnvelope;
        finger1Ref.current.setAttribute(
          'transform',
          f1 > 0.01 ? `rotate(${(-f1 * 3.4).toFixed(2)} 413 488)` : ''
        );
      }
      if (finger2Ref.current) {
        const f2 = Math.pow(Math.max(0, Math.sin(tapFreq - 0.7)), 2) * tapEnvelope;
        finger2Ref.current.setAttribute(
          'transform',
          f2 > 0.01 ? `rotate(${(-f2 * 2.8).toFixed(2)} 415 508)` : ''
        );
      }
      if (finger3Ref.current) {
        const f3 = Math.pow(Math.max(0, Math.sin(tapFreq - 1.4)), 2) * tapEnvelope;
        finger3Ref.current.setAttribute(
          'transform',
          f3 > 0.01 ? `rotate(${(-f3 * 2.2).toFixed(2)} 414 529)` : ''
        );
      }

      // 3. Neck (child of torso — natural pivot at collar 280, 358)
      if (neckRef.current) {
        const neckRot = clamp(s.headMx * 2.1 + s.dragX * 0.1 + s.shakeVal * 0.95 + idleTilt * 0.35, -8.5, 8.5);
        neckRef.current.setAttribute('transform', `rotate(${neckRot.toFixed(2)} 280 358)`);
      }

      // 4. Head group (weighted 3-tier follow with expressive 2.5D turn & organic idle tilt)
      if (headRef.current) {
        const talkBob = s.talkOpen * 0.85;
        const talkTilt = s.talkOpen * Math.sin(s.time * 3.6) * 1.1;
        const winkTilt = (1 - s.winkVal) * -1.8;
        const hx = clamp(s.headMx * 3.2 + s.shakeVal * 1.7 + microSway * 0.4, -5.5, 5.5);
        const hy = clamp(
          s.headMy * 2.4 +
            s.nodVal * 2.9 +
            talkBob -
            breathLag * 0.45 -
            s.hoverVal * 0.9 +
            s.brokeVal * 3.6 +
            s.tiredVal * 1.5,
          -6.5,
          7.2
        );
        const dizzySway = reducedMotion ? 0 : Math.sin(s.dizzyPhase * 0.5) * 2.0 * s.dizzyVal;
        const hRot = clamp(
          s.headMx * 5.6 -
            s.headMx * s.headMy * 1.1 +
            s.dragX * 0.12 +
            s.shakeVal * 3.2 +
            s.nodVal * 2.1 +
            winkTilt +
            talkTilt -
            s.brokeVal * 3.4 +
            s.tiredVal * 2.0 -
            s.smugVal * 1.5 +
            s.cheekyVal * 1.6 +
            s.chatTiltVal +
            dizzySway +
            idleTilt +
            microSway * 0.55,
          -12,
          12
        );
        headRef.current.setAttribute(
          'transform',
          `translate(${hx.toFixed(2)}, ${hy.toFixed(2)}) rotate(${hRot.toFixed(2)} 280 246)`
        );
      }

      // 4b. Secondary hair follow-through & overlapping 2.5D depth
      if (backHairRef.current) {
        const bhx = -s.headMx * 3.0 + s.hairLagX * 3.6;
        const bhy = -s.headMy * 1.5 + s.hairLagY * 2.2;
        backHairRef.current.setAttribute(
          'transform',
          `translate(${bhx.toFixed(2)}, ${bhy.toFixed(2)})`
        );
      }
      if (frontHairRef.current) {
        const fhx = s.headMx * 2.1 + s.hairLagX * 5.2;
        const fhy = s.headMy * 1.1 + s.hairLagY * 3.0 - s.hairVal * 2.2 - s.hairHoverVal * 1.1;
        const fhRot = clamp(s.headMx * 0.9 + s.hairLagX * 4.2 + s.hairVal * 3.2, -6.5, 6.5);
        frontHairRef.current.setAttribute(
          'transform',
          `translate(${fhx.toFixed(2)}, ${fhy.toFixed(2)}) rotate(${fhRot.toFixed(2)} 280 96)`
        );
      }
      const hairBreeze = reducedMotion ? 0 : Math.sin(s.time * 1.55) * 0.75 + Math.sin(s.time * 2.7 + 1.1) * 0.3;
      if (bangLeftRef.current) {
        const blRot = clamp(s.hairLagX * 7.2 + s.hairVal * 5.2 + hairBreeze, -8.5, 8.5);
        bangLeftRef.current.setAttribute('transform', `rotate(${blRot.toFixed(2)} 256 96)`);
      }
      if (bangRightRef.current) {
        const brRot = clamp(s.hairLagX * 6.8 - s.hairVal * 4.8 - hairBreeze * 0.85, -8.5, 8.5);
        bangRightRef.current.setAttribute('transform', `rotate(${brRot.toFixed(2)} 292 94)`);
      }

      // 5. Ears counter-parallax for convincing 2.5D head turn
      if (earsRef.current) {
        const ex = -s.headMx * 3.8;
        const ey = -s.headMy * 1.5;
        earsRef.current.setAttribute('transform', `translate(${ex.toFixed(2)}, ${ey.toFixed(2)})`);
      }

      // 6. Facial features 2.5D parallax (expressive turn while staying cleanly framed in jawline)
      if (faceFeaturesRef.current) {
        const fx = s.headMx * 7.6;
        const fy = s.headMy * 4.3;
        faceFeaturesRef.current.setAttribute('transform', `translate(${fx.toFixed(2)}, ${fy.toFixed(2)})`);
      }

      // 7. Eyes lead the head with crisp gaze tracking, close-focus convergence & pupil dilation
      const normalPx = clamp(s.eyeMx * 6.4 + s.saccadeX + s.chatGazeX, -6.5, 6.5);
      const normalPy = clamp(s.eyeMy * 3.8 + s.saccadeY + s.chatGazeY, -3.9, 3.9);
      const converge = s.faceHoverVal * 0.5 + s.proximity * 0.55 + s.hoverVal * 0.14;
      const pupilScale = clamp(
        1 + s.faceHoverVal * 0.05 + s.proximity * 0.035 + s.smileVal * 0.025 + s.hoverVal * 0.015,
        0.96,
        1.09
      );
      const dv = reducedMotion ? 0 : s.dizzyVal;
      const rollX = Math.cos(s.dizzyPhase) * 4.2;
      const rollY = Math.sin(s.dizzyPhase) * 2.6;
      if (leftPupilRef.current) {
        const lpx = clamp(normalPx + converge, -6.5, 6.5) * (1 - dv) + rollX * dv;
        const lpy = normalPy * (1 - dv) + rollY * dv;
        leftPupilRef.current.setAttribute(
          'transform',
          `translate(${lpx.toFixed(2)}, ${lpy.toFixed(2)}) translate(244 173) scale(${pupilScale.toFixed(3)}) translate(-244 -173)`
        );
      }
      if (rightPupilRef.current) {
        const rpx = clamp(normalPx - converge, -6.5, 6.5) * (1 - dv) + rollX * dv;
        const rpy = normalPy * (1 - dv) + rollY * dv;
        rightPupilRef.current.setAttribute(
          'transform',
          `translate(${rpx.toFixed(2)}, ${rpy.toFixed(2)}) translate(316 173) scale(${pupilScale.toFixed(3)}) translate(-316 -173)`
        );
      }

      // 7b. Minimal orbiting dizzy halo above the head
      if (dizzyHaloRef.current) {
        setAttr(dizzyHaloRef.current, 'opacity', dv.toFixed(3));
        const haloLift = (1 - dv) * 6;
        setAttr(dizzyHaloRef.current, 'transform', `translate(0, ${haloLift.toFixed(2)})`);
      }
      if (dv > 0.005) {
        const orbs = [
          { ref: dizzyOrb1Ref.current, offset: 0 },
          { ref: dizzyOrb2Ref.current, offset: Math.PI },
        ];
        for (let i = 0; i < orbs.length; i += 1) {
          const { ref, offset } = orbs[i];
          if (!ref) continue;
          const a = s.dizzyPhase * 0.85 + offset;
          const ox = 280 + Math.cos(a) * 40;
          const oy = 22 + Math.sin(a) * 9;
          const depthScale = 0.82 + 0.28 * ((Math.sin(a) + 1) * 0.5);
          ref.setAttribute(
            'transform',
            `translate(${ox.toFixed(2)}, ${oy.toFixed(2)}) scale(${depthScale.toFixed(3)})`
          );
        }
      }

      // Upper eyelids: natural blink + subtle downward gaze follow + tired droop + wink
      if (leftEyelidRef.current && rightEyelidRef.current) {
        const gazeFollow = clamp(s.eyeMy * 0.12, 0, 0.12);
        const baseSleepy = Math.max(s.tiredVal * 0.32, gazeFollow);
        const leftClosed = clamp(Math.max(1 - s.blinkVal, baseSleepy), 0, 1);
        const rightClosed = clamp(Math.max(1 - s.blinkVal, 1 - s.winkVal, baseSleepy), 0, 1);
        const leftY = -27 + leftClosed * 27;
        const rightY = -27 + rightClosed * 27;
        setAttr(leftEyelidRef.current, 'transform', `translate(0, ${leftY.toFixed(2)})`);
        setAttr(rightEyelidRef.current, 'transform', `translate(0, ${rightY.toFixed(2)})`);
      }

      // Lower eyelids: gentle Duchenne smile warmth & wink squint
      if (leftLowerLidRef.current && rightLowerLidRef.current) {
        const baseLower = clamp(s.smileVal * 0.16 + s.cheekyVal * 0.15 + s.faceHoverVal * 0.08, 0, 0.4);
        const rightLower = clamp(Math.max(baseLower, (1 - s.winkVal) * 0.45), 0, 0.5);
        setAttr(leftLowerLidRef.current, 'transform', `translate(0, ${(-baseLower * 8.0).toFixed(2)})`);
        setAttr(rightLowerLidRef.current, 'transform', `translate(0, ${(-rightLower * 8.0).toFixed(2)})`);
      }

      // 8. Clean, natural eyebrows (subtle gaze & expression lift without exaggeration)
      const lookBrow = clamp(-s.eyeMy * 1.6, -1.2, 2.0);
      const blinkDip = (1 - s.blinkVal) * 1.1;
      const talkBrow = s.talkOpen * 1.3;
      if (leftBrowRef.current) {
        const lbY =
          -(s.browVal * 3.2 + s.hoverVal * 0.9 + s.faceHoverVal * 1.2 + lookBrow + talkBrow + s.cheekyVal * 1.8) +
          blinkDip -
          s.brokeVal * 1.8 +
          s.tiredVal * 2.0;
        const lbRot = -s.brokeVal * 10 - s.smugVal * 3.0 - s.tiredVal * 3.2;
        leftBrowRef.current.setAttribute(
          'transform',
          `translate(0, ${lbY.toFixed(2)}) rotate(${lbRot.toFixed(2)} 240 152)`
        );
      }
      if (rightBrowRef.current) {
        const winkDip = (1 - s.winkVal) * 1.8;
        const rbY =
          -(
            s.browVal * 3.8 +
            s.hoverVal * 1.1 +
            s.faceHoverVal * 1.8 +
            lookBrow +
            talkBrow +
            s.smugVal * 2.4 +
            s.cheekyVal * 2.0
          ) +
          blinkDip +
          winkDip -
          s.brokeVal * 1.8 +
          s.tiredVal * 2.0;
        const rbRot =
          s.faceHoverVal * 1.8 +
          (1 - s.winkVal) * -4.2 +
          s.brokeVal * 10 +
          s.smugVal * 4.2 +
          s.tiredVal * 3.2;
        rightBrowRef.current.setAttribute(
          'transform',
          `translate(0, ${rbY.toFixed(2)}) rotate(${rbRot.toFixed(2)} 320 152)`
        );
      }

      // 9. Natural smile, subtle speaking mouth & broke frown
      if (mustacheRef.current) {
        const mY = -s.talkOpen * 0.4 + s.brokeVal * 0.6;
        mustacheRef.current.setAttribute('transform', `translate(0, ${mY.toFixed(2)})`);
      }
      if (chinBeardRef.current) {
        const cbY = s.talkOpen * 1.2;
        chinBeardRef.current.setAttribute('transform', `translate(0, ${cbY.toFixed(2)})`);
      }
      if (mouthRef.current) {
        const smileAmt = clamp(
          (s.smileVal + s.hoverVal * 0.3 + s.faceHoverVal * 0.25 + s.cheekyVal * 0.2) * (1 - s.brokeVal),
          0,
          1.1
        );
        const smileScaleX = 1 + smileAmt * 0.055;
        const smileScaleY = 1 + smileAmt * 0.04;
        const smileY = -smileAmt * 1.1 + s.brokeVal * 1.0;
        const smileRot = -(smileAmt * 1.8 + s.smugVal * 1.6) * (1 - s.talkOpen * 0.7);
        mouthRef.current.setAttribute(
          'transform',
          `translate(280 ${(236 + smileY).toFixed(2)}) rotate(${smileRot.toFixed(2)}) scale(${smileScaleX.toFixed(3)}, ${smileScaleY.toFixed(3)}) translate(-280 -236)`
        );
      }
      if (smirkRef.current) {
        const smirkOpacity = clamp((1 - s.talkOpen * 1.6) * (1 - s.brokeVal * 1.3), 0, 1);
        smirkRef.current.setAttribute('opacity', smirkOpacity.toFixed(3));
      }
      if (sadMouthRef.current) {
        const sadOpacity = clamp(s.brokeVal * (1 - s.talkOpen * 1.6), 0, 1);
        sadMouthRef.current.setAttribute('opacity', sadOpacity.toFixed(3));
      }
      if (talkMouthRef.current) {
        const openScaleY = clamp(s.talkOpen * 0.62, 0, 0.62);
        const openScaleX = 0.9 + openScaleY * 0.1;
        talkMouthRef.current.setAttribute('opacity', openScaleY > 0.05 ? '1' : '0');
        talkMouthRef.current.setAttribute(
          'transform',
          `translate(280 236) scale(${openScaleX.toFixed(3)}, ${openScaleY.toFixed(3)}) translate(-280 -236)`
        );
      }
      if (yawnMouthRef.current) {
        yawnMouthRef.current.setAttribute('opacity', '0');
      }

      if (cheekGlowRef.current) {
        const winkSquint = (1 - s.winkVal) * 0.18;
        cheekGlowRef.current.setAttribute(
          'opacity',
          clamp(0.45 + s.faceHoverVal * 0.18 + s.hoverVal * 0.08 + winkSquint, 0, 0.78).toFixed(2)
        );
      }

      // 10. Glasses: seated slightly forward of face for crisp 2.5D parallax
      if (sunglassesRef.current) {
        const sgX = s.headMx * 2.4;
        const sgY = s.headMy * 1.3;
        const sgRot = s.headMx * 0.9;
        sunglassesRef.current.setAttribute(
          'transform',
          `translate(${sgX.toFixed(2)}, ${sgY.toFixed(2)}) rotate(${sgRot.toFixed(2)} 280 178)`
        );
      }

      // Specular lens reflection glides dynamically with gaze angle
      const shineX = s.eyeMx * 22;
      const shineY = s.eyeMy * 4.5;
      if (lensShineLeftRef.current) {
        lensShineLeftRef.current.setAttribute('transform', `translate(${shineX.toFixed(2)}, ${shineY.toFixed(2)})`);
      }
      if (lensShineRightRef.current) {
        lensShineRightRef.current.setAttribute('transform', `translate(${shineX.toFixed(2)}, ${shineY.toFixed(2)})`);
      }
    };

    const step = (ts) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      const s = animRef.current;

      s.time += dt;

      // 3-tier biomechanical cursor tracking: Eyes lead -> Head follows -> Torso settles
      const bodyEase = 1 - Math.exp(-4.6 * dt);
      const headEase = 1 - Math.exp(-8.4 * dt);
      const eyeEase = 1 - Math.exp(-18.0 * dt);
      s.prevMx = s.headMx;
      s.prevMy = s.headMy;
      s.mx += (s.targetMx - s.mx) * bodyEase;
      s.my += (s.targetMy - s.my) * bodyEase;
      s.headMx += (s.targetMx - s.headMx) * headEase;
      s.headMy += (s.targetMy - s.headMy) * headEase;
      s.eyeMx += (s.targetMx - s.eyeMx) * eyeEase;
      s.eyeMy += (s.targetMy - s.eyeMy) * eyeEase;
      s.proximity += (s.targetProximity - s.proximity) * (1 - Math.exp(-7.5 * dt));

      // Secondary hair inertia driven by head turn velocity
      const headVelX = (s.headMx - s.prevMx) / Math.max(dt, 0.008);
      const headVelY = (s.headMy - s.prevMy) / Math.max(dt, 0.008);
      const hairLagFx = (-headVelX * 0.2 - s.hairLagX) * 115 - s.hairLagVx * 11.5;
      const hairLagFy = (-headVelY * 0.18 - s.hairLagY) * 115 - s.hairLagVy * 11.5;
      s.hairLagVx += hairLagFx * dt;
      s.hairLagVy += hairLagFy * dt;
      s.hairLagX = clamp(s.hairLagX + s.hairLagVx * dt, -0.65, 0.65);
      s.hairLagY = clamp(s.hairLagY + s.hairLagVy * dt, -0.55, 0.55);

      // Natural human saccades (quick glance + hold, occasionally paired with a natural blink)
      if (!reducedMotion) {
        s.saccadeTimer -= dt;
        if (s.saccadeTimer <= 0) {
          s.saccadeTimer = 2.1 + Math.random() * 2.9;
          const nextX = (Math.random() - 0.5) * 1.9;
          const nextY = (Math.random() - 0.5) * 1.0;
          if (Math.abs(nextX - s.saccadeTargetX) > 1.1 && s.blinkPhase === 0 && Math.random() < 0.35) {
            s.blinkPhase = 0.001;
          }
          s.saccadeTargetX = nextX;
          s.saccadeTargetY = nextY;
        }
        const sacEase = 1 - Math.exp(-15 * dt);
        s.saccadeX += (s.saccadeTargetX - s.saccadeX) * sacEase;
        s.saccadeY += (s.saccadeTargetY - s.saccadeY) * sacEase;
      }
      s.hoverVal += (s.hoverTarget - s.hoverVal) * (1 - Math.exp(-6.5 * dt));
      s.faceHoverVal += (s.faceHoverTarget - s.faceHoverVal) * (1 - Math.exp(-7 * dt));
      s.handHoverVal += (s.handHoverTarget - s.handHoverVal) * (1 - Math.exp(-7 * dt));
      s.hairHoverVal += (s.hairHoverTarget - s.hairHoverVal) * (1 - Math.exp(-7 * dt));
      s.browVal += (s.browTarget - s.browVal) * (1 - Math.exp(-7.5 * dt));
      s.smileVal += (s.smileTarget - s.smileVal) * (1 - Math.exp(-7.5 * dt));
      s.brokeVal += (s.brokeTarget - s.brokeVal) * (1 - Math.exp(-6.5 * dt));
      s.smugVal += (s.smugTarget - s.smugVal) * (1 - Math.exp(-6.5 * dt));
      s.tiredVal += (s.tiredTarget - s.tiredVal) * (1 - Math.exp(-6 * dt));
      s.cheekyVal += (s.cheekyTarget - s.cheekyVal) * (1 - Math.exp(-7 * dt));
      s.chatGazeX += (s.chatGazeTargetX - s.chatGazeX) * (1 - Math.exp(-7.5 * dt));
      s.chatGazeY += (s.chatGazeTargetY - s.chatGazeY) * (1 - Math.exp(-7.5 * dt));
      s.chatTiltVal += (s.chatTiltTarget - s.chatTiltVal) * (1 - Math.exp(-6.5 * dt));
      s.yawnVal = 0;

      // Soft, well-damped spring physics for head nod, hair, arms, drag, shake, pockets
      const nodForce = (0 - s.nodVal) * 120 - s.nodVel * 14;
      s.nodVel += nodForce * dt;
      s.nodVal += s.nodVel * dt;

      const hairForce = (0 - s.hairVal) * 165 - s.hairVel * 14;
      s.hairVel += hairForce * dt;
      s.hairVal += s.hairVel * dt;

      const armForce = (0 - s.armVal) * 145 - s.armVel * 15;
      s.armVel += armForce * dt;
      s.armVal += s.armVel * dt;

      const dragFx = (s.dragTargetX - s.dragX) * 150 - s.dragVx * 14;
      const dragFy = (s.dragTargetY - s.dragY) * 150 - s.dragVy * 14;
      s.dragVx += dragFx * dt;
      s.dragVy += dragFy * dt;
      s.dragX += s.dragVx * dt;
      s.dragY += s.dragVy * dt;

      const shakeForce = (0 - s.shakeVal) * 210 - s.shakeVel * 13;
      s.shakeVel += shakeForce * dt;
      s.shakeVal += s.shakeVel * dt;

      // Dizzy eye-roll & minimal orbiting head halo envelope
      if (!reducedMotion && s.dizzyRemaining > 0) {
        s.dizzyRemaining = Math.max(0, s.dizzyRemaining - dt);
        s.dizzyVal += (1 - s.dizzyVal) * (1 - Math.exp(-7 * dt));
        s.dizzyPhase += dt * 5.8;
      } else {
        s.dizzyVal += (0 - s.dizzyVal) * (1 - Math.exp(-6 * dt));
        if (s.dizzyVal < 0.005) {
          s.dizzyVal = 0;
        } else if (!reducedMotion) {
          s.dizzyPhase += dt * 5.8;
        }
      }

      const lpForce = (0 - s.leftPocketVal) * 165 - s.leftPocketVel * 13;
      s.leftPocketVel += lpForce * dt;
      s.leftPocketVal += s.leftPocketVel * dt;
      const rpForce = (0 - s.rightPocketVal) * 165 - s.rightPocketVel * 13;
      s.rightPocketVel += rpForce * dt;
      s.rightPocketVal += s.rightPocketVel * dt;

      // Playful right-eye wink animation
      if (!reducedMotion && s.winkPhase > 0) {
        s.winkPhase += dt * 9.5;
        if (s.winkPhase >= Math.PI) {
          s.winkPhase = 0;
          s.winkVal = 1;
        } else {
          s.winkVal = Math.max(0.04, 1 - Math.sin(s.winkPhase));
        }
      } else {
        s.winkVal = 1;
      }

      // Multi-syllable human speaking cadence with natural micro-pauses
      if (!reducedMotion && s.talkRemaining > 0) {
        s.talkRemaining = Math.max(0, s.talkRemaining - dt);
        const envelope = clamp(s.talkRemaining / 0.35, 0, 1);
        const speechWave =
          Math.sin(s.time * 9.6) * 0.48 +
          Math.sin(s.time * 14.7 + 1.1) * 0.32 +
          Math.sin(s.time * 4.9 + 2.3) * 0.2;
        const phrasePause = Math.sin(s.time * 2.35) > -0.68 ? 1 : 0.15;
        const syllable = clamp((speechWave + 0.72) * 0.62, 0, 1) * phrasePause;
        const targetTalk = (0.08 + syllable * 0.82) * envelope;
        s.talkOpen += (targetTalk - s.talkOpen) * (1 - Math.exp(-13.5 * dt));
      } else {
        s.talkOpen += (0 - s.talkOpen) * (1 - Math.exp(-11 * dt));
        if (s.talkOpen < 0.01) s.talkOpen = 0;
      }

      // Natural asymmetric blinking (fast snap close, softer open) + occasional double-blink
      if (!reducedMotion) {
        if (s.blinkPhase === 0) {
          s.blinkTimer -= dt;
          if (s.blinkTimer <= 0) {
            s.blinkPhase = 0.001;
          }
        } else {
          s.blinkPhase += dt / 0.19;
          if (s.blinkPhase >= 1) {
            s.blinkPhase = 0;
            s.blinkVal = 1;
            if (!s.doubleBlinkPending && Math.random() < 0.22) {
              s.doubleBlinkPending = true;
              s.blinkTimer = 0.13;
            } else {
              s.doubleBlinkPending = false;
              s.blinkTimer = 2.4 + Math.random() * 2.9;
            }
          } else {
            const closeAmt =
              s.blinkPhase < 0.38
                ? Math.pow(s.blinkPhase / 0.38, 1.35)
                : 1 - Math.pow((s.blinkPhase - 0.38) / 0.62, 0.78);
            s.blinkVal = clamp(1 - closeAmt, 0, 1);
          }
        }
      } else {
        s.blinkVal = 1;
        s.blinkPhase = 0;
        s.doubleBlinkPending = false;
      }

      const isInteracting =
        ts - lastInteractTs < 700 ||
        s.blinkPhase > 0 ||
        s.winkPhase > 0 ||
        s.talkRemaining > 0 ||
        s.talkOpen > 0.01 ||
        s.dizzyRemaining > 0 ||
        Math.abs(s.targetMx - s.mx) > 0.004 ||
        Math.abs(s.targetMy - s.my) > 0.004 ||
        Math.abs(s.dragX) > 0.05 ||
        Math.abs(s.dragY) > 0.05;

      // Full refresh rate during active interaction/blink/speech; throttle idle breathing
      // (~25fps desktop, ~18fps mobile/low-end) so slow breathing stays silky with low CPU.
      const idleInterval =
        !finePointer || document.documentElement.classList.contains('perf-lite') ? 55 : 40;
      if (isInteracting || ts - lastDrawTs >= idleInterval) {
        lastDrawTs = ts;
        applyTransforms(s);
      }

      if (stackActive && inView && !reducedMotion) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && stackActive && inView && !reducedMotion) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Cache stage geometry so pointermove never forces synchronous layout reads while idle.
    // Re-syncs automatically after scroll/resize/return so cachedCy never goes stale.
    let cachedCx = window.innerWidth * 0.5;
    let cachedCy = window.innerHeight * 0.35;
    let invHalfW = 2 / Math.max(window.innerWidth, 1);
    let invHalfH = 2 / Math.max(window.innerHeight, 1);
    let metricsDirty = true;
    let lastScrollTs = 0;

    const updateStageMetrics = () => {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      cachedCx = rect.left + rect.width * 0.5;
      // Eyes sit at y=173 in the 760-tall viewBox (~22.8% from top)
      cachedCy = rect.top + rect.height * 0.23;
      invHalfW = 2 / Math.max(window.innerWidth, 1);
      invHalfH = 2 / Math.max(window.innerHeight, 1);
      metricsDirty = false;
    };
    updateStageMetrics();

    const markMetricsDirty = () => {
      metricsDirty = true;
      lastScrollTs = performance.now();
    };

    const onPointerMove = (e) => {
      if (!stackActive || !inView) return;
      const now = performance.now();
      if (metricsDirty || now - lastScrollTs < 450) {
        updateStageMetrics();
      }
      lastInteractTs = now;
      markActive();
      const rawDx = (e.clientX - cachedCx) * invHalfW;
      const rawDy = (e.clientY - cachedCy) * invHalfH;
      // Soft-saturated tanh curve: lively near the avatar, silky saturation at viewport edges
      animRef.current.targetMx = Math.tanh(rawDx * 1.4);
      animRef.current.targetMy = Math.tanh(rawDy * 1.4);
      const distNorm = Math.hypot(rawDx, rawDy);
      animRef.current.targetProximity = clamp(1 - distNorm * 1.35, 0, 1);

      // Detect playful fast mouse wiggle across the hero
      const w = wiggleRef.current;
      const moveDelta = e.clientX - w.lastX;
      if (Math.abs(moveDelta) > 26) {
        const dir = moveDelta > 0 ? 1 : -1;
        const now = performance.now();
        if (w.lastDir !== 0 && dir !== w.lastDir && now - w.lastFlipTs < 340) {
          w.flips += 1;
          w.lastFlipTs = now;
          if (w.flips >= 4 && now > w.cooldownUntil) {
            w.flips = 0;
            w.cooldownUntil = now + 5000;
            animRef.current.shakeVel += 4.5;
            animRef.current.browTarget = 0.5;
            animRef.current.dizzyRemaining = 2.4;
            animRef.current.dizzyPhase = 0;
            showNextQuip('Whoa, making me dizzy!');
            setTimeout(() => {
              animRef.current.browTarget = 0;
            }, 1400);
          }
        } else if (now - w.lastFlipTs >= 340) {
          w.flips = 1;
          w.lastFlipTs = now;
        }
        w.lastDir = dir;
        w.lastX = e.clientX;
      }
    };

    const onPointerLeave = () => {
      animRef.current.targetMx = 0;
      animRef.current.targetMy = 0;
      animRef.current.targetProximity = 0;
    };

    let lastEmittedVisible = null;
    const emitAvatarVisibility = (visible) => {
      if (lastEmittedVisible === visible) return;
      lastEmittedVisible = visible;
      window.__avatar2DVisible = visible;
      window.dispatchEvent(
        new CustomEvent('avatar-2d:visibility', { detail: { visible } })
      );
    };
    emitAvatarVisibility(inView && stackActive);

    const onStackActiveChange = (e) => {
      stackActive = Boolean(e.detail?.active);
      emitAvatarVisibility(inView && stackActive);
      if (stackActive) {
        markMetricsDirty();
        startLoop();
      } else {
        stopLoop();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (inView && stackActive && !reducedMotion) startLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nextInView = entries[0]?.isIntersecting ?? true;
        const wasInView = inView;
        inView = nextInView;
        inViewRef.current = inView;
        emitAvatarVisibility(inView && stackActive);
        if (inView) {
          markMetricsDirty();
          updateStageMetrics();
          startLoop();
          if (
            !wasInView &&
            hasScrolledAwayRef.current &&
            !chatOpenRef.current &&
            performance.now() - lastReturnTsRef.current > 4500
          ) {
            hasScrolledAwayRef.current = false;
            lastReturnTsRef.current = performance.now();
            const wb =
              WELCOME_BACK_QUIPS[welcomeBackIdxRef.current % WELCOME_BACK_QUIPS.length];
            welcomeBackIdxRef.current += 1;
            animRef.current.nodVel += 2.2;
            showNextQuipRef.current(wb.text, wb.mood);
          }
        } else {
          hasScrolledAwayRef.current = true;
          stopLoop();
        }
      },
      { threshold: 0.08 }
    );
    io.observe(stageEl);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(markMetricsDirty) : null;
    ro?.observe(stageEl);
    window.addEventListener('resize', markMetricsDirty, { passive: true });
    window.addEventListener('scroll', markMetricsDirty, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    stackSection?.addEventListener('stackactivechange', onStackActiveChange);
    if (finePointer && !reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }

    if (reducedMotion) {
      applyTransforms(animRef.current);
    } else {
      startLoop();
    }

    return () => {
      emitAvatarVisibility(false);
      stopLoop();
      io.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', markMetricsDirty);
      window.removeEventListener('scroll', markMetricsDirty);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stackSection?.removeEventListener('stackactivechange', onStackActiveChange);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="hero-avatar-stage"
      aria-label="Interactive 2D avatar of Bikash Dhakal"
    >
      {/* Comic-style speech bubble — answers live during chat, or clickable greetings when idle */}
      {chatOpen && chatBubble ? (
        <div
          key={chatBubble.id || chatBubble.type}
          className="avatar-quip avatar-quip--visible avatar-quip--reply"
          role="status"
          aria-live="polite"
          aria-label={chatBubble.type === 'thinking' ? 'Avatar is typing' : "Bikash's reply"}
        >
          <ComicSpeechContent
            isThinking={chatBubble.type === 'thinking'}
            statusText={chatBubble.statusText}
            reply={chatBubble.type === 'reply' ? chatBubble : null}
            onAction={handleComicAction}
            onFeedback={handleComicFeedback}
            onRegenerate={handleComicRegenerate}
          />
          <svg
            className="avatar-quip-tail"
            viewBox="0 0 22 18"
            fill="none"
            aria-hidden="true"
          >
            <path d="M4 0 L20 2 L2 16 Z" fill="#ffffff" />
            <path
              d="M4 0 L2 16 L19 3"
              stroke="#18181b"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : (
        <button
          type="button"
          className={`avatar-quip ${quipVisible && !chatOpen ? 'avatar-quip--visible' : ''}`}
          onClick={() => openChatDialog('face')}
          aria-label="Open chat with Bikash's avatar"
        >
          <span className="avatar-quip-text">{quip}</span>
          <svg
            className="avatar-quip-tail"
            viewBox="0 0 22 18"
            fill="none"
            aria-hidden="true"
          >
            {/* Tail fill */}
            <path d="M4 0 L20 2 L2 16 Z" fill="#ffffff" />
            {/* Crisp comic ink outline on outer edges only */}
            <path
              d="M4 0 L2 16 L19 3"
              stroke="#18181b"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      <svg
        className={`hero-avatar-svg ${isDragging ? 'hero-avatar-svg--dragging' : ''} ${isCharging ? 'hero-avatar-svg--charging' : ''}`}
        viewBox="0 0 560 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        onPointerDown={handlePointerDown}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
        role="img"
        aria-label="Interactive 2D illustrated portrait of Bikash Dhakal wearing transparent glasses and a light denim jacket. Drag to tilt, hold to power up, or click face, nose, ears, pockets, and jacket to interact."
      >
        <defs>
          {/* Skin gradients */}
          <linearGradient id="avSkinBase" x1="280" y1="90" x2="280" y2="290" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#dfa984" />
            <stop offset="65%" stopColor="#d49b76" />
            <stop offset="100%" stopColor="#be835f" />
          </linearGradient>

          <linearGradient id="avNeckGrad" x1="280" y1="255" x2="280" y2="375" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a9704e" />
            <stop offset="32%" stopColor="#c78e69" />
            <stop offset="100%" stopColor="#d69e79" />
          </linearGradient>

          <linearGradient id="avForearmSkinGrad" x1="190" y1="522" x2="190" y2="578" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#efc09c" />
            <stop offset="48%" stopColor="#dda47e" />
            <stop offset="100%" stopColor="#b97d58" />
          </linearGradient>

          <linearGradient id="avHandGrad" x1="376" y1="474" x2="454" y2="548" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#eec09c" />
            <stop offset="52%" stopColor="#daa17c" />
            <stop offset="100%" stopColor="#bc805a" />
          </linearGradient>

          <linearGradient id="avFingerGrad" x1="414" y1="470" x2="466" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f0c3a0" />
            <stop offset="58%" stopColor="#dca37d" />
            <stop offset="100%" stopColor="#be825c" />
          </linearGradient>

          {/* Hair & beard gradients */}
          <linearGradient id="avHairGrad" x1="280" y1="35" x2="280" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2f2b28" />
            <stop offset="55%" stopColor="#1f1c1a" />
            <stop offset="100%" stopColor="#141210" />
          </linearGradient>

          <linearGradient id="avBeardGrad" x1="280" y1="210" x2="280" y2="282" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2d2520" />
            <stop offset="100%" stopColor="#1a1512" />
          </linearGradient>

          {/* Transparent optical lens gradient (subtle anti-reflective glass tint) */}
          <linearGradient id="avLensGrad" x1="210" y1="154" x2="355" y2="212" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.14" />
          </linearGradient>

          {/* Denim jacket gradients — sculpted 3D directional lighting */}
          <linearGradient id="avJacketMain" x1="210" y1="315" x2="350" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e8ebe6" />
            <stop offset="28%" stopColor="#d8dcd7" />
            <stop offset="68%" stopColor="#c4c9c3" />
            <stop offset="100%" stopColor="#a7ada7" />
          </linearGradient>

          <linearGradient id="avJacketLeft" x1="55" y1="340" x2="245" y2="620" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c9cec8" />
            <stop offset="30%" stopColor="#dfe3de" />
            <stop offset="72%" stopColor="#d0d5cf" />
            <stop offset="100%" stopColor="#b0b6af" />
          </linearGradient>

          <linearGradient id="avJacketRight" x1="505" y1="340" x2="315" y2="620" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#b8beb7" />
            <stop offset="32%" stopColor="#d6dbd5" />
            <stop offset="75%" stopColor="#c7ccc6" />
            <stop offset="100%" stopColor="#a9afa8" />
          </linearGradient>

          <linearGradient id="avJacketSleeve" x1="60" y1="480" x2="290" y2="625" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#dfe2dd" />
            <stop offset="45%" stopColor="#c8cdc7" />
            <stop offset="82%" stopColor="#aeb4ad" />
            <stop offset="100%" stopColor="#979d96" />
          </linearGradient>

          <linearGradient id="avFrontSleeve" x1="220" y1="505" x2="495" y2="630" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e5e8e3" />
            <stop offset="35%" stopColor="#d7dbd6" />
            <stop offset="75%" stopColor="#bfc5be" />
            <stop offset="100%" stopColor="#a4aaa3" />
          </linearGradient>

          <linearGradient id="avJacketShadow" x1="280" y1="340" x2="280" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a6aca5" />
            <stop offset="100%" stopColor="#7f867e" />
          </linearGradient>

          <linearGradient id="avCollarGrad" x1="280" y1="310" x2="280" y2="404" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#eef0ec" />
            <stop offset="55%" stopColor="#dce0da" />
            <stop offset="100%" stopColor="#c2c7c1" />
          </linearGradient>

          <linearGradient id="avPocketGrad" x1="173" y1="452" x2="173" y2="518" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#bfc4be" />
            <stop offset="22%" stopColor="#ced2cc" />
            <stop offset="100%" stopColor="#b8bdb7" />
          </linearGradient>

          <linearGradient id="avFlapGrad" x1="173" y1="452" x2="173" y2="488" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e9ece7" />
            <stop offset="65%" stopColor="#d8dcd6" />
            <stop offset="100%" stopColor="#c1c6c0" />
          </linearGradient>

          {/* Brushed pewter / antique silver shank button gradient */}
          <radialGradient id="avMetalButton" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#f3f5f6" />
            <stop offset="35%" stopColor="#c6ccd0" />
            <stop offset="75%" stopColor="#858c92" />
            <stop offset="100%" stopColor="#565c62" />
          </radialGradient>

          {/* Subtle diagonal denim twill weave pattern */}
          <pattern id="avDenimTwill" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
            <line x1="0" y1="0" x2="0" y2="4.5" stroke="#5e655e" strokeWidth="0.7" strokeOpacity="0.065" />
            <line x1="2.25" y1="0" x2="2.25" y2="4.5" stroke="#ffffff" strokeWidth="0.6" strokeOpacity="0.09" />
            <line x1="0" y1="2.25" x2="4.5" y2="2.25" stroke="#474d47" strokeWidth="0.4" strokeOpacity="0.04" />
          </pattern>

          {/* Soft vertical fade mask so forearm sleeves blend seamlessly into upper-arm jacket panels */}
          <linearGradient id="avSleeveFadeGrad" x1="0" y1="488" x2="0" y2="532" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
          <mask id="avSleeveFadeMask" maskUnits="userSpaceOnUse" x="30" y="484" width="500" height="170">
            <rect x="30" y="484" width="500" height="50" fill="url(#avSleeveFadeGrad)" />
            <rect x="30" y="532" width="500" height="122" fill="#ffffff" />
          </mask>

          {/* Subtle heavyweight cotton jersey texture for the black tee */}
          <pattern id="avCottonKnit" width="4" height="4" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="4" stroke="#ffffff" strokeWidth="0.55" strokeOpacity="0.035" />
            <line x1="2" y1="0" x2="2" y2="4" stroke="#000000" strokeWidth="0.55" strokeOpacity="0.09" />
          </pattern>

          {/* Black crew-neck tee with realistic chest lighting */}
          <linearGradient id="avTeeGrad" x1="245" y1="335" x2="320" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2e3138" />
            <stop offset="28%" stopColor="#212329" />
            <stop offset="68%" stopColor="#16171c" />
            <stop offset="100%" stopColor="#0d0e11" />
          </linearGradient>

          <radialGradient id="avTeeChestLight" cx="46%" cy="22%" r="48%">
            <stop offset="0%" stopColor="#3c404a" stopOpacity="0.48" />
            <stop offset="60%" stopColor="#23262d" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0e0f12" stopOpacity="0" />
          </radialGradient>

          {/* Clip paths for moving lens reflections */}
          <clipPath id="avLeftLensClip">
            <path d="M206 164 C216 156, 255 156, 267 166 C271 178, 266 203, 245 206 C220 209, 204 192, 206 164 Z" />
          </clipPath>
          <clipPath id="avRightLensClip">
            <path d="M293 166 C305 156, 344 156, 354 164 C356 192, 340 209, 315 206 C294 203, 289 178, 293 166 Z" />
          </clipPath>

          {/* Clip paths for irises inside sclera */}
          <clipPath id="avLeftEyeClip">
            <path d="M222 173 Q244 160 264 173 Q244 184 222 173 Z" />
          </clipPath>
          <clipPath id="avRightEyeClip">
            <path d="M296 173 Q316 160 338 173 Q316 184 296 173 Z" />
          </clipPath>
          {/* Clip path for yawn mouth cavity so teeth and tongue never bleed outside */}
          <clipPath id="avYawnMouthClip">
            <ellipse cx="280" cy="242" rx="11" ry="8.5" />
          </clipPath>
        </defs>

        {/* Subtle keyboard focus ring around head */}
        <circle
          className="avatar-focus-ring"
          cx="280"
          cy="178"
          r="116"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeDasharray="6 6"
        />

        {/* ==================== TORSO & JACKET GROUP ==================== */}
        <g
          ref={torsoRef}
          className="avatar-hit-zone"
          tabIndex={0}
          role="button"
          aria-label="Interact with Bikash's avatar"
          onMouseDown={(e) => e.preventDefault()}
          onMouseEnter={() => setHoverZone('torso')}
          onMouseLeave={() => setHoverZone('none')}
          onClick={handleTorsoClick}
          onKeyDown={handleKeyDown}
        >
          {/* Back inside collar stand with interior shadow & woven seam */}
          <path
            d="M214 316 Q280 296 346 316 L354 358 Q280 375 206 358 Z"
            fill="#8c928b"
            stroke="#18181b"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M218 320 Q280 302 342 320 L348 352 Q280 366 212 352 Z"
            fill="url(#avDenimTwill)"
            opacity="0.7"
          />
          <path
            d="M222 324 Q280 309 338 324"
            stroke="#5d635c"
            strokeWidth="1.2"
            strokeDasharray="4 3"
            fill="none"
            opacity="0.75"
          />

          {/* Upper-chest & trapezius skin seamlessly filling the crew-neck opening */}
          <path
            d="M214 334 C232 316, 328 316, 346 334 L352 366 C322 388, 238 388, 208 366 Z"
            fill="#d49b76"
          />

          {/* Black crew-neck t-shirt with cotton jersey knit & volumetric chest shading */}
          <path
            d="M208 345 C235 376, 325 376, 352 345 L368 760 L192 760 Z"
            fill="url(#avTeeGrad)"
            stroke="#18181b"
            strokeWidth="2.2"
          />
          <path
            d="M208 345 C235 376, 325 376, 352 345 L368 760 L192 760 Z"
            fill="url(#avTeeChestLight)"
          />
          <path
            d="M208 345 C235 376, 325 376, 352 345 L368 760 L192 760 Z"
            fill="url(#avCottonKnit)"
          />
          {/* Ambient occlusion shadow cast by open jacket edges onto tee */}
          <path
            d="M216 355 L246 560 L236 760 L214 760 L226 560 L206 355 Z"
            fill="#07080a"
            opacity="0.34"
          />
          <path
            d="M344 355 L314 560 L324 760 L346 760 L334 560 L354 355 Z"
            fill="#07080a"
            opacity="0.34"
          />
          {/* Ribbed crew-neck collar band */}
          <path
            d="M210 342 C236 380, 324 380, 350 342"
            stroke="#2c3037"
            strokeWidth="7.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M212 341 C238 377, 322 377, 348 341"
            stroke="#3d424b"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />
          <path
            d="M212 345 C238 383, 322 383, 348 345"
            stroke="#101114"
            strokeWidth="1.9"
            strokeLinecap="round"
            fill="none"
          />
          {/* Subtle rib knit dashes along collar band */}
          <path
            d="M222 353 C248 377, 312 377, 338 353"
            stroke="#14161a"
            strokeWidth="4.2"
            strokeDasharray="1.4 3.4"
            fill="none"
            opacity="0.55"
          />
          {/* Natural cotton drape folds on chest (paired shadow + subtle highlight) */}
          <path
            d="M242 408 C252 454, 248 492, 240 532 M318 412 C308 456, 312 494, 320 530 M274 440 Q282 486 276 522"
            stroke="#0a0b0d"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.65"
            fill="none"
          />
          <path
            d="M246 410 C255 454, 251 490, 244 528 M314 414 C305 456, 309 492, 316 526"
            stroke="#3a3e47"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.4"
            fill="none"
          />
          {/* Subtle lower tee tension crease under crossed arms */}
          <path
            d="M248 648 Q280 658 312 646 M252 690 Q280 698 308 688"
            stroke="#090a0c"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.55"
            fill="none"
          />

          {/* Left side of denim jacket (viewer's left) */}
          <path
            d="M216 320 C175 335, 118 352, 86 385 C58 415, 42 475, 40 546 C38 594, 58 626, 102 632 L116 628 L94 760 L236 760 L248 560 L226 392 Z"
            fill="url(#avJacketLeft)"
            stroke="#18181b"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M216 320 C175 335, 118 352, 86 385 C58 415, 42 475, 40 546 C38 594, 58 626, 102 632 L116 628 L94 760 L236 760 L248 560 L226 392 Z"
            fill="url(#avDenimTwill)"
          />

          {/* Right side of denim jacket (viewer's right) */}
          <path
            d="M344 320 C385 335, 442 352, 474 385 C502 415, 518 475, 520 546 C522 594, 502 626, 458 632 L444 628 L466 760 L324 760 L312 560 L334 392 Z"
            fill="url(#avJacketRight)"
            stroke="#18181b"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M344 320 C385 335, 442 352, 474 385 C502 415, 518 475, 520 546 C522 594, 502 626, 458 632 L444 628 L466 760 L324 760 L312 560 L334 392 Z"
            fill="url(#avDenimTwill)"
          />

          {/* Volumetric shoulder, outer arm & waist core shadows */}
          <path
            d="M86 385 C60 416, 46 476, 42 542 C41 572, 50 598, 70 612 C78 552, 92 480, 116 422 Z"
            fill="url(#avJacketShadow)"
            opacity="0.56"
          />
          <path
            d="M474 385 C500 416, 514 476, 518 542 C519 572, 510 598, 490 612 C482 552, 468 480, 444 422 Z"
            fill="url(#avJacketShadow)"
            opacity="0.62"
          />
          {/* Deep armhole / underarm crease shadows */}
          <path
            d="M114 416 C126 450, 128 488, 122 524 C112 496, 106 456, 114 416 Z"
            fill="#6b726a"
            opacity="0.34"
          />
          <path
            d="M446 416 C434 450, 432 488, 438 524 C448 496, 454 456, 446 416 Z"
            fill="#6b726a"
            opacity="0.38"
          />
          {/* Lower torso side shading for cylindrical volume */}
          <path
            d="M116 628 L94 760 L132 760 L142 634 Z"
            fill="url(#avJacketShadow)"
            opacity="0.48"
          />
          <path
            d="M444 628 L466 760 L428 760 L418 634 Z"
            fill="url(#avJacketShadow)"
            opacity="0.55"
          />

          {/* Sculpted top shoulder specular highlights */}
          <path
            d="M108 370 C140 354, 174 343, 206 335"
            stroke="#f5f7f4"
            strokeWidth="4.8"
            strokeLinecap="round"
            opacity="0.78"
            fill="none"
          />
          <path
            d="M452 370 C420 354, 386 343, 354 335"
            stroke="#f2f4f0"
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.65"
            fill="none"
          />

          {/* Classic Trucker Jacket Shoulder Yoke Seams + Twin-Needle Topstitching */}
          <path
            d="M106 408 Q162 418 214 414 M454 408 Q398 418 346 414"
            stroke="#666d65"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            opacity="0.82"
          />
          <path
            d="M108 404 Q162 414 213 410 M452 404 Q398 414 347 410"
            stroke="#eff2ed"
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />
          <path
            d="M108 412 Q162 422 213 418 M452 412 Q398 422 347 418"
            stroke="#787f77"
            strokeWidth="1.1"
            strokeDasharray="3.5 2.8"
            fill="none"
            opacity="0.8"
          />

          {/* Classic Type-III Trucker Vertical Tapered Panel Seams */}
          <path
            d="M148 515 L138 760 M198 518 L188 760 M412 515 L422 760 M362 518 L372 760"
            stroke="#737a72"
            strokeWidth="1.4"
            fill="none"
            opacity="0.68"
          />
          <path
            d="M151 515 L141 760 M201 518 L191 760 M409 515 L419 760 M359 518 L369 760"
            stroke="#eef1ec"
            strokeWidth="1"
            fill="none"
            opacity="0.45"
          />
          <path
            d="M145 517 L135 760 M415 517 L425 760"
            stroke="#7c837b"
            strokeWidth="1.05"
            strokeDasharray="3.5 3"
            fill="none"
            opacity="0.72"
          />

          {/* Jacket front placket structure, edge highlight & twin-needle contrast stitching */}
          <path
            d="M214 390 L224 760 M346 390 L336 760"
            stroke="#18181b"
            strokeWidth="2.2"
          />
          <path
            d="M211 392 L221 760 M349 392 L339 760"
            stroke="#eef1ec"
            strokeWidth="1.4"
            opacity="0.55"
          />
          <path
            d="M202 405 L208 760 M358 405 L352 760"
            stroke="#6f766e"
            strokeWidth="1.3"
            fill="none"
            opacity="0.7"
          />
          <path
            d="M206 405 L212 760 M354 405 L348 760"
            stroke="#7c837b"
            strokeWidth="1.15"
            strokeDasharray="4 3"
            opacity="0.82"
          />

          {/* Left chest flap pocket (clickable pocket pop!) */}
          <g className="avatar-hit-zone" onClick={handlePocketClick('left')}>
            {/* Subtle pocket drop shadow onto jacket front */}
            <path
              d="M137 458 L215 462 L211 523 L141 519 Z"
              fill="#4d534c"
              opacity="0.22"
            />
            <path
              d="M134 452 L212 456 L208 518 L138 514 Z"
              fill="url(#avPocketGrad)"
              stroke="#18181b"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M134 452 L212 456 L208 518 L138 514 Z"
              fill="url(#avDenimTwill)"
            />
            {/* Pocket inner topstitching */}
            <path
              d="M138 456 L208 460 L204.5 514 L141.5 510.5 Z"
              stroke="#777e76"
              strokeWidth="1.1"
              strokeDasharray="3.2 2.6"
              fill="none"
              opacity="0.85"
            />
            {/* Soft shadow cast by pocket flap onto pocket body */}
            <path
              d="M136 475 L173 492 L210 480 L211 474 L173 486 L136 471 Z"
              fill="#3d423c"
              opacity="0.34"
            />
            <g ref={leftPocketFlapRef}>
              <path
                d="M132 452 L214 456 L210 478 L173 488 L135 474 Z"
                fill="url(#avFlapGrad)"
                stroke="#18181b"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <path
                d="M132 452 L214 456 L210 478 L173 488 L135 474 Z"
                fill="url(#avDenimTwill)"
              />
              {/* Flap top highlight & twin stitching */}
              <path
                d="M136 455 L210 459"
                stroke="#f4f6f2"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M136 456 L210 460 L207 475.5 L173 484.5 L138.5 472 Z"
                stroke="#767d75"
                strokeWidth="1.05"
                strokeDasharray="3 2.5"
                fill="none"
                opacity="0.85"
              />
              {/* Metallic pewter shank button */}
              <circle cx="173" cy="476.5" r="5" fill="#444943" opacity="0.28" />
              <circle cx="173" cy="475.5" r="4.6" fill="url(#avMetalButton)" stroke="#18181b" strokeWidth="1.5" />
              <circle cx="173" cy="475.5" r="2.2" fill="none" stroke="#52585e" strokeWidth="0.8" opacity="0.75" />
              <circle cx="171.6" cy="474.1" r="1.2" fill="#ffffff" opacity="0.9" />
            </g>
          </g>

          {/* Right chest flap pocket (clickable pocket pop!) */}
          <g className="avatar-hit-zone" onClick={handlePocketClick('right')}>
            {/* Subtle pocket drop shadow onto jacket front */}
            <path
              d="M345 462 L423 458 L419 519 L349 523 Z"
              fill="#4d534c"
              opacity="0.22"
            />
            <path
              d="M348 456 L426 452 L422 514 L352 518 Z"
              fill="url(#avPocketGrad)"
              stroke="#18181b"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M348 456 L426 452 L422 514 L352 518 Z"
              fill="url(#avDenimTwill)"
            />
            {/* Pocket inner topstitching */}
            <path
              d="M352 460 L422 456 L418.5 510.5 L355.5 514 Z"
              stroke="#777e76"
              strokeWidth="1.1"
              strokeDasharray="3.2 2.6"
              fill="none"
              opacity="0.85"
            />
            {/* Soft shadow cast by pocket flap onto pocket body */}
            <path
              d="M350 480 L387 492 L424 475 L424 471 L387 486 L349 474 Z"
              fill="#3d423c"
              opacity="0.34"
            />
            <g ref={rightPocketFlapRef}>
              <path
                d="M346 456 L428 452 L425 474 L387 488 L350 478 Z"
                fill="url(#avFlapGrad)"
                stroke="#18181b"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <path
                d="M346 456 L428 452 L425 474 L387 488 L350 478 Z"
                fill="url(#avDenimTwill)"
              />
              {/* Flap top highlight & twin stitching */}
              <path
                d="M350 459 L424 455"
                stroke="#f4f6f2"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M350 460 L424 456 L421.5 472 L387 484.5 L353 475.5 Z"
                stroke="#767d75"
                strokeWidth="1.05"
                strokeDasharray="3 2.5"
                fill="none"
                opacity="0.85"
              />
              {/* Metallic pewter shank button */}
              <circle cx="387" cy="476.5" r="5" fill="#444943" opacity="0.28" />
              <circle cx="387" cy="475.5" r="4.6" fill="url(#avMetalButton)" stroke="#18181b" strokeWidth="1.5" />
              <circle cx="387" cy="475.5" r="2.2" fill="none" stroke="#52585e" strokeWidth="0.8" opacity="0.75" />
              <circle cx="385.6" cy="474.1" r="1.2" fill="#ffffff" opacity="0.9" />
            </g>
          </g>

          {/* Realistic metallic shank buttons on left placket + stitched buttonholes on right placket */}
          <g>
            <circle cx="218" cy="649" r="5" fill="#444943" opacity="0.25" />
            <circle cx="218" cy="648" r="4.6" fill="url(#avMetalButton)" stroke="#18181b" strokeWidth="1.5" />
            <circle cx="218" cy="648" r="2.1" fill="none" stroke="#52585e" strokeWidth="0.8" opacity="0.7" />
            <circle cx="216.6" cy="646.6" r="1.2" fill="#ffffff" opacity="0.88" />

            <circle cx="219" cy="709" r="5" fill="#444943" opacity="0.25" />
            <circle cx="219" cy="708" r="4.6" fill="url(#avMetalButton)" stroke="#18181b" strokeWidth="1.5" />
            <circle cx="219" cy="708" r="2.1" fill="none" stroke="#52585e" strokeWidth="0.8" opacity="0.7" />
            <circle cx="217.6" cy="706.6" r="1.2" fill="#ffffff" opacity="0.88" />

            {/* Stitched horizontal buttonholes on opposite placket */}
            <rect x="339" y="646" width="11" height="4" rx="2" fill="#5e655d" stroke="#7c837b" strokeWidth="1.1" />
            <rect x="338" y="706" width="11" height="4" rx="2" fill="#5e655d" stroke="#7c837b" strokeWidth="1.1" />
          </g>

          {/* Cast shadows beneath folded jacket lapels */}
          <path
            d="M214 318 L167 378 L215 408 L224 396 L180 374 Z"
            fill="#474d46"
            opacity="0.28"
          />
          <path
            d="M346 318 L393 378 L345 408 L336 396 L380 374 Z"
            fill="#474d46"
            opacity="0.28"
          />

          {/* Sharp folded jacket lapels / collar (with secondary breath follow-through) */}
          <g ref={leftCollarRef}>
            <path
              d="M216 312 L172 374 L216 402 L226 355 Z"
              fill="url(#avCollarGrad)"
              stroke="#18181b"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M216 312 L172 374 L216 402 L226 355 Z"
              fill="url(#avDenimTwill)"
            />
            {/* Lapel fold roll highlight + topstitching */}
            <path d="M214 319 L179 372" stroke="#f5f7f3" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
            <path
              d="M214 320 L177 373 L214 396"
              stroke="#767d75"
              strokeWidth="1.1"
              strokeDasharray="3.2 2.6"
              fill="none"
              opacity="0.85"
            />
            <path d="M210 330 L186 368" stroke="#989f97" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
          </g>
          <g ref={rightCollarRef}>
            <path
              d="M344 312 L388 374 L344 402 L334 355 Z"
              fill="url(#avCollarGrad)"
              stroke="#18181b"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M344 312 L388 374 L344 402 L334 355 Z"
              fill="url(#avDenimTwill)"
            />
            {/* Lapel fold roll highlight + topstitching */}
            <path d="M346 319 L381 372" stroke="#f5f7f3" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <path
              d="M346 320 L383 373 L346 396"
              stroke="#767d75"
              strokeWidth="1.1"
              strokeDasharray="3.2 2.6"
              fill="none"
              opacity="0.85"
            />
            <path d="M350 330 L374 368" stroke="#989f97" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
          </g>

          {/* Natural armhole & lower-hem fabric tension creases (paired shadow + highlight) */}
          <path
            d="M118 408 Q130 465 124 520 M442 408 Q430 465 436 520"
            stroke="#4c524b"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.58"
            fill="none"
          />
          <path
            d="M114 412 Q125 466 120 518 M446 412 Q435 466 440 518"
            stroke="#eef1ec"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.45"
            fill="none"
          />
          <path
            d="M148 634 Q158 690 152 745 M412 634 Q402 690 408 745 M112 652 Q126 702 118 750 M448 652 Q434 702 442 750"
            stroke="#6e756d"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.55"
            fill="none"
          />
          <path
            d="M151 636 Q161 690 155 744 M409 636 Q399 690 405 744"
            stroke="#e9ece7"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.45"
            fill="none"
          />

          {/* ==================== CROSSED ARMS SUBGROUP ==================== */}
          <g ref={armsRef}>
            {/* Soft layered shadow cast by crossed arms onto jacket & tee */}
            <path
              d="M96 592 Q280 634 462 594 L452 634 Q280 666 106 632 Z"
              fill="#18181b"
              opacity="0.15"
            />

            {/* Right forearm skin peeking on the viewer's left (sculpted cylindrical shading + cuff cast shadow) */}
            <g ref={rightForearmRef}>
              <path
                d="M146 534 C168 524, 212 522, 240 534 L236 576 C198 580, 162 574, 144 562 C136 556, 138 538, 146 534 Z"
                fill="url(#avForearmSkinGrad)"
                stroke="#18181b"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Top cylindrical skin highlight */}
              <path
                d="M152 537 C174 529, 204 529, 226 535"
                stroke="#f8dec7"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.58"
                fill="none"
              />
              {/* Soft underside muscle contour shadow */}
              <path
                d="M149 556 Q188 566 232 560"
                stroke="#a86d49"
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.34"
                fill="none"
              />
              {/* Crisp cast shadow from the overlapping denim cuff onto the forearm */}
              <path
                d="M214 528 L240 534 L236 576 L208 577 C214 560, 217 544, 214 528 Z"
                fill="#5e3722"
                opacity="0.28"
              />
            </g>

            {/* Right sleeve (viewer's left, lower arm tucked across — seamless blend into upper arm) */}
            <g mask="url(#avSleeveFadeMask)">
              <path
                d="M43 502 C38 552, 52 602, 96 620 C128 634, 224 624, 314 606 L310 546 C236 558, 166 562, 136 548 C124 542, 120 518, 124 494 L43 494 Z"
                fill="url(#avJacketSleeve)"
              />
              <path
                d="M43 502 C38 552, 52 602, 96 620 C128 634, 224 624, 314 606 L310 546 C236 558, 166 562, 136 548 C124 542, 120 518, 124 494 L43 494 Z"
                fill="url(#avDenimTwill)"
              />
              {/* Lower sleeve underside shadow for cylindrical volume */}
              <path
                d="M52 574 C64 600, 86 615, 114 622 C166 628, 238 618, 312 604 L311 588 C236 602, 162 608, 112 600 C88 594, 66 584, 52 574 Z"
                fill="#6e756d"
                opacity="0.34"
              />
            </g>
            {/* Continuous outer elbow & inner forearm ink outline (no horizontal seam line!) */}
            <path
              d="M43 506 C38 554, 52 602, 96 620 C128 634, 224 624, 314 606 L310 546 C236 558, 166 562, 136 548 C124 542, 120 518, 124 496"
              fill="none"
              stroke="#18181b"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Sculpted elbow compression folds (soft shadow valleys + crisp ridge highlights) */}
            <path
              d="M74 546 Q102 568 144 574 M92 566 Q146 588 224 584 M114 594 Q174 608 256 596"
              stroke="#484e47"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.36"
              fill="none"
            />
            <path
              d="M78 542 Q105 563 145 569 M96 562 Q148 583 224 579 M118 590 Q176 603 254 592"
              stroke="#f4f6f2"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.62"
              fill="none"
            />
            {/* Outer sleeve felled seam stitching */}
            <path
              d="M66 582 Q132 612 248 606"
              stroke="#767d75"
              strokeWidth="1.1"
              strokeDasharray="3.8 3"
              fill="none"
              opacity="0.7"
            />

            {/* Cast shadow from front crossed sleeve onto lower right sleeve */}
            <path
              d="M214 588 C272 602, 336 616, 396 624 L390 612 C334 604, 274 590, 218 576 Z"
              fill="#18181b"
              opacity="0.16"
            />

            {/* Left forearm sleeve (in front, crossing from right elbow to left — seamless blend into upper arm) */}
            <g mask="url(#avSleeveFadeMask)">
              <path
                d="M517 502 C522 552, 508 602, 464 622 C424 640, 304 606, 208 584 L224 518 C312 538, 398 554, 430 544 C442 540, 444 516, 440 494 L517 494 Z"
                fill="url(#avFrontSleeve)"
              />
              <path
                d="M517 502 C522 552, 508 602, 464 622 C424 640, 304 606, 208 584 L224 518 C312 538, 398 554, 430 544 C442 540, 444 516, 440 494 L517 494 Z"
                fill="url(#avDenimTwill)"
              />
              {/* Cylindrical underside core shadow on front crossed sleeve */}
              <path
                d="M216 582 C306 603, 418 632, 462 616 C490 604, 508 582, 514 554 C500 580, 476 596, 446 602 C402 612, 304 586, 222 568 Z"
                fill="#6a7169"
                opacity="0.34"
              />
            </g>
            {/* Continuous outer elbow & forearm ink outline (no horizontal seam line!) */}
            <path
              d="M517 506 C522 554, 508 602, 464 622 C424 640, 304 606, 208 584 L224 518 C312 538, 398 554, 430 544 C442 540, 444 516, 440 496"
              fill="none"
              stroke="#18181b"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Sculpted elbow compression creases & forearm folds (soft shadow valleys + ridge highlights) */}
            <path
              d="M270 554 Q346 574 428 566 M294 582 Q368 600 452 588 M430 548 Q464 564 494 554"
              stroke="#484e47"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.35"
              fill="none"
            />
            <path
              d="M274 550 Q348 569 428 562 M298 578 Q370 595 450 584 M432 544 Q464 559 492 550"
              stroke="#f5f7f4"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.68"
              fill="none"
            />
            {/* Top forearm rim highlight */}
            <path
              d="M268 534 Q344 550 422 550"
              stroke="#f7f9f6"
              strokeWidth="3.4"
              strokeLinecap="round"
              opacity="0.7"
              fill="none"
            />
            {/* Sleeve felled seam & cuff placket slit */}
            <path
              d="M266 566 Q338 584 416 582"
              stroke="#767d75"
              strokeWidth="1.1"
              strokeDasharray="3.8 3"
              fill="none"
              opacity="0.7"
            />
            <path
              d="M260 558 L296 566"
              stroke="#4f564e"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* Tailored front sleeve cuff with shadow, topstitching & metallic shank button */}
            <path
              d="M254 593 L268 527 L273 529 L259 594 Z"
              fill="#4d534c"
              opacity="0.24"
            />
            <path
              d="M208 584 L224 518 L266 527 L252 593 Z"
              fill="url(#avFlapGrad)"
              stroke="#18181b"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M208 584 L224 518 L266 527 L252 593 Z"
              fill="url(#avDenimTwill)"
            />
            {/* Cuff border topstitching & top highlight */}
            <path
              d="M214 581 L228 523 L261 530 L248 588 Z"
              stroke="#767d75"
              strokeWidth="1.1"
              strokeDasharray="3.2 2.6"
              fill="none"
              opacity="0.85"
            />
            <path
              d="M226 522 L262 530"
              stroke="#f5f7f4"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.72"
            />
            {/* Metallic cuff shank button + subtle stitched buttonhole */}
            <path
              d="M229 566.5 L234.5 567.8"
              stroke="#5c625b"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.65"
            />
            <circle cx="241.6" cy="570.2" r="4.9" fill="#3a3f39" opacity="0.32" />
            <circle cx="241" cy="569" r="4.5" fill="url(#avMetalButton)" stroke="#18181b" strokeWidth="1.5" />
            <circle cx="241" cy="569" r="2.1" fill="none" stroke="#4f565c" strokeWidth="0.9" opacity="0.78" />
            <circle cx="239.6" cy="567.6" r="1.2" fill="#ffffff" opacity="0.92" />

            {/* Resting Crossed-Arm Hand (seamless studio-illustrated palm + sculpted fingers, zero harsh knuckle seam) */}
            <g
              ref={leftHandRef}
              className="avatar-hit-zone"
              onMouseEnter={(e) => {
                e.stopPropagation();
                setHoverZone('hand');
              }}
              onMouseLeave={() => setHoverZone('torso')}
              onClick={handleHandClick}
            >
              {/* Soft contact shadow cast by resting hand onto the jacket sleeve */}
              <path
                d="M368 548 C382 522, 404 494, 428 485 L466 490 C474 504, 470 536, 456 546 L384 554 Z"
                fill="#2c312b"
                opacity="0.16"
                pointerEvents="none"
              />

              {/* Seamless palm / back-of-hand fill (open right side so fingers merge organically) */}
              <path
                d="M366 544 C376 516, 396 489, 420 480 L432 484 L434 538 L420 542 C402 548, 384 550, 366 544 Z"
                fill="url(#avHandGrad)"
              />
              {/* Soft dorsal skin highlight along thumb-side ridge */}
              <path
                d="M375 535 C385 514, 399 496, 416 485"
                stroke="#f8dec7"
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.52"
                fill="none"
              />
              {/* Delicate anatomical tendon shading (soft, natural) */}
              <path
                d="M385 529 Q401 513 417 500"
                stroke="#ad714d"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.34"
                fill="none"
              />
              <path
                d="M394 538 Q408 527 420 519"
                stroke="#ad714d"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.26"
                fill="none"
              />
              {/* Clean outer ink silhouette ONLY on wrist & back of hand (no vertical seam!) */}
              <path
                d="M420 542 C402 548, 384 550, 366 544 C376 516, 396 489, 420 480"
                fill="none"
                stroke="#18181b"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Finger 3 (Ring & tapered Pinky — bottom) */}
              <g ref={finger3Ref}>
                <path
                  d="M411 517 C429 515, 449 518, 460 524 C465 528, 464 536, 456 539 C444 543, 426 544, 412 541 Z"
                  fill="url(#avFingerGrad)"
                />
                {/* Soft shadow from middle finger above */}
                <path
                  d="M416 519 C431 518, 446 520, 457 525"
                  stroke="#9c613e"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.32"
                  fill="none"
                />
                <path
                  d="M439 525 Q441 530 438 536"
                  stroke="#a86d49"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.36"
                  fill="none"
                />
                {/* Open-knuckle outer ink contour */}
                <path
                  d="M420 517 C434 516, 450 519, 460 524 C465 528, 464 536, 456 539 C444 543, 428 544, 416 542"
                  fill="none"
                  stroke="#18181b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Finger 2 (Middle — longest natural taper) */}
              <g ref={finger2Ref}>
                <path
                  d="M411 497 C431 493, 454 495, 468 501 C474 505, 473 514, 464 518 C449 522, 428 522, 412 518 Z"
                  fill="url(#avFingerGrad)"
                />
                {/* Soft shadow from index finger above */}
                <path
                  d="M417 499 C433 497, 450 499, 463 503"
                  stroke="#9c613e"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  opacity="0.28"
                  fill="none"
                />
                {/* Warm ridge highlight + subtle knuckle crease */}
                <path
                  d="M424 503 Q444 502 461 506"
                  stroke="#f7dbc3"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.52"
                  fill="none"
                />
                <path
                  d="M443 503 Q445 509 442 515"
                  stroke="#a86d49"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.38"
                  fill="none"
                />
                {/* Open-knuckle outer ink contour */}
                <path
                  d="M420 496 C436 494, 455 496, 468 501 C474 505, 473 514, 464 518 C449 522, 430 522, 418 519"
                  fill="none"
                  stroke="#18181b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Finger 1 (Index — top, catching key light) */}
              <g ref={finger1Ref}>
                <path
                  d="M409 480 C427 472, 449 471, 461 477 C467 481, 466 490, 457 494 C443 498, 424 499, 410 496 Z"
                  fill="url(#avFingerGrad)"
                />
                {/* Top-edge key light highlight */}
                <path
                  d="M420 479 Q440 475 456 480"
                  stroke="#fae3ce"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  opacity="0.72"
                  fill="none"
                />
                {/* Knuckle crease & subtle fingernail contour */}
                <path
                  d="M439 480 Q441 486 438 492"
                  stroke="#a86d49"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.38"
                  fill="none"
                />
                <path
                  d="M454 480 C459 481, 461 486, 458 490"
                  stroke="#f8dec7"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.5"
                  fill="none"
                />
                {/* Open-knuckle outer ink contour */}
                <path
                  d="M416 479 C431 472, 450 471, 461 477 C467 481, 466 490, 457 494 C443 498, 426 499, 417 497"
                  fill="none"
                  stroke="#18181b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </g>

          {/* ==================== NECK GROUP (seamless trapezius blend into crew-neck!) ==================== */}
          <g ref={neckRef}>
            {/* Smooth neck skin fill blending cleanly into upper chest (no harsh bottom outline!) */}
            <path
              d="M248 256 C248 232, 312 232, 312 256 L326 342 C312 364, 248 364, 234 342 Z"
              fill="url(#avNeckGrad)"
            />
            {/* Clean left & right neck-side ink lines stopping cleanly inside the collar */}
            <path
              d="M248 256 L238 332"
              stroke="#18181b"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M312 256 L322 332"
              stroke="#18181b"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Chin cast shadow on upper neck */}
            <path
              d="M248 258 C260 294, 300 294, 312 258 L315 282 C298 308, 262 308, 245 282 Z"
              fill="#8c5739"
              opacity="0.58"
            />
            {/* Subtle sternocleidomastoid & collarbone lines */}
            <path
              d="M255 294 Q265 324 274 344 M305 294 Q295 324 286 344"
              stroke="#9a6445"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.6"
            />
            <path
              d="M236 348 Q256 356 271 351 M324 348 Q304 356 289 351"
              stroke="#a8704e"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.55"
            />

            {/* ==================== HEAD GROUP (nested inside neck — forward kinematics!) ==================== */}
            <g ref={headRef}>
          {/* Back hair layer */}
          <g ref={backHairRef}>
            <path
              d="M196 196 C178 164, 174 118, 198 84 C216 58, 246 42, 280 44 C314 42, 344 58, 362 84 C386 118, 382 164, 364 196 C358 176, 352 152, 342 132 L218 132 C208 152, 202 176, 196 196 Z"
              fill="#171514"
              stroke="#18181b"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>

          {/* Ears layer (clickable for playful head shake!) */}
          <g ref={earsRef} className="avatar-hit-zone" onClick={handleEarClick}>
            <path
              d="M206 184 C194 180, 188 194, 192 212 C196 228, 206 236, 214 232"
              fill="#cf9671"
              stroke="#18181b"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M203 196 C198 202, 199 216, 206 222"
              stroke="#9a6445"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M354 184 C366 180, 372 194, 368 212 C364 228, 354 236, 346 232"
              fill="#cf9671"
              stroke="#18181b"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M357 196 C362 202, 361 216, 354 222"
              stroke="#9a6445"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>

          {/* Sculpted face silhouette (hover for sunglasses peek + brow cock + wink) */}
          <g
            className="avatar-hit-zone"
            onMouseEnter={() => setHoverZone('face')}
            onMouseLeave={() => setHoverZone('none')}
            onClick={handleFaceClick}
          >
            <path
              d="M208 132 C206 168, 206 206, 216 232 C226 254, 254 276, 280 278 C306 276, 334 254, 344 232 C354 206, 354 168, 352 132 C350 96, 322 76, 280 76 C238 76, 210 96, 208 132 Z"
              fill="url(#avSkinBase)"
              stroke="#18181b"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              ref={cheekGlowRef}
              d="M222 208 Q232 216 244 214 M338 208 Q328 216 316 214"
              stroke="#f0c8a8"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M214 128 Q280 144 346 128 L346 112 Q280 100 214 112 Z"
              fill="#a8704e"
              opacity="0.28"
            />
          </g>

          {/* ==================== FACIAL FEATURES (2.5D forward parallax) ==================== */}
          <g
            ref={faceFeaturesRef}
            className="avatar-hit-zone"
            onMouseEnter={() => setHoverZone('face')}
            onMouseLeave={() => setHoverZone('none')}
            onClick={handleFaceClick}
          >
            {/* EYES (Visible through transparent lenses) */}
            <g ref={eyesGroupRef}>
              {/* Left eye */}
              <path
                d="M222 173 Q244 160 264 173 Q244 184 222 173 Z"
                fill="#f6f3ef"
                stroke="#18181b"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <g clipPath="url(#avLeftEyeClip)">
                <g ref={leftPupilRef}>
                  <circle cx="244" cy="173" r="8.2" fill="#3a2417" />
                  <circle cx="244" cy="173" r="6.3" fill="#5c3923" />
                  <circle cx="244" cy="173" r="5.1" fill="none" stroke="#7c5032" strokeWidth="1" opacity="0.55" />
                  <circle cx="244" cy="173" r="3.8" fill="#110b08" />
                  <circle cx="246.8" cy="170.2" r="2.1" fill="#ffffff" />
                  <circle cx="241.5" cy="175.8" r="1.05" fill="#ffffff" opacity="0.72" />
                </g>
                <path d="M220 165 Q244 159 266 165 L266 170 Q244 165 220 170 Z" fill="#18181b" opacity="0.2" />
                {/* Lower eyelid (subtle smile/yawn squint) */}
                <g ref={leftLowerLidRef} transform="translate(0, 0)">
                  <rect x="219" y="184.5" width="48" height="14" fill="#d49b76" />
                  <path d="M221 184.5 Q244 180 265 184.5" stroke="#18181b" strokeWidth="1.6" fill="none" opacity="0.75" />
                </g>
                {/* Upper eyelid (slides top-down with moving lash line) */}
                <g ref={leftEyelidRef} transform="translate(0, -27)">
                  <rect x="219" y="158" width="48" height="27.5" fill="#d49b76" />
                  <path d="M221 181 Q244 176 265 181" stroke="#b97d58" strokeWidth="1.3" fill="none" opacity="0.6" />
                  <path d="M220 185.2 Q244 188.5 266 185.2" stroke="#18181b" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                </g>
              </g>
              <path d="M221 173 Q244 159 265 173" stroke="#18181b" strokeWidth="3.2" strokeLinecap="round" />

              {/* Right eye (supports independent wink!) */}
              <path
                d="M296 173 Q316 160 338 173 Q316 184 296 173 Z"
                fill="#f6f3ef"
                stroke="#18181b"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <g clipPath="url(#avRightEyeClip)">
                <g ref={rightPupilRef}>
                  <circle cx="316" cy="173" r="8.2" fill="#3a2417" />
                  <circle cx="316" cy="173" r="6.3" fill="#5c3923" />
                  <circle cx="316" cy="173" r="5.1" fill="none" stroke="#7c5032" strokeWidth="1" opacity="0.55" />
                  <circle cx="316" cy="173" r="3.8" fill="#110b08" />
                  <circle cx="318.8" cy="170.2" r="2.1" fill="#ffffff" />
                  <circle cx="313.5" cy="175.8" r="1.05" fill="#ffffff" opacity="0.72" />
                </g>
                <path d="M294 165 Q316 159 340 165 L340 170 Q316 165 294 170 Z" fill="#18181b" opacity="0.2" />
                {/* Lower eyelid (subtle smile/yawn/wink squint) */}
                <g ref={rightLowerLidRef} transform="translate(0, 0)">
                  <rect x="293" y="184.5" width="48" height="14" fill="#d49b76" />
                  <path d="M295 184.5 Q316 180 339 184.5" stroke="#18181b" strokeWidth="1.6" fill="none" opacity="0.75" />
                </g>
                {/* Upper eyelid (slides top-down with moving lash line) */}
                <g ref={rightEyelidRef} transform="translate(0, -27)">
                  <rect x="293" y="158" width="48" height="27.5" fill="#d49b76" />
                  <path d="M295 181 Q316 176 339 181" stroke="#b97d58" strokeWidth="1.3" fill="none" opacity="0.6" />
                  <path d="M294 185.2 Q316 188.5 340 185.2" stroke="#18181b" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                </g>
              </g>
              <path d="M295 173 Q316 159 339 173" stroke="#18181b" strokeWidth="3.2" strokeLinecap="round" />
            </g>

            {/* Nose (clickable boop!) */}
            <g className="avatar-hit-zone" onClick={handleNoseBoop}>
              <circle cx="280" cy="202" r="14" fill="transparent" />
              <path
                d="M276 178 L272 204 C271 210, 275 213, 280 213 C285 213, 289 210, 288 205"
                stroke="#18181b"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M273 206 C276 211, 284 211, 287 206"
                stroke="#9a6445"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.75"
              />
              <path
                d="M279 182 L278 202"
                stroke="#efc7a7"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.65"
              />
            </g>

            {/* Disconnected Mustache (lifts subtly while speaking) */}
            <path
              ref={mustacheRef}
              d="M254 229 C260 221, 272 219, 280 221 C288 219, 300 221, 306 229 C300 226, 289 225, 280 226 C271 225, 260 226, 254 229 Z"
              fill="url(#avBeardGrad)"
              stroke="#18181b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Disconnected Chin Beard + Soul Patch (drops in sync with lower jaw while talking) */}
            <path
              ref={chinBeardRef}
              d="M254 258 C261 261, 270 262, 275 260 L275 250 Q280 247 285 250 L285 260 C290 262, 299 261, 306 258 C303 270, 293 278, 280 279 C267 278, 257 270, 254 258 Z"
              fill="url(#avBeardGrad)"
              stroke="#18181b"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />

            {/* Confident Smirk + Animated Talking Mouth */}
            <g ref={mouthRef}>
              <g ref={smirkRef}>
                <path
                  d="M258 237 C269 240, 288 239, 302 233"
                  stroke="#18181b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M271 243 Q280 245 289 242"
                  stroke="#a86f4c"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>

              {/* Sad / Broke Frown Mouth */}
              <g ref={sadMouthRef} opacity="0">
                <path
                  d="M261 241 C271 234, 289 234, 299 241"
                  stroke="#18181b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M273 244 Q280 242 287 244"
                  stroke="#a86f4c"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.6"
                />
              </g>

              {/* Big Rounded Yawn Mouth (after 5s inactivity) */}
              <g ref={yawnMouthRef} opacity="0">
                <g clipPath="url(#avYawnMouthClip)">
                  <ellipse cx="280" cy="242" rx="11" ry="8.5" fill="#2e1314" />
                  <ellipse cx="280" cy="241.5" rx="7" ry="5" fill="#1c0a0b" opacity="0.65" />
                  <path
                    d="M270 233.8 Q280 232.8 290 233.8 L289 236.6 Q280 237.2 271 236.6 Z"
                    fill="#f7f5f2"
                  />
                  <ellipse cx="280" cy="249.5" rx="8.5" ry="4.5" fill="#b85454" />
                  <ellipse cx="280" cy="248" rx="5" ry="2" fill="#cf6c6c" opacity="0.45" />
                </g>
                <ellipse
                  cx="280"
                  cy="242"
                  rx="11"
                  ry="8.5"
                  fill="none"
                  stroke="#18181b"
                  strokeWidth="2.1"
                  vectorEffect="non-scaling-stroke"
                />
              </g>

              {/* Open Talking Mouth (scales smoothly during speech) */}
              <g ref={talkMouthRef} opacity="0">
                <path
                  d="M261 233 Q280 231 299 233 C300 243, 291 248, 280 248 C269 248, 260 243, 261 233 Z"
                  fill="#381818"
                  stroke="#18181b"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                {/* Crisp upper teeth */}
                <path
                  d="M264 234 Q280 232.5 296 234 L295 237.5 Q280 238.5 265 237.5 Z"
                  fill="#f7f5f2"
                />
                {/* Subtle warm tongue */}
                <path
                  d="M269 245 Q280 241 291 245 C288 247.5, 272 247.5, 269 245 Z"
                  fill="#b85454"
                />
              </g>
            </g>

            {/* Independent Expressive Eyebrows */}
            <g ref={leftBrowRef}>
              <path
                d="M214 152 C226 144, 250 144, 267 152 L265 159 C248 153, 228 153, 214 158 Z"
                fill="#1f1a17"
                stroke="#18181b"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </g>
            <g ref={rightBrowRef}>
              <path
                d="M346 152 C334 144, 310 144, 293 152 L295 159 C312 153, 332 153, 346 158 Z"
                fill="#1f1a17"
                stroke="#18181b"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </g>

            {/* ==================== TRANSPARENT GLASSES GROUP ==================== */}
            <g ref={sunglassesRef}>
              <path
                d="M198 164 L206 166 M362 164 L354 166"
                stroke="#18181b"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              {/* Hollow eyeglasses frame with transparent lens apertures */}
              <path
                d="M201 162 C214 152, 258 151, 272 162 L288 162 C302 151, 346 152, 359 162 C362 195, 343 214, 315 211 C292 208, 286 184, 284 173 L276 173 C274 184, 268 208, 245 211 C217 214, 198 195, 201 162 Z M206 164 C216 156, 255 156, 267 166 C271 178, 266 203, 245 206 C220 209, 204 192, 206 164 Z M293 166 C305 156, 344 156, 354 164 C356 192, 340 209, 315 206 C294 203, 289 178, 293 166 Z"
                fill="#191b1f"
                fillRule="evenodd"
                stroke="#0c0d10"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M206 159 C220 153, 254 153, 269 160 M291 160 C306 153, 340 153, 354 159"
                stroke="#5b616c"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.8"
              />

              {/* Left Transparent Lens */}
              <path
                d="M206 164 C216 156, 255 156, 267 166 C271 178, 266 203, 245 206 C220 209, 204 192, 206 164 Z"
                fill="url(#avLensGrad)"
              />
              <g clipPath="url(#avLeftLensClip)">
                <g ref={lensShineLeftRef}>
                  <path d="M214 148 L230 148 L212 216 L196 216 Z" fill="#ffffff" opacity="0.22" />
                  <path d="M240 148 L246 148 L228 216 L222 216 Z" fill="#ffffff" opacity="0.12" />
                </g>
              </g>

              {/* Right Transparent Lens */}
              <path
                d="M293 166 C305 156, 344 156, 354 164 C356 192, 340 209, 315 206 C294 203, 289 178, 293 166 Z"
                fill="url(#avLensGrad)"
              />
              <g clipPath="url(#avRightLensClip)">
                <g ref={lensShineRightRef}>
                  <path d="M306 148 L322 148 L304 216 L288 216 Z" fill="#ffffff" opacity="0.24" />
                  <path d="M332 148 L338 148 L320 216 L314 216 Z" fill="#ffffff" opacity="0.14" />
                </g>
              </g>
            </g>
          </g>

          {/* ==================== FRONT PARTED HAIR (Hover sway & click rustle) ==================== */}
          <g
            ref={frontHairRef}
            className="avatar-hit-zone"
            onMouseEnter={() => setHoverZone('hair')}
            onMouseLeave={() => setHoverZone('none')}
            onClick={handleHairClick}
          >
            <path
              d="M202 184 C184 166, 174 134, 184 102 C178 96, 186 82, 198 76 C206 54, 232 42, 258 46 C266 34, 286 30, 298 42 C324 38, 352 52, 362 76 C374 82, 382 96, 376 102 C386 134, 376 166, 358 184 C354 154, 344 132, 326 116 C318 128, 308 138, 302 144 C308 124, 304 104, 288 94 C284 104, 276 114, 266 122 C272 106, 268 94, 256 96 C236 106, 224 128, 214 148 C210 162, 206 174, 202 184 Z"
              fill="url(#avHairGrad)"
              stroke="#18181b"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              ref={bangLeftRef}
              d="M254 94 C238 112, 232 130, 236 146 C244 130, 254 114, 268 102"
              fill="#231f1d"
              stroke="#18181b"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              ref={bangRightRef}
              d="M294 92 C312 110, 322 128, 316 146 C308 128, 298 112, 284 100"
              fill="#231f1d"
              stroke="#18181b"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M214 88 C230 68, 254 62, 272 68 M346 88 C330 68, 306 62, 288 68"
              stroke="#4a4440"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M198 124 C206 104, 222 90, 240 84 M362 124 C354 104, 338 90, 320 84"
              stroke="#3a3532"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M278 48 C276 66, 278 82, 282 94"
              stroke="#111010"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          {/* Clean, minimal orbiting dizzy halo above head */}
          <g ref={dizzyHaloRef} opacity="0" pointerEvents="none" aria-hidden="true">
            <ellipse
              cx="280"
              cy="22"
              rx="40"
              ry="9"
              fill="none"
              stroke="#18181b"
              strokeWidth="3.4"
              opacity="0.35"
            />
            <ellipse
              cx="280"
              cy="22"
              rx="40"
              ry="9"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.6"
              opacity="0.88"
            />
            <g ref={dizzyOrb1Ref} transform="translate(320, 22)">
              <circle r="4.2" fill="#ffffff" stroke="#18181b" strokeWidth="1.6" />
            </g>
            <g ref={dizzyOrb2Ref} transform="translate(240, 22)">
              <circle r="4.2" fill="#ffffff" stroke="#18181b" strokeWidth="1.6" />
            </g>
          </g>

          {/* Anime/Comic Blue Sweat-Drop on temple when broke! */}
          <g className={`avatar-sweat ${brokeFx ? 'avatar-sweat--active' : ''}`} aria-hidden="true">
            <path
              d="M346 130 C346 130, 355 144, 355 151 C355 156, 351 160, 346 160 C341 160, 337 156, 337 151 C337 144, 346 130, 346 130 Z"
              fill="#7dd3fc"
              stroke="#18181b"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M343 149 C342 152, 343 155, 345 156"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
            </g>
          </g>
        </g>

        {/* Comic Sparkle Burst FX (triggers on double-click, pocket pop, or 3-tap combo) */}
        <g
          className={`avatar-sparkles ${sparkleBurst ? 'avatar-sparkles--active' : ''}`}
          aria-hidden="true"
        >
          <path
            d="M156 122 L160 136 L174 140 L160 144 L156 158 L152 144 L138 140 L152 136 Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M406 106 L409 117 L420 120 L409 123 L406 134 L403 123 L392 120 L403 117 Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M126 232 L128.5 240 L136.5 242.5 L128.5 245 L126 253 L123.5 245 L115.5 242.5 L123.5 240 Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M432 254 L434.5 262 L442.5 264.5 L434.5 267 L432 275 L429.5 267 L421.5 264.5 L429.5 262 Z"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

export default InteractiveAvatar2D;
