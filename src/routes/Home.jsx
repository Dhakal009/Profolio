import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPerfProfile } from '../utils/perf';
import Hero from '../components/hero/Hero';
import AboutSection from '../components/about/AboutSection';
import ContactSocialLinks from '../components/home/ContactSocialLinks';
import ParallaxSection from '../components/ui/ParallaxSection.jsx';

import { handleMailClick } from '../utils/mailto';
import {
  SECTION_NAV,
  useSectionFocus,
} from '../components/ui/SectionFocus.jsx';

const SECTION_IDS = SECTION_NAV.map((s) => s.id);
const loadProjectGallery = () => import('../ProjectGallery/ProjectGallery');
const ProjectGallery = lazy(loadProjectGallery);
const Skills = lazy(() => import('../components/ui/Skills.jsx'));
const SkillsLogoStrip = lazy(() => import('../components/home/SkillsLogoStrip.jsx'));
const DeliverablesSection = lazy(() => import('../components/home/DeliverablesSection.jsx'));

function ProjectGalleryFallback() {
  return (
    <div
      className="project-gallery-fallback flex h-full w-full items-center justify-center"
      aria-hidden="true"
    >
      <span className="font-mono text-xs uppercase tracking-[0.2em] opacity-40">
        Loading Gallery
      </span>
    </div>
  );
}

// The 3D gallery chunk is prefetched quietly in the background once the user starts
// scrolling (or shortly after load on idle) so the JS is already cached before reaching
// #projects. The <Canvas> mounts just ahead of the viewport (with frameloop="never"
// until visible) so it appears instantly with zero scroll stutter in #about.
function useDeferredMount(containerRef) {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    if (mount) return undefined;
    let cancelled = false;
    let prefetched = false;
    const go = () => {
      if (!cancelled) setMount(true);
    };
    const prefetch = () => {
      if (prefetched || cancelled) return;
      prefetched = true;
      loadProjectGallery().catch(() => {});
    };

    // Prefetch on first user scroll or after brief idle so the chunk is ready before #projects.
    const onFirstScroll = () => {
      if (window.scrollY > 40) {
        prefetch();
        window.removeEventListener('scroll', onFirstScroll);
      }
    };
    window.addEventListener('scroll', onFirstScroll, { passive: true });

    const idle = window.requestIdleCallback
      ? (cb, timeout) => window.requestIdleCallback(cb, { timeout })
      : (cb, timeout) => window.setTimeout(cb, Math.min(timeout, 1500));
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout;
    const idleId = idle(prefetch, 1800);

    let mountIo = null;
    const el = containerRef?.current;
    if (el && 'IntersectionObserver' in window) {
      // Mount the <Canvas> at 65% ahead (frameloop stays paused until 5% visible)
      // so textures & WebGL context are ready the instant #projects enters the screen.
      mountIo = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            prefetch();
            go();
          }
        },
        { rootMargin: '65% 0px 65% 0px' }
      );
      mountIo.observe(el);
    } else {
      go();
    }

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onFirstScroll);
      cancelIdle(idleId);
      mountIo?.disconnect();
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
          style={{ height: '215vh' }}
          aria-labelledby="projects-title"
        >
          <h2 className="sr-only" id="projects-title">Featured Projects</h2>
          <div className="sticky top-0 w-full h-screen min-h-[100dvh] overflow-hidden">
            <GalleryGate containerRef={projectsRef} />
          </div>
        </section>

        {/* Skills */}
        <ParallaxSection id="skills" title="Skills" offset={40} className="border-t-0">
          <Suspense fallback={<div style={{ minHeight: '420px' }} aria-hidden="true" />}>
            <Skills />
            <SkillsLogoStrip />
          </Suspense>
        </ParallaxSection>

        {/* What I Deliver */}
        <ParallaxSection id="deliver" title="What I Deliver" offset={36}>
          <Suspense fallback={<div style={{ minHeight: '360px' }} aria-hidden="true" />}>
            <DeliverablesSection />
          </Suspense>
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