import { describe, expect, it, vi, afterEach } from 'vitest'
import {
  TILE_PASS_TRIGGERS,
  detectPassedTile,
  stepVibration,
  triggerSoftHaptic,
} from './CameraRig'

describe('ProjectGallery CameraRig soft tile-pass vibration', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('detects passing each project tile once and re-arms after scrolling back', () => {
    const passed = new Set()
    const first = TILE_PASS_TRIGGERS[0]

    // Approaching before threshold: no trigger
    expect(detectPassedTile(first.passZ + 1.0, first.passZ + 0.1, passed)).toBeNull()

    // Crossing forward past the tile: triggers
    expect(detectPassedTile(first.passZ + 0.1, first.passZ - 0.1, passed)).toEqual(first)

    // Small jitter near the boundary does not re-trigger
    expect(detectPassedTile(first.passZ - 0.1, first.passZ + 0.2, passed)).toBeNull()
    expect(detectPassedTile(first.passZ + 0.2, first.passZ - 0.1, passed)).toBeNull()

    // Scrolling back past the re-arm margin re-arms the tile
    expect(detectPassedTile(first.passZ - 0.1, first.passZ + 2.0, passed)).toBeNull()
    expect(detectPassedTile(first.passZ + 0.1, first.passZ - 0.2, passed)).toEqual(first)
  })

  it('decays camera vibration smoothly to zero and respects reduced motion', () => {
    const vib = { intensity: 1, phase: 0, dir: -1 }
    const firstFrame = stepVibration(vib, 1 / 60)

    expect(Math.abs(firstFrame.x) + Math.abs(firstFrame.y) + Math.abs(firstFrame.roll)).toBeGreaterThan(0)
    expect(vib.intensity).toBeLessThan(1)

    for (let i = 0; i < 60; i++) {
      stepVibration(vib, 1 / 60)
    }
    expect(vib.intensity).toBe(0)

    const reducedVib = { intensity: 1, phase: 0, dir: 1 }
    expect(stepVibration(reducedVib, 1 / 60, { reducedMotion: true })).toEqual({ x: 0, y: 0, roll: 0 })
  })

  it('triggers a soft navigator.vibrate pulse when available and not reduced motion', () => {
    const vibrateMock = vi.fn(() => true)
    Object.defineProperty(globalThis.navigator, 'vibrate', {
      value: vibrateMock,
      configurable: true,
    })

    expect(triggerSoftHaptic(true)).toBe(false)
    expect(vibrateMock).not.toHaveBeenCalled()

    expect(triggerSoftHaptic(false)).toBe(true)
    expect(vibrateMock).toHaveBeenCalledWith(14)
  })
})
