import { createContext, useContext, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------------------------- */
/*  Shared progress                                                           */
/* -------------------------------------------------------------------------- */

const ProgressContext = createContext(null);

const LAYER_DISTANCE = 120; // px a layer travels each way at speed = 1

/* -------------------------------------------------------------------------- */
/*  ParallaxLayer: wrap any child to give it its own depth                    */
/* -------------------------------------------------------------------------- */

/**
 * speed > 0  → closer to the viewer: moves up faster than the section
 * speed < 0  → further away: lags behind
 * speed = 0  → no extra movement
 */
export function ParallaxLayer({ speed = 0, as = "div", className = "", children, ...rest }) {
  const progress = useContext(ProgressContext);
  const fallback = useMotionValue(0.5); // used outside a ParallaxSection
  const reduce = useReducedMotion();

  const y = useTransform(
    progress ?? fallback,
    [0, 1],
    [speed * LAYER_DISTANCE, -speed * LAYER_DISTANCE]
  );

  const Tag = motion[as] ?? motion.div;

  return (
    <Tag style={reduce ? undefined : { y }} className={className} {...rest}>
      {children}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/*  ParallaxSection                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Continuous single-page section with scroll-scrubbed content glide
 * phase-locked to Lenis via GSAP ScrollTrigger.
 */
export default function ParallaxSection({
  id,
  title,
  children,
  offset = 36,
  background = null,
  className = "",
}) {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const content = contentRef.current;
      if (!section || !content) return;

      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(content, { y: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        content,
        { y: offset, opacity: 0.18 },
        {
          y: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 96%",
            end: "top 45%",
            // Lenis already smooths the scroll; a light scrub avoids the
            // "double easing" lag that made content trail behind the page.
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [offset] }
  );

  return (
    <ProgressContext.Provider value={null}>
      <section
        id={id}
        ref={sectionRef}
        data-transition-section
        className={`section focus-section relative overflow-x-clip ${className}`}
        aria-labelledby={`${id}-title`}
      >
        {background && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -inset-y-[20%] -z-10"
          >
            {background}
          </div>
        )}

        <div className="container section-centered">
          <h2 className="sr-only" id={`${id}-title`}>
            {title}
          </h2>
          <div ref={contentRef} className="section-content">
            {children}
          </div>
        </div>
      </section>
    </ProgressContext.Provider>
  );
}
