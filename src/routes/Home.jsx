import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPerfProfile } from '../utils/perf';
import Hero from '../components/hero/Hero';
import AboutSection from '../components/about/AboutSection';
import LogoLoop from '../components/ui/LogoLoop';
import { techLogos } from '../components/ui/TechLogos';
import DeliverablesSection from '../components/home/DeliverablesSection';
import ContactSocialLinks from '../components/home/ContactSocialLinks';
import Skills from '../components/ui/Skills.jsx';
import ParallaxSection from '../components/ui/ParallaxSection.jsx';

import { handleMailClick } from '../utils/mailto';
import {
  SECTION_NAV,
  useSectionFocus,
} from '../components/ui/SectionFocus.jsx';

const SECTION_IDS = SECTION_NAV.map((s) => s.id);
const loadProjectGallery = () => import('../ProjectGallery/ProjectGallery');
const ProjectGallery = lazy(loadProjectGallery);

function ProjectGalleryFallback() {
  return <div className="project-gallery-fallback" aria-hidden="true" />;
}

// The 3D gallery (three.js, ~900 KB) used to download and spin up a WebGL
// context during the first paint, competing with the hero. Now it:
//  1. prefetches its code once the browser is idle after load, and
//  2. mounts the <Canvas> only when the section approaches the viewport
//     (or shortly after idle), so it's still ready before you scroll to it.
function useDeferredMount(containerRef) {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    if (mount) return undefined;
    let cancelled = false;
    const go = () => {
      if (!cancelled) setMount(true);
    };

    const idle = window.requestIdleCallback
      ? (cb, timeout) => window.requestIdleCallback(cb, { timeout })
      : (cb, timeout) => window.setTimeout(cb, Math.min(timeout, 1200));
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout;

    // Warm the chunk in the background, then mount a little later.
    let idleId = 0;
    let mountId = 0;
    const schedule = () => {
      idleId = idle(() => {
        loadProjectGallery().catch(() => {});
        mountId = idle(go, 2500);
      }, 2000);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    // Mount immediately if the user scrolls toward the section first.
    let io = null;
    const el = containerRef?.current;
    if (el && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) go();
        },
        { rootMargin: '150% 0px 150% 0px' }
      );
      io.observe(el);
    } else {
      go();
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
      if (idleId) cancelIdle(idleId);
      if (mountId) cancelIdle(mountId);
      io?.disconnect();
    };
  }, [containerRef, mount]);

  return mount;
}

// Skipped entirely on data-saver / very slow connections.
function GalleryGate({ containerRef }) {
  const { no3d } = useMemo(() => getPerfProfile(), []);
  const mount = useDeferredMount(no3d ? null : containerRef);

  if (no3d) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-center">
        <p className="text-muted">3D gallery is paused to save data.</p>
        <Link to="/projects" className="btn">View projects</Link>
      </div>
    );
  }
  if (!mount) return <ProjectGalleryFallback />;
  return (
    <Suspense fallback={<ProjectGalleryFallback />}>
      <ProjectGallery isEmbedded={true} containerRef={containerRef} />
    </Suspense>
  );
}

function Home() {
  const projectsRef = useRef(null);
  useSectionFocus(SECTION_IDS);

  return (
    <>
      <div className="single-page-flow">
        {/* Hero */}
        <section id="hero" aria-labelledby="hero-name">
          <Hero />
        </section>

        {/* About */}
        <AboutSection />

        {/* Projects (3D tunnel pins its own viewport while scrolling through, then releases naturally) */}
        <section
          id="projects"
          ref={projectsRef}
          className="relative w-full focus-section"
          style={{ height: '260vh' }}
          aria-labelledby="projects-title"
        >
          <h2 className="sr-only" id="projects-title">Featured Projects</h2>
          <div className="sticky top-0 w-full h-screen min-h-[100dvh] overflow-hidden">
            <GalleryGate containerRef={projectsRef} />
          </div>
        </section>

        {/* Skills */}
        <ParallaxSection id="skills" title="Skills" offset={40} className="border-t-0">
          <Skills />
          <div className="reveal" style={{ marginTop: '2.5rem' }}>
            <LogoLoop
              logos={techLogos}
              speed={60}
              direction="left"
              logoHeight={40}
              gap={20}
              hoverSpeed={0}
              scaleOnHover
              fadeOut
              fadeOutColor="var(--bg)"
              ariaLabel="Technology stack and developer tools"
            />
          </div>
        </ParallaxSection>

        {/* What I Deliver */}
        <ParallaxSection id="deliver" title="What I Deliver" offset={36}>
          <DeliverablesSection />
        </ParallaxSection>

        {/* Contact */}
        <ParallaxSection id="contact" title="Contact" offset={36}>
          <span className="contact-eyebrow font-mono text-xs uppercase tracking-widest text-muted mb-4 block reveal">
            Get In Touch
          </span>
          <p className="contact-lead reveal">
            Whether you have a project in mind, a freelance opportunity, or just want to connect — my inbox is always open. Let&apos;s build something extraordinary together.
          </p>
          <a href="mailto:bikashdhakal546@gmail.com" onClick={handleMailClick} className="contact-email reveal" aria-label="Email Bikash">
            bikashdhakal546@gmail.com
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7M17 7H9M17 7v8" />
            </svg>
          </a>
          <ContactSocialLinks />
        </ParallaxSection>
      </div>
    </>
  );
}

export default Home;