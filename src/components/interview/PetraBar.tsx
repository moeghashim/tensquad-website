import { memo, useEffect, useId, useRef, type FormEvent, type KeyboardEvent, type RefObject } from 'react'
import { Icon } from '@tensquads/ui/icons'
import { Button, Input } from '@tensquads/ui/react'
import { Squadmate } from '@tensquads/ui/squadmates'
import { LOCALE } from '../../lib/locale'
import { copy } from './data'
import { History } from './parts'
import type { Stage } from './Studio'

const ar = LOCALE === 'ar'

export type PetraBarStage = Exclude<Stage, 'idea'>

export interface PetraNote {
  readonly stage: Stage
  readonly text: string
}

export interface PetraBarProps {
  readonly stage: PetraBarStage
  readonly tip: string
  readonly quickPrompt: string
  readonly quickReply: string
  readonly ideaHistory: ReadonlyArray<{ q: string; a: string }>
  readonly asked: readonly Stage[]
  readonly onAskQuick: (stage: Stage) => void
  readonly notes: readonly PetraNote[]
  readonly onAddNote: (text: string) => void
  readonly draft: string
  readonly onDraftChange: (value: string) => void
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly nextLabel?: string
  readonly onNext?: () => void
  readonly nextReady: boolean
  readonly onRestart: () => void
  readonly inputRef: RefObject<HTMLInputElement | null>
  readonly hidden?: boolean
}

export const PetraBar = memo(function PetraBar({
  stage,
  tip,
  quickPrompt,
  quickReply,
  ideaHistory,
  asked,
  onAskQuick,
  notes,
  onAddNote,
  draft,
  onDraftChange,
  open,
  onOpenChange,
  nextLabel,
  onNext,
  nextReady,
  onRestart,
  inputRef,
  hidden,
}: PetraBarProps) {
  const toggleRef = useRef<HTMLButtonElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const panelId = useId()

  const askLabel = ar ? 'اسأل بترا' : 'Ask Petra'
  const logLabel = ar ? 'المحادثة مع بترا' : 'Conversation with Petra'
  const noteReply = ar ? 'أضفت ملاحظتك لهذه المرحلة.' : 'I’ve added your note to this stage.'
  const stageAsked = asked.includes(stage)
  const stageNotes = notes.filter((n) => n.stage === stage)

  const latestMessage =
    stageNotes.length > 0
      ? noteReply
      : stageAsked
        ? quickReply
        : tip

  useEffect(() => {
    if (open && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [open, stageNotes.length, stageAsked, stage])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    onAddNote(text)
    onDraftChange('')
    onOpenChange(true)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault()
    onOpenChange(false)
    toggleRef.current?.focus()
  }

  const trimmed = draft.trim()
  const nextPrimary = Boolean(nextLabel && onNext && nextReady)

  return (
    <section
      className="studio-petra-bar"
      aria-label={copy.petra}
      data-open={open}
      hidden={hidden}
      onKeyDown={handleKeyDown}
    >
      <div id={panelId} className="studio-petra-bar__panel" hidden={!open}>
        {open && !hidden ? (
          <div ref={logRef} className="studio-petra-bar__log" role="log" aria-label={logLabel} aria-live="polite">
            {ideaHistory.length > 0 && (
              <div className="studio-petra-bar__history">
                <History items={[...ideaHistory]} />
              </div>
            )}
            <div className="studio-petra-bar__turn">
              <span className="studio-petra-bar__bubble">{tip}</span>
            </div>
            {stageAsked && (
              <>
                <div className="studio-petra-bar__turn studio-petra-bar__turn--user">
                  <span className="studio-petra-bar__user">{quickPrompt}</span>
                </div>
                <div className="studio-petra-bar__turn">
                  <span className="studio-petra-bar__bubble">{quickReply}</span>
                </div>
              </>
            )}
            {stageNotes.map((note, i) => (
              <div key={`${note.stage}-${i}`} className="studio-petra-bar__pair">
                <div className="studio-petra-bar__turn studio-petra-bar__turn--user">
                  <span className="studio-petra-bar__user">{note.text}</span>
                </div>
                <div className="studio-petra-bar__turn">
                  <span className="studio-petra-bar__bubble">{noteReply}</span>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="studio-petra-bar__row">
        <span className="studio-petra-bar__agent">
          <Squadmate agent="petra" size={22} state="idle" locale={LOCALE} />
          <strong>{copy.petra}</strong>
        </span>
        <p className="studio-petra-bar__message" title={latestMessage}>{latestMessage}</p>
        <div className="studio-petra-bar__chips">
          <Button
            type="button"
            size="sm"
            pill
            variant="outline"
            className="studio-petra-bar__chip"
            onClick={() => {
              onAskQuick(stage)
              onOpenChange(true)
            }}
          >
            {quickPrompt}
          </Button>
          {nextLabel && onNext ? (
            <Button
              type="button"
              size="sm"
              pill
              variant={nextPrimary ? 'solid' : 'outline'}
              className="studio-petra-bar__chip"
              data-next={nextReady ? 'ready' : 'waiting'}
              onClick={onNext}
            >
              {ar ? `التالي · ${nextLabel}` : `Next · ${nextLabel}`}
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            pill
            variant="ghost"
            className="studio-petra-bar__chip studio-petra-bar__restart"
            onClick={onRestart}
          >
            {copy.again}
          </Button>
        </div>
      </div>

      <form className="studio-composer studio-petra-bar__form" onSubmit={handleSubmit}>
        <button
          ref={toggleRef}
          type="button"
          className="studio-petra-bar__toggle"
          aria-label={logLabel}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onOpenChange(!open)}
        >
          <Icon name="chevron" size={16} />
        </button>
        <Input
          ref={inputRef}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder={askLabel}
          aria-label={askLabel}
          className="studio-composer__input"
        />
        <Button
          type="submit"
          pill
          variant={trimmed && !nextPrimary ? 'solid' : 'ghost'}
          className="studio-composer__send"
          data-ready={trimmed ? 'true' : 'false'}
          aria-label={copy.send}
        >
          <Icon name="send" size={16} />
        </Button>
      </form>
    </section>
  )
})
