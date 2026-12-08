import { memo, useEffect, useRef, useState } from 'react';

/*
 * Full-screen preloader.
 * Sequence: "BIKASH" letters rise and fill (outline -> solid, bottom to top),
 * glide out as "DHAKAL" rises and fills in, then the curtain lifts cleanly.
 * Phases: 'first' -> 'second' -> 'exit' -> unmounted.
 */
const WORD_CHARS = ['BIKASH', 'DHAKAL'].map((word) => word.split(''));
const CURRENT_YEAR = new Date().getFullYear();

const TIMING = {
  second: 1400, // first word finished, swap to second
  exit: 2800, // second word finished, lift curtain
  done: 3700, // curtain fully gone
};

const Word = memo(function Word({ chars, state }) {
  return (
    <span className={`pl-word pl-word--${state}`} aria-hidden="true">
      {chars.map((ch, i) => (
        <span className="pl-char" key={i} style={{ '--i': i }}>
          <span className="pl-char-outline">{ch}</span>
          <span className="pl-char-fill">{ch}</span>
        </span>
      ))}
    </span>
  );
});

// Evaluated once per page load: has the intro already played this session?
let SEEN = false;
try {
  SEEN = sessionStorage.getItem('preloaderSeen') === '1';
  sessionStorage.setItem('preloaderSeen', '1');
} catch { /* storage unavailable */ }
if (SEEN && typeof document !== 'undefined') {
  document.body.classList.add('is-loaded');
}

function Preloader() {
  const [phase, setPhase] = useState(SEEN ? 'done' : 'first');
  const countRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    // Returning visitors in the same session: no intro at all.
    if (SEEN) {
      document.body.classList.add('is-loaded');
      return undefined;
    }
    const reduce =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = reduce ? { second: 150, exit: 300, done: 500 } : TIMING;

    document.body.classList.add('is-preloading');

    // Progress counter 0 → 100 synced to the fill sequence.
    // Anchored to the first RAF timestamp so frame 1 always starts smoothly at 0.
    // Written straight to the DOM so React never re-renders per frame.
    const countNode = countRef.current?.firstChild ?? null;
    const barEl = barRef.current;
    let start = 0;
    let raf = 0;
    let last = -1;
    const tick = (now) => {
      if (!start) start = now;
      const p = Math.min(1, (now - start) / t.exit);
      const eased = 1 - Math.pow(1 - p, 2.2);
      if (barEl) barEl.style.transform = `scaleX(${eased})`;
      const value = Math.round(eased * 100);
      if (value !== last) {
        last = value;
        if (countNode) countNode.nodeValue = String(value).padStart(3, '0');
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const timers = [
      setTimeout(() => setPhase('second'), t.second),
      setTimeout(() => {
        SEEN = true;
        setPhase('exit');
        document.body.classList.remove('is-preloading');
        document.body.classList.add('is-loaded');
      }, t.exit),
      setTimeout(() => {
        SEEN = true;
        setPhase('done');
      }, t.done),
    ];

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      document.body.classList.remove('is-preloading');
    };
  }, []);

  if (phase === 'done') return null;

  const firstState = phase === 'first' ? 'active' : 'out';
  const secondState = phase === 'first' ? 'idle' : 'active';

  return (
    <div className={`preloader preloader--${phase}`} role="status" aria-label="Loading Bikash Dhakal">
      <div className="pl-top">
        <span>Portfolio</span>
        <span>©{CURRENT_YEAR}</span>
      </div>

      <div className="pl-stage">
        <Word chars={WORD_CHARS[0]} state={firstState} />
        <Word chars={WORD_CHARS[1]} state={secondState} />
      </div>

      <div className="pl-bottom">
        <span>Full Stack &amp; DevOps Engineer</span>
        <span className="pl-count" ref={countRef}>
          {'000'}
          <small>%</small>
        </span>
      </div>

      <span className="pl-bar-track" aria-hidden="true">
        <span ref={barRef} className="pl-bar" style={{ transform: 'scaleX(0)' }} />
      </span>
    </div>
  );
}

export default Preloader;
