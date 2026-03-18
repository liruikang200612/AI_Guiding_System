import type { Directive } from 'vue'

const REVEAL_SELECTOR = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption'
const REVEAL_CLASS = 'scroll-reveal'
const REVEALED_CLASS = 'is-revealed'
const SKIP_CONTAINER_SELECTOR = 'button, a, label, select, option, input, textarea, th, td, .scroll-reveal-ignore'

interface RevealContext {
  intersectionObserver: IntersectionObserver | null
  mutationObserver: MutationObserver | null
}

const revealContexts = new WeakMap<HTMLElement, RevealContext>()

function shouldTrack(element: Element): element is HTMLElement {
  if (!(element instanceof HTMLElement)) return false
  if (element.classList.contains(REVEAL_CLASS) || element.classList.contains(REVEALED_CLASS)) return false
  if (element.closest(SKIP_CONTAINER_SELECTOR)) return false
  if (!element.textContent?.trim()) return false
  return true
}

function isInViewport(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight
  return rect.top <= viewportHeight * 0.92 && rect.bottom >= 0
}

function markAsRevealed(element: HTMLElement) {
  element.classList.add(REVEALED_CLASS)
}

function registerElement(element: HTMLElement, observer: IntersectionObserver | null) {
  if (!shouldTrack(element)) return

  element.classList.add(REVEAL_CLASS)

  if (!observer || isInViewport(element)) {
    markAsRevealed(element)
    return
  }

  observer.observe(element)
}

function registerTree(root: HTMLElement, observer: IntersectionObserver | null) {
  if (root.matches(REVEAL_SELECTOR)) {
    registerElement(root, observer)
  }

  root.querySelectorAll(REVEAL_SELECTOR).forEach((element) => {
    registerElement(element as HTMLElement, observer)
  })
}

function cleanup(root: HTMLElement) {
  const context = revealContexts.get(root)
  if (!context) return
  context.intersectionObserver?.disconnect()
  context.mutationObserver?.disconnect()
  revealContexts.delete(root)
}

export const scrollRevealDirective: Directive<HTMLElement, void> = {
  mounted(root) {
    if (typeof window === 'undefined') return

    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries, currentObserver) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return
                const target = entry.target as HTMLElement
                markAsRevealed(target)
                currentObserver.unobserve(target)
              })
            },
            {
              threshold: 0.16,
              rootMargin: '0px 0px -12% 0px',
            },
          )
        : null

    registerTree(root, observer)

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return
          registerTree(node, observer)
        })
      })
    })

    mutationObserver.observe(root, {
      childList: true,
      subtree: true,
    })

    revealContexts.set(root, {
      intersectionObserver: observer,
      mutationObserver,
    })
  },
  beforeUnmount(root) {
    cleanup(root)
  },
}
