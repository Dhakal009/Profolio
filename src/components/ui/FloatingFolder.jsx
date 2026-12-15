import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';
import { useOptionalLenis } from '../../contexts/LenisContext';

const PAGES = [
  {
    id: 'all-projects',
    num: '01',
    title: 'All Projects',
    subtitle: 'Interactive demos & selected work',
    path: '/projects',
    accent: '#38bdf8',
  },
  {
    id: 'resume',
    num: '02',
    title: 'Resume',
    subtitle: 'Experience, education & CV',
    path: '/resume',
    accent: '#a78bfa',
  },
  {
    id: 'tech-stack',
    num: '03',
    title: 'Tech Stack',
    subtitle: 'Architecture & tools powering this site',
    path: '/tech-stack',
    accent: '#34d399',
  },
];

const EASE_OUT_QUART = [0.22, 1, 0.36, 1];

const DrawerIcon = () => (
  <svg
    className="pages-drawer-tab-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* Cabinet body */}
    <rect x="2.5" y="3" width="19" height="17" rx="2.75" fill="currentColor" fillOpacity="0.08" />
    {/* Upper drawer face */}
    <rect
      x="5"
      y="5.5"
      width="14"
      height="5"
      rx="1.25"
      fill="currentColor"
      fillOpacity="0.22"
      strokeWidth="1.5"
    />
    {/* Upper drawer handle */}
    <path d="M9.5 8h5" strokeWidth="2.2" />
    {/* Lower drawer face */}
    <rect
      x="5"
      y="12.5"
      width="14"
      height="5"
      rx="1.25"
      fill="currentColor"
      fillOpacity="0.14"
      strokeWidth="1.5"
    />
    {/* Lower drawer handle */}
    <path d="M9.5 15h5" strokeWidth="2.2" />
    {/* Cabinet feet */}
    <path d="M6 20v1.5M18 20v1.5" strokeWidth="2" />
  </svg>
);

function PagesDrawer({ isDark, currentPath, onClose, onSelect }) {
  const isPresent = useIsPresent();
  const panelRef = useRef(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      const canScroll = el.scrollHeight > el.clientHeight + 1;
      if (!canScroll) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const atTop = el.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
      e.stopPropagation();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <motion.div
      className={`pages-drawer-backdrop ${isPresent ? 'pointer-events-auto' : 'pointer-events-none'}`}
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation pages"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.28, ease: EASE_OUT_QUART } }}
      exit={{ opacity: 0, transition: { duration: 0.22, ease: EASE_OUT_QUART } }}
      onClick={() => {
        if (isPresent) onClose();
      }}
    >
      <motion.aside
        ref={panelRef}
        className={`pages-drawer-panel ${isDark ? 'is-dark' : 'is-light'}`}
        onClick={(e) => e.stopPropagation()}
        initial={{ x: '104%', opacity: 0.65 }}
        animate={{ x: 0, opacity: 1, transition: { duration: 0.42, ease: EASE_OUT_QUART } }}
        exit={{ x: '104%', opacity: 0.4, transition: { duration: 0.26, ease: [0.32, 0.72, 0, 1] } }}
      >
        <div className="pages-drawer-ambient" aria-hidden="true" />
        <div className="pages-drawer-sheen" aria-hidden="true" />

        <div className="pages-drawer-head">
          <span className="pages-drawer-eyebrow">Pages</span>
          <button
            type="button"
            onClick={() => {
              if (isPresent) onClose();
            }}
            aria-label="Close quick navigation"
            className="pages-drawer-close"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="pages-drawer-list" aria-label="Site pages">
          {PAGES.map((page, index) => {
            const isCurrent = currentPath === page.path;
            return (
              <motion.button
                key={page.id}
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => {
                  if (isPresent) onSelect(page);
                }}
                style={{ '--drawer-item-accent': page.accent }}
                initial={{ opacity: 0, x: 24 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: { duration: 0.36, delay: 0.05 + index * 0.055, ease: EASE_OUT_QUART },
                }}
                exit={{ opacity: 0, x: 14, transition: { duration: 0.14 } }}
                className={`pages-drawer-item ${isCurrent ? 'is-current' : ''}`}
              >
                <span className="pages-drawer-item-glow" aria-hidden="true" />
                <span className="pages-drawer-item-bar" aria-hidden="true" />
                <div className="pages-drawer-item-body">
                  <div className="pages-drawer-item-meta">
                    <span className="pages-drawer-item-num">{page.num}</span>
                    {isCurrent && <span className="pages-drawer-item-live" aria-hidden="true" />}
                  </div>
                  <div className="pages-drawer-item-title">{page.title}</div>
                  <div className="pages-drawer-item-sub">{page.subtitle}</div>
                </div>
              </motion.button>
            );
          })}
        </nav>
      </motion.aside>
    </motion.div>
  );
}

export default function FloatingFolder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  const { lenis } = useOptionalLenis() || {};
  const [isOpen, setIsOpen] = useState(false);
  const releaseScrollRef = useRef(() => {});

  // Close drawer if route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  // Lock background scroll while drawer is open
  useEffect(() => {
    if (!isOpen) return undefined;

    lenis?.stop();
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      lenis?.start();
    };
    releaseScrollRef.current = release;

    return () => {
      release();
    };
  }, [isOpen, lenis]);

  const isDark = theme === 'dark';

  const handleItemClick = useCallback(
    (item) => {
      releaseScrollRef.current();
      setIsOpen(false);
      if (!item?.path) return;
      if (item.path !== location.pathname) {
        navigate(item.path);
      } else if (lenis) {
        lenis.scrollTo(0, { duration: 0.7, force: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [lenis, location.pathname, navigate]
  );

  return (
    <>
      {/* Bottom-right architectural pull-out drawer handle */}
      <div className="floating-folder" aria-label="Quick navigation drawer trigger">
        <button
          type="button"
          className={`pages-drawer-tab ${isOpen ? 'is-open' : ''}`}
          aria-label="Open pages drawer"
          aria-expanded={isOpen}
          title="Pages"
          onClick={() => setIsOpen((v) => !v)}
        >
          <span className="pages-drawer-tab-grip" aria-hidden="true" />
          <DrawerIcon />
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <PagesDrawer
            key="pages-drawer"
            isDark={isDark}
            currentPath={location.pathname}
            onClose={() => setIsOpen(false)}
            onSelect={handleItemClick}
          />
        )}
      </AnimatePresence>
    </>
  );
}
