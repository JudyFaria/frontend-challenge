import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type RevealState = 'visible' | 'hidden' | 'shown'

/**
 * Fade/translate on entering the viewport. Progressive enhancement: the
 * default (and the no-JS / reduced-motion / no-observer state) is fully
 * visible; only content that starts below the fold is hidden and revealed.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<RevealState>('visible')

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    if (element.getBoundingClientRect().top < window.innerHeight) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setState('shown')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    setState('hidden')
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-reveal={state}
      className={cn(
        state !== 'visible' && 'transition-[opacity,transform] duration-700 ease-out',
        state === 'hidden' && 'translate-y-6 opacity-0',
        className,
      )}
    >
      {children}
    </div>
  )
}
