import { flushSync } from 'react-dom'

/*
 * Continuous stage transitions (D75). Every change of the work view runs through
 * `transitionStage`. With the View Transitions API, shared surfaces keep a
 * `view-transition-name` and animate smoothly. Without it, or under
 * `prefers-reduced-motion: reduce`, the state updates immediately with a subtle
 * CSS arrival or instant switch.
 */

export type StageMotion = 'forward' | 'back' | 'report' | 'expand' | 'collapse'

type Names = readonly (readonly [selector: string, name: string])[]

const RAIL: Names = [['.studio-rail', 'st-rail']]
const STAGE: Names = [
  ['.studio-work-content', 'st-work'],
  ['.studio-toolbar', 'st-tools'],
  ['.studio-petra-bar', 'st-bar'],
  ['.studio-composer', 'st-composer'],
  ...RAIL,
]
const REPORT: Names = [
  ...STAGE,
  ['[data-st-morph="feed"]', 'st-feed'],
  ['[data-st-morph="stats"]', 'st-stats'],
]
const SURFACE: Names = [
  ['.studio-workspace', 'st-surface'],
  ['.studio-top', 'st-top'],
  ...RAIL,
]

const NAMES: Record<StageMotion, Names> = {
  forward: STAGE,
  back: STAGE,
  report: REPORT,
  expand: SURFACE,
  collapse: SURFACE,
}

interface Run {
  readonly settle: () => void
}

const runs = new WeakMap<Document, Run>()
let applying = false

function isReducedMotion(shell: HTMLElement): boolean {
  if (typeof window === 'undefined') return true
  const query = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
  return query || Boolean(shell.closest('[data-ts-motion-reduced]'))
}

function applyNames(shell: HTMLElement, names: Names): () => void {
  const named: HTMLElement[] = []
  for (const [selector, value] of names) {
    const el = shell.querySelector<HTMLElement>(selector)
    if (!el || el.closest('[hidden]')) continue
    named.push(el)
    el.style.setProperty('view-transition-name', value)
  }
  return () => {
    for (const el of named) {
      el.style.removeProperty('view-transition-name')
      if (!el.getAttribute('style')) el.removeAttribute('style')
    }
  }
}

const arrivals = new WeakMap<HTMLElement, symbol>()

function arrive(shell: HTMLElement, motion: StageMotion | 'fade'): () => void {
  const token = Symbol()
  arrivals.set(shell, token)
  if (shell.hasAttribute('data-st-arrive')) {
    shell.removeAttribute('data-st-arrive')
    void shell.offsetWidth
  }
  shell.setAttribute('data-st-arrive', motion)
  const clean = () => {
    if (arrivals.get(shell) !== token) return
    shell.removeAttribute('data-st-arrive')
  }
  return () => {
    const anims = (shell.querySelector('.studio-workspace')?.getAnimations?.({ subtree: true }) ?? []).filter(
      (a) => (a as CSSAnimation).animationName?.startsWith('st-arrive'),
    )
    if (!anims.length) {
      window.setTimeout(clean, 260)
    } else {
      void Promise.allSettled(anims.map((a) => a.finished)).then(clean)
    }
  }
}

export function settleStageTransition(shell: HTMLElement | null) {
  if (shell && !applying) runs.get(shell.ownerDocument)?.settle()
}

export function transitionStage(shell: HTMLElement | null, motion: StageMotion, update: () => void) {
  if (applying || !shell || typeof document === 'undefined') {
    update()
    return
  }

  const doc = shell.ownerDocument
  settleStageTransition(shell)

  let pending = true
  const commit = () => {
    if (!pending) return false
    pending = false
    applying = true
    try {
      flushSync(update)
    } finally {
      applying = false
    }
    return true
  }

  const reduced = isReducedMotion(shell)
  const applyNow = () => {
    commit()
    if (!reduced) {
      arrive(shell, motion)()
    }
  }

  if (reduced || typeof doc.startViewTransition !== 'function') {
    applyNow()
    return
  }

  const root = doc.documentElement
  let unname = applyNames(shell, NAMES[motion])

  const swap = () => commit()
  const apply = () => {
    if (!swap()) return
    unname()
    unname = applyNames(shell, NAMES[motion])
  }

  const clean = () => {
    if (runs.get(doc) !== run) return
    runs.delete(doc)
    unname()
    root.removeAttribute('data-st-transition')
    root.removeAttribute('data-st-dir')
  }

  let transition: ViewTransition | undefined
  const run: Run = {
    settle: () => {
      swap()
      transition?.skipTransition()
      clean()
    },
  }

  root.setAttribute('data-st-transition', motion)
  root.setAttribute('data-st-dir', shell.dir || 'ltr')
  runs.set(doc, run)

  const fallback = () => {
    if (runs.get(doc) !== run) return
    clean()
    applyNow()
  }

  try {
    transition = doc.startViewTransition(apply)
  } catch {
    fallback()
    return
  }

  transition.ready.then(
    () => {
      if (runs.get(doc) !== run) return
    },
    fallback,
  )
  transition.finished.then(clean, clean)
}
