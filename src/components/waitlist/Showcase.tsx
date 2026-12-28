import { useState } from 'react'
import { copy, type Copy } from './copy'
import { CONCEPT_PHOTOS, CONCEPT_RATINGS, localizeDigits, money, stepNumber } from './format'
import { launchSquad, Portrait, type LaunchMember } from './squad'

type Concept = Copy['concepts'][number]

function PanelTitle({ members, title }: { members: LaunchMember[]; title: string }) {
  return (
    <div className="wl-panel-title">
      {members.map(slug => <Portrait key={slug} slug={slug} bust />)}
      <div>
        <h3>{title}</h3>
        <p>{members.map(slug => copy.people[slug][0]).join(' + ')}</p>
      </div>
    </div>
  )
}

function Market({ concept }: { concept: Concept }) {
  const { rates, prices, neighbors, hours, gap, dishes } = concept
  const max = Math.max(...rates, prices[0])
  return (
    <article className="wl-card-market">
      <PanelTitle members={['machu']} title={copy.market} />
      <div className="wl-scan">
        <div>
          <strong>{dishes[0]}</strong>
          <small>{copy.nearby}</small>
        </div>
        <svg width="78" height="78" viewBox="-40 -40 80 80" aria-hidden="true">
          <g fill="none" stroke="rgba(117, 232, 181, 0.25)">
            {[12, 24, 36].map(r => <circle key={r} r={r} />)}
            <path d="M-36 0H36M0-36V36" />
          </g>
          <path className="wl-sweep" fill="rgba(40, 182, 124, 0.36)" d="M0 0V-36A36 36 0 0 1 32 -16Z" />
          <g className="wl-pins" fill="#5fe2ab" stroke="#0d261c" strokeWidth="1.5">
            <circle cx="-19" cy="-12" r="4" />
            <circle cx="17" cy="-19" r="4" />
            <circle cx="12" cy="16" r="4" />
          </g>
          <circle r="4" fill="#d3f0df" />
        </svg>
      </div>
      <div className="wl-chart">
        {[...neighbors, copy.yours].map((name, index) => {
          const price = rates[index] ?? prices[0]
          const isYours = index === neighbors.length
          return (
            <div key={name} data-yours={isYours || undefined}>
              <span className="wl-chart-name">{name}</span>
              <div className="wl-bar-track"><div style={{ width: `${(price / max) * 100}%` }} /></div>
              <bdi>{money(price)}</bdi>
            </div>
          )
        })}
      </div>
      <div className="wl-gap">
        <strong>{hours}</strong>
        <p>{gap}</p>
      </div>
    </article>
  )
}

function Store({ concept, images, ratings }: { concept: Concept; images: readonly string[]; ratings: readonly string[] }) {
  const [counts, setCounts] = useState(() => concept.dishes.map(() => 0))
  const quantity = counts.reduce((sum, n) => sum + n, 0)
  const total = counts.reduce((sum, n, i) => sum + n * concept.prices[i], 0)

  function change(index: number, delta: number) {
    setCounts(previous => previous.map((n, i) => (i === index ? Math.max(0, n + delta) : n)))
  }

  return (
    <article className="wl-card-store">
      <PanelTitle members={['angkor']} title={copy.store} />
      <div className="wl-browser">
        <div className="wl-chrome">
          <div className="wl-chrome-id">
            <i aria-hidden="true" />
            <strong>{concept.shop}</strong>
          </div>
          <span className="wl-status">{copy.open}</span>
        </div>
        <div className="wl-dish-list">
          {concept.dishes.map((dish, i) => (
            <div className="wl-dish" key={dish}>
              <img src={images[i]} width="60" height="56" alt="" />
              <div className="wl-dish-meta">
                <strong>{dish}</strong>
                <p>
                  <bdi>{money(concept.prices[i])}</bdi>
                  <span className="wl-rating">★ {localizeDigits(ratings[i])}</span>
                </p>
              </div>
              <div className="wl-dish-qty">
                {counts[i] > 0 && (
                  <>
                    <button type="button" onClick={() => change(i, -1)} aria-label={`${copy.remove} ${dish}`}>−</button>
                    <b>{localizeDigits(counts[i])}</b>
                  </>
                )}
                <button type="button" className="wl-qty-add" onClick={() => change(i, 1)} aria-label={`${copy.add} ${dish}`}>+</button>
              </div>
            </div>
          ))}
        </div>
        <div key={quantity} className="wl-bag" aria-live="polite">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <path d="M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 0 1 8 0v4" />
          </svg>
          <span>{copy.bag} ({localizeDigits(quantity)})</span>
          <bdi>{money(total)}</bdi>
        </div>
      </div>
    </article>
  )
}

function Operations({ concept }: { concept: Concept }) {
  const [decision, setDecision] = useState<'approved' | 'held' | null>(null)
  return (
    <article className="wl-card-ops">
      <PanelTitle members={['greenwich', 'petra']} title={copy.ops} />
      <div className="wl-sync">
        {copy.channels.map(channel => (
          <div className="wl-task" key={channel}>
            <span>{channel}</span>
            <div>
              <small>{copy.syncing}</small>
              <small>{copy.live} ✓</small>
            </div>
          </div>
        ))}
      </div>
      <div className="wl-decision" data-state={decision} aria-live="polite">
        <strong key={decision ?? 'ask'}>{copy[decision ?? 'approval']}</strong>
        <p>{concept.request}</p>
        <div className="wl-decision-actions">
          {decision ? (
            <button type="button" className="wl-btn-ghost" onClick={() => setDecision(null)}>{copy.undo}</button>
          ) : (
            <>
              <button type="button" className="wl-btn-approve" onClick={() => setDecision('approved')}>{copy.approve}</button>
              <button type="button" className="wl-btn-hold" onClick={() => setDecision('held')}>{copy.hold}</button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function Command({ concept, act }: { concept: Concept; act: number }) {
  return (
    <div className="wl-command">
      <div className="wl-signal"><Portrait slug="petra" bust /></div>
      <div className="wl-command-copy">
        <strong>{copy.people.petra.slice(0, 2).join(' · ')}</strong>
        <p>
          {concept.prompt.split(' ').map((word, i) => (
            <span key={i} style={{ animationDelay: `${i * 75}ms` }}>{word} </span>
          ))}
        </p>
      </div>
      <div className="wl-network" aria-hidden="true">
        {launchSquad.map((slug, i) => (
          <div key={slug} data-current={i === (act + 1) % launchSquad.length} data-done={i > 0 && i <= act}>
            {i > 0 && (
              <svg viewBox="0 0 100 8" preserveAspectRatio="none">
                <path d="M0 4H100" />
                <path className="wl-comet" d="M0 4H100" />
              </svg>
            )}
            <Portrait slug={slug} bust />
          </div>
        ))}
      </div>
    </div>
  )
}

export function Showcase({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  const [act, setAct] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const concept = copy.concepts[active]

  function selectConcept(index: number) {
    onSelect(index)
    setAct(0)
  }

  return (
    <section className="wl-demo" id="studio" data-act={act} data-paused={paused || hovered}>
      <div className="wl-toolbar">
        <div>
          <span className="wl-eyebrow">{copy.demoEyebrow}</span>
          <h2>{copy.demo}</h2>
          <p className="wl-section-lead">{copy.demoLead}</p>
        </div>
        <div role="group" aria-label={copy.choose}>
          {copy.concepts.map(({ label }, i) => (
            <button key={label} type="button" aria-pressed={active === i} onClick={() => selectConcept(i)}>
              <img src={CONCEPT_PHOTOS[i][0]} width="26" height="26" alt="" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <Command key={`command-${active}`} concept={concept} act={act} />
      <div className="wl-acts" role="group" aria-label={copy.demo}>
        {copy.acts.map((label, i) => (
          <button key={label} type="button" aria-pressed={act === i} onClick={() => setAct(i)}>
            <b>{i < act ? '✓' : stepNumber(i + 1)}</b> {label}
            {act === i && <i key={active} onAnimationEnd={() => setAct((i + 1) % copy.acts.length)} />}
          </button>
        ))}
        <button type="button" className="wl-play" onClick={() => setPaused(!paused)} aria-label={paused ? copy.play : copy.pause}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M3 1L15 8 3 15Z' : 'M3 2H7V14H3ZM9 2H13V14H9Z'} />
          </svg>
        </button>
      </div>
      <div
        className="wl-grid"
        key={active}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onClick={() => setPaused(true)}
      >
        <Market concept={concept} />
        <Store concept={concept} images={CONCEPT_PHOTOS[active]} ratings={CONCEPT_RATINGS[active]} />
        <Operations concept={concept} />
      </div>
    </section>
  )
}
