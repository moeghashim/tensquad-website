import { useState, type FormEvent } from 'react'
import { LOCALE } from '../../lib/locale'
import { copy } from './copy'

export function SignupForm() {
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
        body: JSON.stringify({ email: fields.get('email'), locale: LOCALE, website: fields.get('website') }),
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
        <div className="wl-confirm" data-burst={state === 'success'} tabIndex={-1}>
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
