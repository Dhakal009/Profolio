import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { LenisProvider, useLenis } from '../../contexts/LenisContext';
import Header from './Header';
import Footer from './Footer';
import SkipLink from '../ui/SkipLink';
import BackToTop from '../ui/BackToTop';
import Preloader from '../hero/Preloader';
import FloatingFolder from '../ui/FloatingFolder';
import { getScrollTarget } from '../../utils/scrollTarget';

// Self-hosted font (latin subset only — avoids bundling 24 unused Cyrillic/Greek/Vietnamese files).
import '@fontsource/inter/latin-800.css';
import '@fontsource/inter/latin-900.css';

// Lazy-load the chat dialog + search/chat engines (~83 KB JS + 24 KB CSS) only when opened.
const AvatarChatDialog = lazy(() => import('../hero/AvatarChatDialog'));

// Freezes the exiting route element during AnimatePresence transitions
// so the old page never flashes the incoming route's content while fading out.
function AnimatedOutlet() {
  const outlet = useOutlet();
  const isPresent = useIsPresent();
  const frozenOutletRef = useRef(outlet);
  if (isPresent) {
    frozenOutletRef.current = outlet;
  }
  return frozenOutletRef.current;
}

// Adds `is-visible` to `.reveal` elements as they enter the viewport.
function useGlobalReveal(pathname, readyTick) {
  useEffect(() => {
    let observer = null;

    const observeUnrevealed = () => {
      const elements = document.querySelectorAll('.reveal:not(.is-visible)');
      if (!elements.length) return;

      if (!('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('is-visible'));
        return;
      }

      if (!observer) {
        observer = new IntersectionObserver(
          (entries) => {
            let i = 0;
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.style.setProperty('--reveal-delay', `${Math.min(i, 6) * 50}ms`);
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
              i += 1;
            });
          },
          { threshold: 0.05, rootMargin: '0px 0px 50px 0px' }
        );
      }

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });
    };

    observeUnrevealed();
    const timers = [50, 250, 550].map((ms) => setTimeout(observeUnrevealed, ms));

    // Coalesce DOM mutations into one scan per frame (animations can fire
    // hundreds of mutations a second; scanning + measuring on each one janks).
    let scanRaf = 0;
    const scheduleScan = (mutations) => {
      if (scanRaf) return;
      if (!mutations.some((m) => m.addedNodes.length)) return;
      scanRaf = requestAnimationFrame(() => {
        scanRaf = 0;
        observeUnrevealed();
      });
    };
    const mutationObserver = new MutationObserver(scheduleScan);
    const scanRoot = document.getElementById('pageMain') || document.body;
    mutationObserver.observe(scanRoot, { childList: true, subtree: true });

    return () => {
      timers.forEach(clearTimeout);
      if (scanRaf) cancelAnimationFrame(scanRaf);
      mutationObserver.disconnect();
      if (observer) observer.disconnect();
    };
  }, [pathname, readyTick]);
}

// Scroll to top (or to the #hash target) whenever the route changes
function useRouteScroll(pathname, hash, state, readyTick) {
  const { lenis, scrollTo } = useLenis();
  const isInitialLoadRef = useRef(true);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      prevPathRef.current = pathname;
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
      return;
    }

    // Defer scroll reset/jump on pathname change until AnimatePresence finishes
    // exiting the previous page so it doesn't snap to top mid-fade-out.
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      return;
    }

    const targetId = state?.scrollTo || (hash ? hash.slice(1) : null);

    const tryScroll = () => {
      if (!targetId) return false;
      const target = document.getElementById(targetId);
      if (!target) return false;
      if (lenis) lenis.resize();
      const destination = getScrollTarget(target);
      if (lenis) scrollTo(destination, { offset: -40, duration: 1.15, force: true });
      else target.scrollIntoView({ behavior: 'smooth' });
      return true;
    };

    if (targetId) {
      if (tryScroll()) return;
      let t2;
      let t3;
      const t1 = setTimeout(() => {
        if (!tryScroll()) {
          t2 = setTimeout(() => {
            if (!tryScroll()) {
              t3 = setTimeout(tryScroll, 260);
            }
          }, 160);
        }
      }, 80);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }

    const frame = requestAnimationFrame(() => {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
        lenis.resize();
      } else {
        window.scrollTo(0, 0);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, state, readyTick, lenis, scrollTo]);
}

function Shell() {
  const { pathname, hash, state } = useLocation();
  const { lenis } = useLenis();
  const reduceMotion = useReducedMotion();
  const [readyTick, setReadyTick] = useState(0);
  const [avatarChatOpen, setAvatarChatOpen] = useState(false);
  const [chatEverOpened, setChatEverOpened] = useState(false);
  const [avatarChatZone, setAvatarChatZone] = useState('default');
  const [avatarPokeEvent, setAvatarPokeEvent] = useState(null);
  const avatarChatOpenRef = useRef(false);

  useEffect(() => {
    avatarChatOpenRef.current = avatarChatOpen;
    if (avatarChatOpen) setChatEverOpened(true);
    window.dispatchEvent(
      new CustomEvent('avatar-chat:visibility', { detail: { open: avatarChatOpen } })
    );
  }, [avatarChatOpen]);

  useEffect(() => {
    const onOpen = (e) => {
      const zone = e.detail?.zone || 'default';
      if (avatarChatOpenRef.current && e.detail?.fromAvatar) {
        setAvatarPokeEvent({ zone, ts: Date.now() });
        return;
      }
      setAvatarChatZone(zone);
      setAvatarChatOpen(true);
    };
    const onToggle = () => {
      setAvatarChatOpen((prev) => !prev);
    };
    const onClose = () => {
      setAvatarChatOpen(false);
    };

    window.addEventListener('avatar-chat:open', onOpen);
    window.addEventListener('avatar-chat:toggle', onToggle);
    window.addEventListener('avatar-chat:close', onClose);
    return () => {
      window.removeEventListener('avatar-chat:open', onOpen);
      window.removeEventListener('avatar-chat:toggle', onToggle);
      window.removeEventListener('avatar-chat:close', onClose);
    };
  }, []);
  const isProjects = pathname.startsWith('/projects');
  useGlobalReveal(pathname, readyTick);
  useRouteScroll(pathname, hash, state, readyTick);

  // Re-measure once fonts are ready (fixes wrong scroll lengths in production)
  useEffect(() => {
    document.fonts?.ready.then(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    });
  }, [lenis]);

  const handleExitComplete = () => {
    if (!hash && !state?.scrollTo) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
    lenis?.resize();
    ScrollTrigger.refresh();
    setReadyTick((n) => n + 1);
  };

  return (
    <>
      <SkipLink />
      <Preloader />
      <Header />
      <main id="pageMain" className="page-main" role="main">
        <AnimatePresence initial={false} mode="wait" onExitComplete={handleExitComplete}>
          <motion.div
            key={pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduceMotion
                ? { opacity: 0, transition: { duration: 0.01 } }
                : { opacity: 0, y: -16, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }
            }
            transition={{ duration: reduceMotion ? 0.01 : 0.42, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={(definition) => {
              if (definition && definition.opacity === 0) return;
              // Page is now at its final size: re-measure Lenis and every ScrollTrigger
              lenis?.resize();
              ScrollTrigger.refresh();
            }}
            className="page"
          >
            <Suspense fallback={<div className="route-fallback" aria-hidden="true" />}>
              <AnimatedOutlet />
            </Suspense>
            {!isProjects && <Footer />}
          </motion.div>
        </AnimatePresence>
      </main>
      {!isProjects && <BackToTop />}
      <FloatingFolder />
      {chatEverOpened && (
        <Suspense fallback={null}>
          <AvatarChatDialog
            isOpen={avatarChatOpen}
            openZone={avatarChatZone}
            pokeEvent={avatarPokeEvent}
            onClose={() => setAvatarChatOpen(false)}
            onChatStateChange={(detail) => {
              window.dispatchEvent(new CustomEvent('avatar-chat:state', { detail }));
            }}
          />
        </Suspense>
      )}
    </>
  );
}

function Layout() {
  return (
    <ThemeProvider>
      <LenisProvider>
        <Shell />
      </LenisProvider>
    </ThemeProvider>
  );
}

export default Layout;