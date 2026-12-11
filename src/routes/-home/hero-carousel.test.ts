import { describe, expect, it } from 'vitest'
import {
  AUTOPLAY_INTERVAL_MS,
  nextIndex,
  prevIndex,
  shouldAutoplay,
  type AutoplayInput,
} from './hero-carousel'

describe('nextIndex / prevIndex', () => {
  it('wraps around in both directions', () => {
    expect(nextIndex(0, 3)).toBe(1)
    expect(nextIndex(2, 3)).toBe(0)
    expect(prevIndex(1, 3)).toBe(0)
    expect(prevIndex(0, 3)).toBe(2)
  })

  it('stays at 0 with a single slide or none', () => {
    expect(nextIndex(0, 1)).toBe(0)
    expect(prevIndex(0, 1)).toBe(0)
    expect(nextIndex(0, 0)).toBe(0)
    expect(prevIndex(0, 0)).toBe(0)
  })
})

describe('shouldAutoplay', () => {
  const base: AutoplayInput = {
    count: 3,
    reducedMotion: false,
    hovered: false,
    focused: false,
    hidden: false,
    userPaused: false,
  }

  it('runs every 6 seconds when nothing blocks it', () => {
    expect(AUTOPLAY_INTERVAL_MS).toBe(6000)
    expect(shouldAutoplay(base)).toBe(true)
  })

  it('needs more than one slide', () => {
    expect(shouldAutoplay({ ...base, count: 1 })).toBe(false)
    expect(shouldAutoplay({ ...base, count: 0 })).toBe(false)
  })

  it.each(['reducedMotion', 'hovered', 'focused', 'hidden', 'userPaused'] as const)(
    'stops when %s',
    (flag) => {
      expect(shouldAutoplay({ ...base, [flag]: true })).toBe(false)
    },
  )
})
