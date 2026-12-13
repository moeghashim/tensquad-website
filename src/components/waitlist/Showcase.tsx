import { useState } from 'react'
import { LOCALE } from '../../lib/locale'
import { copy, type Copy } from './copy'
import { Portrait, type LaunchMember } from './squad'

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
      <strong>{dishes[0]} · {copy.nearby}</strong>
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
        <div className="wl-bag" aria-live="polite">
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
      {concept.tasks.map(task => <div className="wl-task" key={task}><span>✓</span>{task}</div>)}
      <div className="wl-decision" data-state={decision} aria-live="polite">
        <strong>{copy[decision ?? 'approval']}</strong>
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

export function Showcase() {
  const [active, setActive] = useState(0)
  const concept = copy.concepts[active]
  return (
    <section className="wl-demo">
      <div className="wl-toolbar">
        <h2>{copy.demo}</h2>
        <div role="group" aria-label={copy.choose}>
          {copy.concepts.map(({ label }, i) => (
            <button key={label} aria-pressed={active === i} onClick={() => setActive(i)}>
              <img src={photos[i][0]} width="26" height="26" alt="" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="wl-grid" key={active}>
        <Market concept={concept} />
        <Store concept={concept} images={photos[active]} />
        <Operations concept={concept} />
      </div>
    </section>
  )
}
