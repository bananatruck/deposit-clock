import '@testing-library/jest-dom/vitest'

// jsdom has no IntersectionObserver; the hero's spotlight card only needs one that never fires.
class NoopObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): [] {
    return []
  }
}
if (!('IntersectionObserver' in globalThis)) {
  Object.assign(globalThis, { IntersectionObserver: NoopObserver })
}
