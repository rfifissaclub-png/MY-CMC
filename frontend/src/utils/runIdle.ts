export function runIdle(callback: () => void) {
  if (typeof window === 'undefined') return
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => callback(), { timeout: 1000 })
  } else {
    setTimeout(callback, 200)
  }
}

