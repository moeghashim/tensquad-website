import { type RefObject, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

/*
 * Travelling Market finding (D73). While Market research is live, a visual clone
 * of each newly landed SearchActivity finding chip in the BuildStatus rail
 * travels to the corresponding StatTile in the Market stage. The tile reveals
 * its value as the chip arrives (or instantly under reduced motion / phone).
 */

const EMPTY: ReadonlySet<number> = new Set()
const TRAVEL = 'st-finding-travel'
const OUT = 'st-finding-out'
const CHIP = '[data-slot="search-activity-finding"]'
const TILE = '.studio-research-stats [data-slot="stat-tile"]'

export interface FindingTravel {
  readonly held: ReadonlySet<number>
  readonly arrived: ReadonlySet<number>
}

interface Travel {
  readonly copy: HTMLElement
  readonly animation: Animation
}

function reducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function canAnimate(): boolean {
  return (
    typeof Element !== 'undefined' &&
    typeof Element.prototype.animate === 'function' &&
    typeof Element.prototype.getAnimations === 'function' &&
    !reducedMotion()
  )
}

function landedKey(statsLanded: readonly boolean[]): string {
  return statsLanded.map((flag) => (flag ? '1' : '0')).join('')
}

function inView(rect: DOMRect, frame: DOMRect | undefined): boolean {
  if (rect.width <= 0 || rect.height <= 0) return false
  const inside = (box: { left: number; right: number; top: number; bottom: number }) =>
    rect.right > box.left && rect.left < box.right && rect.bottom > box.top && rect.top < box.bottom
  const viewport = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
  return inside(viewport) && (!frame || inside(frame))
}

function cssAnimation(el: Element, name: string): Animation | undefined {
  return el.getAnimations().find((a) => (a as CSSAnimation).animationName === name)
}

function add(set: ReadonlySet<number>, items: readonly number[]): ReadonlySet<number> {
  if (items.every((i) => set.has(i))) return set
  return new Set([...set, ...items])
}

function remove(set: ReadonlySet<number>, items: readonly number[]): ReadonlySet<number> {
  if (!items.some((i) => set.has(i))) return set
  return new Set([...set].filter((i) => !items.includes(i)))
}

function startTravel(shell: HTMLElement, index: number, chipIndex: number): Travel | undefined {
  if (!canAnimate()) return undefined
  const rail = shell.querySelector<HTMLElement>('.studio-rail')
  const chip = rail?.querySelectorAll<HTMLElement>(CHIP)[chipIndex]
  const tile = shell.querySelectorAll<HTMLElement>(TILE)[index]
  if (!rail || !chip || !tile) return undefined
  const target = tile.querySelector('.ts-stat-tile__value') ?? tile
  const from = chip.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const work = tile.closest('.studio-work-content')?.getBoundingClientRect()
  if (!inView(from, rail.getBoundingClientRect()) || !inView(to, work)) return undefined

  const copy = document.createElement('span')
  copy.className = `${chip.className} studio-finding-copy`
  copy.setAttribute('aria-hidden', 'true')
  copy.inert = true
  for (const node of Array.from(chip.childNodes)) {
    copy.appendChild(node.cloneNode(true))
  }
  copy.style.inlineSize = `${from.width}px`
  shell.appendChild(copy)

  const origin = copy.getBoundingClientRect()
  const centre = { x: from.left + from.width / 2, y: from.top + from.height / 2 }
  copy.style.setProperty('--st-finding-from-x', `${centre.x - origin.width / 2 - origin.left}px`)
  copy.style.setProperty('--st-finding-from-y', `${centre.y - origin.height / 2 - origin.top}px`)
  copy.style.setProperty('--st-finding-x', `${to.left + to.width / 2 - centre.x}px`)
  copy.style.setProperty('--st-finding-y', `${to.top + to.height / 2 - centre.y}px`)
  copy.setAttribute('data-travel', '')

  const animation = cssAnimation(copy, TRAVEL)
  if (!animation) {
    copy.remove()
    return undefined
  }
  return { copy, animation }
}

export function useFindingTravel(
  shellRef: RefObject<HTMLElement | null>,
  live: boolean,
  statsLanded: readonly boolean[],
): FindingTravel {
  const key = landedKey(statsLanded)
  const [seen, setSeen] = useState(key)
  const [motion, setMotion] = useState(false)
  const [held, setHeld] = useState<ReadonlySet<number>>(EMPTY)
  const [arrived, setArrived] = useState<ReadonlySet<number>>(EMPTY)
  const travels = useRef(new Map<number, Travel>())
  const copies = useRef(new Set<HTMLElement>())

  if (seen !== key) {
    setSeen(key)
    const before = Array.from(seen, (flag) => flag === '1')
    const landed = statsLanded.flatMap((flag, index) => (flag ? [index] : []))
    const gone = [...held, ...arrived].filter((index) => !statsLanded[index])
    const fresh = landed.filter((index) => !before[index])
    setArrived((cur) => remove(cur, gone))
    setHeld((cur) => add(remove(cur, gone), live && motion ? fresh : []))
  }

  const arrive = useCallback(
    (indices: number[]) => {
      const shell = shellRef.current
      if (!shell || reducedMotion()) return
      const tiles = shell.querySelectorAll(TILE)
      for (const index of indices) tiles[index]?.setAttribute('data-stat-edge', '')
      setArrived((cur) => add(cur, indices))
    },
    [shellRef],
  )

  const cancelAll = useCallback(
    (animateArrival = true) => {
      const cancelled = [...travels.current.keys()]
      for (const travel of travels.current.values()) travel.animation.cancel()
      for (const copy of copies.current) copy.remove()
      travels.current.clear()
      copies.current.clear()
      setHeld(EMPTY)
      if (animateArrival) {
        if (cancelled.length) arrive(cancelled)
      } else {
        setArrived(EMPTY)
        for (const tile of shellRef.current?.querySelectorAll(TILE) ?? []) {
          tile.removeAttribute('data-stat-edge')
        }
      }
    },
    [arrive, shellRef],
  )

  useEffect(() => {
    const read = () => {
      const allowed = canAnimate()
      if (!allowed) cancelAll(false)
      setMotion(allowed)
    }
    read()
    const query = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
    query?.addEventListener?.('change', read)
    return () => query?.removeEventListener?.('change', read)
  }, [cancelAll])

  useEffect(() => {
    if (!live) return
    return () => cancelAll(false)
  }, [live, cancelAll])

  useLayoutEffect(() => {
    const shell = shellRef.current
    if (!live || !shell) return
    const settle = (event: AnimationEvent) => {
      if (!(event.target instanceof Element)) return
      const tile = event.target.closest<HTMLElement>(TILE)
      if (!tile) return
      if (event.animationName === 'st-stat-edge') {
        tile.removeAttribute('data-stat-edge')
      } else if (event.animationName === 'st-stat-pop') {
        const index = Array.from(shell.querySelectorAll(TILE)).indexOf(tile)
        setArrived((cur) => remove(cur, [index]))
      }
    }
    shell.addEventListener('animationend', settle)
    shell.addEventListener('animationcancel', settle)
    return () => {
      shell.removeEventListener('animationend', settle)
      shell.removeEventListener('animationcancel', settle)
    }
  }, [live, shellRef])

  useLayoutEffect(() => {
    const shell = shellRef.current
    const failed: number[] = []
    for (const index of held) {
      if (travels.current.has(index)) continue
      const chipIndex = statsLanded.slice(0, index).filter(Boolean).length
      const travel = shell ? startTravel(shell, index, chipIndex) : undefined
      if (!travel) {
        failed.push(index)
        continue
      }
      travels.current.set(index, travel)
      copies.current.add(travel.copy)
      const { copy, animation } = travel
      const land = (completed: boolean) => {
        if (travels.current.get(index) !== travel) return
        travels.current.delete(index)
        setHeld((cur) => remove(cur, [index]))
        arrive([index])
        const done = () => {
          copy.remove()
          copies.current.delete(copy)
        }
        const out = completed && cssAnimation(copy, OUT)
        if (out) out.finished.then(done, done)
        else done()
      }
      animation.finished.then(
        () => land(true),
        () => land(false),
      )
    }
    if (failed.length) setHeld((cur) => remove(cur, failed))
    if (!shell || !travels.current.size) return
    const cancel = () => cancelAll()
    window.addEventListener('resize', cancel)
    shell.addEventListener('scroll', cancel, true)
    return () => {
      window.removeEventListener('resize', cancel)
      shell.removeEventListener('scroll', cancel, true)
    }
  }, [arrive, cancelAll, held, shellRef, statsLanded])

  return useMemo(() => ({ held: live ? held : EMPTY, arrived: live ? arrived : EMPTY }), [live, held, arrived])
}
