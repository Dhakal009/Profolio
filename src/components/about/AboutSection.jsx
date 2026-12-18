import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
  gsap.registerPlugin(ScrollTrigger);
}

const DESKTOP_QUERY = "(min-width: 768px)";

const RAW_LINES = [
  "Building full-stack web apps",
  "and Docker & CI/CD pipelines",
  "that run reliably in production.",
];

const STATEMENT = RAW_LINES.join(" ");

function CreativeGlyph({ variant }) {
  if (variant === "stack-dash") {
    return (
      <svg
        viewBox="0 0 38 40"
        fill="none"
        aria-hidden="true"
        style={{ width: "0.42em", height: "0.5em", display: "inline-block", verticalAlign: "-0.01em" }}
      >
        <rect x="3" y="15.5" width="32" height="9" rx="4.5" fill="var(--about-cyan)" />
      </svg>
    );
  }

  if (variant === "docker-o") {
    return (
      <svg
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        style={{ width: "0.6em", height: "0.6em", display: "inline-block", verticalAlign: "-0.025em" }}
      >
        <rect
          x="5.5"
          y="5.5"
          width="45"
          height="45"
          rx="14"
          stroke="currentColor"
          strokeWidth="8.5"
        />
        <rect x="16.5" y="17.5" width="9.5" height="8.5" rx="2" fill="var(--about-cyan)" />
        <rect x="29.5" y="17.5" width="9.5" height="8.5" rx="2" fill="var(--about-cyan)" opacity="0.78" />
        <rect x="16.5" y="29" width="9.5" height="8.5" rx="2" fill="currentColor" opacity="0.9" />
        <rect x="29.5" y="29" width="9.5" height="8.5" rx="2" fill="currentColor" opacity="0.62" />
      </svg>
    );
  }

  if (variant === "pipe-i") {
    return (
      <svg
        viewBox="0 0 24 68"
        fill="none"
        aria-hidden="true"
        style={{ width: "0.26em", height: "0.72em", display: "inline-block", verticalAlign: "-0.01em" }}
      >
        <circle cx="12" cy="11" r="7" fill="var(--about-cyan)" />
        <rect x="5.5" y="25" width="13" height="40" rx="6.5" fill="currentColor" />
      </svg>
    );
  }

  if (variant === "prod-o") {
    return (
      <svg
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        style={{ width: "0.6em", height: "0.6em", display: "inline-block", verticalAlign: "-0.025em" }}
      >
        <circle cx="28" cy="28" r="19.5" stroke="currentColor" strokeWidth="8.5" />
        <circle cx="28" cy="28" r="8" fill="var(--about-green)" />
      </svg>
    );
  }

  return null;
}

let charCounter = 0;
let wordCounter = 0;
const LINES = RAW_LINES.map((lineText) =>
  lineText.split(" ").map((word) => ({
    wordIdx: wordCounter++,
    chars: Array.from(word).map((ch, ci) => {
      let variant = null;
      if (ch === "-" && word === "full-stack") variant = "stack-dash";
      else if (ch === "o" && word === "Docker" && ci === 1) variant = "docker-o";
      else if (ch === "&") variant = "code-amp";
      else if (ch === "/") variant = "slash";
      else if (ch === "i" && word === "pipelines" && ci === 1) variant = "pipe-i";
      else if (ch === "o" && word === "production." && ci === 2) variant = "prod-o";
      else if (ch === "." && word === "production.") variant = "live-dot";

      return { ch, idx: charCounter++, variant };
    }),
  }))
);

const FLAT_WORDS = LINES.flat();

function WordSpan({ item, isDesktop, mobileRevealed }) {
  return (
    <span
      className="about-word"
      style={
        isDesktop
          ? undefined
          : {
              opacity: mobileRevealed ? 1 : 0.14,
              transform: mobileRevealed ? "translate3d(0,0,0)" : "translate3d(0,12px,0)",
              transition: `opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${item.wordIdx * 32}ms, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${item.wordIdx * 32}ms`,
            }
      }
    >
      {item.chars.map(({ ch, idx, variant }) => {
        const isSvgGlyph =
          variant === "stack-dash" ||
          variant === "docker-o" ||
          variant === "pipe-i" ||
          variant === "prod-o";
        const styleClass = isSvgGlyph
          ? "about-char--svg"
          : variant
            ? `about-char--${variant}`
            : "about-char--base";
        return (
          <span key={idx} className={`about-char ${styleClass}`}>
            {isSvgGlyph ? (
              <span className="about-char-inner" data-accent="true">
                <CreativeGlyph variant={variant} />
              </span>
            ) : (
              <span className="about-char-inner" data-accent={variant ? "true" : "false"}>
                {ch}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export default function AboutSection() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(DESKTOP_QUERY).matches
      : true
  );
  const [mobileRevealed, setMobileRevealed] = useState(false);

  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const [magneticEnabled, setMagneticEnabled] = useState(false);
  const mouseStateRef = useRef({
    active: false,
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
    lastTs: 0,
    rafId: 0,
    fontSize: 80,
    items: [],
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Mobile (< 768px): clean per-word reveal
  useEffect(() => {
    if (isDesktop) return undefined;
    const root = sectionRef.current;
    if (!root) return undefined;

    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      setMobileRevealed(true);
      return undefined;
    }

    const rect = root.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
      setMobileRevealed(true);
      return undefined;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMobileRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(root);

    return () => io.disconnect();
  }, [isDesktop]);

  // Desktop (>= 768px): multi-layered scroll-scrubbed kinetic text animation
  useGSAP(
    () => {
      if (!isDesktop) return undefined;
      if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        gsap.registerPlugin(ScrollTrigger);
      }
      const root = sectionRef.current;
      const textEl = textRef.current;
      if (!root || !textEl) return undefined;

      const lines = Array.from(textEl.querySelectorAll(".about-line"));
      const words = Array.from(textEl.querySelectorAll(".about-word"));
      const accentGlyphs = Array.from(
        textEl.querySelectorAll(
          ".about-char--svg, .about-char--code-amp, .about-char--slash, .about-char--live-dot"
        )
      );
      if (!words.length) return undefined;

      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(textEl, { y: 0 });
        gsap.set(lines, { x: 0 });
        gsap.set(words, { opacity: 1, y: 0 });
        gsap.set(accentGlyphs, { scale: 1, rotate: 0 });
        return undefined;
      }

      // Ensure consistent initial state across all words before ScrollTrigger scrubs in
      gsap.set(words, { opacity: 0.16, y: 16 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: textEl,
          start: "top 90%",
          end: "center 52%",
          // Lenis already smooths scroll; scrub: true eliminates double-easing sluggishness.
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // Subtle vertical lift on the whole statement
      tl.fromTo(
        textEl,
        { y: 20 },
        { y: 0, duration: 0.9, ease: "power2.out" },
        0
      );

      // Opposing horizontal drift per line (3 elements)
      lines.forEach((line, i) => {
        const startX = i % 2 === 0 ? -18 : 18;
        tl.fromTo(
          line,
          { x: startX },
          { x: 0, duration: 0.9, ease: "power2.out" },
          i * 0.06
        );
      });

      // Animate per-word (14 elements) for crisp 60fps scroll fill
      tl.to(
        words,
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power2.out",
          stagger: 0.045,
        },
        0.02
      );

      // Accent glyphs pop and settle into place
      if (accentGlyphs.length) {
        tl.fromTo(
          accentGlyphs,
          { scale: 0.82, rotate: -6 },
          {
            scale: 1,
            rotate: 0,
            duration: 0.55,
            ease: "back.out(1.4)",
            stagger: 0.06,
          },
          0.12
        );
      }

      let cancelled = false;
      document.fonts?.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });

      return () => {
        cancelled = true;
      };
    },
    { scope: sectionRef, dependencies: [isDesktop] }
  );

  // Desktop (>= 768px): viewport-scaled radial magnetic repulsion with damped spring physics
  useEffect(() => {
    if (!isDesktop) {
      setMagneticEnabled(false);
      return undefined;
    }
    const textEl = textRef.current;
    if (!textEl) return undefined;
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia?.("(pointer: fine)").matches
    ) {
      setMagneticEnabled(false);
      return undefined;
    }

    setMagneticEnabled(true);
    const state = mouseStateRef.current;
    const inners = Array.from(textEl.querySelectorAll(".about-char-inner"));
    state.items = inners.map((el) => ({
      el,
      isAccent: el.dataset.accent === "true",
      cx: 0,
      cy: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      scale: 1,
      vScale: 0,
      rot: 0,
      vRot: 0,
      dirty: false,
    }));

    const measureCenters = () => {
      const computedSize = parseFloat(window.getComputedStyle(textEl).fontSize);
      if (Number.isFinite(computedSize) && computedSize > 0) {
        state.fontSize = computedSize;
      }
      for (let i = 0; i < state.items.length; i += 1) {
        const item = state.items[i];
        const parent = item.el.parentElement;
        if (!parent) continue;
        const r = parent.getBoundingClientRect();
        item.cx = r.left + r.width * 0.5;
        item.cy = r.top + r.height * 0.5;
      }
    };

    const STIFFNESS = 220;
    const DAMPING = 19;

    const tick = (now) => {
      const dt = state.lastTs
        ? Math.max(0.001, Math.min((now - state.lastTs) / 1000, 0.033))
        : 1 / 60;
      state.lastTs = now;

      // Smooth pointer tracking for fluid magnetic sweeps
      const ptrEase = 1 - Math.exp(-26 * dt);
      state.smoothX += (state.x - state.smoothX) * ptrEase;
      state.smoothY += (state.y - state.smoothY) * ptrEase;

      const ptrMoving =
        state.active &&
        (Math.abs(state.x - state.smoothX) > 0.25 || Math.abs(state.y - state.smoothY) > 0.25);

      const radius = Math.max(96, Math.min(175, state.fontSize * 1.9));
      const basePush = Math.max(7, Math.min(16, state.fontSize * 0.18));
      const accentPush = Math.max(10, Math.min(22, state.fontSize * 0.24));

      let moving = false;
      for (let i = 0; i < state.items.length; i += 1) {
        const item = state.items[i];
        let tx = 0;
        let ty = 0;
        let tScale = 1;
        let tRot = 0;

        if (state.active) {
          const dx = item.cx - state.smoothX;
          const dy = item.cy - state.smoothY;
          if (Math.abs(dx) < radius && Math.abs(dy) < radius) {
            const dist = Math.hypot(dx, dy);
            if (dist < radius) {
              const p = Math.cos((dist / radius) * (Math.PI * 0.5));
              const strength = Math.pow(p, 1.55);
              const nx = dist > 0.5 ? dx / dist : 0;
              const ny = dist > 0.5 ? dy / dist : -1;
              const push = strength * (item.isAccent ? accentPush : basePush);

              tx = nx * push;
              ty = ny * push - strength * (item.isAccent ? 4 : 2);
              tScale = 1 + strength * (item.isAccent ? 0.14 : 0.07);
              tRot =
                Math.max(-8, Math.min(8, nx * 8 - ny * 3)) *
                strength *
                (item.isAccent ? 1.2 : 1);
            }
          }
        }

        // Skip untouched resting characters completely (zero style writes)
        if (!item.dirty && tx === 0 && ty === 0 && tScale === 1 && tRot === 0) continue;

        item.vx += ((tx - item.x) * STIFFNESS - item.vx * DAMPING) * dt;
        item.vy += ((ty - item.y) * STIFFNESS - item.vy * DAMPING) * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;

        item.vScale += ((tScale - item.scale) * STIFFNESS - item.vScale * DAMPING) * dt;
        item.scale += item.vScale * dt;

        item.vRot += ((tRot - item.rot) * STIFFNESS - item.vRot * DAMPING) * dt;
        item.rot += item.vRot * dt;

        const atTarget =
          Math.abs(tx - item.x) < 0.05 &&
          Math.abs(ty - item.y) < 0.05 &&
          Math.abs(item.vx) < 0.08 &&
          Math.abs(item.vy) < 0.08 &&
          Math.abs(tScale - item.scale) < 0.0015 &&
          Math.abs(item.vScale) < 0.01 &&
          Math.abs(tRot - item.rot) < 0.05 &&
          Math.abs(item.vRot) < 0.08;

        if (atTarget && tx === 0 && ty === 0) {
          item.x = 0;
          item.y = 0;
          item.vx = 0;
          item.vy = 0;
          item.scale = 1;
          item.vScale = 0;
          item.rot = 0;
          item.vRot = 0;
          item.dirty = false;
          item.el.style.transform = "";
        } else if (atTarget) {
          item.x = tx;
          item.y = ty;
          item.vx = 0;
          item.vy = 0;
          item.scale = tScale;
          item.vScale = 0;
          item.rot = tRot;
          item.vRot = 0;
          item.dirty = true;
          item.el.style.transform = `translate3d(${item.x.toFixed(2)}px,${item.y.toFixed(2)}px,0) scale(${item.scale.toFixed(3)}) rotate(${item.rot.toFixed(2)}deg)`;
        } else {
          item.dirty = true;
          moving = true;
          item.el.style.transform = `translate3d(${item.x.toFixed(2)}px,${item.y.toFixed(2)}px,0) scale(${item.scale.toFixed(3)}) rotate(${item.rot.toFixed(2)}deg)`;
        }
      }

      if (moving || ptrMoving) {
        state.rafId = requestAnimationFrame(tick);
      } else {
        state.rafId = 0;
        state.lastTs = 0;
      }
    };

    const ensureLoop = () => {
      if (!state.rafId) {
        state.lastTs = 0;
        state.rafId = requestAnimationFrame(tick);
      }
    };

    let lastScrollTs = 0;
    let measureRaf = 0;

    const onPointerEnter = (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (performance.now() - lastScrollTs < 140) return;
      measureCenters();
      state.active = true;
      state.x = e.clientX;
      state.y = e.clientY;
      state.smoothX = e.clientX;
      state.smoothY = e.clientY;
      ensureLoop();
    };

    const onPointerMove = (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (performance.now() - lastScrollTs < 140) return;
      if (!state.active) {
        measureCenters();
        state.smoothX = e.clientX;
        state.smoothY = e.clientY;
      }
      state.active = true;
      state.x = e.clientX;
      state.y = e.clientY;
      ensureLoop();
    };

    const onPointerLeave = () => {
      state.active = false;
      ensureLoop();
    };

    const onScroll = () => {
      lastScrollTs = performance.now();
      if (state.active) {
        state.active = false;
        ensureLoop();
      }
    };

    const onResize = () => {
      if (!state.active || measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        if (state.active) measureCenters();
      });
    };

    textEl.addEventListener("pointerenter", onPointerEnter, { passive: true });
    textEl.addEventListener("pointermove", onPointerMove, { passive: true });
    textEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (measureRaf) cancelAnimationFrame(measureRaf);
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      state.active = false;
      state.lastTs = 0;
      textEl.removeEventListener("pointerenter", onPointerEnter);
      textEl.removeEventListener("pointermove", onPointerMove);
      textEl.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      state.items.forEach(({ el }) => {
        el.style.transform = "";
      });
      state.items = [];
    };
  }, [isDesktop]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="about-section"
    >
      <div className="about-inner">
        <h2
          id="about-heading"
          ref={textRef}
          aria-label={STATEMENT}
          className={`about-heading ${magneticEnabled ? "about-heading--magnetic" : ""}`}
        >
          {isDesktop ? (
            LINES.map((words, li) => (
              <span key={li} aria-hidden="true" className="about-line">
                {words.map((item) => (
                  <WordSpan
                    key={item.wordIdx}
                    item={item}
                    isDesktop={true}
                    mobileRevealed={mobileRevealed}
                  />
                ))}
              </span>
            ))
          ) : (
            <span aria-hidden="true" className="about-flow">
              {FLAT_WORDS.map((item) => (
                <WordSpan
                  key={item.wordIdx}
                  item={item}
                  isDesktop={false}
                  mobileRevealed={mobileRevealed}
                />
              ))}
            </span>
          )}
        </h2>
      </div>
    </section>
  );
}
