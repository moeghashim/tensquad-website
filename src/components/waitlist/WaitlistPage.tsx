import { BRAND, LOGO, LOGO_ALT, logoSize, wordSize } from '../../lib/brand'
import { SignupForm } from './SignupForm'
import { Showcase } from './Showcase'
import { launchSquad, Portrait, tint, upcomingSquad } from './squad'
import { copy } from './copy'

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
  return (
    <div className="wl-page wl-launch">
      <header>
        <div className="wl-wrap">
          <Brand size={30} />
          <button onClick={jumpToForm}>{copy.join}</button>
        </div>
      </header>
      <main className="wl-wrap">
        <section className="wl-intro" id="join">
          <div className="wl-keepsake" aria-hidden="true">
            <img src="/kiosk/cafe/latte.jpg" alt="" />
            <Portrait slug="petra" />
          </div>
          <div className="wl-keepsake" aria-hidden="true">
            <img src="/kiosk/burgers/classic-smash.jpg" alt="" />
            <Portrait slug="angkor" />
          </div>
          <span className="wl-status">{copy.badge}</span>
          <h1>{copy.headline}</h1>
          <p className="wl-lead">{copy.lead}</p>
          <SignupForm />
        </section>
        <Showcase />
        <section className="wl-team">
          <h2>{copy.team}</h2>
          <p>{copy.teamIntro}</p>
          <div className="wl-grid">
            {launchSquad.map(slug => {
              const [name, role, task] = copy.people[slug]
              return (
                <article key={slug}>
                  <div style={{ backgroundColor: tint(slug) }}><Portrait slug={slug} /></div>
                  <h3>{name}</h3>
                  <span style={{ backgroundColor: tint(slug) }}>{role}</span>
                  <p>{task}</p>
                </article>
              )
            })}
          </div>
          <h3 className="wl-next-title">{copy.comingNext}</h3>
          <ul className="wl-next">
            {upcomingSquad.map(slug => {
              const [name, role] = copy.upcoming[slug]
              return (
                <li key={slug}>
                  <Portrait slug={slug} bust />
                  {name}
                  <span>{role}</span>
                </li>
              )
            })}
          </ul>
        </section>
        <section className="wl-process">
          <h2>{copy.how}</h2>
          <ol className="wl-grid">
            {copy.steps.map(([title, detail], index) => (
              <li key={title}>
                <span aria-hidden="true">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="wl-close">
          <h2>{copy.closing}</h2>
          <p>{copy.invite}</p>
          <SignupForm />
          <div aria-hidden="true">
            {launchSquad.map(slug => <Portrait key={slug} slug={slug} />)}
          </div>
        </section>
      </main>
      <footer className="wl-wrap"><Brand size={22} /><span>© 2026 {BRAND}</span></footer>
    </div>
  )
}
