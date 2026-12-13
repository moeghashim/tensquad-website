import { useState, type FormEvent } from 'react'
import { BRAND, LOGO, LOGO_ALT, logoSize, wordSize } from '../../lib/brand'
import { LOCALE } from '../../lib/locale'
import { portraitSources } from '../../lib/portraits'
import { copy } from './copy'

function Brand({ size }: { size: number }) {
  return (
    <span className="wl-brand">
      <img src={LOGO.src} alt={LOGO_ALT} {...logoSize(size)} />
      {LOGO.word && <img src={LOGO.word.src} alt={BRAND} {...wordSize(size)} />}
    </span>
  )
}

function SignupForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'duplicate' | 'invalid' | 'error'>('idle')
  const busy = state === 'sending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    setState('sending')
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(fields), locale: LOCALE }),
      })
      if (!response.ok) return setState(response.status === 400 ? 'invalid' : 'error')
      const result = await response.json() as { alreadySignedUp: boolean }
      setState(result.alreadySignedUp ? 'duplicate' : 'success')
    } catch {
      setState('error')
    }
  }

  return (
    <div className="wl-signup" aria-live="polite">
      {state === 'success' || state === 'duplicate' ? (
        <div className="wl-confirm">
          <strong>{copy[state]}</strong>
          <p>{copy.confirmation}</p>
        </div>
      ) : (
        <>
          <form className="wl-form" method="post" onSubmit={submit}>
            <input type="email" name="email" aria-label={copy.email} placeholder={copy.placeholder}
              autoComplete="email" inputMode="email" dir="ltr" required maxLength={254} disabled={busy} />
            <input className="wl-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button disabled={busy}>{busy ? copy.sending : copy.join}</button>
          </form>
          {state === 'error' || state === 'invalid'
            ? <p className="wl-error" role="alert">{copy[state]}</p>
            : <p>{copy.note}</p>}
        </>
      )}
    </div>
  )
}

const squad = ['angkor', 'kyoto', 'petra', 'machu', 'alexandria', 'giza']
const icons = [
  'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  'M4 11v10h16V11M2 8l3-5h14l3 5a2.5 3 0 0 1-5 0 2.5 3 0 0 1-5 0 2.5 3 0 0 1-5 0 2.5 3 0 0 1-5 0ZM9 21v-6h6v6',
  'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
]

export function WaitlistPage() {
  return (
    <div className="wl-page">
      <header><Brand size={32} /></header>
      <main>
        <div className="wl-hero">
          <span className="wl-badge">{copy.badge}</span>
          <h1>{copy.headline}</h1>
          <p className="wl-lead">{copy.lead}</p>
          <SignupForm />
        </div>
        <div className="wl-squad" aria-hidden="true">
          {squad.map(name => {
            const { src, srcSet } = portraitSources(name, 'full')
            return <img key={name} src={src} srcSet={srcSet} alt="" width="160" height="198" />
          })}
        </div>
        <div className="wl-cards">
          {copy.cards.map(({ title, text }, i) => (
            <article key={title}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <path d={icons[i]} />
              </svg>
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </main>
      <footer><Brand size={22} /><span>© {new Date().getUTCFullYear()} {BRAND}</span></footer>
    </div>
  )
}
