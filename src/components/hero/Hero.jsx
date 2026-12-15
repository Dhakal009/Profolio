import { useEffect, useRef } from 'react';
import InteractiveAvatar2D from './InteractiveAvatar2D';
import './hero-parallax.css';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Split a word into masked characters for the staggered rise-in
function SplitWord({ text, offset = 0 }) {
  return text.split('').map((ch, i) => (
    <span className="hero-char-mask" key={i} aria-hidden="true">
      <span className="hero-char" style={{ '--ci': i + offset }}>
        {ch}
      </span>
    </span>
  ));
}

function Hero() {
  const heroRef = useRef(null);
  const glowRef = useRef(null);
  const nameRef = useRef(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const stackSection = el.closest('.stack-section');
    let stackActive = stackSection ? stackSection.dataset.stackActive !== 'false' : true;

    const finePointer = window.matchMedia?.('(pointer: fine)').matches;

    // target = where the value should be, cur = eased value actually shown
    const target = { mx: 0, my: 0, sp: 0 };
    const cur = { mx: 0, my: 0, sp: 0 };
    const EPS = 0.0004;

    let height = el.offsetHeight || window.innerHeight;
    let vh = window.innerHeight;
    let vw = window.innerWidth;
    let raf = 0;

    // Scroll progress of the hero: 0 = fully in view, 1 = scrolled past (zero layout reads).
    const readScroll = () => {
      target.sp = clamp(window.scrollY / Math.max(height, 1), 0, 1);
    };

    const avatarStage = el.querySelector('.hero-avatar-stage');

    // Write compositor properties directly to the 3 parallax layers instead of
    // mutating inherited CSS variables on .hero (avoids 60fps style recalc on the SVG tree).
    const write = () => {
      const glow = glowRef.current;
      const name = nameRef.current;
      const mx = cur.mx;
      const my = cur.my;
      const sp = cur.sp;

      if (glow) {
        glow.style.translate = `${(mx * 40).toFixed(2)}px ${(my * 28 + sp * vh * 0.16).toFixed(2)}px`;
        glow.style.scale = (1 + sp * 0.35).toFixed(4);
        glow.style.opacity = (0.4 - sp * 0.25).toFixed(3);
      }
      if (name) {
        name.style.translate = `${(mx * 28).toFixed(2)}px ${(my * 16 + sp * vh * 0.12).toFixed(2)}px`;
        name.style.scale = (1 + sp * 0.1).toFixed(4);
        name.style.opacity = (1 - sp * 0.7).toFixed(3);
      }
      if (avatarStage) {
        avatarStage.style.translate = `0px ${(sp * vh * 0.05).toFixed(2)}px`;
      }
    };

    // Runs only while something is still easing, then stops by itself.
    const frame = () => {
      cur.mx += (target.mx - cur.mx) * 0.06;
      cur.my += (target.my - cur.my) * 0.06;
      cur.sp += (target.sp - cur.sp) * 0.12;

      const settled =
        Math.abs(target.mx - cur.mx) < EPS &&
        Math.abs(target.my - cur.my) < EPS &&
        Math.abs(target.sp - cur.sp) < EPS;

      if (settled) {
        cur.mx = target.mx;
        cur.my = target.my;
        cur.sp = target.sp;
        write();
        raf = 0;
        return;
      }
      write();
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && stackActive) raf = requestAnimationFrame(frame);
    };

    const onScroll = () => {
      if (!stackActive) return;
      readScroll();
      wake();
    };

    const onPointer = (e) => {
      if (!stackActive) return;
      target.mx = e.clientX / Math.max(vw, 1) - 0.5;
      target.my = e.clientY / Math.max(vh, 1) - 0.5;
      wake();
    };

    const onLeave = () => {
      target.mx = 0;
      target.my = 0;
      wake();
    };

    const onStackActiveChange = (e) => {
      stackActive = Boolean(e.detail?.active);
      if (!stackActive) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        onScroll();
      }
    };

    // Skip all scroll/pointer work while the hero is off-screen.
    let heroVisible = true;
    const vio =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            heroVisible = entry.isIntersecting;
            if (heroVisible) onScroll();
          })
        : null;
    vio?.observe(el);
    const onScrollVisible = () => {
      if (heroVisible) onScroll();
    };
    const onPointerVisible = (e) => {
      if (heroVisible) onPointer(e);
    };

    const ro = new ResizeObserver(() => {
      height = el.offsetHeight || window.innerHeight;
      vh = window.innerHeight;
      vw = window.innerWidth;
      onScroll();
    });
    ro.observe(el);

    stackSection?.addEventListener('stackactivechange', onStackActiveChange);
    window.addEventListener('scroll', onScrollVisible, { passive: true });
    if (finePointer) {
      window.addEventListener('pointermove', onPointerVisible, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }

    onScroll();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      vio?.disconnect();
      stackSection?.removeEventListener('stackactivechange', onStackActiveChange);
      window.removeEventListener('scroll', onScrollVisible);
      window.removeEventListener('pointermove', onPointerVisible);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={heroRef}
      className="hero relative w-full h-[100dvh] overflow-hidden select-none"
      role="region"
      aria-label="Hero Section"
    >
      <div className="hero-head">
        <div className="hero-composition">
          {/* Soft ambient glow behind the portrait */}
          <div ref={glowRef} className="hero-glow opacity-40" aria-hidden="true" />

          {/* Background name - CLEAN WHITE TEXT */}
          <h1 ref={nameRef} className="hero-name" id="hero-name" aria-label="Bikash Dhakal">
            <span className="hero-name-word hero-name-word--top">
              <span className="hero-name-shine" data-text="BIKASH">
                <SplitWord text="BIKASH" />
              </span>
            </span>
            <br />
            <span className="hero-name-word hero-name-word--bottom">
              <span className="hero-name-shine" data-text="DHAKAL">
                <SplitWord text="DHAKAL" offset={6} />
              </span>
            </span>
          </h1>

          {/* Interactive 2D Avatar Model */}
          <InteractiveAvatar2D />

          {/* Fade into the next section - black fade */}
          <div className="hero-fade" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export default Hero;
