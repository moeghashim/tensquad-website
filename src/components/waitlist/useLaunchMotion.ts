import { useEffect, type RefObject } from 'react'

export function useLaunchMotion(page: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = page.current!
    const hero = root.querySelector<HTMLElement>('.wl-hero-stage')
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const fine = matchMedia('(pointer: fine)')
    let observer: IntersectionObserver | undefined

    function track(event: PointerEvent) {
      if (!hero) return
      const box = hero.getBoundingClientRect()
      const nx = (event.clientX - box.left) / box.width - 0.5
      const ny = (event.clientY - box.top) / box.height - 0.5
      hero.style.setProperty('--px', `${(nx * 18).toFixed(2)}px`)
      hero.style.setProperty('--py', `${(ny * 14).toFixed(2)}px`)
    }
    function reset() {
      if (!hero) return
      hero.style.removeProperty('--px')
      hero.style.removeProperty('--py')
    }
    function clear() {
      observer?.disconnect()
      hero?.removeEventListener('pointermove', track)
      hero?.removeEventListener('pointerleave', reset)
      reset()
    }
    function setup() {
      clear()
      if (hero && motion.matches && fine.matches) {
        hero.addEventListener('pointermove', track)
        hero.addEventListener('pointerleave', reset)
      }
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
    fine.addEventListener('change', setup)
    return () => {
      clear()
      motion.removeEventListener('change', setup)
      fine.removeEventListener('change', setup)
    }
  }, [page])
}
