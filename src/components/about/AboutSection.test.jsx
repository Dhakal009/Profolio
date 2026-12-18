import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import AboutSection from "./AboutSection";

function mockMatchMedia({ desktop = true, reducedMotion = false, finePointer = true } = {}) {
  const listeners = new Map();
  const fn = vi.fn((query) => {
    let matches = false;
    if (query === "(min-width: 768px)") matches = desktop;
    else if (query === "(prefers-reduced-motion: reduce)") matches = reducedMotion;
    else if (query === "(pointer: fine)") matches = finePointer;

    return {
      matches,
      media: query,
      addEventListener: vi.fn((event, cb) => {
        if (!listeners.has(query)) listeners.set(query, new Set());
        listeners.get(query).add(cb);
      }),
      removeEventListener: vi.fn((event, cb) => {
        listeners.get(query)?.delete(cb);
      }),
    };
  });
  window.matchMedia = fn;
  return { fn, listeners };
}

describe("AboutSection", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    window.matchMedia = originalMatchMedia;
  });

  it("renders accessible heading and 3 desktop lines without trailing word margins", () => {
    mockMatchMedia({ desktop: true, reducedMotion: true, finePointer: true });
    const { container } = render(<AboutSection />);

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveAttribute(
      "aria-label",
      "Building full-stack web apps and Docker & CI/CD pipelines that run reliably in production."
    );

    const lines = container.querySelectorAll(".about-line");
    expect(lines).toHaveLength(3);

    const words = container.querySelectorAll(".about-word");
    expect(words).toHaveLength(14);
    words.forEach((word) => {
      expect(word.style.marginRight).toBe("");
    });
  });

  it("renders balanced single flow on mobile and reveals words immediately under reduced motion", () => {
    mockMatchMedia({ desktop: false, reducedMotion: true, finePointer: false });
    const { container } = render(<AboutSection />);

    expect(container.querySelectorAll(".about-line")).toHaveLength(0);
    expect(container.querySelectorAll(".about-flow")).toHaveLength(1);

    const words = container.querySelectorAll(".about-word");
    expect(words).toHaveLength(14);
    words.forEach((word) => {
      expect(word.style.opacity).toBe("1");
    });
  });

  it("enables magnetic class only on desktop with fine pointer and no reduced motion", () => {
    mockMatchMedia({ desktop: true, reducedMotion: false, finePointer: true });
    const { container, unmount } = render(<AboutSection />);
    expect(container.querySelector("#about-heading")).toHaveClass("about-heading--magnetic");
    unmount();

    mockMatchMedia({ desktop: true, reducedMotion: false, finePointer: false });
    const { container: coarseContainer } = render(<AboutSection />);
    expect(coarseContainer.querySelector("#about-heading")).not.toHaveClass("about-heading--magnetic");
  });

  it("cleans up cleanly on unmount without throwing", () => {
    mockMatchMedia({ desktop: true, reducedMotion: false, finePointer: true });
    const { unmount } = render(<AboutSection />);
    expect(() => act(() => unmount())).not.toThrow();
  });
});
