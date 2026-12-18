import { useState, useEffect, useRef, Suspense, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import styled from 'styled-components'
import gsap from 'gsap'
import { useTheme } from '../contexts/ThemeContext'
import { useOptionalLenis } from '../contexts/LenisContext'
import { getPerfProfile } from '../utils/perf'
import { PROJECTS, PROJECT_SLOTS, CONFIG } from './data'
import Tunnel from './Tunnel'
import CameraRig from './CameraRig'
import Overlay from './Overlay'

export const INTRO_HOLD_VH = 0

const GalleryContainer = styled.div`
  position: ${(props) => (props.$isEmbedded ? 'relative' : 'fixed')};
  ${(props) => (props.$isEmbedded ? 'width: 100%; height: 100%;' : 'inset: 0; width: 100vw; height: 100vh; z-index: 85;')}
  overflow: hidden;
  background: ${(props) => (props.$isDark ? '#000000' : '#f4f4f6')};
  user-select: none;
`

export default function ProjectGallery({ isEmbedded = false, containerRef = null }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const { lenis } = useOptionalLenis() || {}
  const isDark = theme === 'dark'
  const lite = getPerfProfile().lite

  const [selected, setSelected] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const [isMobile, setIsMobile] = useState(false)
  const [scrollDistance, setScrollDistance] = useState(0)
  const [isRewinding, setIsRewinding] = useState(false)

  // Compact tunnel length matching Tunnel.jsx
  const EFFECTIVE_ROWS = CONFIG.ROWS
  const EFFECTIVE_MAX_SCROLL = (EFFECTIVE_ROWS - 1) * CONFIG.ROW_SPACING - 1.5

  const targetScrollRef = useRef(0)
  const currentScrollRef = useRef(0)
  const publishedScrollRef = useRef(0)
  const touchStartY = useRef(0)
  const animFrameRef = useRef(null)
  const startLoopRef = useRef(null)
  const isRewindingRef = useRef(false)

  // Perf: the embedded gallery lives inside a tall scroll section. Only render
  // WebGL while that section is near the viewport, its StackSection is active, and the tab is visible.
  const [inView, setInView] = useState(!isEmbedded)
  const [isDocVisible, setIsDocVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  )
  const inViewRef = useRef(!isEmbedded)

  useEffect(() => {
    if (!isEmbedded || typeof IntersectionObserver === 'undefined') return
    const el = containerRef?.current || document.getElementById('projects')
    if (!el) return
    const stackSection = el.closest('.stack-section')
    let ioVisible = false
    let stackVisible = stackSection ? stackSection.dataset.stackActive !== 'false' : true

    const syncActive = () => {
      const active = ioVisible && stackVisible
      inViewRef.current = active
      setInView(active)
      if (active) startLoopRef.current?.()
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        ioVisible = entry.isIntersecting
        syncActive()
      },
      { rootMargin: '5% 0px 5% 0px' }
    )
    io.observe(el)

    const onStackActiveChange = (e) => {
      stackVisible = Boolean(e.detail?.active)
      syncActive()
    }
    stackSection?.addEventListener('stackactivechange', onStackActiveChange)

    return () => {
      io.disconnect()
      stackSection?.removeEventListener('stackactivechange', onStackActiveChange)
    }
  }, [isEmbedded, containerRef])

  // Use 'demand' while mounted off-screen so R3F renders 1 warm-up frame (compiling shaders
  // and uploading textures ahead of time) then sleeps at 0fps until #projects enters view.
  const renderLoop = !isDocVisible
    ? 'never'
    : !isEmbedded || inView || !!selected
      ? 'always'
      : 'demand'

  // Mobile detection
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const m = window.matchMedia('(max-width: 768px)')
    const update = () => setIsMobile(m.matches)
    update()
    m.addEventListener('change', update)
    return () => m.removeEventListener('change', update)
  }, [])

  // Manage body classes for standalone view
  useEffect(() => {
    if (isEmbedded) return
    document.body.classList.add('tunnel-active')
    return () => {
      document.body.classList.remove('tunnel-active', 'tunnel-scrolling', 'in-tunnel')
    }
  }, [isEmbedded])

  // Freeze Lenis and page scroll when a project modal is open
  useEffect(() => {
    if (!selected) return
    if (lenis) lenis.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      if (lenis) lenis.start()
    }
  }, [selected, lenis])

  // Deep-link matching from URL parameter
  useEffect(() => {
    if (id) {
      const matchIndex = PROJECTS.findIndex((p) => p.id === id)
      if (matchIndex !== -1) {
        const match = PROJECTS[matchIndex]
        const slot = PROJECT_SLOTS[matchIndex] || { row: 1.2 + matchIndex * 1.8, wall: 'left' }
        setSelected({
          project: match,
          position: [0, 0, -slot.row * CONFIG.ROW_SPACING],
          rotation: [0, 0, 0]
        })
      }
    }
  }, [id])

  // Virtual smooth scroll loop (caches section geometry to avoid 60fps layout reflows)
  useEffect(() => {
    let lastTime = performance.now()
    let sectionTop = 0
    let sectionTotalDist = 1
    let sectionHold = 0

    const measureSection = () => {
      if (!isEmbedded) return
      const el = containerRef?.current || document.getElementById('projects')
      if (!el) return
      const vh = window.innerHeight
      sectionHold = (INTRO_HOLD_VH / 100) * vh
      sectionTop = el.getBoundingClientRect().top + window.scrollY
      sectionTotalDist = Math.max(1, el.offsetHeight - vh - sectionHold)
    }

    measureSection()
    window.addEventListener('resize', measureSection, { passive: true })

    const loop = (now) => {
      if (document.hidden || (isEmbedded && !inViewRef.current && !selected)) {
        animFrameRef.current = null
        return
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      if (!selected) {
        if (isEmbedded) {
          const scrolledPastTop = window.scrollY - sectionTop
          const p = Math.max(0, Math.min(1, (scrolledPastTop - sectionHold) / sectionTotalDist))
          targetScrollRef.current = p * EFFECTIVE_MAX_SCROLL
        }

        if (!isRewindingRef.current) {
          // Embedded mode is already smoothed by Lenis; track crisply to avoid sluggish double-lag
          const factor = isEmbedded
            ? 1 - Math.exp(-dt * 18)
            : 1 - Math.exp(-dt * 9)
          currentScrollRef.current +=
            (targetScrollRef.current - currentScrollRef.current) * factor

          // Snap cleanly only when actually resting at entrance or end (no deadzone eating gentle scrolls)
          if (targetScrollRef.current <= 0.001 && currentScrollRef.current < 0.005) {
            currentScrollRef.current = 0
          }
          if (
            targetScrollRef.current >= EFFECTIVE_MAX_SCROLL - 0.001 &&
            currentScrollRef.current > EFFECTIVE_MAX_SCROLL - 0.005
          ) {
            currentScrollRef.current = EFFECTIVE_MAX_SCROLL
          }

          // Keep the camera on the frame loop via currentScrollRef, and only
          // reconcile React/Overlay state for meaningful UI-visible steps.
          if (
            Math.abs(currentScrollRef.current - publishedScrollRef.current) > 0.15 ||
            (currentScrollRef.current === 0 && publishedScrollRef.current !== 0) ||
            (currentScrollRef.current === EFFECTIVE_MAX_SCROLL &&
              publishedScrollRef.current !== EFFECTIVE_MAX_SCROLL)
          ) {
            publishedScrollRef.current = currentScrollRef.current
            setScrollDistance(currentScrollRef.current)
          }
        }

        if (!isEmbedded) {
          if (currentScrollRef.current > 0.4 || selected) {
            document.body.classList.add('tunnel-scrolling', 'in-tunnel')
          } else {
            document.body.classList.remove('tunnel-scrolling', 'in-tunnel')
          }
        }
      }
      animFrameRef.current = requestAnimationFrame(loop)
    }

    const startLoop = () => {
      measureSection()
      if (!animFrameRef.current && !document.hidden) {
        lastTime = performance.now()
        animFrameRef.current = requestAnimationFrame(loop)
      }
    }
    startLoopRef.current = startLoop

    const onVisibilityChange = () => {
      const visible = !document.hidden
      setIsDocVisible(visible)
      if (visible && (!isEmbedded || inViewRef.current || selected)) {
        startLoop()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    if (!isEmbedded || inViewRef.current || selected) {
      startLoop()
    }
    return () => {
      startLoopRef.current = null
      window.removeEventListener('resize', measureSection)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
        animFrameRef.current = null
      }
    }
  }, [selected, isEmbedded, containerRef, EFFECTIVE_MAX_SCROLL])

  // Smooth exit: gradually rewinds camera
  const handleExit = useCallback(() => {
    if (selected) {
      setSelected(null)
      if (!isEmbedded) {
        window.history.replaceState(null, '', '/projects')
      }
    }
    const startScroll = currentScrollRef.current
    if (startScroll > 0.02 || targetScrollRef.current > 0.02) {
      isRewindingRef.current = true
      setIsRewinding(true)

      const duration = Math.min(1.4, Math.max(1.0, startScroll * 0.045))
      const tweenObj = { val: startScroll }

      gsap.to(tweenObj, {
        val: 0,
        duration,
        ease: 'power3.inOut',
        onUpdate: () => {
          currentScrollRef.current = tweenObj.val
          targetScrollRef.current = tweenObj.val
          publishedScrollRef.current = tweenObj.val
          setScrollDistance(tweenObj.val)
        },
        onComplete: () => {
          targetScrollRef.current = 0
          currentScrollRef.current = 0
          setScrollDistance(0)
          isRewindingRef.current = false
          setIsRewinding(false)
        }
      })
    }
  }, [selected, isEmbedded])

  // Listen to exit-tunnel custom event
  useEffect(() => {
    const onExitTunnel = () => handleExit()
    window.addEventListener('exit-tunnel', onExitTunnel)
    return () => window.removeEventListener('exit-tunnel', onExitTunnel)
  }, [handleExit])

  // Wheel listener: smooth forward and backward scroll (used when !isEmbedded)
  const handleWheel = useCallback(
    (e) => {
      if (isEmbedded || selected || isRewindingRef.current) return

      targetScrollRef.current = Math.min(
        EFFECTIVE_MAX_SCROLL,
        Math.max(0, targetScrollRef.current + e.deltaY * CONFIG.SCROLL_SPEED_FORWARD)
      )
    },
    [selected, isEmbedded, EFFECTIVE_MAX_SCROLL]
  )

  // Touch handlers for mobile (used when !isEmbedded)
  const handleTouchStart = useCallback(
    (e) => {
      if (isEmbedded || selected || isRewindingRef.current) return
      touchStartY.current = e.touches[0].clientY
    },
    [selected, isEmbedded]
  )

  const handleTouchMove = useCallback(
    (e) => {
      if (isEmbedded || selected || isRewindingRef.current) return
      const deltaY = touchStartY.current - e.touches[0].clientY
      touchStartY.current = e.touches[0].clientY

      targetScrollRef.current = Math.min(
        EFFECTIVE_MAX_SCROLL,
        Math.max(0, targetScrollRef.current + deltaY * CONFIG.SCROLL_SPEED_FORWARD * 1.3)
      )
    },
    [selected, isEmbedded, EFFECTIVE_MAX_SCROLL]
  )

  const handleSelect = useCallback(
    (project, position, rotation) => {
      if (project.navigateTo) {
        document.body.style.cursor = ''
        navigate(project.navigateTo)
        window.scrollTo(0, 0)
        return
      }
      setSelected({ project, position, rotation })
      if (!isEmbedded) {
        window.history.replaceState(null, '', `/projects/${project.id}`)
      }
    },
    [isEmbedded, navigate]
  )

  const handleClose = useCallback(() => {
    setSelected(null)
    if (!isEmbedded) {
      window.history.replaceState(null, '', `/projects`)
    }
  }, [isEmbedded])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selected) {
        if (e.key === 'Escape') handleClose()
      } else if (!isEmbedded) {
        if (e.key === 'Escape') {
          handleExit()
        } else if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
          targetScrollRef.current = Math.min(EFFECTIVE_MAX_SCROLL, targetScrollRef.current + 3.5)
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
          targetScrollRef.current = Math.max(0, targetScrollRef.current - 3.5)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selected, isEmbedded, handleClose, handleExit, EFFECTIVE_MAX_SCROLL])

  return (
    <GalleryContainer
      $isDark={isDark}
      $isEmbedded={isEmbedded}
      onWheel={isEmbedded ? undefined : handleWheel}
      onTouchStart={isEmbedded ? undefined : handleTouchStart}
      onTouchMove={isEmbedded ? undefined : handleTouchMove}
    >
      <Canvas
        dpr={[1, lite ? 1 : isMobile ? 1.15 : 1.5]}
        performance={{ min: 0.6 }}
        frameloop={renderLoop}
        camera={{
          position: [0, 0, CONFIG.CAMERA_Z_START],
          fov: isMobile ? CONFIG.FOV_MOBILE : CONFIG.FOV_DESKTOP,
          near: 0.1,
          far: 90
        }}
        gl={{
          antialias: !isMobile && !lite,
          powerPreference: lite || isMobile ? 'default' : 'high-performance',
          alpha: false,
          stencil: false,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement
          if (dom && !dom.dataset.ctxLossBound) {
            dom.dataset.ctxLossBound = '1'
            dom.addEventListener('webglcontextlost', (e) => {
              e.preventDefault()
            })
          }
        }}
        style={{
          width: '100%',
          height: '100%',
          background: isDark ? '#000000' : '#f4f4f6'
        }}
      >
        <color attach="background" args={[isDark ? '#000000' : '#f4f4f6']} />
        <fog
          attach="fog"
          args={[isDark ? '#000000' : '#f4f4f6', 14, 44]}
        />
        <ambientLight intensity={isDark ? 0.9 : 1.3} />
        <directionalLight position={[4, 8, 10]} intensity={isDark ? 1.4 : 1.2} color="#ffffff" />

        <Suspense fallback={null}>
          <Tunnel
            projects={PROJECTS}
            onSelect={handleSelect}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            selectedId={selected?.project.id ?? null}
            isMobile={isMobile}
            isDark={isDark}
          />
          <CameraRig
            scrollDistance={scrollDistance}
            scrollDistanceRef={currentScrollRef}
            selected={selected}
            isMobile={isMobile}
            isRewinding={isRewinding}
            active={renderLoop === 'always'}
          />
        </Suspense>
      </Canvas>

       <Overlay
        scrollDistance={scrollDistance}
        selected={selected}
        onClose={handleClose}
        onExit={handleExit}
        theme={theme}
        isExiting={isRewinding}
        isEmbedded={isEmbedded}
        effectiveMaxScroll={EFFECTIVE_MAX_SCROLL}
      />
 
    </GalleryContainer>
  )
}