import { useRef, useState, type FormEvent } from 'react'
import { LOCALE } from '../../lib/locale'
import { copy } from './copy'
import { SignupTicket } from './SignupTicket'

type SignupState = 'idle' | 'sending' | 'invalid' | 'error'
  | { email: string; spot: number; alreadySignedUp: boolean }

export function SignupForm() {
  const [state, setState] = useState<SignupState>('idle')
  const emailInput = useRef<HTMLInputElement>(null)
  const busy = state === 'sending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email')).trim()
    setState('sending')
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale: LOCALE, website: fields.get('website') }),
      })
      if (!response.ok) return setState(response.status === 400 ? 'invalid' : 'error')
      const { spot, alreadySignedUp } = await response.json() as { spot: number; alreadySignedUp: boolean }
      setState({ email, spot, alreadySignedUp })
    } catch {
      setState('error')
    }
  }

  return (
    <div className="wl-signup" aria-live="polite">
      {typeof state === 'object' ? (
        <SignupTicket {...state} onReset={() => {
          setState('idle')
          requestAnimationFrame(() => emailInput.current?.focus())
        }} />
      ) : (
        <>
          <form className="wl-form" method="post" onSubmit={submit}>
            <input ref={emailInput} type="email" name="email" aria-label={copy.email} placeholder={copy.placeholder}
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
