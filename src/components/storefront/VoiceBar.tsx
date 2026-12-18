import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Locale } from '../../lib/locale'

// Keep dish choices with the view that owns their current modifiers and filters.
export const VoiceDock = createContext<HTMLDivElement | null>(null)
export function VoiceBar({ locale, choices }: { locale: Locale; choices: { name: string; add: () => void }[] }) {
  const dock = useContext(VoiceDock)
  const [typing, setTyping] = useState(false)
  const [phrase, setPhrase] = useState('')
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)
  const ar = locale === 'ar'
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  if (!dock) return null
  function submit() {
    const q = phrase.trim().toLowerCase()
    const match =
      choices.find((c) => q === c.name.toLowerCase()) ??
      choices.filter((c) => q.includes(c.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0]
    if (!match) {
      setText(ar ? 'اكتب اسم الطبق كما يظهر في القائمة' : 'Use a dish name from the menu.')
      return
    }
    match.add()
    setText(phrase)
    setPhrase('')
    setTyping(false)
  }
  return createPortal(
    <form
      className="sf-voice"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <button
        type="button"
        disabled={listening}
        aria-label={ar ? 'لوحة المفاتيح' : 'Keyboard'}
        aria-pressed={typing}
        onClick={() => {
          setTyping(!typing)
          setText('')
        }}
      >
        <svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" aria-hidden="true">
          <rect x="1" y="1" width="18" height="14" rx="3" />
          <path strokeWidth="2" strokeDasharray="2 2" d="M3 5h14M3 8h14" />
          <path d="M6 11h8" />
        </svg>
      </button>
      <div>
        {typing && (
          <input
            autoFocus
            aria-label={ar ? 'طلب مكتوب' : 'Type order'}
            placeholder={choices[0]?.name}
            value={phrase}
            onChange={(e) => {
              setPhrase(e.target.value)
              setText('')
            }}
          />
        )}
        <output>{text || (!typing && (ar ? 'جرّب الطلب الصوتي' : 'Try a voice order'))}</output>
      </div>
      {typing ? (
        <button disabled={!phrase.trim()}>{ar ? 'أضف' : 'Add'}</button>
      ) : (
        <span>{ar ? '١٤٢ ملث' : '142 ms'}</span>
      )}
      <button
        type="button"
        className="sf-mic"
        disabled={listening || !choices.length}
        aria-label={ar ? 'محاكاة طلب صوتي' : 'Simulate voice order'}
        onClick={() => {
          const dish = choices[0]
          setTyping(false)
          setListening(true)
          setText(ar ? 'أضف…' : 'Add…')
          timer.current = window.setTimeout(() => {
            dish.add()
            setText((ar ? 'أضف ' : 'Add ') + dish.name)
            setListening(false)
          }, 650)
        }}
      >
        <i />
        <i />
        <i />
        <i />
        <i />
      </button>
    </form>,
    dock,
  )
}
