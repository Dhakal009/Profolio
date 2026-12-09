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
  const mouseStateRef = useRef({
    active: false,
    x: 0,
    y: 0,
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
      const chars = Array.from(textEl.querySelectorAll(".about-char"));
      const accentGlyphs = Array.from(
        textEl.querySelectorAll(
          ".about-char--svg, .about-char--code-amp, .about-char--slash, .about-char--live-dot"
        )
      );
      if (!chars.length) return undefined;

      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(textEl, { y: 0 });
        gsap.set(lines, { x: 0 });
        gsap.set(chars, { opacity: 1, y: 0 });
        gsap.set(accentGlyphs, { scale: 1, rotate: 0 });
        return undefined;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 88%",
          end: "center 48%",
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      });

      // Subtle vertical lift on the whole statement
      tl.fromTo(
        textEl,
        { y: 28 },
        { y: 0, duration: 1.1, ease: "power2.out" },
        0
      );

      // Opposing horizontal drift per line (only 3 elements — ultra-lightweight)
      lines.forEach((line, i) => {
        const startX = i % 2 === 0 ? -28 : 28;
        tl.fromTo(
          line,
          { x: startX },
          { x: 0, duration: 1.1, ease: "power2.out" },
          i * 0.08
        );
      });

      // Pure compositor-only per-character rise + opacity illumination (no blur/filter rasterization)
      tl.fromTo(
        chars,
        {
          opacity: 0.14,
          y: 18,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power2.out",
          stagger: 0.018,
        },
        0.04
      );

      // Accent glyphs pop and settle into place
      if (accentGlyphs.length) {
        tl.fromTo(
          accentGlyphs,
          { scale: 0.76, rotate: -10 },
          {
            scale: 1,
            rotate: 0,
            duration: 0.65,
            ease: "back.out(1.6)",
            stagger: 0.08,
          },
          0.16
        );
      }

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return undefined;
    },
    { scope: sectionRef, dependencies: [isDesktop] }
  );

  // Desktop (>= 768px): magnetic proximity wave + glyph flourish on mouse interaction
  useEffect(() => {
    if (!isDesktop) return undefined;
    const textEl = textRef.current;
    if (!textEl) return undefined;
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia?.("(pointer: fine)").matches
    ) {
      return undefined;
    }

    const state = mouseStateRef.current;
    const inners = Array.from(textEl.querySelectorAll(".about-char-inner"));
    state.items = inners.map((el) => ({
      el,
      isAccent: el.dataset.accent === "true",
      cx: 0,
      cy: 0,
      x: 0,
      y: 0,
      scale: 1,
      rot: 0,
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

    const RADIUS = 135;

    const tick = () => {
      let moving = false;
      for (let i = 0; i < state.items.length; i += 1) {
        const item = state.items[i];
        let tx = 0;
        let ty = 0;
        let tScale = 1;
        let tRot = 0;

        if (state.active) {
          const dx = item.cx - state.x;
          const dy = item.cy - state.y;
          if (Math.abs(dx) < RADIUS && Math.abs(dy) < RADIUS) {
            const dist = Math.hypot(dx, dy);
            if (dist < RADIUS) {
              const p = Math.cos((dist / RADIUS) * (Math.PI * 0.5));
              const strength = p * p;
              const nx = dist > 0.5 ? dx / dist : 0;
              tx = nx * strength * (item.isAccent ? 5 : 3);
              ty = -strength * (item.isAccent ? 14 : 10);
              tScale = 1 + strength * (item.isAccent ? 0.18 : 0.09);
              tRot = Math.max(-8, Math.min(8, -dx * 0.05)) * strength * (item.isAccent ? 1.4 : 1);
            }
          }
        }

        // Skip untouched resting characters completely (zero style writes!)
        if (!item.dirty && tx === 0 && ty === 0) continue;

        item.x += (tx - item.x) * 0.2;
        item.y += (ty - item.y) * 0.2;
        item.scale += (tScale - item.scale) * 0.2;
        item.rot += (tRot - item.rot) * 0.2;

        const settled =
          Math.abs(item.x) < 0.05 &&
          Math.abs(item.y) < 0.05 &&
          Math.abs(item.scale - 1) < 0.002 &&
          Math.abs(item.rot) < 0.05;

        if (settled && tx === 0 && ty === 0) {
          item.x = 0;
          item.y = 0;
          item.scale = 1;
          item.rot = 0;
          item.dirty = false;
          item.el.style.transform = "";
        } else {
          item.dirty = true;
          moving = true;
          item.el.style.transform = `translate3d(${item.x.toFixed(1)}px,${item.y.toFixed(1)}px,0) scale(${item.scale.toFixed(3)}) rotate(${item.rot.toFixed(1)}deg)`;
        }
      }

      if (moving || state.active) {
        state.rafId = requestAnimationFrame(tick);
      } else {
        state.rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!state.rafId) {
        state.rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerEnter = (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      measureCenters();
      state.active = true;
      state.x = e.clientX;
      state.y = e.clientY;
      ensureLoop();
    };

    const onPointerMove = (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (!state.active) measureCenters();
      state.active = true;
      state.x = e.clientX;
      state.y = e.clientY;
      ensureLoop();
    };

    const onPointerLeave = () => {
      state.active = false;
      ensureLoop();
    };

    const onScrollOrResize = () => {
      if (state.active) measureCenters();
    };

    textEl.addEventListener("pointerenter", onPointerEnter, { passive: true });
    textEl.addEventListener("pointermove", onPointerMove, { passive: true });
    textEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      state.active = false;
      textEl.removeEventListener("pointerenter", onPointerEnter);
      textEl.removeEventListener("pointermove", onPointerMove);
      textEl.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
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
            className="m-0 flex w-full flex-col items-center gap-[0.12em]"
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
                    className="inline-block whitespace-nowrap"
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
