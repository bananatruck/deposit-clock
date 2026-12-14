import { useSyncExternalStore } from 'react'

function useMedia(query: string, fallback: boolean): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = typeof window.matchMedia === 'function' ? window.matchMedia(query) : null
      list?.addEventListener('change', onChange)
      return () => list?.removeEventListener('change', onChange)
    },
    () => (typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : fallback),
    () => fallback,
  )
}

/** True when the person has asked their system for less motion. */
export function useReducedMotion(): boolean {
  return useMedia('(prefers-reduced-motion: reduce)', false)
}

/**
 * True when the planner shows its detail beside the list. Below that width the detail opens inside the list,
 * so stepping through dates on its own would move the page under the reader; the hero then stays still.
 */
export function useWideLayout(): boolean {
  return useMedia('(min-width: 900px)', true)
}
