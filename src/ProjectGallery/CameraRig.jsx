import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { CONFIG, PROJECTS, PROJECT_SLOTS } from './data'

const TILE_PASS_OFFSET = 0.35
const TILE_REARM_MARGIN = 1.2
const HAPTIC_PULSE_MS = 14

export const TILE_PASS_TRIGGERS = PROJECTS.map((_, idx) => {
  const slot = PROJECT_SLOTS[idx] || {
    row: 1.2 + idx * 1.8,
    wall: idx % 2 === 0 ? 'left' : 'right',
  }
  return {
    index: idx,
    passZ: -slot.row * CONFIG.ROW_SPACING + TILE_PASS_OFFSET,
    dir: slot.wall === 'left' ? -1 : 1,
  }
})

export function triggerSoftHaptic(reducedMotion = false) {
  if (reducedMotion) return false
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      return Boolean(navigator.vibrate(HAPTIC_PULSE_MS))
    } catch {
      return false
    }
  }
  return false
}

export function detectPassedTile(prevZ, nextZ, passedSet, triggers = TILE_PASS_TRIGGERS) {
  let crossed = null
  for (let i = 0; i < triggers.length; i++) {
    const trigger = triggers[i]
    if (passedSet.has(trigger.index)) {
      if (nextZ > trigger.passZ + TILE_REARM_MARGIN) {
        passedSet.delete(trigger.index)
      }
    } else if (prevZ > trigger.passZ && nextZ <= trigger.passZ) {
      passedSet.add(trigger.index)
      crossed = trigger
    }
  }
  return crossed
}

export function stepVibration(vib, dt, { isMobile = false, reducedMotion = false } = {}) {
  if (reducedMotion || vib.intensity <= 0.002) {
    if (vib.intensity <= 0.002) vib.intensity = 0
    return { x: 0, y: 0, roll: 0 }
  }

  vib.phase += dt * 48
  vib.intensity *= Math.exp(-dt * 9.5)
  const scale = isMobile ? 0.75 : 1

  return {
    x: Math.sin(vib.phase) * vib.intensity * 0.038 * scale * vib.dir,
    y: Math.cos(vib.phase * 1.35) * vib.intensity * 0.024 * scale,
    roll: Math.sin(vib.phase * 0.9) * vib.intensity * 0.006 * scale * vib.dir,
  }
}

export default function CameraRig({
  scrollDistance,
  scrollDistanceRef,
  selected,
  isMobile,
  isRewinding = false,
  active = true,
}) {
  const { camera } = useThree()
  const mouse = useRef({ x: 0, y: 0 })
  const smoothPos = useRef({ x: 0, y: 0 })
  const smoothRot = useRef({ x: 0, y: 0, z: 0 })
  const smoothFov = useRef(isMobile ? CONFIG.FOV_MOBILE : CONFIG.FOV_DESKTOP)
  const currentZ = useRef(CONFIG.CAMERA_Z_START)
  const targetZ = useRef(CONFIG.CAMERA_Z_START)
  const isFocused = useRef(false)
  const passedTilesRef = useRef(new Set())
  const vibrationRef = useRef({ intensity: 0, phase: 0, dir: 1 })
  const reducedMotionRef = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      reducedMotionRef.current = m.matches
    }
    update()
    m.addEventListener('change', update)
    return () => m.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    targetZ.current = CONFIG.CAMERA_Z_START - scrollDistance
  }, [scrollDistance])

  useEffect(() => {
    if (!active || selected) {
      mouse.current.x = 0
      mouse.current.y = 0
      return undefined
    }

    const handlePointerMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [selected, active])

  // Camera focus animation facing the selected 3D angled hero tile dead-on
  useEffect(() => {
    const baseFov = isMobile ? CONFIG.FOV_MOBILE : CONFIG.FOV_DESKTOP

    if (selected) {
      isFocused.current = true
      vibrationRef.current.intensity = 0
      const [tx, ty, tz] = selected.position
      const ry = selected.rotation?.[1] ?? 0
      const dist = 3.25

      const camX = tx + Math.sin(ry) * dist
      const camY = ty
      const camZ = tz + Math.cos(ry) * dist

      const tl = gsap.timeline({
        defaults: { duration: CONFIG.FOCUS_DURATION, ease: 'power3.inOut' },
      })

      tl.to(camera.position, { x: camX, y: camY, z: camZ }, 0)
      tl.to(camera.rotation, { x: 0, y: ry, z: 0 }, 0)
      tl.to(
        camera,
        {
          fov: baseFov,
          onUpdate: () => camera.updateProjectionMatrix(),
        },
        0
      )

      return () => tl.kill()
    } else if (isFocused.current) {
      const tl = gsap.timeline({
        defaults: { duration: CONFIG.FOCUS_DURATION * 0.8, ease: 'power3.out' },
        onComplete: () => {
          isFocused.current = false
        },
      })

      tl.to(camera.position, { x: smoothPos.current.x, y: smoothPos.current.y, z: currentZ.current }, 0)
      tl.to(camera.rotation, { x: 0, y: 0, z: 0 }, 0)

      return () => tl.kill()
    }
  }, [selected, camera, isMobile])

  // Cinematic 3D camera flight: S-curve weave, hero-tile look-bias, velocity FOV warp & pointer orbit
  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)

    if (scrollDistanceRef) {
      targetZ.current = CONFIG.CAMERA_Z_START - scrollDistanceRef.current
    }

    if (!selected && !isFocused.current) {
      const posK = 1 - Math.exp(-dt * 9.5)
      const rotK = 1 - Math.exp(-dt * 6.0)
      const fovK = 1 - Math.exp(-dt * 6.0)

      const prevZ = currentZ.current
      if (isRewinding) {
        currentZ.current = targetZ.current
        vibrationRef.current.intensity = 0
        for (let i = 0; i < TILE_PASS_TRIGGERS.length; i++) {
          const trigger = TILE_PASS_TRIGGERS[i]
          if (currentZ.current > trigger.passZ + TILE_REARM_MARGIN) {
            passedTilesRef.current.delete(trigger.index)
          }
        }
      } else {
        currentZ.current += (targetZ.current - currentZ.current) * posK
        if (active) {
          const passedTile = detectPassedTile(prevZ, currentZ.current, passedTilesRef.current)
          if (passedTile) {
            vibrationRef.current.intensity = 1
            vibrationRef.current.phase = 0
            vibrationRef.current.dir = passedTile.dir
            triggerSoftHaptic(reducedMotionRef.current)
          }
        }
      }

      // Subtle organic camera flight with gentle pointer parallax
      const depthTraveled = Math.max(0, CONFIG.CAMERA_Z_START - currentZ.current)
      const t = clock.getElapsedTime()

      const idleX = Math.sin(t * 0.55) * 0.03
      const idleY = Math.cos(t * 0.45) * 0.02
      const curveY = Math.sin(depthTraveled * 0.22) * 0.06

      const pointerScale = isMobile ? 0.25 : 1
      const targetX = mouse.current.x * 0.24 * pointerScale + idleX
      const targetY = curveY - mouse.current.y * 0.16 * pointerScale + idleY

      smoothPos.current.x += (targetX - smoothPos.current.x) * rotK
      smoothPos.current.y += (targetY - smoothPos.current.y) * rotK

      const velZ = (prevZ - currentZ.current) / Math.max(dt, 0.008)
      const maxYaw = (isMobile ? 1.2 : 2.4) * (Math.PI / 180)
      const maxPitch = (isMobile ? 0.9 : 1.6) * (Math.PI / 180)
      const maxRoll = (isMobile ? 0.4 : 0.9) * (Math.PI / 180)

      const targetYaw = -mouse.current.x * maxYaw
      const targetPitch = mouse.current.y * maxPitch - Math.sin(depthTraveled * 0.22) * 0.012
      const targetRoll = -mouse.current.x * maxRoll

      smoothRot.current.x += (targetPitch - smoothRot.current.x) * rotK
      smoothRot.current.y += (targetYaw - smoothRot.current.y) * rotK
      smoothRot.current.z += (targetRoll - smoothRot.current.z) * rotK

      const vibOffset = stepVibration(vibrationRef.current, dt, {
        isMobile,
        reducedMotion: reducedMotionRef.current,
      })

      camera.position.x = smoothPos.current.x + vibOffset.x
      camera.position.y = smoothPos.current.y + vibOffset.y
      camera.position.z = currentZ.current

      camera.rotation.x = smoothRot.current.x
      camera.rotation.y = smoothRot.current.y
      camera.rotation.z = smoothRot.current.z + vibOffset.roll

      // Dynamic velocity FOV warp for true 3D forward-speed immersion
      const baseFov = isMobile ? CONFIG.FOV_MOBILE : CONFIG.FOV_DESKTOP
      const speedBoost = Math.min(7.5, Math.abs(velZ) * 0.32)
      const targetFov = baseFov + speedBoost
      smoothFov.current += (targetFov - smoothFov.current) * fovK
      if (Math.abs(camera.fov - smoothFov.current) > 0.02) {
        camera.fov = smoothFov.current
        camera.updateProjectionMatrix()
      }
    }
  })

  return null
}
