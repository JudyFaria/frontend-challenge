import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { AUTOPLAY_INTERVAL_MS, nextIndex, prevIndex, shouldAutoplay } from './hero-carousel'

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  )
}

function useDocumentHidden() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
    () => false,
  )
}

/**
 * State of the hero carousel: current slide, autoplay and the pauses that
 * WCAG 2.2.2 asks for (hover, focus, hidden tab, explicit button).
 * The decision itself lives in `shouldAutoplay` (pure, unit-tested).
 */
export function useHeroCarousel(count: number) {
  const [rawIndex, setRawIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const reducedMotion = useReducedMotion()
  const hidden = useDocumentHidden()

  // The list can shrink (cache update); never point past the end.
  const index = count === 0 ? 0 : Math.min(rawIndex, count - 1)
  const autoplay = shouldAutoplay({ count, reducedMotion, hovered, focused, hidden, userPaused })

  // Depends on `index`, so any manual navigation restarts the 6 s countdown.
  useEffect(() => {
    if (!autoplay) return
    const timer = window.setTimeout(() => {
      setRawIndex(nextIndex(index, count))
    }, AUTOPLAY_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [autoplay, index, count])

  const goTo = useCallback((target: number) => setRawIndex(target), [])
  const next = useCallback(() => setRawIndex(nextIndex(index, count)), [index, count])
  const prev = useCallback(() => setRawIndex(prevIndex(index, count)), [index, count])

  /** Spread on every element that belongs to the carousel (slides and dots). */
  const regionProps = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setFocused(true),
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
    },
  }

  return {
    index,
    goTo,
    next,
    prev,
    autoplay,
    reducedMotion,
    userPaused,
    toggleUserPaused: () => setUserPaused((paused) => !paused),
    regionProps,
  }
}
