import { useEffect, type RefObject } from 'react'

export function useLaunchMotion(page: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = page.current!
    const hero = root.querySelector<HTMLElement>('.wl-intro')!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const fine = matchMedia('(pointer: fine)')
    let observer: IntersectionObserver | undefined

    function track(event: PointerEvent) {
      const box = hero.getBoundingClientRect()
      hero.style.setProperty('--x', `${(event.clientX - box.left) / box.width * 20 - 10}px`)
      hero.style.setProperty('--y', `${(event.clientY - box.top) / box.height * 16 - 8}px`)
    }
    function reset() {
      hero.style.removeProperty('--x')
      hero.style.removeProperty('--y')
    }
    function clear() {
      observer?.disconnect()
      hero.removeEventListener('pointermove', track)
      hero.removeEventListener('pointerleave', reset)
      reset()
    }
    function setup() {
      clear()
      if (motion.matches && fine.matches) {
        hero.addEventListener('pointermove', track)
        hero.addEventListener('pointerleave', reset)
      }
      if (!motion.matches || !('IntersectionObserver' in window)) {
        root.querySelectorAll('[data-reveal]').forEach(el => el.setAttribute('data-revealed', 'true'))
        return
      }
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-revealed', 'true')
          observer?.unobserve(entry.target)
        }
      })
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
