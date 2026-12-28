import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { APP_ICON, BRAND } from '../../lib/brand'
import { copy } from './copy'
import { localizeDigits } from './format'
import { launchSquad, Portrait } from './squad'

type TicketProps = {
  email: string
  spot: number
  alreadySignedUp: boolean
  onReset: () => void
}

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--pitch', (0.5 - (event.clientY - rect.top) / rect.height) * 6 + 'deg')
  card.style.setProperty('--yaw', ((event.clientX - rect.left) / rect.width - 0.5) * 6 + 'deg')
}

function InviteButton() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const timer = useRef<number>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(window.location.origin)
      setStatus('copied')
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setStatus('idle'), 2500)
    } catch {
      setStatus('manual')
    }
  }

  if (status === 'manual') {
    return <input readOnly autoFocus dir="ltr" aria-label={copy.copyLink} value={window.location.origin}
      onFocus={event => event.target.select()} onClick={event => event.currentTarget.select()} />
  }
  return <button type="button" onClick={copyInvite}>
    <span key={status}>{status === 'copied' ? copy.copied : copy.copyLink}</span>
  </button>
}

export function SignupTicket({ email, spot, alreadySignedUp, onReset }: TicketProps) {
  const ticket = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ticket.current?.focus({ preventScroll: true })
    ticket.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <div className="wl-confirm" tabIndex={-1} ref={ticket} onPointerMove={tilt}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--pitch')
        event.currentTarget.style.removeProperty('--yaw')
      }}>
      {!alreadySignedUp && <div className="wl-sparks" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ '--i': i, '--height': -(62 + i * 31 % 68) + 'px' } as CSSProperties} />
        ))}
      </div>}
      <div className="wl-pass">
        <div className="wl-stub">
          <div className="wl-serial">
            <img src={APP_ICON} alt={BRAND} width="26" height="26" />
            <span>{copy.batch} · <bdi dir="ltr">#{localizeDigits(String(spot).padStart(3, '0'))}</bdi></span>
            <span className="wl-status">{alreadySignedUp ? copy.reserved : copy.confirmed}</span>
          </div>
          <strong>{copy.pass}</strong>
          <h3>{alreadySignedUp ? copy.duplicate : copy.success}</h3>
          <bdi dir="ltr">{email}</bdi>
        </div>
        <div className="wl-tear" />
        <div className="wl-checkin">
          <ul>
            {launchSquad.map((slug, i) => (
              <li key={slug} style={{ animationDelay: 180 * (i + 1) + 'ms' }}>
                <Portrait slug={slug} bust />
                <div><strong>{copy.people[slug][0]}</strong>{copy.readiness[slug]}</div>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="m5 10 3 3 7-7" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
            ))}
          </ul>
          <div className="wl-pass-actions">
            <InviteButton />
            <button type="button" onClick={onReset}>{copy.another}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
