import { useRef, useState } from 'react'
import { useLaunchMotion } from './useLaunchMotion'
import { BRAND, LOGO, LOGO_ALT, logoSize, wordSize } from '../../lib/brand'
import { LOCALE } from '../../lib/locale'
import { SignupForm } from './SignupForm'
import { Showcase } from './Showcase'
import { CONCEPT_PHOTOS, CONCEPT_RATINGS, localizeDigits, money } from './format'
import { launchSquad, Portrait, tint, upcomingSquad } from './squad'
import { copy } from './copy'

const DARK_MARK = LOCALE === 'ar' ? '/logo/bannaa-icon.svg' : '/logo/logo-dark.svg'

function Brand({ size }: { size: number }) {
  return (
    <span className="wl-brand">
      <img src={LOGO.src} alt={LOGO_ALT} {...logoSize(size)} />
      {LOGO.word && <img src={LOGO.word.src} alt={BRAND} {...wordSize(size)} />}
    </span>
  )
}

function jumpToForm() {
  const hero = document.getElementById('join')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  hero.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
  hero.querySelector<HTMLElement>('input[type=email], .wl-confirm')?.focus({ preventScroll: true })
}

export function WaitlistPage() {
  const page = useRef<HTMLDivElement>(null)
  const [activeConcept, setActiveConcept] = useState(0)
  const concept = copy.concepts[activeConcept]
  useLaunchMotion(page)

  return (
    <div ref={page} className="wl-page wl-launch">
      <header>
        <div className="wl-wrap">
          <Brand size={30} />
          <button type="button" onClick={jumpToForm}>{copy.headerCta}</button>
        </div>
      </header>

      <main className="wl-wrap">
        {/* Electric Asymmetric Dark-Stage Hero */}
        <section className="wl-intro" id="join">
          <div className="wl-hero-glow" aria-hidden="true" />
          <div className="wl-hero-grid-bg" aria-hidden="true" />

          <div className="wl-hero-copy">
            <span className="wl-hero-badge">{copy.badge}</span>
            <h1>
              {copy.headlineStart}{' '}
              <span className="wl-accent">{copy.headlineAccent}</span>{' '}
              {copy.headlineEnd}
            </h1>
            <p className="wl-lead">{copy.lead}</p>
            <SignupForm />
            <div className="wl-proof-bar">
              <div className="wl-proof-avatars" aria-hidden="true">
                {launchSquad.map(slug => <Portrait key={slug} slug={slug} bust />)}
              </div>
              <span>{copy.proofLine}</span>
            </div>
          </div>

          <div className="wl-hero-stage" aria-label={copy.choose}>
            <div className="wl-stage-switcher" role="group" aria-label={copy.choose}>
              {copy.concepts.map(({ shortLabel }, i) => (
                <button
                  key={shortLabel}
                  type="button"
                  aria-pressed={activeConcept === i}
                  onClick={() => setActiveConcept(i)}
                >
                  {shortLabel}
                </button>
              ))}
            </div>

            <div className="wl-stage-prompt">
              <div className="wl-stage-petra">
                <Portrait slug="petra" bust />
              </div>
              <span key={`prompt-${activeConcept}`}>“{concept.heroPrompt}”</span>
            </div>

            <div className="wl-stage-card" key={`card-${activeConcept}`}>
              <img src={CONCEPT_PHOTOS[activeConcept][0]} alt={concept.dishes[0]} />
              <div className="wl-stage-card-scrim" aria-hidden="true" />
              <div className="wl-stage-direct">{copy.directBadge}</div>
              <div className="wl-stage-footer">
                <div>
                  <span className="wl-stage-shop">{concept.shop}</span>
                  <strong>{concept.dishes[0]}</strong>
                </div>
                <div className="wl-stage-price">
                  <span className="wl-stage-rating">★ {localizeDigits(CONCEPT_RATINGS[activeConcept][0])}</span>
                  <bdi>{money(concept.prices[0])}</bdi>
                </div>
              </div>
            </div>

            <div className="wl-stage-chips" key={`chips-${activeConcept}`}>
              <div className="wl-float-chip wl-chip-machu">
                <Portrait slug="machu" bust />
                <span>{concept.heroChips.machu}</span>
              </div>
              <div className="wl-float-chip wl-chip-angkor">
                <Portrait slug="angkor" bust />
                <span>{concept.heroChips.angkor}</span>
              </div>
              <div className="wl-float-chip wl-chip-greenwich">
                <Portrait slug="greenwich" bust />
                <span>{concept.heroChips.greenwich}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Before vs. With Your Squad Contrast Strip */}
        <section className="wl-compare" data-reveal="">
          <div className="wl-section-head">
            <h2>{copy.compareTitle}</h2>
            <p className="wl-section-lead">{copy.compareLead}</p>
          </div>
          <div className="wl-compare-grid">
            <article className="wl-compare-solo">
              <div className="wl-compare-head">
                <h3>{copy.soloLabel}</h3>
                <span>{copy.soloTag}</span>
              </div>
              <ul>
                {copy.soloItems.map(item => (
                  <li key={item}>
                    <i aria-hidden="true">×</i>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="wl-compare-squad">
              <div className="wl-compare-head">
                <h3>{copy.squadLabel}</h3>
                <span className="wl-compare-brand">
                  <img src={DARK_MARK} alt="" width="20" height="20" />
                  {copy.squadTag}
                </span>
              </div>
              <ul>
                {copy.squadItems.map(item => (
                  <li key={item}>
                    <i aria-hidden="true">✓</i>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Upgraded Interactive Studio Theater */}
        <Showcase active={activeConcept} onSelect={setActiveConcept} />

        {/* Collectible Character Cards + Quiet Upcoming Marquee */}
        <section className="wl-team">
          <div className="wl-section-head">
            <span className="wl-eyebrow">{copy.teamEyebrow}</span>
            <h2>{copy.team}</h2>
            <p className="wl-section-lead">{copy.teamIntro}</p>
          </div>
          <div className="wl-grid">
            {launchSquad.map(slug => {
              const [name, role, task] = copy.people[slug]
              return (
                <article key={slug} data-reveal="">
                  <div className="wl-portrait-frame" style={{ backgroundColor: tint(slug) }}>
                    <Portrait slug={slug} />
                  </div>
                  <h3>{name}</h3>
                  <span className="wl-role-pill" style={{ backgroundColor: tint(slug) }}>{role}</span>
                  <p>{task}</p>
                </article>
              )
            })}
          </div>
          <h3 className="wl-next-title">{copy.comingNext}</h3>
          <div className="wl-ticker">
            {[false, true].map(duplicate => (
              <ul className="wl-next" key={String(duplicate)} aria-hidden={duplicate}>
                {upcomingSquad.map(slug => {
                  const [name, role] = copy.upcoming[slug]
                  return (
                    <li key={slug}>
                      <Portrait slug={slug} bust />
                      <strong>{name}</strong>
                      <span>{role}</span>
                    </li>
                  )
                })}
              </ul>
            ))}
          </div>
        </section>

        {/* Dramatic Closing "Step Through the Doorway" Waitlist Card */}
        <section className="wl-close" data-reveal="">
          <div className="wl-close-glow" aria-hidden="true" />
          <div className="wl-close-mark">
            <img src={DARK_MARK} alt={BRAND} width="64" height="64" />
          </div>
          <span className="wl-eyebrow wl-eyebrow-dark">{copy.closingEyebrow}</span>
          <h2>{copy.closing}</h2>
          <p>{copy.invite}</p>
          <SignupForm />
          <div className="wl-close-squad" aria-hidden="true">
            {launchSquad.map(slug => <Portrait key={slug} slug={slug} />)}
          </div>
        </section>
      </main>

      <footer className="wl-wrap">
        <Brand size={22} />
        <span>© {localizeDigits(2026)} {BRAND}</span>
      </footer>
    </div>
  )
}
