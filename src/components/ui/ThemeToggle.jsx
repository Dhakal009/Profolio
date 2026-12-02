import { useId } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

function ThemeToggle() {
  const { theme, toggleTheme, isTransitioning } = useTheme();
  const maskId = useId();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={`icon-btn theme-toggle ${isDark ? 'is-dark' : 'is-light'}`}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={!isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      disabled={isTransitioning}
    >
      <svg className="theme-toggle-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            className="theme-toggle-cutout"
            cx={isDark ? '16' : '26'}
            cy={isDark ? '8' : '2'}
            r="7"
            fill="black"
          />
        </mask>

        <circle
          className="theme-toggle-core"
          cx="12"
          cy="12"
          r={isDark ? '7' : '4.6'}
          fill="currentColor"
          mask={`url(#${maskId})`}
        />

        <g
          className="theme-toggle-rays"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <line x1="12" y1="2.2" x2="12" y2="4.4" />
          <line x1="12" y1="19.6" x2="12" y2="21.8" />
          <line x1="2.2" y1="12" x2="4.4" y2="12" />
          <line x1="19.6" y1="12" x2="21.8" y2="12" />
          <line x1="5.07" y1="5.07" x2="6.63" y2="6.63" />
          <line x1="17.37" y1="17.37" x2="18.93" y2="18.93" />
          <line x1="5.07" y1="18.93" x2="6.63" y2="17.37" />
          <line x1="17.37" y1="6.63" x2="18.93" y2="5.07" />
        </g>
      </svg>
    </button>
  );
}

export default ThemeToggle;
