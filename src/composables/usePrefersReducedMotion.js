import { onBeforeUnmount, onMounted, ref } from 'vue'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Tracks the platform reduced motion setting and reacts to live changes.
 */
export function usePrefersReducedMotion() {
  const prefersReducedMotion = ref(false)
  let mediaQuery = null

  function update(event) {
    prefersReducedMotion.value = event.matches
  }

  onMounted(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
    prefersReducedMotion.value = mediaQuery.matches
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', update)
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(update)
    }
  })

  onBeforeUnmount(() => {
    if (!mediaQuery) return
    if (typeof mediaQuery.removeEventListener === 'function') {
      mediaQuery.removeEventListener('change', update)
    } else if (typeof mediaQuery.removeListener === 'function') {
      mediaQuery.removeListener(update)
    }
  })

  return prefersReducedMotion
}
