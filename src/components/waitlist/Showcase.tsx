import { useState } from 'react'
import { LOCALE } from '../../lib/locale'
import { copy, type Copy } from './copy'
import { launchSquad, Portrait, type LaunchMember } from './squad'

const photos = [
  ['/kiosk/cafe/latte.jpg', '/kiosk/cafe/matcha.jpg', '/kiosk/cafe/cortado.jpg'],
  ['/kiosk/burgers/classic-smash.jpg', '/kiosk/burgers/nashville-chicken.jpg', '/kiosk/burgers/truffle-swiss.jpg'],
  ['/kiosk/mexican/birria-tacos.jpg', '/kiosk/mexican/churros.jpg', '/kiosk/mexican/guacamole.jpg'],
]
type Concept = Copy['concepts'][number]

function money(value: number) {
  return LOCALE === 'ar' ? `${value} ر.س` : `$${value.toFixed(2)}`
}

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
    <article>
      <PanelTitle members={['machu']} title={copy.market} />
      <div className="wl-scan">
        <strong>{dishes[0]} · {copy.nearby}</strong>
        <svg width="76" height="76" viewBox="-40 -40 80 80" aria-hidden="true">
          <g fill="none" stroke="#b4dfca">
            {[12, 24, 36].map(r => <circle key={r} r={r} />)}
            <path d="M-36 0H36M0-36V36" />
          </g>
          <path className="wl-sweep" fill="#28b67c40" d="M0 0V-36A36 36 0 0 1 32 -16Z" />
          <g className="wl-pins" fill="#11845b" stroke="white" strokeWidth="1.5">
            <circle cx="-19" cy="-12" r="4" />
            <circle cx="17" cy="-19" r="4" />
            <circle cx="12" cy="16" r="4" />
          </g>
          <circle r="4" />
        </svg>
      </div>
      <div className="wl-chart">
        {[...neighbors, copy.yours].map((name, index) => {
          const price = rates[index] ?? prices[0]
          return (
            <div key={name}>
              {name}
              <div><div style={{ width: `${price / max * 100}%` }} /></div>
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

function Store({ concept, images }: { concept: Concept; images: string[] }) {
  const [counts, setCounts] = useState(() => concept.dishes.map(() => 0))
  const quantity = counts.reduce((sum, n) => sum + n, 0)
  const total = counts.reduce((sum, n, i) => sum + n * concept.prices[i], 0)

  function change(index: number, delta: number) {
    setCounts(previous => previous.map((n, i) => i === index ? Math.max(0, n + delta) : n))
  }

  return (
    <article>
      <PanelTitle members={['angkor']} title={copy.store} />
      <div className="wl-browser">
        <div className="wl-chrome">
          <i aria-hidden="true" />
          <strong>{concept.shop}</strong>
          <span className="wl-status">{copy.open}</span>
        </div>
        {concept.dishes.map((dish, i) => (
          <div className="wl-dish" key={dish}>
            <img src={images[i]} width="58" height="54" alt="" />
            <div><strong>{dish}</strong><p>{money(concept.prices[i])}</p></div>
            {counts[i] > 0 && <>
              <button onClick={() => change(i, -1)} aria-label={`${copy.remove} ${dish}`}>−</button>
              <b>{counts[i]}</b>
            </>}
            <button onClick={() => change(i, 1)} aria-label={`${copy.add} ${dish}`}>+</button>
          </div>
        ))}
        <div key={quantity} className="wl-bag" aria-live="polite">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 0 1 8 0v4" />
          </svg>
          {copy.bag} ({quantity}) <bdi>{money(total)}</bdi>
        </div>
      </div>
    </article>
  )
}

function Operations({ concept }: { concept: Concept }) {
  const [decision, setDecision] = useState<'approved' | 'held' | null>(null)
  return (
    <article>
      <PanelTitle members={['greenwich', 'petra']} title={copy.ops} />
      <div className="wl-sync">
        {copy.channels.map(channel => (
          <div className="wl-task" key={channel}>
            {channel}
            <div><small>{copy.syncing}</small><small>{copy.live} ✓</small></div>
          </div>
        ))}
      </div>
      <div className="wl-decision" data-state={decision} aria-live="polite">
        <strong key={decision}>{copy[decision ?? 'approval']}</strong>
        <p>{concept.request}</p>
        {decision
          ? <button onClick={() => setDecision(null)}>{copy.undo}</button>
          : <>
            <button onClick={() => setDecision('approved')}>{copy.approve}</button>
            <button onClick={() => setDecision('held')}>{copy.hold}</button>
          </>}
      </div>
    </article>
  )
}

function Command({ concept, act }: { concept: Concept; act: number }) {
  return (
    <div className="wl-command">
      <div className="wl-signal"><Portrait slug="petra" bust /></div>
      <div>
        <strong>{copy.people.petra.slice(0, 2).join(' · ')}</strong>
        <p>
          {concept.prompt.split(' ').map((word, i) => (
            <span key={i} style={{ animationDelay: `${i * 85}ms` }}>{word} </span>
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

export function Showcase() {
  const [active, setActive] = useState(0)
  const [act, setAct] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const concept = copy.concepts[active]
  return (
    <section className="wl-demo" data-act={act} data-paused={paused || hovered}>
      <div className="wl-toolbar">
        <h2>{copy.demo}</h2>
        <div role="group" aria-label={copy.choose}>
          {copy.concepts.map(({ label }, i) => (
            <button key={label} aria-pressed={active === i} onClick={() => { setActive(i); setAct(0) }}>
              <img src={photos[i][0]} width="26" height="26" alt="" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <Command key={`command-${active}`} concept={concept} act={act} />
      <div className="wl-acts" role="group" aria-label={copy.demo}>
        {copy.acts.map((label, i) => (
          <button key={label} aria-pressed={act === i} onClick={() => setAct(i)}>
            <b>{i < act ? '✓' : `0${i + 1}`}</b> {label}
            {act === i && <i key={active} onAnimationEnd={() => setAct((i + 1) % copy.acts.length)} />}
          </button>
        ))}
        <button className="wl-play" onClick={() => setPaused(!paused)} aria-label={paused ? copy.play : copy.pause}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M3 1L15 8 3 15Z' : 'M3 2H7V14H3ZM9 2H13V14H9Z'} />
          </svg>
        </button>
      </div>
      <div className="wl-grid" key={active}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onClick={() => setPaused(true)}>
        <Market concept={concept} />
        <Store concept={concept} images={photos[active]} />
        <Operations concept={concept} />
      </div>
    </section>
  )
}
