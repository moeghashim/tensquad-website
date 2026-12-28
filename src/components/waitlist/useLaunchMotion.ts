import { useEffect, type RefObject } from 'react'

export function useLaunchMotion(page: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = page.current!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let observer: IntersectionObserver | undefined

    function clear() {
      observer?.disconnect()
    }
    function setup() {
      clear()
      if (!motion.matches || !('IntersectionObserver' in window)) {
        root.querySelectorAll('[data-reveal]').forEach(el => el.setAttribute('data-revealed', 'true'))
        return
      }
      observer = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            entry.target.setAttribute('data-revealed', 'true')
            observer?.unobserve(entry.target)
          }
        },
        { threshold: 0.12 },
      )
      root.querySelectorAll('[data-reveal]:not([data-revealed=true])').forEach(el => {
        el.setAttribute('data-revealed', 'false')
        observer!.observe(el)
      })
    }
    setup()
    motion.addEventListener('change', setup)
    return () => {
      clear()
      motion.removeEventListener('change', setup)
    }
  }, [page])
}
