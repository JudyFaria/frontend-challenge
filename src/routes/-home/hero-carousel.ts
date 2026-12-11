/** Pure rules of the hero carousel (no React, no DOM), unit-tested. */

export const AUTOPLAY_INTERVAL_MS = 6000

export function nextIndex(current: number, count: number): number {
  return count <= 1 ? 0 : (current + 1) % count
}

export function prevIndex(current: number, count: number): number {
  return count <= 1 ? 0 : (current - 1 + count) % count
}

export type AutoplayInput = {
  count: number
  reducedMotion: boolean
  hovered: boolean
  focused: boolean
  hidden: boolean
  userPaused: boolean
}

/** Autoplay needs 2+ slides and nothing that asks for stillness (WCAG 2.2.2, 2.3.3). */
export function shouldAutoplay(input: AutoplayInput): boolean {
  return (
    input.count > 1 &&
    !input.reducedMotion &&
    !input.hovered &&
    !input.focused &&
    !input.hidden &&
    !input.userPaused
  )
}
