import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Squadmate } from '@tensquads/ui/squadmates'
import { BRAND, LOGO, LOGO_ALT, logoSize, wordSize } from '../../lib/brand'
import { DIR, LOCALE } from '../../lib/locale'
import { copy } from './data'

const StudioRailContext = createContext<HTMLDivElement | null>(null)
export const useStudioRail = () => useContext(StudioRailContext)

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

export function Studio({
  stage,
  navigate,
  progress,
  restart,
  children,
}: {
  stage: Stage
  navigate: (s: Stage) => void
  progress: string
  restart: () => void
  children: ReactNode
}) {
  const index = stages.indexOf(stage)
  const [expanded, setExpanded] = useState(false)
  const [open, setOpen] = useState(false)
  const [railEl, setRailEl] = useState<HTMLDivElement | null>(null)
  const [notes, setNotes] = useState<{ stage: Stage; text: string }[]>([])
  const [draft, setDraft] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const [asked, setAsked] = useState<Stage[]>([])
  const work = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const prompt = useRef<HTMLButtonElement>(null)
  const preview = stage === 'website' || stage === 'menu'
  const ask = ar ? 'اسأل بترا' : 'Ask Petra'
  useEffect(() => {
    setExpanded(false)
    setOpen(false)
    work.current?.scrollTo(0, 0)
  }, [stage])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setExpanded(false)
        setOpen(false)
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [notes, asked, stage, open])
  function showHelper() {
    setExpanded(false)
    setOpen(true)
    requestAnimationFrame(() => prompt.current?.focus())
  }
  return (
    <StudioRailContext.Provider value={railEl}>
      <div className="studio" dir={DIR} data-dev={import.meta.env.DEV} data-expanded={expanded}>
      <header className="studio-top">
        {!expanded && (
          <>
            <a href="/preview" className="studio-logo">
              <img src={LOGO.src} alt={LOGO_ALT} {...logoSize(26)} />
              {LOGO.word && <img src={LOGO.word.src} alt={BRAND} {...wordSize(26)} />}
            </a>
            <nav>
              {stages.map((id, i) => (
                <button key={id} aria-current={stage === id ? 'step' : undefined} onClick={() => navigate(id)}>
                  <Squadmate agent={agents[i]} size={22} state="idle" locale={LOCALE} />
                  {labels[i]}
                </button>
              ))}
            </nav>
            <button
              className="studio-mobile"
              aria-expanded={open}
              onClick={() => (open ? setOpen(false) : showHelper())}
            >
              {ask}
            </button>
            <a className="ti-exit" href="/preview">
              {copy.exit}
            </a>
          </>
        )}
        {expanded && (
          <>
            <button
              onClick={() => {
                setExpanded(false)
                requestAnimationFrame(() => toggle.current?.focus())
              }}
            >
              {ar ? 'العودة للتقسيم' : 'Back to split'}
            </button>
            <strong>{labels[index]}</strong>
            <button onClick={showHelper}>{ask}</button>
          </>
        )}
      </header>
      <div className="studio-body">
        <main ref={work} data-stage={stage}>
          {preview && !expanded && (
            <div className="studio-toolbar">
              <span dir="ltr">
                {BRAND} / {labels[index]}
              </span>
              <button ref={toggle} onClick={() => setExpanded(true)}>
                {ar ? 'صفحة كاملة' : 'Full page'} ↗
              </button>
            </div>
          )}
          {children}
        </main>
        {!expanded && (
          <aside data-open={open}>
            <header>
              <Squadmate agent="petra" size={36} state="idle" locale={LOCALE} />
              <strong>
                {copy.petra} · {copy.master}
              </strong>
              <button className="studio-mobile" onClick={() => setOpen(false)}>
                {ar ? 'إغلاق' : 'Close'}
              </button>
            </header>
            <div className="studio-log" ref={log} aria-live="polite">
              <small>
                {labels[index]} · {stage === 'idea' ? progress : copy.ag[agents[index]][0]}
              </small>
              <p>{tips[index]}</p>
              <div ref={setRailEl} className="studio-rail-slot" />
              {asked.includes(stage) && (
                <>
                  <p className="studio-user">{prompts[index]}</p>
                  <p>{replies[index]}</p>
                </>
              )}
              {notes
                .filter((n) => n.stage === stage)
                .map((note, i) => (
                  <div key={i}>
                    <p className="studio-user">{note.text}</p>
                    <p>{ar ? 'أضفت ملاحظتك لهذه المرحلة.' : 'I’ve added your note to this stage.'}</p>
                  </div>
                ))}
            </div>
            <footer>
              <button ref={prompt} onClick={() => setAsked((prev) => (prev.includes(stage) ? prev : [...prev, stage]))}>
                {prompts[index]}
              </button>
              {index > 0 && index < 4 && (
                <button onClick={() => navigate(stages[index + 1])}>
                  {ar ? 'التالي' : 'Next'} · {labels[index + 1]}
                </button>
              )}
              <button
                onClick={() => {
                  setNotes([])
                  setDraft('')
                  setAsked([])
                  setOpen(false)
                  restart()
                }}
              >
                {copy.again}
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!draft.trim()) return
                  setNotes((prev) => [...prev, { stage, text: draft.trim() }])
                  setDraft('')
                }}
              >
                <input
                  placeholder={ar ? 'أضف ملاحظة لبترا' : 'Leave Petra a note'}
                  aria-label={ask}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <button aria-label={copy.send} disabled={!draft.trim()}>
                  ↑
                </button>
              </form>
            </footer>
          </aside>
        )}
      </div>
      </div>
    </StudioRailContext.Provider>
  )
}
