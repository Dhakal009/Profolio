import { useEffect, useId, useState } from 'react';
import { useLenis } from '../../contexts/LenisContext';

const RING_RADIUS = 22.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function BackToTop() {
  const { lenis, scrollTo } = useLenis();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const gradId = useId();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y > 360);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    if (lenis) scrollTo(0, { duration: 1.2, force: true });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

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
          className="to-top-ring-fill"
          cx="24"
          cy="24"
          r={RING_RADIUS}
          stroke={`url(#${gradId})`}
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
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