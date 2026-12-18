// Presentational pieces of the Petra interview. Used by both the scripted
// flow (Interview.tsx) and the OpenUI renderers (openui-library.tsx), so the
// live layer keeps the exact design styles. No window access during render.
import { createContext, useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Squadmate } from '@tensquads/ui/squadmates'
import { LOCALE } from '../../lib/locale'
import { copy as localeCopy, type AgentId, type Copy } from './data'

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
