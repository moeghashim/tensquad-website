// Presentational pieces of the Petra interview. Used by both the scripted
// flow (Interview.tsx) and the OpenUI renderers (openui-library.tsx), so the
// live layer keeps the exact design styles. No window access during render.
import { createContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Squadmate } from '@tensquads/ui/squadmates'
import { DIR, LOCALE } from '../../lib/locale'
import { portraitSources } from '../../lib/portraits'
import { RING, copy as localeCopy, type AgentId, type Copy } from './data'
import { BRAND, LOGO, LOGO_ALT, logoSize, wordSize } from '../../lib/brand'

const SQUAD_LOCALE = LOCALE === 'ar' ? 'ar' : 'en'

// Runs after DOM mutations on the client; a no-op effect on the server.
export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/**
 * Typewriter. SSR and the first client render show the full text so the
 * server HTML contains the question; after mount it types out.
 */
export function useTyped(text: string, step = 2, speed = 22) {
  const [mounted, setMounted] = useState(false)
  const [n, setN] = useState(0)
  useIsoLayoutEffect(() => {
    setMounted(true)
  }, [])
  useEffect(() => {
    if (!mounted || n >= text.length) return
    const id = setTimeout(() => setN((v) => Math.min(text.length, v + step)), speed)
    return () => clearTimeout(id)
  }, [mounted, n, text.length, step, speed])
  const done = !mounted || n >= text.length
  const shown = mounted ? text.slice(0, Math.min(n, text.length)) : text
  return { shown, done }
}

/** Team and actions shared by the final squad panel, scripted or live. */
export interface InterviewContextValue {
  team: AgentId[]
  restart: () => void
}
export const InterviewContext = createContext<InterviewContextValue>({
  team: ['petra'],
  restart: () => {},
})

/** Per-question answer channel used by the OpenUI input components. */
export interface AnswerContextValue {
  question: string
  answer: (value: string | string[], label: string) => void
}
export const AnswerContext = createContext<AnswerContextValue | null>(null)

const caretStyle: CSSProperties = {
  display: 'inline-block',
  width: 2,
  height: '1em',
  marginInlineStart: 2,
  verticalAlign: '-0.12em',
  background: '#0d0d0d',
  animation: 'ti-blink 1s steps(1) infinite',
}

function Caret() {
  return <span aria-hidden="true" style={caretStyle} />
}

const INTERVIEW_CSS = `
.ti-main{flex:1;padding:16px 24px 36px;display:flex;align-items:flex-start}
.ti-layout{width:100%;max-width:1120px;margin-inline:auto;display:flex;flex-wrap:nowrap;gap:32px 56px;align-items:flex-start}
.ti-layout-wide .ti-side{display:none}
.ti-layout-wide .ti-card{flex:1 1 100%;max-width:100%}
.ti-card{flex:1 1 400px;min-width:0;display:flex;flex-direction:column;background:#fff;border-radius:28px;box-shadow:0 0 0 1px rgba(13,13,13,.05),0 24px 60px -28px rgba(13,13,13,.14);padding:clamp(20px,3vw,32px);gap:18px;box-sizing:border-box;max-height:calc(100svh - 114px);overflow:hidden}
.ti-side{flex:1 1 320px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px}
.ti-transcript{position:relative;flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:16px;padding-inline-end:4px;overscroll-behavior:contain}
.ti-stage{flex:none;display:flex;flex-direction:column;gap:18px}
.ti-stage-divider{border-top:1px solid rgba(13,13,13,.06);padding-top:18px}
.ti-bar{display:none}
.ti-bar-avatars{display:flex;align-items:center;flex:1;min-width:0;overflow-x:auto;padding-block:2px;scrollbar-width:none}
.ti-bar-avatars::-webkit-scrollbar{display:none}
.ti-chip{background:rgba(13,13,13,.06);color:#0d0d0d;box-shadow:inset 0 0 0 1px transparent;transition:background .15s,color .15s,box-shadow .15s}
.ti-chip:hover{background:rgba(13,13,13,.11);box-shadow:inset 0 0 0 1px rgba(13,13,13,.1)}
.ti-chip[data-selected="true"]{background:#181818;color:#fff;box-shadow:inset 0 0 0 1px #181818}
.ti-chip[data-selected="true"]:hover{background:#000}
.ti-input{font-size:17px}
@media (pointer: coarse){.ti-input{font-size:16px}}
@media (max-width:899px){
  .ti-main{padding:8px 16px 32px}
  .ti-layout{flex-direction:column;gap:12px}
  .ti-bar{display:flex;width:100%;box-sizing:border-box;align-items:center;gap:10px;background:#fff;border-radius:18px;box-shadow:0 0 0 1px rgba(13,13,13,.05),0 10px 28px -18px rgba(13,13,13,.14);padding:8px 14px}
  .ti-side{display:none}
  .ti-card{flex:none;width:100%;box-sizing:border-box;max-height:none;overflow:visible;border-radius:24px;padding:20px}
  .ti-transcript{flex:none;overflow-y:visible;padding-inline-end:0}
}
`

export function Frame({
  copy,
  stepLabel,
  progress,
  hasHistory,
  isFinal,
  wide = false,
  scrollKey,
  simTick = 0,
  history,
  stage,
  seats,
  compactSeats,
  squadLabel,
}: {
  copy: Copy
  stepLabel: string
  progress: number
  hasHistory: boolean
  isFinal: boolean
  wide?: boolean
  scrollKey: number
  simTick?: number
  history: ReactNode
  stage: ReactNode
  seats: ReactNode
  compactSeats: ReactNode
  squadLabel: string
}) {
  const transcriptRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollKey <= 0) return
    const tr = transcriptRef.current
    const st = stageRef.current
    if (tr) {
      if (isFinal && st && simTick === 0) {
        tr.scrollTo({ top: st.offsetTop, behavior: 'smooth' })
      } else {
        tr.scrollTo({ top: tr.scrollHeight, behavior: 'smooth' })
      }
    }
    if (st && simTick === 0 && typeof window !== 'undefined' && window.matchMedia('(max-width: 899px)').matches) {
      st.scrollIntoView({ behavior: 'smooth', block: isFinal ? 'start' : 'nearest' })
    }
  }, [scrollKey, isFinal, simTick])

  // The stage below the transcript grows while the question types in, which shrinks
  // the transcript after the scroll above. Keep the latest answer in view as it shrinks.
  useEffect(() => {
    const tr = transcriptRef.current
    if (!tr || isFinal || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      tr.scrollTop = tr.scrollHeight
    })
    ro.observe(tr)
    return () => ro.disconnect()
  }, [hasHistory, isFinal])

  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)))

  return (
    <div
      dir={DIR}
      data-theme="light"
      style={{
        minHeight: '100vh',
        boxSizing: 'border-box',
        background: '#f4f4f3',
        color: '#282828',
        fontFamily: DIR === 'rtl' ? "'IBM Plex Sans Arabic','IBM Plex Sans',system-ui,sans-serif" : "'IBM Plex Sans',system-ui,sans-serif",
        fontSize: 15,
        lineHeight: '22px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <style>{INTERVIEW_CSS}</style>
      <header style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <a
          href="/preview"
          style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: '#0d0d0d' }}
        >
          <img src={LOGO.src} alt={LOGO_ALT} {...logoSize(28)} />
          {LOGO.word ? <img src={LOGO.word.src} alt={BRAND} {...wordSize(28)} /> : null}
        </a>
        <a href="/preview" className="ti-exit" style={{ marginInlineStart: 'auto' }}>
          {copy.exit}
        </a>
      </header>

      <main className="ti-main">
        <div className={wide ? 'ti-layout ti-layout-wide' : 'ti-layout'}>
          <div className="ti-bar" aria-label={squadLabel}>
            {compactSeats}
          </div>
          <div className="ti-card">
            <div
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={stepLabel || undefined}
              style={{
                flex: 'none',
                width: '100%',
                height: 3,
                borderRadius: 999,
                background: 'rgba(13,13,13,.08)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${pct}%`,
                  borderRadius: 999,
                  background: '#181818',
                  transition: 'width .35s cubic-bezier(.2,.9,.25,1)',
                }}
              />
            </div>
            <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none' }}>
                <Squadmate agent="petra" state="idle" size={44} locale={SQUAD_LOCALE} />
              </span>
              <span style={{ fontSize: 13, color: '#5d5d5d' }}>
                <strong style={{ color: '#0d0d0d', fontWeight: 600 }}>{copy.petra}</strong> · {copy.master}
              </span>
              {stepLabel ? (
                <span
                  style={{
                    marginInlineStart: 'auto',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: 12,
                    color: '#767676',
                  }}
                >
                  {stepLabel}
                </span>
              ) : null}
            </div>
            {isFinal ? (
              <div ref={transcriptRef} className="ti-transcript">
                {history}
                <div ref={stageRef} className={hasHistory ? 'ti-stage ti-stage-divider' : 'ti-stage'}>
                  {stage}
                </div>
              </div>
            ) : (
              <>
                {hasHistory ? (
                  <div ref={transcriptRef} className="ti-transcript">
                    {history}
                  </div>
                ) : null}
                <div ref={stageRef} className={hasHistory ? 'ti-stage ti-stage-divider' : 'ti-stage'}>
                  {stage}
                </div>
              </>
            )}
          </div>
          <div className="ti-side">
            {seats}
            <span style={{ marginTop: 16, fontSize: 13, fontWeight: 500, color: '#5d5d5d' }}>{squadLabel}</span>
          </div>
        </div>
      </main>
    </div>
  )
}

export function QuestionBlock({ text, children }: { text: string; children?: ReactNode }) {
  const { shown, done } = useTyped(text)
  return (
    <>
      <div
        style={{
          fontSize: 'clamp(22px,2.6vw,32px)',
          lineHeight: 1.3,
          fontWeight: 600,
          color: '#0d0d0d',
          minHeight: '2.6em',
          textWrap: 'pretty',
        }}
      >
        {shown}
        {!done ? <Caret /> : null}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          transition: 'opacity .35s',
          opacity: done ? 1 : 0,
          pointerEvents: done ? 'auto' : 'none',
        }}
      >
        {children}
      </div>
    </>
  )
}

export function History({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <>
      {items.map((x, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, color: '#5d5d5d' }}>
              <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none' }}>
                <Squadmate agent="petra" state="idle" size={20} locale={SQUAD_LOCALE} />
              </span>
              {localeCopy.petra}
            </span>
            <span
              style={{
                maxWidth: '88%',
                padding: '10px 16px',
                borderRadius: 18,
                borderStartStartRadius: 6,
                background: '#f1f1f0',
                color: '#282828',
                fontSize: 15,
                lineHeight: '22px',
              }}
            >
              {x.q}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <span
              style={{
                maxWidth: '85%',
                padding: '10px 16px',
                borderRadius: 18,
                borderEndEndRadius: 6,
                background: '#181818',
                color: '#fff',
                fontSize: 15,
                lineHeight: '22px',
                fontWeight: 500,
              }}
            >
              {x.a}
            </span>
          </div>
        </div>
      ))}
    </>
  )
}

const chipBaseStyle: CSSProperties = {
  minHeight: 42,
  padding: '8px 16px',
  border: 0,
  borderRadius: 999,
  fontSize: 15,
  fontWeight: 500,
  textAlign: 'start',
}

export function Choices({
  options,
  selected = [],
  multi = false,
  onPick,
}: {
  options: Array<{ value: string; label: string }>
  selected?: string[]
  multi?: boolean
  onPick: (value: string) => void
}) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {options.map((o) => {
        const on = multi && selected.includes(o.value)
        return (
          <button
            key={o.value}
            type="button"
            className="ti-chip"
            data-selected={on ? 'true' : undefined}
            onClick={() => onPick(o.value)}
            aria-pressed={multi ? on : undefined}
            style={chipBaseStyle}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function ContinueBar({
  label,
  picked,
  canSend,
  onSend,
}: {
  label: string
  picked: string
  canSend: boolean
  onSend: () => void
}) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <button
        type="button"
        disabled={!canSend}
        onClick={onSend}
        style={{
          height: 46,
          padding: '0 22px',
          border: 0,
          borderRadius: 999,
          fontSize: 15,
          fontWeight: 500,
          color: '#fff',
          transition: 'background .15s, opacity .15s',
          background: canSend ? '#181818' : '#afafaf',
          cursor: canSend ? 'pointer' : 'default',
          opacity: canSend ? 1 : 0.6,
        }}
      >
        {label}
      </button>
      <span style={{ fontSize: 13, color: '#767676' }}>{picked}</span>
    </div>
  )
}

export function TextField({
  value,
  onChange,
  onSubmit,
  placeholder,
  sendLabel,
  canSend,
  suggestions,
  onSuggest,
}: {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  placeholder: string
  sendLabel: string
  canSend: boolean
  suggestions?: string[]
  onSuggest?: (s: string) => void
}) {
  return (
    <>
      {suggestions && suggestions.length > 0 ? (
        <Choices
          options={suggestions.map((s) => ({ value: s, label: s }))}
          onPick={(v) => onSuggest?.(v)}
        />
      ) : null}
      <div
        style={{
          background: '#fff',
          borderRadius: 20,
          boxShadow: '0 0 0 1px rgba(13,13,13,.1), 0 12px 32px rgba(13,13,13,.06)',
          padding: 8,
          paddingInlineStart: 18,
          paddingInlineEnd: 8,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <input
          className="ti-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && canSend) onSubmit()
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          style={{
            flex: 1,
            minWidth: 0,
            border: 0,
            background: 'transparent',
            lineHeight: '26px',
            color: '#0d0d0d',
            padding: '8px 0',
            outline: 'none',
          }}
        />
        <button
          type="button"
          disabled={!canSend}
          onClick={onSubmit}
          aria-label={sendLabel}
          style={{
            width: 44,
            height: 44,
            flex: 'none',
            border: 0,
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background .15s, opacity .15s',
            background: canSend ? '#181818' : '#afafaf',
            color: '#fff',
            cursor: canSend ? 'pointer' : 'default',
            opacity: canSend ? 1 : 0.6,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 13V3M4 7l4-4 4 4" />
          </svg>
        </button>
      </div>
    </>
  )
}

export function TeamPanel({
  team,
  copy,
  modeLine,
  onRestart,
}: {
  team: AgentId[]
  copy: Copy
  modeLine: string
  onRestart: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 0 0 1px rgba(13,13,13,.08)', padding: '6px 16px' }}>
        {team.map((id, i) => {
          const [name, role, does] = copy.ag[id]
          return (
            <div
              key={id}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                padding: '10px 0',
                borderTop: i ? '1px solid rgba(13,13,13,.06)' : '0',
              }}
            >
              <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none' }}>
                <Squadmate agent={id} state="idle" size={40} locale={SQUAD_LOCALE} />
              </span>
              <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: '#0d0d0d' }}>{name}</span>
                  <span style={{ fontSize: 12, fontWeight: 500, color: '#767676' }}>{role}</span>
                </div>
                <span style={{ fontSize: 13, lineHeight: '18px', color: '#5d5d5d' }}>{does}</span>
              </div>
            </div>
          )
        })}
      </div>
      <div style={{ fontSize: 14, color: '#414141' }}>{modeLine}</div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <a href="#" className="ti-cta">
          {copy.start}
        </a>
        <button type="button" onClick={onRestart} className="ti-again">
          {copy.again}
        </button>
      </div>
      <span style={{ fontSize: 13, color: '#767676' }}>{copy.fine}</span>
    </div>
  )
}

export function TableBar({ squad, copy }: { squad: AgentId[]; copy: Copy }) {
  const joined: AgentId[] = ['petra', ...RING.filter((id) => squad.includes(id))]
  const total = 1 + RING.length
  return (
    <>
      <div className="ti-bar-avatars">
        {joined.map((id, i) => (
          <span
            key={id}
            title={copy.ag[id][0]}
            style={{
              display: 'inline-flex',
              flex: 'none',
              borderRadius: 999,
              boxShadow: '0 0 0 2px #fff',
              marginInlineStart: i ? -6 : 0,
              position: 'relative',
              zIndex: i === 0 ? 20 : i,
            }}
          >
            <Squadmate agent={id} state="idle" size={28} locale={SQUAD_LOCALE} />
          </span>
        ))}
      </div>
      <span
        style={{
          marginInlineStart: 'auto',
          flex: 'none',
          fontFamily: "'JetBrains Mono',monospace",
          fontSize: 12,
          fontWeight: 500,
          color: '#5d5d5d',
        }}
      >
        {copy.of(joined.length, total)}
      </span>
    </>
  )
}

export function SeatRing({ squad, copy }: { squad: AgentId[]; copy: Copy }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 'min(440px, max(240px, calc(100vh - 260px)))',
        aspectRatio: '1',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '10%',
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 0 0 1px rgba(13,13,13,.05), 0 30px 70px -36px rgba(13,13,13,.18)',
        }}
      />
      {(() => {
        const petraPortrait = portraitSources('petra', 'full')
        return (
          <img
            src={petraPortrait.src}
            srcSet={petraPortrait.srcSet}
            alt=""
            style={{ position: 'absolute', left: '36%', top: '32%', width: '28%', animation: 'ti-bob 2.6s ease-in-out infinite' }}
          />
        )
      })()}
      {RING.map((id, i) => {
        const ang = ((-75 + 30 * i) * Math.PI) / 180
        const on = squad.includes(id)
        const x = 50 + 40 * Math.cos(ang)
        const y = 50 + 40 * Math.sin(ang)
        const topHalf = y < 50
        const seatPortrait = portraitSources(id, 'full')
        return (
          <div
            key={id}
            style={{
              position: 'absolute',
              width: '12%',
              aspectRatio: '320 / 396',
              transform: 'translate(-50%,-50%)',
              left: `${x}%`,
              top: `${y}%`,
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 10,
                height: 10,
                margin: -5,
                borderRadius: 999,
                background: 'rgba(13,13,13,.14)',
                transition: 'opacity .3s',
                opacity: on ? 0 : 1,
              }}
            />
            <img
              src={seatPortrait.src}
              srcSet={seatPortrait.srcSet}
              alt={copy.ag[id][0]}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transition: 'transform .6s cubic-bezier(.3,1.5,.5,1), opacity .4s',
                transform: on ? 'scale(1)' : 'scale(.3)',
                opacity: on ? 1 : 0,
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: '50%',
                ...(topHalf ? { bottom: '100%', marginBottom: 2 } : { top: '100%', marginTop: 2 }),
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                fontSize: 11,
                lineHeight: '13px',
                fontWeight: 600,
                color: '#0d0d0d',
                transition: 'opacity .4s',
                opacity: on ? 1 : 0,
              }}
            >
              {copy.ag[id][0]}
            </span>
          </div>
        )
      })}
    </div>
  )
}
