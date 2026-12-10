import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, MotionConfig, useMotionValue, useSpring } from 'framer-motion';
import { PROJECTS as projects } from '../data/projects';
import './projects.css';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];
const HOVER_CLOSE_DELAY_MS = 220;

function Projects() {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);
  const [deckHover, setDeckHover] = useState(false);
  const closeTimerRef = useRef(null);

  // Smooth spring motion values for 3D deck tilt (zero React re-renders on mousemove)
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const tiltRx = useSpring(rawRx, { stiffness: 130, damping: 24, mass: 0.6 });
  const tiltRy = useSpring(rawRy, { stiffness: 130, damping: 24, mass: 0.6 });

  const hasActive = activeId !== null;
  const activeIndex = projects.findIndex((p) => (p.id || p.title) === activeId);
  const centerIndex = (projects.length - 1) / 2;
  const cardOffsetY = activeIndex >= 0 ? (activeIndex - centerIndex) * 32 : 0;

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setActiveId(null);
      closeTimerRef.current = null;
    }, HOVER_CLOSE_DELAY_MS);
  }, [cancelClose]);

  const closeImmediately = useCallback(() => {
    cancelClose();
    setActiveId(null);
  }, [cancelClose]);

  const activateProject = useCallback(
    (projectId) => {
      cancelClose();
      setActiveId(projectId);
    },
    [cancelClose]
  );

  useEffect(() => () => cancelClose(), [cancelClose]);

  useEffect(() => {
    if (!hasActive) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeImmediately();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasActive, closeImmediately]);

  const handleStageBlur = useCallback(
    (event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        closeImmediately();
      }
    },
    [closeImmediately]
  );

  const handleDeckMove = useCallback(
    (event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rawRx.set(-ny * 8);
      rawRy.set(nx * 10);
    },
    [rawRx, rawRy]
  );

  const handleDeckLeave = useCallback(() => {
    setDeckHover(false);
    rawRx.set(0);
    rawRy.set(0);
  }, [rawRx, rawRy]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`projects-page ${hasActive ? 'has-active-project' : ''}`}>
        {/* Single GPU-composited frosted backdrop blur */}
        <div
          className={`projects-backdrop ${hasActive ? 'is-visible' : ''}`}
          aria-hidden="true"
        />

        <section className="page-hero projects-hero" aria-label="Selected work header">
          <div className="container page-hero-content projects-masthead">
            <span className="section-index">Selected Work</span>

            <div className="projects-masthead-grid">
              <h1 className="page-title projects-hero-title">
                <span className="projects-hero-line">Projects that move</span>
                <span className="projects-hero-line projects-hero-title-muted">
                  ideas forward.
                </span>
              </h1>

              {/* Interactive 3D fanned project showcase deck */}
              <div
                className={`projects-hero-deck ${deckHover ? 'is-fanned' : ''}`}
                onMouseEnter={() => setDeckHover(true)}
                onMouseMove={handleDeckMove}
                onMouseLeave={handleDeckLeave}
                aria-hidden="true"
              >
                <div className="projects-deck-ambient" />
                <motion.div
                  className="projects-deck-stage"
                  style={{
                    rotateX: tiltRx,
                    rotateY: tiltRy,
                  }}
                >
                  {projects.map((project, idx) => {
                    const offset = idx - 1; // -1, 0, 1
                    const restX = offset * 28;
                    const restY = Math.abs(offset) * 10 - (idx === 1 ? 4 : 0);
                    const restRotate = offset * 6;

                    const fannedX = offset * 56;
                    const fannedY = Math.abs(offset) * 12 - (idx === 1 ? 8 : 0);
                    const fannedRotate = offset * 10;

                    return (
                      <motion.a
                        key={project.id || project.title}
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={-1}
                        className="projects-deck-card"
                        style={{
                          zIndex: idx === 1 ? 3 : idx === 2 ? 2 : 1,
                          '--deck-accent': project.accent || 'rgba(255, 255, 255, 0.16)',
                        }}
                        initial={false}
                        animate={{
                          x: deckHover ? fannedX : restX,
                          y: deckHover ? fannedY : restY,
                          rotate: deckHover ? fannedRotate : restRotate,
                          scale: deckHover && idx === 1 ? 1.03 : 1,
                        }}
                        transition={{
                          duration: 0.48,
                          ease: EASE_SMOOTH,
                        }}
                      >
                        <img
                          src={project.image}
                          alt=""
                          className="projects-deck-img"
                          loading="eager"
                          decoding="async"
                        />
                        <div className="projects-deck-sheen" />
                      </motion.a>
                    );
                  })}
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <section className="section projects-section" aria-label="Project list">
          <div className="container">
            <div
              className={`projects-stage ${hasActive ? 'has-active' : ''}`}
              onMouseLeave={closeImmediately}
              onBlur={handleStageBlur}
            >
              {/* Full-width minimal editorial text rows */}
              <div className={`projects-list ${hasActive ? 'has-active' : ''}`}>
                {projects.map((project) => {
                  const id = project.id || project.title;
                  const isActive = activeId === id;

                  return (
                    <article
                      key={project.title}
                      className={`project-row ${isActive ? 'is-active' : ''}`}
                      data-active={isActive ? 'true' : 'false'}
                    >
                      <Link
                        to={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-row-trigger"
                        onMouseEnter={() => activateProject(id)}
                        onMouseLeave={scheduleClose}
                        onFocus={() => activateProject(id)}
                      >
                        <span className="project-row-marker" aria-hidden="true">
                          ◆
                        </span>
                        <h2 className="project-title">{project.title}</h2>
                      </Link>
                    </article>
                  );
                })}
              </div>

              {/* Single persistent floating card on the right — glides smoothly with spring physics */}
              <div className={`projects-preview-rail ${hasActive ? 'is-visible' : ''}`}>
                <motion.div
                  className="projects-preview-shell"
                  initial={false}
                  animate={{
                    opacity: hasActive ? 1 : 0,
                    scale: hasActive ? 1 : 0.95,
                    y: hasActive ? cardOffsetY : cardOffsetY + 12,
                  }}
                  transition={{
                    opacity: { duration: 0.24, ease: EASE_SMOOTH },
                    scale: { duration: 0.34, ease: EASE_SMOOTH },
                    y: { type: 'spring', stiffness: 260, damping: 28, mass: 0.72 },
                  }}
                  onMouseEnter={cancelClose}
                  onMouseLeave={scheduleClose}
                >
                  <div className="projects-preview-stack">
                    {projects.map((project, i) => {
                      const id = project.id || project.title;
                      const isActive = activeId === id;
                      const indexLabel = project.index || String(i + 1).padStart(2, '0');

                      return (
                        <motion.div
                          key={project.title}
                          className={`project-preview-slide ${isActive ? 'is-active' : ''}`}
                          initial={false}
                          animate={{
                            opacity: isActive ? 1 : 0,
                            y: isActive ? 0 : 6,
                          }}
                          transition={{ duration: 0.26, ease: EASE_SMOOTH }}
                          onFocus={() => activateProject(id)}
                        >
                          <div className="project-preview-media">
                            {project.image ? (
                              <img
                                src={project.image}
                                alt={`${project.title} preview`}
                                className="project-preview-img"
                                loading="eager"
                                decoding="async"
                              />
                            ) : (
                              <div className="project-preview-fallback" aria-hidden="true">
                                {project.shortTitle || indexLabel}
                              </div>
                            )}
                          </div>

                          <div className="project-preview-content">
                            <p className="project-desc">{project.description}</p>

                            <div className="project-links">
                              <Link
                                to={project.link}
                                className="project-link project-link--primary"
                                aria-label={`Launch ${project.title} live demo`}
                              >
                                Live Demo
                              </Link>
                              <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-link project-link--secondary"
                                aria-label={`View ${project.title} source code on GitHub`}
                              >
                                Source Code
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <section className="section projects-cta-section" aria-labelledby="cta-title">
          <div className="container">
            <div className="cta-block projects-cta-card">
              <div className="projects-cta-glow" aria-hidden="true" />
              <div className="projects-cta-copy">
                <h2 id="cta-title" className="projects-cta-title">
                  Let's build something together
                </h2>
                <p className="projects-cta-desc">
                  I'm actively taking on new projects and collaborations — from new full-stack products to polishing existing apps.
                </p>
              </div>
              <div className="projects-cta-actions">
                <button
                  type="button"
                  onClick={() => navigate('/', { state: { scrollTo: 'contact' } })}
                  className="btn btn--primary projects-cta-btn"
                >
                  Start a Conversation
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}

export default Projects;
