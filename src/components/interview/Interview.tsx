import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Renderer, createParser, type ActionEvent, type ParseResult } from '@openuidev/react-lang'
import { Squadmate } from '@tensquads/ui/squadmates'
import {
  STEP_KEYS,
  answerMap,
  collectNominations,
  copy,
  isAgentId,
  labelFor,
  normaliseValue,
  ruleSquad,
  union,
  type Answer,
  type AgentId,
  type StepKey,
} from './data'
import { getInterviewLibrary } from './openui-library'
import { Studio, stages, type Stage } from './Studio'
import { Simulation, type SimulationSnapshot } from './Simulation'
import type { BuildRailInput } from './BuildRail'
import { themeFor } from '../storefront/Storefront'
import { SIM_AR } from './sim.ar'
import { SIM_EN } from './sim.en'
import { LOCALE } from '../../lib/locale'
import { Choices, ContinueBar, History, InterviewContext, QuestionBlock, TextField } from './parts'

const DEMO_THEMES = ['cafe', 'burgers', 'cantina'] as const

// Parses a finished live turn on the client, so the stream-end check does not
// depend on when the renderer's callbacks run.
let parser: ReturnType<typeof createParser> | undefined
const getTurnParser = () => (parser ??= createParser(getInterviewLibrary().toJSONSchema(), 'Ask'))

/**
 * Petra's interview. Starts scripted (the design's own flow) and switches to
 * the generative layer when /api/petra streams. Any live failure drops back to
 * the scripted flow for the rest of the session. Both layers share one state:
 * the list of answers.
 */
export function Interview() {
  const [answers, setAnswers] = useState<Answer[]>([])
  const [nominated, setNominated] = useState<AgentId[]>([])
  const [joinedNow, setJoinedNow] = useState<AgentId[]>([])
  const [mode, setMode] = useState<'scripted' | 'live'>('scripted')
  const [liveText, setLiveText] = useState<string | null>(null)
  const [streaming, setStreaming] = useState(false)
  const [draft, setDraft] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const [active, navigate] = useState<Stage>('idea')
  const [started, setStarted] = useState(false)
  const [demo, setDemo] = useState(0)
  const [simSnapshot, setSimSnapshot] = useState<SimulationSnapshot | null>(null)
  const liveDown = useRef(false)
  const abortRef = useRef<AbortController | null>(null)
  const nominatedRef = useRef<AgentId[]>([])

  const step = answers.length
  const isFinal = step >= STEP_KEYS.length
  const rules = ruleSquad(answerMap(answers), step)
  const table = useMemo(() => union(rules, nominated).filter((id) => id !== 'petra'), [rules.join(), nominated.join()])
  const team: AgentId[] = ['petra', ...table]
  nominatedRef.current = nominated

  /** Start (or restart) a live turn. Failure switches to the scripted flow for good. */
  const requestTurn = useCallback(async (next: Answer[]) => {
    abortRef.current?.abort()
    const ac = new AbortController()
    abortRef.current = ac
    setLiveText('')
    setStreaming(true)
    try {
      const res = await fetch('/api/petra', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          answers: next.map((a) => ({ key: a.key, value: a.value })),
          table: union(ruleSquad(answerMap(next), next.length), nominatedRef.current).filter((id) => id !== 'petra'),
        }),
        signal: ac.signal,
      })
      if (!res.ok || !res.body) throw new Error(`unavailable ${res.status}`)
      setMode('live')
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
        setLiveText(acc)
      }
      acc += decoder.decode()
      setLiveText(acc)
      if (!getTurnParser().parse(acc).root) throw new Error('no root')
      setStreaming(false)
    } catch {
      if (ac.signal.aborted) return
      liveDown.current = true
      setMode('scripted')
      setLiveText(null)
      setStreaming(false)
    }
  }, [])

  // Probe on mount. Until it answers, the scripted first question is shown.
  // ?demo=cafe|burgers|cantina skips the questions with demo answers and opens the simulation.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const themeIndex = DEMO_THEMES.findIndex((t) => t === query.get('demo'))
    setDemo(Math.max(0, themeIndex))
    const initial = stages.find((s) => s === query.get('stage')) ?? (themeIndex >= 0 ? 'market' : 'idea')
    navigate(initial)
    setStarted(initial === 'idea')
    if (initial === 'idea') requestTurn([])
    return () => abortRef.current?.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const answersRef = useRef<Answer[]>(answers)
  answersRef.current = answers

  /** Record one answer. Used by both layers. */
  const commit = useCallback(
    (key: StepKey, value: string | string[], question: string) => {
      const before = ruleSquad(answerMap(answersRef.current), answersRef.current.length)
      const next = [...answersRef.current, { key, value, label: labelFor(key, value), question }]
      const after = ruleSquad(answerMap(next), next.length)
      setJoinedNow(after.filter((x) => !before.includes(x)))
      if (next.length === STEP_KEYS.length) navigate('market')
      setAnswers(next)
      answersRef.current = next
      setDraft('')
      setSel([])
      if (!liveDown.current && next.length < STEP_KEYS.length) requestTurn(next)
    },
    [requestTurn],
  )

  /** Answer from a live (OpenUI) input. The key and question come from the current step. */
  const onLiveAction = useCallback(
    (event: ActionEvent) => {
      if (event.type !== 'answer') return
      const current = answersRef.current.length
      const key = STEP_KEYS[current]
      if (!key) return
      const value = normaliseValue(key, event.params.value)
      if (value === null) return
      const question = typeof event.params.question === 'string' ? event.params.question.slice(0, 300) : ''
      commit(key, value, question)
    },
    [commit],
  )

  const onParse = useCallback((res: ParseResult | null) => {
    if (!res?.root) return
    const ids = [...collectNominations(res.root)].filter(isAgentId).filter((id) => id !== 'petra')
    if (ids.length === 0) return
    setNominated((prev) => {
      const merged = union(prev, ids as AgentId[])
      return merged.length === prev.length ? prev : merged
    })
  }, [])

  const restart = useCallback(() => {
    abortRef.current?.abort()
    answersRef.current = []
    setAnswers([])
    setNominated([])
    setJoinedNow([])
    setDraft('')
    setSel([])
    setSimSnapshot(null)
    setStarted(true)
    navigate('idea')
    if (liveDown.current) {
      setLiveText(null)
      setMode('scripted')
    } else {
      requestTurn([])
    }
  }, [requestTurn])

  // Scripted layer: the design's own copy and inputs, one step at a time.
  const map = answerMap(answers)
  const scriptedQuestion =
    (joinedNow.length ? copy.joined(joinedNow.map((id) => copy.ag[id][0])) : '') +
    (isFinal ? copy.q[STEP_KEYS.length](map) : copy.q[step](map))

  const scriptedKey = STEP_KEYS[Math.min(step, STEP_KEYS.length - 1)]
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  let scriptedInput: ReactNode = null
  if (!isFinal) {
    if (scriptedKey === 'name') {
      const v = draft.trim()
      scriptedInput = (
        <TextField
          value={draft}
          onChange={setDraft}
          onSubmit={() => v && commit('name', v, scriptedQuestion)}
          placeholder={copy.ph[0]}
          sendLabel={copy.send}
          canSend={v.length > 0}
        />
      )
    } else if (scriptedKey === 'kind') {
      scriptedInput = (
        <Choices
          options={copy.kind.map(([value, label]) => ({ value, label }))}
          onPick={(v) => commit('kind', v, scriptedQuestion)}
        />
      )
    } else if (scriptedKey === 'what') {
      const v = draft.trim()
      scriptedInput = (
        <TextField
          value={draft}
          onChange={setDraft}
          onSubmit={() => v && commit('what', v, scriptedQuestion)}
          placeholder={copy.ph[2]}
          sendLabel={copy.send}
          canSend={v.length > 0}
          suggestions={copy.what}
          onSuggest={setDraft}
        />
      )
    } else if (scriptedKey === 'pains') {
      scriptedInput = (
        <>
          <Choices
            options={copy.pains.map(([value, label]) => ({ value, label }))}
            selected={sel}
            multi
            onPick={toggle}
          />
          <ContinueBar
            label={copy.next}
            picked={copy.picked(sel.length)}
            canSend={sel.length > 0}
            onSend={() => sel.length && commit('pains', sel, scriptedQuestion)}
          />
        </>
      )
    } else if (scriptedKey === 'mode') {
      scriptedInput = (
        <Choices
          options={copy.mode.map(([value, label]) => ({ value, label }))}
          onPick={(v) => commit('mode', v, scriptedQuestion)}
        />
      )
    }
  }

  const history = answers.filter((a) => a.question).map((a) => ({ q: a.question, a: a.label }))
  const progress = copy.of(Math.min(step + 1, STEP_KEYS.length), STEP_KEYS.length)
  const simAnswers = useMemo(
    () => ({ name: LOCALE === 'ar' ? 'سارة' : 'Sara', what: copy.what[demo], ...map }),
    [demo, map],
  )
  const answerLabels = useMemo(() => {
    const out: Partial<Record<StepKey, string>> = {}
    for (const a of answers) out[a.key] = a.label
    return out
  }, [answers])
  const railInput: BuildRailInput = useMemo(() => {
    if (simSnapshot) {
      return {
        stage: active,
        answers: map,
        answerLabels,
        businessName: simSnapshot.businessName,
        market: simSnapshot.market,
        website: simSnapshot.website,
        launch: simSnapshot.launch,
      }
    }
    const simCopy = LOCALE === 'ar' ? SIM_AR : SIM_EN
    const theme = themeFor(simAnswers.what ?? '')
    const themeData = simCopy.themes[theme]
    const fallbackName = simCopy.deriveBusinessName(simAnswers.name ?? '', theme)
    return {
      stage: active,
      answers: map,
      answerLabels,
      businessName: fallbackName,
      market: {
        query: themeData.mapAreaLabel,
        rCount: 0,
        rTotal: themeData.researchSteps.length + 1,
        rDone: false,
        sources: [],
        sourceCount: 0,
        findings: [],
        sceneStatus: LOCALE === 'ar' ? 'في انتظار بدء البحث' : 'Waiting to start research',
        appliedCount: 0,
        summaryFindings: '',
      },
      website: {
        address: 'my-store.tensquads.site',
        bCount: 0,
        bTotal: themeData.buildSections.length,
        bDone: false,
        sections: themeData.buildSections.map((s) => ({
          id: s.id,
          title: s.title,
          tag: s.tag,
          state: 'queued' as const,
        })),
      },
      launch: {
        pCount: 1,
        pTotal: themeData.plan.length + 1,
        pDone: false,
        receipt: null,
        closed: false,
      },
    }
  }, [simSnapshot, active, map, answerLabels, simAnswers])

  const stage =
    active !== 'idea' ? (
      <Simulation
        stage={active}
        navigate={navigate}
        answers={simAnswers}
        onSnapshot={setSimSnapshot}
      />
    ) : isFinal ? (
      <button onClick={() => navigate('market')}>{LOCALE === 'ar' ? 'دراسة السوق' : 'Explore market'}</button>
    ) : mode === 'live' && liveText !== null ? (
      <Renderer
        response={liveText}
        library={getInterviewLibrary()}
        isStreaming={streaming}
        onAction={onLiveAction}
        onParseResult={onParse}
      />
    ) : (
      <QuestionBlock key={`s${step}-${joinedNow.join()}`} text={scriptedQuestion}>
        {scriptedInput}
      </QuestionBlock>
    )

  return (
    <InterviewContext.Provider value={{ team, restart }}>
      <Studio
        stage={active}
        navigate={(s) => {
          if (s === 'idea' && !started) {
            setStarted(true)
            requestTurn([])
          }
          navigate(s)
        }}
        progress={progress}
        restart={restart}
        ideaHistory={history}
        railInput={railInput}
      >
        {active === 'idea' ? (
          <div className="studio-page">
            <div className="studio-idea">
              <div className="studio-idea-head">
                <strong>
                  <Squadmate agent="petra" size={24} state="idle" locale={LOCALE} />
                  {copy.petra}
                </strong>
                <span>{progress}</span>
              </div>
              {history.length > 0 && <History items={history} />}
              {stage}
            </div>
            <div className="studio-squad-row">
              {team.map((id) => (
                <div key={id} className="studio-squad-chip">
                  <Squadmate agent={id} size={32} state="idle" locale={LOCALE} />
                  <div>
                    <strong>{copy.ag[id][0]}</strong>
                    <span>{copy.ag[id][1]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          stage
        )}
      </Studio>
    </InterviewContext.Provider>
  )
}
