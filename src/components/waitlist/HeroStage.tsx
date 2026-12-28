import { useEffect, useState } from 'react'
import { copy } from './copy'
import { CONCEPT_PHOTOS, CONCEPT_RATINGS, localizeDigits, money } from './format'
import { Portrait, tint } from './squad'

type Phase = 0 | 1 | 2 | 3
type WorkerSlug = 'machu' | 'angkor' | 'greenwich'

const WORKERS: readonly WorkerSlug[] = ['machu', 'angkor', 'greenwich']
const PHASE_MS = 3000

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return reduced
}

export function HeroStage({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  const reduced = usePrefersReducedMotion()
  const [phase, setPhase] = useState<Phase>(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [cycleKey, setCycleKey] = useState(0)

  const concept = copy.concepts[active]
  const photos = CONCEPT_PHOTOS[active]
  const ratings = CONCEPT_RATINGS[active]
  const isPaused = paused || hovered || reduced

  useEffect(() => {
    if (reduced) setPhase(3)
  }, [reduced])

  function selectConcept(index: number) {
    onSelect(index)
    setPhase(reduced ? 3 : 0)
    setCycleKey(k => k + 1)
  }

  function jumpToPhase(next: Phase) {
    setPhase(next)
    setCycleKey(k => k + 1)
  }

  function advance() {
    if (reduced) return
    setPhase(prev => ((prev + 1) % 4) as Phase)
    setCycleKey(k => k + 1)
  }

  const activeAgent: WorkerSlug | 'petra' = phase === 3 ? 'petra' : WORKERS[phase]
  const statusLabel = phase === 3
    ? copy.heroComplete
    : paused
      ? copy.heroPaused
      : copy.heroWorking

  const maxRate = Math.max(...concept.rates, concept.prices[0])

  return (
    <div
      className="wl-hero-stage"
      data-phase={phase}
      data-paused={isPaused}
      aria-label={copy.choose}
      style={{ '--hs-phase-ms': `${PHASE_MS}ms` } as React.CSSProperties}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
    >
      {/* 1. Top Row: Concept Switcher + Live Status Pill + Pause/Play */}
      <div className="wl-hs-top">
        <div className="wl-hs-switcher" role="group" aria-label={copy.choose}>
          {copy.concepts.map(({ shortLabel }, i) => (
            <button
              key={shortLabel}
              type="button"
              aria-pressed={active === i}
              onClick={() => selectConcept(i)}
            >
              {shortLabel}
            </button>
          ))}
        </div>

        <div className="wl-hs-controls">
          <span className="wl-hs-live" data-done={phase === 3 || undefined} data-paused={paused || undefined}>
            <i aria-hidden="true" />
            <span>{statusLabel}</span>
          </span>
          <button
            type="button"
            className="wl-hs-toggle"
            onClick={() => setPaused(p => !p)}
            aria-label={paused ? copy.play : copy.pause}
            aria-pressed={paused}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M4 2L14 8 4 14Z' : 'M3 2H6.5V14H3ZM9.5 2H13V14H9.5Z'} />
            </svg>
          </button>
        </div>
      </div>

      {/* 2. Petra Command Bar (clickable -> Phase 3) */}
      <button
        type="button"
        className="wl-hs-command"
        aria-pressed={phase === 3}
        onClick={() => jumpToPhase(3)}
      >
        <span className="wl-hs-avatar">
          <Portrait slug="petra" bust />
        </span>
        <span className="wl-hs-command-body">
          <span className="wl-hs-command-badge">{copy.heroPetraBadge}</span>
          <strong key={`brief-${active}`}>“{concept.heroPrompt}”</strong>
        </span>
        {phase === 3 && !reduced && (
          <i
            key={`petra-prog-${active}-${cycleKey}`}
            className="wl-hs-progress wl-hs-progress-petra"
            aria-hidden="true"
            onAnimationEnd={advance}
          />
        )}
      </button>

      {/* 3. Live Work Canvas (fixed height -> zero layout shift across all 4 phases) */}
      <div className="wl-hs-canvas" data-agent={activeAgent}>
        <div className="wl-hs-phase-head" key={`head-${active}-${phase}`}>
          <span className="wl-hs-phase-avatar" style={{ backgroundColor: tint(activeAgent) }}>
            <Portrait slug={activeAgent} bust />
          </span>
          <span className="wl-hs-phase-text">
            <strong>{copy.people[activeAgent][0]}</strong>
            <span aria-hidden="true">·</span>
            <span>{copy.heroPhaseHeaders[activeAgent]}</span>
          </span>
          <span className="wl-hs-phase-dot" data-agent={activeAgent} aria-hidden="true" />
        </div>

        <div className="wl-hs-stage-body" key={`body-${active}-${phase}`}>
          {phase === 0 && (
            <div className="wl-hs-research">
              <div className="wl-hs-bars">
                {concept.neighbors.map((name, i) => {
                  const pct = (concept.rates[i] / maxRate) * 100
                  return (
                    <div className="wl-hs-bar-row" key={name} style={{ '--i': i } as React.CSSProperties}>
                      <span className="wl-hs-bar-name">{name}</span>
                      <span className="wl-hs-bar-track">
                        <span className="wl-hs-bar-fill" style={{ '--pct': `${pct}%` } as React.CSSProperties} />
                      </span>
                      <bdi className="wl-hs-bar-price">{money(concept.rates[i])}</bdi>
                    </div>
                  )
                })}
                <div className="wl-hs-bar-row wl-hs-bar-target" style={{ '--i': 3 } as React.CSSProperties}>
                  <span className="wl-hs-bar-name">{copy.heroTarget}</span>
                  <span className="wl-hs-bar-track">
                    <span
                      className="wl-hs-bar-fill"
                      style={{ '--pct': `${(concept.prices[0] / maxRate) * 100}%` } as React.CSSProperties}
                    />
                  </span>
                  <bdi className="wl-hs-bar-price">{money(concept.prices[0])}</bdi>
                </div>
              </div>
              <div className="wl-hs-gap">
                <span className="wl-hs-gap-pill">{copy.heroGapFound}</span>
                <strong>{concept.hours}</strong>
                <span className="wl-hs-gap-sep" aria-hidden="true">·</span>
                <span className="wl-hs-gap-note">{concept.gapShort}</span>
              </div>
            </div>
          )}

          {phase === 1 && (
            <div className="wl-hs-site">
              <div className="wl-hs-browser-bar">
                <span className="wl-hs-browser-dots" aria-hidden="true"><i /><i /><i /></span>
                <bdi className="wl-hs-browser-url">{concept.domain}</bdi>
                <span className="wl-hs-browser-live">{copy.directBadge}</span>
              </div>
              <div className="wl-hs-hero-banner">
                <img src={photos[0]} alt={concept.dishes[0]} />
                <div className="wl-hs-hero-scrim" aria-hidden="true" />
                <div className="wl-hs-hero-meta">
                  <strong>{concept.shop}</strong>
                  <span>★ {localizeDigits(ratings[0])}</span>
                </div>
              </div>
              <div className="wl-hs-menu-rows">
                {[0, 1].map(idx => (
                  <div className="wl-hs-menu-row" key={concept.dishes[idx]} style={{ '--i': idx } as React.CSSProperties}>
                    <img src={photos[idx]} alt="" width="28" height="28" />
                    <span className="wl-hs-menu-name">{concept.dishes[idx]}</span>
                    <bdi className="wl-hs-menu-price">{money(concept.prices[idx])}</bdi>
                  </div>
                ))}
              </div>
              <div className="wl-hs-checkout-bar">
                <span>{copy.heroCheckoutReady}</span>
              </div>
            </div>
          )}

          {phase === 2 && (
            <div className="wl-hs-maps">
              {copy.channels.map((channel, i) => (
                <div className="wl-hs-map-row" key={channel} style={{ '--i': i } as React.CSSProperties}>
                  <div className="wl-hs-map-left">
                    <span className="wl-hs-map-icon" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 21s7-5.686 7-11a7 7 0 1 0-14 0c0 5.314 7 11 7 11Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </span>
                    <span className="wl-hs-map-copy">
                      <strong>{channel}</strong>
                      <small>{concept.mapDetails[i]}</small>
                    </span>
                  </div>
                  <span className="wl-hs-map-status">
                    <span className="wl-hs-st-wait">
                      <i aria-hidden="true" />
                      {copy.heroUpdating}
                    </span>
                    <span className="wl-hs-st-ok">{copy.heroVerified}</span>
                  </span>
                </div>
              ))}
            </div>
          )}

          {phase === 3 && (
            <div className="wl-hs-complete">
              <div className="wl-hs-complete-grid">
                <div className="wl-hs-mini-store">
                  <img src={photos[0]} alt={concept.dishes[0]} />
                  <div className="wl-hs-mini-scrim" aria-hidden="true" />
                  <div className="wl-hs-mini-info">
                    <span className="wl-hs-mini-shop">{concept.shop}</span>
                    <div>
                      <strong>{concept.dishes[0]}</strong>
                      <bdi>{money(concept.prices[0])}</bdi>
                    </div>
                  </div>
                </div>
                <ul className="wl-hs-summary">
                  {WORKERS.map((slug, i) => (
                    <li key={slug} style={{ '--i': i } as React.CSSProperties}>
                      <span className="wl-hs-summary-agent">
                        <Portrait slug={slug} bust />
                        <strong>{copy.people[slug][0]}</strong>
                        <i aria-hidden="true">✓</i>
                      </span>
                      <span className="wl-hs-summary-val">{concept.heroQueueDone[slug]}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="wl-hs-approval">
                <span className="wl-hs-approval-dot" aria-hidden="true" />
                <span>“{concept.approvalShort}”</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Live Agent Worker Queue (3 clickable rows, zero overlap) */}
      <div className="wl-hs-queue" role="group" aria-label={copy.team}>
        {WORKERS.map((slug, idx) => {
          const state = phase === idx ? 'working' : phase > idx ? 'done' : 'queued'
          return (
            <button
              key={slug}
              type="button"
              className="wl-hs-worker"
              data-state={state}
              data-agent={slug}
              aria-pressed={phase === idx}
              onClick={() => jumpToPhase(idx as Phase)}
            >
              <span className="wl-hs-worker-top">
                <span className="wl-hs-worker-avatar" style={{ backgroundColor: tint(slug) }}>
                  <Portrait slug={slug} bust />
                </span>
                <span className="wl-hs-worker-name">{copy.people[slug][0]}</span>
                {state === 'done' && <span className="wl-hs-worker-check" aria-hidden="true">✓</span>}
                {state === 'working' && <span className="wl-hs-worker-pulse" aria-hidden="true" />}
              </span>
              <span className="wl-hs-worker-status">
                {state === 'queued' && copy.heroQueued}
                {state === 'working' && copy.heroQueueVerbs[slug]}
                {state === 'done' && concept.heroQueueDone[slug]}
              </span>
              {state === 'working' && !reduced && (
                <i
                  key={`prog-${active}-${idx}-${cycleKey}`}
                  className="wl-hs-progress"
                  aria-hidden="true"
                  onAnimationEnd={advance}
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
