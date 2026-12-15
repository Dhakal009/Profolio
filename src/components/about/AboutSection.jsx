import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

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
        style={{ width: "0.44em", height: "0.52em", display: "inline-block", verticalAlign: "-0.02em" }}
      >
        <rect x="4" y="16.5" width="30" height="7.5" rx="3.75" fill="#38bdf8" />
      </svg>
    );
  }

  if (variant === "docker-o") {
    return (
      <svg
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        style={{ width: "0.62em", height: "0.62em", display: "inline-block", verticalAlign: "-0.05em" }}
      >
        <rect
          x="5"
          y="5"
          width="46"
          height="46"
          rx="14"
          stroke="currentColor"
          strokeWidth="6.5"
        />
        <rect x="16" y="17" width="10" height="9" rx="2" fill="#38bdf8" />
        <rect x="29" y="17" width="10" height="9" rx="2" fill="#38bdf8" opacity="0.72" />
        <rect x="16" y="29" width="10" height="9" rx="2" fill="currentColor" opacity="0.88" />
        <rect x="29" y="29" width="10" height="9" rx="2" fill="currentColor" opacity="0.58" />
      </svg>
    );
  }

  if (variant === "pipe-i") {
    return (
      <svg
        viewBox="0 0 24 68"
        fill="none"
        aria-hidden="true"
        style={{ width: "0.28em", height: "0.74em", display: "inline-block", verticalAlign: "-0.04em" }}
      >
        <circle cx="12" cy="11" r="6.5" fill="#38bdf8" />
        <rect x="6.5" y="25" width="11" height="40" rx="5.5" fill="currentColor" />
      </svg>
    );
  }

  if (variant === "prod-o") {
    return (
      <svg
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        style={{ width: "0.62em", height: "0.62em", display: "inline-block", verticalAlign: "-0.05em" }}
      >
        <circle cx="28" cy="28" r="21" stroke="currentColor" strokeWidth="6.5" />
        <circle cx="28" cy="28" r="7.5" fill="#10b981" />
      </svg>
    );
  }

  return null;
}

let charCounter = 0;
const LINES = RAW_LINES.map((lineText) =>
  lineText.split(" ").map((word) => ({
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

export default function AboutSection() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(DESKTOP_QUERY).matches : true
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
    items: [],
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Mobile (< 768px): clean left-to-right reveal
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
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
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
      { threshold: 0.16 }
    );
    io.observe(root);

    return () => io.disconnect();
  }, [isDesktop]);

  // Desktop (>= 768px): multi-layered scroll-scrubbed kinetic text animation
  useGSAP(
    () => {
      if (!isDesktop) return undefined;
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

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 92%",
          end: "top 35%",
          // Lenis already smooths scroll; scrub: true eliminates double-easing sluggishness.
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // Subtle vertical lift on the whole statement
      tl.fromTo(
        textEl,
        { y: 24 },
        { y: 0, duration: 0.9, ease: "power2.out" },
        0
      );

      // Opposing horizontal drift per line (3 elements)
      lines.forEach((line, i) => {
        const startX = i % 2 === 0 ? -22 : 22;
        tl.fromTo(
          line,
          { x: startX },
          { x: 0, duration: 0.9, ease: "power2.out" },
          i * 0.06
        );
      });

      // Animate per-word (13 elements instead of 76 individual chars) for crisp 60fps scroll fill
      tl.fromTo(
        words,
        {
          opacity: 0.16,
          y: 16,
        },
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
          { scale: 0.8, rotate: -8 },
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

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return undefined;
    },
    { scope: sectionRef, dependencies: [isDesktop] }
  );

  // Desktop (>= 768px): radial magnetic repulsion with damped spring physics + custom orb cursor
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
      for (let i = 0; i < state.items.length; i += 1) {
        const item = state.items[i];
        const r = item.el.parentElement.getBoundingClientRect();
        item.cx = r.left + r.width * 0.5;
        item.cy = r.top + r.height * 0.5;
      }
    };

    const RADIUS = 195;
    const STIFFNESS = 210;
    const DAMPING = 17;

    const tick = (now) => {
      const dt = state.lastTs ? Math.min((now - state.lastTs) / 1000, 0.033) : 1 / 60;
      state.lastTs = now;

      // Smooth pointer tracking for silky-fluid magnetic sweeps
      const ptrEase = 1 - Math.exp(-26 * dt);
      state.smoothX += (state.x - state.smoothX) * ptrEase;
      state.smoothY += (state.y - state.smoothY) * ptrEase;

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
          if (Math.abs(dx) < RADIUS && Math.abs(dy) < RADIUS) {
            const dist = Math.hypot(dx, dy);
            if (dist < RADIUS) {
              const p = Math.cos((dist / RADIUS) * (Math.PI * 0.5));
              const strength = Math.pow(p, 1.5);
              const nx = dist > 0.5 ? dx / dist : 0;
              const ny = dist > 0.5 ? dy / dist : -1;
              const push = strength * (item.isAccent ? 40 : 30);

              tx = nx * push;
              ty = ny * push - strength * (item.isAccent ? 6 : 3);
              tScale = 1 + strength * (item.isAccent ? 0.22 : 0.11);
              tRot =
                Math.max(-14, Math.min(14, nx * 13 - ny * 4)) *
                strength *
                (item.isAccent ? 1.3 : 1);
            }
          }
        }

        // Skip untouched resting characters completely (zero style writes!)
        if (!item.dirty && tx === 0 && ty === 0) continue;

        item.vx += ((tx - item.x) * STIFFNESS - item.vx * DAMPING) * dt;
        item.vy += ((ty - item.y) * STIFFNESS - item.vy * DAMPING) * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;

        item.vScale += ((tScale - item.scale) * STIFFNESS - item.vScale * DAMPING) * dt;
        item.scale += item.vScale * dt;

        item.vRot += ((tRot - item.rot) * STIFFNESS - item.vRot * DAMPING) * dt;
        item.rot += item.vRot * dt;

        const settled =
          Math.abs(item.x) < 0.04 &&
          Math.abs(item.y) < 0.04 &&
          Math.abs(item.vx) < 0.08 &&
          Math.abs(item.vy) < 0.08 &&
          Math.abs(item.scale - 1) < 0.0015 &&
          Math.abs(item.vScale) < 0.01 &&
          Math.abs(item.rot) < 0.04 &&
          Math.abs(item.vRot) < 0.08;

        if (settled && tx === 0 && ty === 0) {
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
        } else {
          item.dirty = true;
          moving = true;
          item.el.style.transform = `translate3d(${item.x.toFixed(2)}px,${item.y.toFixed(2)}px,0) scale(${item.scale.toFixed(3)}) rotate(${item.rot.toFixed(2)}deg)`;
        }
      }

      if (moving || state.active) {
        state.rafId = requestAnimationFrame(tick);
      } else {
        state.rafId = 0;
        state.lastTs = 0;
      }
    };

    const ensureLoop = () => {
      if (!state.rafId) {
        state.lastTs = performance.now();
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
        el.style.filter = "";
      });
      state.items = [];
    };
  }, [isDesktop]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative w-full"
      style={{
        background: "var(--bg)",
        color: "var(--foam)",
        contain: "layout style",
      }}
    >
      <div
        className="relative w-full min-h-[70dvh] md:min-h-[85dvh] flex flex-col items-center justify-center px-6 sm:px-8 md:px-[clamp(2rem,5vw,4.5rem)]"
        style={{
          paddingTop: isDesktop ? "6rem" : "5rem",
          paddingBottom: isDesktop ? "6rem" : "5rem",
        }}
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center text-center">
          <h2
            id="about-heading"
            ref={textRef}
            aria-label={STATEMENT}
            className={`m-0 flex w-full flex-col items-center gap-[0.12em] ${
              magneticEnabled ? "about-heading--magnetic" : ""
            }`}
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: isDesktop
                ? "clamp(3.35rem, 6.2vw, 6.5rem)"
                : "clamp(2.1rem, 8.6vw, 3.2rem)",
              lineHeight: isDesktop ? 1.08 : 1.16,
              letterSpacing: "-0.038em",
            }}
          >
            {LINES.map((words, li) => (
              <span key={li} aria-hidden="true" className="about-line flex flex-wrap justify-center">
                {words.map((item, wi) => (
                  <span
                    key={wi}
                    className="about-word inline-block whitespace-nowrap"
                    style={{
                      fontWeight: 800,
                      marginRight: wi < words.length - 1 ? "0.24em" : 0,
                    }}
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
                        <span
                          key={idx}
                          className={`about-char inline-block ${styleClass}`}
                          style={
                            isDesktop
                              ? undefined
                              : {
                                  opacity: mobileRevealed ? 1 : 0.12,
                                  transform: mobileRevealed ? "translateY(0)" : "translateY(14px)",
                                  transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 14}ms, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 14}ms`,
                                }
                          }
                        >
                          {isSvgGlyph ? (
                            <span
                              className="about-char-inner inline-block"
                              data-accent="true"
                            >
                              <CreativeGlyph variant={variant} />
                            </span>
                          ) : (
                            <span
                              className="about-char-inner inline-block"
                              data-accent={variant ? "true" : "false"}
                            >
                              {ch}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </span>
            ))}
          </h2>
        </div>
      </div>
    </section>
  );
}
