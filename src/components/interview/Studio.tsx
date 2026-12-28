import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
} from '@tensquads/ui/react'
import { Squadmate } from '@tensquads/ui/squadmates'
import { BRAND, LOGO, LOGO_ALT, logoSize, wordSize } from '../../lib/brand'
import { DIR, LOCALE } from '../../lib/locale'
import { copy } from './data'
import { BuildRail, buildRailModel, type BuildRailInput } from './BuildRail'
import { PetraBar, type PetraNote } from './PetraBar'
import { transitionStage, type StageMotion } from './stage-transition'

const ar = LOCALE === 'ar'
export const stages = ['idea', 'market', 'website', 'menu', 'launch'] as const
export type Stage = (typeof stages)[number]
export const labels = ar
  ? ['الفكرة', 'السوق', 'الموقع', 'القائمة', 'الإطلاق']
  : ['Idea', 'Market', 'Website', 'Menu', 'Launch']
const agents = ['petra', 'machu', 'angkor', 'pisa', 'rio'] as const

const tips = ar
  ? [
      'أخبرني عن مشروعك وسأجهّز ملخصك مع الفريق.',
      'ماتشو يدرس منافسيك. اختر منافسًا على الخريطة لمقارنة سعره وتقييمه.',
      'أنغكور يبني موقعك. جرّب عرض الهاتف وراجع الأقسام.',
      'جرّب قائمة بيزا. اضغط على الموجة لمحاكاة طلب أو اكتب اسم طبق.',
      'جهّز ريو خطة الأسابيع الأربعة. راجع إيصال الطلب التجريبي.',
    ]
  : [
      'Tell me about your business and I’ll put together a brief with the team.',
      'Machu is mapping your market. Pick a competitor to compare their price and rating.',
      'Angkor is building your site. Check each section and try the phone layout.',
      'Try Pisa’s menu. Tap the waveform for a simulated order or type a dish name.',
      'Rio has prepared your four-week rollout. Check the test receipt and review each week.',
    ]

const prompts = ar
  ? ['بماذا أبدأ؟', 'كيف أختار فرصة؟', 'ماذا أراجع؟', 'كيف أعدّل الطلب؟', 'ما الخطوة الأولى؟']
  : [
      'Where do I start?',
      'How do I pick an opportunity?',
      'What should I check?',
      'How do I edit an order?',
      'What comes first?',
    ]

const replies = ar
  ? [
      'ابدأ باسمك ثم صف ما تبيعه. يمكنك اختيار مثال وتعديله.',
      'قارن ساعات العمل بالشكاوى المتكررة ثم اختر فرصة من البطاقات أسفل التقرير.',
      'جرّب تبديل اللغة وتأكد من سهولة قراءة القائمة على الهاتف.',
      'اختر الإضافات قبل الطلب، ثم غيّر الكمية أو احذف الصنف من ملخص الطلب.',
      'اختبر الطلب من الهاتف وراجع وقت الاستلام مع الفريق قبل الإعلان.',
    ]
  : [
      'Start with your name, then describe what you sell. You can edit one of the suggested examples.',
      'Compare opening hours with recurring complaints, then select a gap at the end of the report.',
      'Switch languages and make sure the menu is easy to read on a phone.',
      'Set options before adding a dish. Use the order summary to change quantities or remove it.',
      'Place a test order on your phone and confirm pickup timing with your team before announcing opening day.',
    ]

interface StudioContextValue {
  shellRef: RefObject<HTMLDivElement | null>
  workRef: RefObject<HTMLElement | null>
  goToStage: (s: Stage) => void
}

const StudioContext = createContext<StudioContextValue | null>(null)
export const useStudio = () => useContext(StudioContext)

export function Studio({
  stage,
  navigate,
  progress,
  restart,
  ideaHistory,
  railInput,
  children,
}: {
  stage: Stage
  navigate: (s: Stage) => void
  progress: string
  restart: () => void
  ideaHistory: ReadonlyArray<{ q: string; a: string }>
  railInput: BuildRailInput
  children: ReactNode
}) {
  const index = stages.indexOf(stage)
  const [expanded, setExpanded] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [barOpen, setBarOpen] = useState(false)
  const [notes, setNotes] = useState<PetraNote[]>([])
  const [draft, setDraft] = useState('')
  const [asked, setAsked] = useState<Stage[]>([])

  const shellRef = useRef<HTMLDivElement>(null)
  const workRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const petraInputRef = useRef<HTMLInputElement>(null)
  const pendingFocusPetra = useRef(false)

  const preview = stage === 'website' || stage === 'menu'
  const ask = ar ? 'اسأل بترا' : 'Ask Petra'

  const railModel = useMemo(() => buildRailModel(railInput), [railInput])

  const goToStage = (next: Stage) => {
    if (next === stage) return
    const nextIndex = stages.indexOf(next)
    const motion: StageMotion = nextIndex > index ? 'forward' : 'back'
    transitionStage(shellRef.current, motion, () => {
      setExpanded(false)
      setSheetOpen(false)
      navigate(next)
    })
  }

  const handleRestart = () => {
    transitionStage(shellRef.current, 'back', () => {
      setNotes([])
      setDraft('')
      setAsked([])
      setBarOpen(false)
      setSheetOpen(false)
      setExpanded(false)
      restart()
    })
  }

  const toggleExpand = (nextExpanded: boolean) => {
    transitionStage(shellRef.current, nextExpanded ? 'expand' : 'collapse', () => {
      setExpanded(nextExpanded)
      if (nextExpanded) setSheetOpen(false)
    })
    if (!nextExpanded) {
      requestAnimationFrame(() => toggleRef.current?.focus())
    }
  }

  const showPetraFromExpanded = () => {
    pendingFocusPetra.current = true
    transitionStage(shellRef.current, 'collapse', () => {
      setExpanded(false)
    })
  }

  useEffect(() => {
    if (!expanded && pendingFocusPetra.current) {
      pendingFocusPetra.current = false
      const id = window.setTimeout(() => petraInputRef.current?.focus(), 0)
      return () => window.clearTimeout(id)
    }
  }, [expanded])

  useEffect(() => {
    setExpanded(false)
    setSheetOpen(false)
    workRef.current?.scrollTo(0, 0)
  }, [stage])

  useEffect(() => {
    function onEscape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (expanded) toggleExpand(false)
      else if (sheetOpen) setSheetOpen(false)
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, sheetOpen])

  const activeAgentState = useMemo(() => {
    if (stage === 'market') return railInput.market.rDone ? 'done' : 'running'
    if (stage === 'website') return railInput.website.bDone ? 'done' : 'running'
    if (stage === 'launch') return railInput.launch.pDone ? 'done' : 'running'
    return 'idle'
  }, [stage, railInput.market.rDone, railInput.website.bDone, railInput.launch.pDone])

  const nextReady =
    stage === 'market'
      ? railInput.market.rDone
      : stage === 'website'
        ? railInput.website.bDone
        : stage === 'menu'
          ? true
          : false

  const nextLabel = index > 0 && index < stages.length - 1 ? labels[index + 1] : undefined
  const onNext = nextLabel ? () => goToStage(stages[index + 1]) : undefined

  const studioCtx = useMemo(() => ({ shellRef, workRef, goToStage }), [stage])

  return (
    <StudioContext.Provider value={studioCtx}>
      <div
        ref={shellRef}
        className="studio"
        dir={DIR}
        data-dev={import.meta.env.DEV}
        data-expanded={expanded}
        data-stage={stage}
      >
        <header className="studio-top">
          {!expanded && (
            <>
              <a href="/preview" className="studio-logo">
                <img src={LOGO.src} alt={LOGO_ALT} className={LOGO.darkSrc ? 'studio-logo-light' : undefined} {...logoSize(26)} />
                {LOGO.darkSrc && <img src={LOGO.darkSrc} alt={LOGO_ALT} className="studio-logo-dark" {...logoSize(26)} />}
                {LOGO.word && <img src={LOGO.word.src} alt={BRAND} {...wordSize(26)} />}
              </a>
              <nav aria-label={ar ? 'مراحل الإعداد' : 'Setup stages'}>
                {stages.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    data-stage={id}
                    aria-current={stage === id ? 'step' : undefined}
                    onClick={() => goToStage(id)}
                  >
                    <Squadmate
                      agent={agents[i]}
                      size={22}
                      state={i < index ? 'done' : i === index ? activeAgentState : 'idle'}
                      locale={LOCALE}
                    />
                    {labels[i]}
                  </button>
                ))}
              </nav>
              <a className="ti-exit" href="/preview">
                {copy.exit}
              </a>
            </>
          )}
          {expanded && (
            <>
              <button type="button" onClick={() => toggleExpand(false)}>
                {ar ? 'العودة للتقسيم' : 'Back to split'}
              </button>
              <strong>{labels[index]}</strong>
              <button type="button" onClick={showPetraFromExpanded}>
                {ask}
              </button>
            </>
          )}
        </header>

        <div className="studio-body">
          {!expanded && (
            <button
              type="button"
              className="studio-status-strip"
              aria-label={railModel.stripName}
              aria-expanded={sheetOpen}
              onClick={() => setSheetOpen(true)}
            >
              <span className="studio-status-strip__meter" aria-hidden="true">
                {railModel.stages.map((item) => (
                  <span
                    key={item.id}
                    data-state={item.state}
                    style={
                      item.state === 'running'
                        ? { ['--st-strip-fill' as string]: `${Math.round(railModel.progress * 100)}%` }
                        : undefined
                    }
                  />
                ))}
              </span>
              <span className="studio-status-strip__title">{railModel.title}</span>
              <span className="studio-status-strip__step">{railModel.stepText}</span>
            </button>
          )}

          <div className="studio-workspace" data-preview={preview ? 'true' : undefined}>
            {preview && !expanded && (
              <div className="studio-toolbar">
                <span dir="ltr">
                  {BRAND} / {labels[index]}
                </span>
                <button ref={toggleRef} type="button" onClick={() => toggleExpand(true)}>
                  {ar ? 'صفحة كاملة' : 'Full page'} ↗
                </button>
              </div>
            )}

            <main ref={workRef} className="studio-work-content" data-stage={stage}>
              {children}
            </main>

            {stage !== 'idea' && !expanded && (
              <PetraBar
                stage={stage}
                tip={tips[index]}
                quickPrompt={prompts[index]}
                quickReply={replies[index]}
                ideaHistory={ideaHistory}
                asked={asked}
                onAskQuick={(s) => setAsked((prev) => (prev.includes(s) ? prev : [...prev, s]))}
                notes={notes}
                onAddNote={(text) => setNotes((prev) => [...prev, { stage, text }])}
                draft={draft}
                onDraftChange={setDraft}
                open={barOpen}
                onOpenChange={setBarOpen}
                nextLabel={nextLabel}
                onNext={onNext}
                nextReady={nextReady}
                onRestart={handleRestart}
                inputRef={petraInputRef}
              />
            )}
          </div>

          {!expanded && (
            <aside className="studio-rail" aria-label={railModel.heading}>
              <BuildRail model={railModel} input={railInput} />
            </aside>
          )}
        </div>

        <Drawer open={sheetOpen} onOpenChange={setSheetOpen} side="inline-end">
          <DrawerBackdrop />
          <DrawerContent className="studio-status-sheet">
            <div className="studio-status-sheet__head">
              <DrawerTitle>{railModel.heading}</DrawerTitle>
              <DrawerClose className="studio-status-sheet__close">
                {ar ? 'إغلاق' : 'Close'}
              </DrawerClose>
            </div>
            <BuildRail model={railModel} input={railInput} />
          </DrawerContent>
        </Drawer>
      </div>
    </StudioContext.Provider>
  )
}
