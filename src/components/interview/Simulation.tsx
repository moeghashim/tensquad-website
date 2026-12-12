// Scripted, deterministic launch simulation shown after the final interview answer.
// Uses @tensquads/ui/react components and the Storefront preview. No network/AI calls.
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityFeed,
  Badge,
  Bars,
  Button,
  Card,
  ChatAssistantMessage,
  ChatLog,
  ChatWorking,
  CompetitorMap,
  DataTable,
  HoursGrid,
  InsightCard,
  ScatterPlot,
  StackCell,
  StageTrack,
  StatTile,
  WebsiteBuildFrame,
  type ActivityFeedStep,
  type DataTableColumn,
  type DataTableRow,
  type ScatterPlotPoint,
  type WebsiteBuildDevice,
  type WebsiteBuildSection,
  type WebsiteBuildSectionState,
} from '@tensquads/ui/react'
import { Squadmate } from '@tensquads/ui/squadmates'
import { DIR, LOCALE, type Locale } from '../../lib/locale'
import { Storefront, themeFor, type StorefrontTheme } from '../storefront/Storefront'
import { copy, type AgentId, type AnswerMap, type ModeId } from './data'
import { TeamPanel } from './parts'
import { SIM_AR } from './sim.ar'
import { SIM_EN, type SimCopy, type SimStageId } from './sim.en'

const simCopy: SimCopy = LOCALE === 'ar' ? SIM_AR : SIM_EN

const STEP_MS = {
  research: 800,
  plan: 780,
  build: 720,
} as const

/** Derive a clean ASCII subdomain slug from owner + theme. */
function deriveSlug(owner: string, theme: StorefrontTheme): string {
  const ascii = owner
    .toLowerCase()
    .trim()
    .split(/\s+/)[0]
    ?.replace(/[^a-z0-9]/g, '')
  const suffix = theme === 'burgers' ? 'burgers' : theme === 'cantina' ? 'cantina' : 'cafe'
  if (ascii && ascii.length >= 2) return `${ascii}-${suffix}`
  return `my-${suffix}`
}

function resolveSectionState(index: number, completedCount: number): WebsiteBuildSectionState {
  if (index < completedCount) return 'done'
  if (index === completedCount) return 'building'
  return 'queued'
}

const SQUAD_LOCALE = LOCALE === 'ar' ? 'ar' : 'en'

function formatScatterPrice(value: number): string {
  if (LOCALE === 'ar') {
    return `${Number.isInteger(value) ? value : value.toFixed(1)} ر.س`
  }
  return `$${value.toFixed(2)}`
}

function formatScatterRating(value: number): string {
  return value.toFixed(1)
}

function AgentGlyph({ id, size = 24 }: { id: AgentId; size?: number }) {
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none' }}>
      <Squadmate agent={id} state="idle" size={size} locale={SQUAD_LOCALE} />
    </span>
  )
}

function PetraLine({ text, badge }: { text: string; badge?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#5d5d5d' }}>
          <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none' }}>
            <Squadmate agent="petra" state="idle" size={20} locale={SQUAD_LOCALE} />
          </span>
          {copy.petra}
        </span>
        {badge ? <Badge>{badge}</Badge> : null}
      </div>
      <ChatAssistantMessage
        style={{
          maxWidth: '92%',
          padding: '10px 16px',
          borderRadius: 18,
          borderStartStartRadius: 6,
          background: '#f1f1f0',
          color: '#282828',
          fontSize: 15,
          lineHeight: '22px',
        }}
      >
        {text}
      </ChatAssistantMessage>
    </div>
  )
}

export interface SimulationProps {
  answers: AnswerMap
  team: AgentId[]
  onRestart: () => void
  onPreviewVisible?: (visible: boolean) => void
  onAdvance?: () => void
}

export function Simulation({ answers, team, onRestart, onPreviewVisible, onAdvance }: SimulationProps) {
  const owner = answers.name?.trim() || (LOCALE === 'ar' ? 'صديقنا' : 'friend')
  const what = answers.what ?? ''
  const kind = answers.kind ?? 'new'
  const mode: ModeId = (answers.mode as ModeId) ?? 'ask'
  const theme = useMemo(() => themeFor(what), [what])
  const data = simCopy.themes[theme]
  const businessName = useMemo(() => simCopy.deriveBusinessName(owner, theme), [owner, theme])
  const previewUrl = useMemo(() => `${deriveSlug(owner, theme)}.tensquads.site`, [owner, theme])

  const firstPainLabel = useMemo(() => {
    const first = answers.pains?.[0]
    if (!first) return undefined
    return copy.pains.find(([id]) => id === first)?.[1]
  }, [answers.pains])

  const insightsList = useMemo(() => data.insights(kind, firstPainLabel), [data, kind, firstPainLabel])

  // Phase 0: Research, Phase 1: Launch plan, Phase 2: Build website
  const [phase, setPhase] = useState<0 | 1 | 2>(0)
  // Number of revealed items in each phase
  const [rCount, setRCount] = useState(0)
  const [pCount, setPCount] = useState(0)
  const [bCount, setBCount] = useState(0)

  // Research map, table, and scatter plot shared host-controlled selection
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(() => data.mapPlaces[0]?.id ?? null)
  // Selected InsightCard gap ids
  const [appliedInsightIds, setAppliedInsightIds] = useState<string[]>([])

  // WebsiteBuildFrame controls
  const [device, setDevice] = useState<WebsiteBuildDevice>('desktop')
  const [frameLocale, setFrameLocale] = useState<Locale>(LOCALE)
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)
  const [fullScreen, setFullScreen] = useState(false)

  const openBtnRef = useRef<HTMLButtonElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const wasFullScreen = useRef(false)

  useEffect(() => {
    setSelectedPlaceId(data.mapPlaces[0]?.id ?? null)
    setAppliedInsightIds([])
  }, [data.mapPlaces])

  const rTotal = data.researchSteps.length + 1 // steps + completed report
  const pTotal = data.plan.length + 1 // 4 weeks + mode line
  const bTotal = data.buildSections.length // 4 sections animated queued -> building -> done

  const rDone = rCount >= rTotal
  const pDone = pCount >= pTotal
  const bDone = bCount >= bTotal

  // Phase 0 progressive reveal
  useEffect(() => {
    if (phase !== 0 || rDone) return
    const id = setTimeout(() => setRCount((n) => Math.min(rTotal, n + 1)), STEP_MS.research)
    return () => clearTimeout(id)
  }, [phase, rCount, rDone, rTotal])

  // Phase 1 progressive reveal
  useEffect(() => {
    if (phase !== 1 || pDone) return
    const id = setTimeout(() => setPCount((n) => Math.min(pTotal, n + 1)), STEP_MS.plan)
    return () => clearTimeout(id)
  }, [phase, pCount, pDone, pTotal])

  // Phase 2 progressive reveal
  useEffect(() => {
    if (phase !== 2 || bDone) return
    const id = setTimeout(() => setBCount((n) => Math.min(bTotal, n + 1)), STEP_MS.build)
    return () => clearTimeout(id)
  }, [phase, bCount, bDone, bTotal])

  // Notify parent when Phase C WebsiteBuildFrame is visible (widens desktop layout)
  useEffect(() => {
    onPreviewVisible?.(phase === 2)
  }, [phase, onPreviewVisible])

  // Notify parent to keep transcript scrolled as steps appear
  useEffect(() => {
    onAdvance?.()
  }, [phase, rCount, pCount, bCount, onAdvance])

  // Full-screen overlay keyboard + focus management + scroll lock
  useEffect(() => {
    if (fullScreen) {
      wasFullScreen.current = true
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      closeBtnRef.current?.focus()
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setFullScreen(false)
      }
      window.addEventListener('keydown', onKey)
      return () => {
        document.body.style.overflow = prevOverflow
        window.removeEventListener('keydown', onKey)
      }
    } else if (wasFullScreen.current) {
      wasFullScreen.current = false
      openBtnRef.current?.focus()
    }
  }, [fullScreen])

  const skipCurrent = () => {
    if (phase === 0) setRCount(rTotal)
    else if (phase === 1) setPCount(pTotal)
    else if (phase === 2) setBCount(bTotal)
  }

  const goPlan = () => {
    setPhase(1)
    setPCount(1)
  }

  const goBuild = () => {
    setPhase(2)
    setBCount(0)
  }

  const toggleInsight = (id: string) => {
    setAppliedInsightIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const activitySteps: ActivityFeedStep[] = useMemo(
    () =>
      data.researchSteps.map((step, i) => {
        const isDone = i < rCount
        const isRunning = !isDone && i === rCount && !rDone
        const [agentName, agentRole] = copy.ag[step.agent]
        const state = isDone ? 'done' : isRunning ? 'running' : 'queued'
        const count =
          step.count === undefined
            ? undefined
            : isDone
              ? step.count
              : isRunning
                ? Math.max(1, Math.round(step.count * 0.6))
                : undefined
        return {
          id: step.id,
          label: isDone ? step.done : step.working,
          state,
          count,
          countLabel: count !== undefined ? step.countLabel : undefined,
          detail: `${agentName} · ${agentRole}`,
        }
      }),
    [data.researchSteps, rCount, rDone],
  )

  const tableColumns: DataTableColumn[] = useMemo(
    () => [
      { key: 'name', label: simCopy.tableCols.name },
      { key: 'rating', label: simCopy.tableCols.rating },
      { key: 'price', label: simCopy.tableCols.price, align: 'end' },
      { key: 'hours', label: simCopy.tableCols.hours },
    ],
    [],
  )

  const tableRows: DataTableRow[] = useMemo(
    () =>
      data.competitorMeta.map((comp) => ({
        id: comp.id,
        cells: {
          name: <StackCell primary={comp.name} secondary={comp.signature} />,
          rating: `${comp.rating.toFixed(1)} (${comp.reviews})`,
          price: comp.priceDisplay,
          hours: comp.hours,
        },
      })),
    [data.competitorMeta],
  )

  const scatterPoints: ScatterPlotPoint[] = useMemo(
    () =>
      data.competitorMeta.map((comp) => ({
        id: comp.id,
        label: comp.name,
        x: comp.price,
        y: comp.rating,
        detail: `${comp.signature} · ${comp.hours}`,
      })),
    [data.competitorMeta],
  )

  // StageTrack advances across phases: research (done) -> website (planning/running) -> orders (ready)
  const activeStageId: SimStageId =
    phase === 1
      ? pDone
        ? 'website'
        : 'research'
      : bDone
        ? 'orders'
        : 'website'

  const activeStageState =
    phase === 2 && !bDone ? 'running' : phase === 1 && !pDone ? 'done' : 'planning'

  // Bilingual preview inside WebsiteBuildFrame responds to frameLocale
  const frameSimCopy: SimCopy = frameLocale === 'ar' ? SIM_AR : SIM_EN
  const frameData = frameSimCopy.themes[theme]
  const frameBusinessName = useMemo(
    () => frameSimCopy.deriveBusinessName(owner, theme),
    [frameSimCopy, owner, theme],
  )

  const frameSections: WebsiteBuildSection[] = useMemo(
    () =>
      frameData.buildSections.map((section, index) => {
        const state = resolveSectionState(index, bCount)
        return {
          id: section.id,
          tag: section.tag,
          tagTone: section.tagTone,
          title: section.title,
          body: section.body,
          why: section.why,
          state,
          variant: section.variant,
          children:
            section.id === 'menu' && bDone ? (
              <div onClick={(e) => e.stopPropagation()}>
                <Storefront
                  theme={theme}
                  business={frameBusinessName}
                  owner={owner}
                  compact
                  locale={frameLocale}
                  mobile={device === 'mobile'}
                />
              </div>
            ) : undefined,
        }
      }),
    [frameData.buildSections, bCount, bDone, theme, frameBusinessName, owner, frameLocale, device],
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <ChatLog style={{ padding: 0, overflow: 'visible' }}>
        {/* PHASE A: RESEARCH */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PetraLine text={simCopy.researchIntro(owner, kind)} badge={simCopy.phaseBadges.research} />

          <ActivityFeed
            heading={simCopy.activityHeading}
            subtitle={simCopy.activitySubtitle(data.mapAreaLabel)}
            squadmate="machu"
            steps={activitySteps}
            locale={LOCALE}
          />

          {!rDone ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
              <Button variant="ghost" size="sm" pill onClick={skipCurrent}>
                {simCopy.skip}
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, animation: 'ti-in .35s ease-out' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: 10,
                }}
              >
                {data.stats.map((s) => (
                  <StatTile
                    key={s.label}
                    label={s.label}
                    value={s.value}
                    unit={s.unit}
                    foot={s.foot}
                    delta={s.delta}
                  />
                ))}
              </div>

              <Card title={data.mapTitle} subtitle={data.mapSubtitle}>
                <CompetitorMap
                  areaLabel={data.mapAreaLabel}
                  radius={data.mapRadius}
                  spot={{ position: { x: 50, y: 50 }, label: data.mapSpotLabel }}
                  places={data.mapPlaces}
                  selectedId={selectedPlaceId}
                  onSelectedChange={(id) => {
                    if (id) setSelectedPlaceId(id)
                  }}
                  locale={LOCALE}
                />
              </Card>

              <Card title={simCopy.tableTitle} subtitle={simCopy.tableSubtitle}>
                <div style={{ overflowX: 'auto' }}>
                  <DataTable
                    caption={simCopy.tableCaption}
                    columns={tableColumns}
                    rows={tableRows}
                    selectedId={selectedPlaceId ?? undefined}
                    onRowSelect={setSelectedPlaceId}
                  />
                </div>
              </Card>

              <Card title={data.barsTitle} subtitle={data.barsSubtitle}>
                <Bars
                  rows={data.competitors}
                  style="ranked"
                  caption={data.barsCaption}
                  target={data.barsTarget}
                  locale={LOCALE}
                />
              </Card>

              <Card title={data.scatterTitle} subtitle={data.scatterSubtitle}>
                <ScatterPlot
                  points={scatterPoints}
                  xLabel={simCopy.scatterXLabel}
                  yLabel={simCopy.scatterYLabel}
                  xDomain={data.scatterXDomain}
                  yDomain={[3.8, 5.0]}
                  formatX={formatScatterPrice}
                  formatY={formatScatterRating}
                  highlight={data.scatterTarget}
                  selectedId={selectedPlaceId}
                  onSelectedChange={(id) => {
                    if (id) setSelectedPlaceId(id)
                  }}
                  label={data.scatterTitle}
                  locale={LOCALE}
                />
              </Card>

              <Card title={data.hoursTitle} subtitle={data.hoursSubtitle}>
                <HoursGrid
                  caption={data.hoursCaption}
                  startHour={data.hoursStart}
                  endHour={data.hoursEnd}
                  rows={data.hoursRows}
                  highlightedRowId="your-spot"
                  gap={data.hoursGap}
                  locale={LOCALE}
                />
              </Card>

              <Card title={simCopy.reviewThemesTitle} subtitle={data.reviewThemesSubtitle}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 18,
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#414141' }}>
                      {simCopy.reviewPraiseHeading}
                    </h3>
                    <Bars rows={data.reviewPraise} locale={LOCALE} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#414141' }}>
                      {simCopy.reviewComplaintsHeading}
                    </h3>
                    <Bars rows={data.reviewComplaints} locale={LOCALE} />
                  </div>
                </div>
              </Card>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#0d0d0d' }}>
                    {simCopy.insightsTitle}
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 400, color: '#5d5d5d' }}>
                    {simCopy.insightsSubtitle}
                  </p>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 10,
                  }}
                >
                  {insightsList.map((insight) => (
                    <InsightCard
                      key={insight.id}
                      title={insight.title}
                      finding={insight.finding}
                      metric={insight.metric}
                      squadmate={insight.squadmate}
                      actionLabel={simCopy.insightActionLabel}
                      appliedLabel={simCopy.insightAppliedLabel}
                      applied={appliedInsightIds.includes(insight.id)}
                      onAppliedChange={() => toggleInsight(insight.id)}
                      locale={LOCALE}
                    />
                  ))}
                </div>
              </div>

              {phase === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 2 }}>
                  <Button variant="solid" size="md" pill onClick={goPlan}>
                    {simCopy.continueToPlan}
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* PHASE B: LAUNCH PLAN */}
        {phase >= 1 ? (
          <section
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              borderTop: '1px solid rgba(13,13,13,.06)',
              paddingTop: 20,
            }}
          >
            <PetraLine text={simCopy.planIntro(businessName)} badge={simCopy.phaseBadges.plan} />

            <StageTrack
              title={simCopy.stageTrackTitle}
              ownerTag={simCopy.stageOwnerTags[activeStageId]}
              stages={simCopy.stages}
              activeStageId={activeStageId}
              activeState={activeStageState}
              locale={LOCALE}
            />

            <Card title={simCopy.planDetailsTitle} variant="inset">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.plan.slice(0, Math.min(pCount, data.plan.length)).map((item) => {
                  const [agentName] = copy.ag[item.agent]
                  return (
                    <div
                      key={item.week}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        animation: 'ti-in .3s ease-out',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <Badge tone="info">{item.week}</Badge>
                          <strong style={{ fontSize: 14, fontWeight: 600, color: '#0d0d0d' }}>{item.title}</strong>
                        </div>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, color: '#5d5d5d' }}>
                          <AgentGlyph id={item.agent} size={20} />
                          {agentName}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#414141' }}>{item.desc}</p>
                    </div>
                  )
                })}
              </div>
            </Card>

            {!pDone ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <ChatWorking label={simCopy.workingPlan} locale={LOCALE} />
                <Button variant="ghost" size="sm" pill onClick={skipCurrent}>
                  {simCopy.skip}
                </Button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, animation: 'ti-in .35s ease-out' }}>
                <div
                  style={{
                    fontSize: 14,
                    lineHeight: '20px',
                    color: '#414141',
                    background: '#f7f7f6',
                    borderRadius: 12,
                    padding: '10px 14px',
                  }}
                >
                  {copy.modeLine[mode]}
                </div>
                {phase === 1 ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Button variant="solid" size="md" pill onClick={goBuild}>
                      {simCopy.continueToBuild}
                    </Button>
                  </div>
                ) : null}
              </div>
            )}
          </section>
        ) : null}

        {/* PHASE C: BUILD THE WEBSITE */}
        {phase >= 2 ? (
          <section
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              borderTop: '1px solid rgba(13,13,13,.06)',
              paddingTop: 20,
            }}
          >
            <PetraLine text={simCopy.buildIntro(businessName)} badge={simCopy.phaseBadges.build} />

            <WebsiteBuildFrame
              address={previewUrl}
              status={bDone ? 'ready' : 'building'}
              agent="angkor"
              device={device}
              onDeviceChange={setDevice}
              frameLocale={frameLocale}
              onFrameLocaleChange={setFrameLocale}
              selectedSectionId={selectedSectionId}
              onSelectedSectionChange={setSelectedSectionId}
              sections={frameSections}
              locale={LOCALE}
            />

            {!bDone ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <ChatWorking label={simCopy.workingBuild} locale={LOCALE} />
                <Button variant="ghost" size="sm" pill onClick={skipCurrent}>
                  {simCopy.skip}
                </Button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22, animation: 'ti-in .35s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <Badge tone="success">{simCopy.previewReady(businessName)}</Badge>
                  <Button
                    ref={openBtnRef}
                    variant="outline"
                    size="sm"
                    pill
                    onClick={() => setFullScreen(true)}
                  >
                    {simCopy.openFullScreen}
                  </Button>
                </div>

                {/* Final squad screen appended after the website */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                    borderTop: '1px solid rgba(13,13,13,.06)',
                    paddingTop: 20,
                  }}
                >
                  <div
                    style={{
                      fontSize: 'clamp(20px,2.2vw,26px)',
                      lineHeight: 1.3,
                      fontWeight: 600,
                      color: '#0d0d0d',
                    }}
                  >
                    {simCopy.finalHeading(owner)}
                  </div>
                  <TeamPanel
                    team={team}
                    copy={copy}
                    modeLine={copy.modeLine[mode] ?? ''}
                    onRestart={onRestart}
                  />
                </div>
              </div>
            )}
          </section>
        ) : null}
      </ChatLog>

      {/* Full-viewport Storefront overlay */}
      {fullScreen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={frameBusinessName}
          dir={DIR}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              flex: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 18px',
              background: '#f5f5f4',
              borderBottom: '1px solid rgba(13,13,13,.08)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <Badge tone="success">{simCopy.previewReady(businessName)}</Badge>
              <span
                dir="ltr"
                style={{
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 12,
                  color: '#5d5d5d',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {previewUrl}
              </span>
            </div>
            <Button ref={closeBtnRef} variant="solid" size="sm" pill onClick={() => setFullScreen(false)}>
              {simCopy.closeFullScreen}
            </Button>
          </div>
          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            <Storefront
              theme={theme}
              business={frameBusinessName}
              owner={owner}
              compact={false}
              locale={frameLocale}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
