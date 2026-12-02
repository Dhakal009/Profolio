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
        style={{ width: "0.46em", height: "0.52em", display: "inline-block", verticalAlign: "-0.02em" }}
      >
        <rect x="3" y="12" width="32" height="6" rx="3" fill="#38bdf8" />
        <rect x="3" y="23" width="32" height="6" rx="3" fill="currentColor" opacity="0.92" />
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

  // Desktop (>= 768px): clean flat scroll-scrubbed reveal
  useGSAP(
    () => {
      if (!isDesktop) return undefined;
      const root = sectionRef.current;
      const textEl = textRef.current;
      if (!root || !textEl) return undefined;

      const chars = Array.from(textEl.querySelectorAll(".about-char"));
      if (!chars.length) return undefined;

      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(textEl, { y: 0 });
        gsap.set(chars, { opacity: 1 });
        return undefined;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 86%",
          end: "center 52%",
          scrub: 1.0,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        textEl,
        { y: 18 },
        { y: 0, duration: 1, ease: "power2.out" },
        0
      );

      tl.fromTo(
        chars,
        { opacity: 0.14 },
        {
          opacity: 1,
          duration: 1,
          ease: "sine.inOut",
          stagger: 0.018,
        },
        0
      );

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return undefined;
    },
    { scope: sectionRef, dependencies: [isDesktop] }
  );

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
              <span key={li} aria-hidden="true" className="flex flex-wrap justify-center">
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
                                  opacity: mobileRevealed ? 1 : 0.14,
                                  transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 14}ms`,
                                }
                          }
                        >
                          {isSvgGlyph ? <CreativeGlyph variant={variant} /> : ch}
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
