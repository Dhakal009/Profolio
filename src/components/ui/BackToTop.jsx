import { useEffect, useId, useRef, useState } from 'react';
import { useLenis } from '../../contexts/LenisContext';

const RING_RADIUS = 22.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function BackToTop() {
  const { lenis, scrollTo } = useLenis();
  const [visible, setVisible] = useState(false);
  const ringFillRef = useRef(null);
  const gradId = useId();

  useEffect(() => {
    let rafId = 0;
    let docHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const measureDocHeight = () => {
      docHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const syncScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const nextVisible = y > 360;
      setVisible((prev) => (prev === nextVisible ? prev : nextVisible));

      if (ringFillRef.current) {
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        const dashOffset = RING_CIRCUMFERENCE * (1 - progress);
        ringFillRef.current.style.strokeDashoffset = dashOffset.toFixed(2);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(syncScroll);
    };

    const onResize = () => {
      measureDocHeight();
      onScroll();
    };

    syncScroll();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(onResize)
        : null;
    ro?.observe(document.documentElement);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const scrollToTop = () => {
    if (lenis) scrollTo(0, { duration: 1.2, force: true });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      className={`icon-btn to-top ${visible ? 'visible' : ''}`}
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
    >
      {/* Live scroll-progress ring forming the button's outer border */}
      <svg className="to-top-ring" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>
        <circle className="to-top-ring-track" cx="24" cy="24" r={RING_RADIUS} />
        <circle
          ref={ringFillRef}
          className="to-top-ring-fill"
          cx="24"
          cy="24"
          r={RING_RADIUS}
          stroke={`url(#${gradId})`}
          strokeDasharray={RING_CIRCUMFERENCE}
          style={{ strokeDashoffset: RING_CIRCUMFERENCE }}
        />
      </svg>

      {/* Kinetic dual-arrow launch micro-interaction */}
      <span className="to-top-arrows" aria-hidden="true">
        <svg className="to-top-arrow to-top-arrow--primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 18V6M6.5 11.5L12 6l5.5 5.5" />
        </svg>
        <svg className="to-top-arrow to-top-arrow--echo" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 18V6M6.5 11.5L12 6l5.5 5.5" />
        </svg>
      </span>
    </button>
  );
}

export default BackToTop;