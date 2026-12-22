// Scripted, deterministic launch simulation shown after the final interview answer.
// Uses @tensquads/ui/react components and the Storefront preview. No network/AI calls.
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityFeed,
  Badge,
  Bars,
  Button,
  Card,
  ChatWorking,
  CompetitorMap,
  DataTable,
  HoursGrid,
  InsightCard,
  ScatterPlot,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  StackCell,
  StageTrack,
  StatTile,
  WebsiteBuildFrame,
  type ActivityFeedStep,
  type DataTableColumn,
  type DataTableRow,
  type DataTableSort,
  type ScatterPlotPoint,
  type SearchActivityFinding,
  type SearchActivitySource,
  type WebsiteBuildDevice,
  type WebsiteBuildSection,
  type WebsiteBuildSectionState,
} from '@tensquads/ui/react'
import { Squadmate } from '@tensquads/ui/squadmates'
import { LOCALE, type Locale } from '../../lib/locale'
import { Storefront, themeFor, type StorefrontTheme } from '../storefront/Storefront'
import { copy, type AgentId, type AnswerMap, type ModeId } from './data'
import { useStudio, type Stage } from './Studio'
import { formatPrice } from '../storefront/data'
import type { Receipt } from '../storefront/types'
import { SIM_AR } from './sim.ar'
import { SIM_EN, type SimCopy, type SimStageId } from './sim.en'
import type { LaunchRailSnapshot, MarketRailSnapshot, WebsiteRailSnapshot } from './BuildRail'
import { useFindingTravel } from './finding-travel'
import { transitionStage } from './stage-transition'

const simCopy: SimCopy = LOCALE === 'ar' ? SIM_AR : SIM_EN

const STEP_MS = {
  research: 950,
  plan: 780,
  build: 720,
} as const

const MARKET_SOURCES: Record<'en' | 'ar', ReadonlyArray<readonly [string, string]>> = {
  en: [
    ['Maps', 'Listings'],
    ['Reviews', 'Blogs'],
    ['Menus', 'Delivery'],
    ['Websites', 'Social'],
  ],
  ar: [
    ['الخرائط', 'الأدلة'],
    ['المراجعات', 'المدونات'],
    ['القوائم', 'التوصيل'],
    ['المواقع', 'المنشورات'],
  ],
}

export interface SimulationSnapshot {
  readonly businessName: string
  readonly market: MarketRailSnapshot
  readonly website: WebsiteRailSnapshot
  readonly launch: LaunchRailSnapshot
}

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
    const formatted = new Intl.NumberFormat('ar-EG-u-nu-arab', {
      maximumFractionDigits: Number.isInteger(value) ? 0 : 1,
    }).format(value)
    return `${formatted} ر.س`
  }
  return `$${value.toFixed(2)}`
}

function formatScatterRating(value: number): string {
  if (LOCALE === 'ar') {
    return new Intl.NumberFormat('ar-EG-u-nu-arab', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value)
  }
  return value.toFixed(1)
}

function formatNum(n: number): string {
  return new Intl.NumberFormat(LOCALE === 'ar' ? 'ar-EG-u-nu-arab' : 'en-US').format(n)
}

function AgentGlyph({ id, size = 24 }: { id: AgentId; size?: number }) {
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', flex: 'none' }}>
      <Squadmate agent={id} state="idle" size={size} locale={SQUAD_LOCALE} />
    </span>
  )
}

const ar = LOCALE === 'ar'

type MarketReportTab = 'overview' | 'pricing' | 'reviews'

const REPORT_TABS: ReadonlyArray<{ id: MarketReportTab; label: string }> = ar
  ? [
      { id: 'overview', label: 'نظرة عامة' },
      { id: 'pricing', label: 'الأسعار والساعات' },
      { id: 'reviews', label: 'المراجعات والفرص' },
    ]
  : [
      { id: 'overview', label: 'Overview' },
      { id: 'pricing', label: 'Pricing & hours' },
      { id: 'reviews', label: 'Reviews & gaps' },
    ]

export function Simulation({
  answers,
  stage,
  navigate,
  onSnapshot,
}: {
  answers: AnswerMap
  stage: Stage
  navigate: (stage: Stage) => void
  onSnapshot?: (snapshot: SimulationSnapshot) => void
}) {
  const studio = useStudio()
  const fallbackRef = useRef<HTMLDivElement>(null)
  const shellRef = studio?.shellRef ?? fallbackRef

  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [closed, setClosed] = useState(false)
  const [phone, setPhone] = useState(false)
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

  // Number of revealed items in each phase
  const [rCount, setRCount] = useState(0)
  const [pCount, setPCount] = useState(1)
  const [bCount, setBCount] = useState(0)

  // Research map, table, and scatter plot shared host-controlled selection
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(() => data.mapPlaces[0]?.id ?? null)
  const [sort, setSort] = useState<DataTableSort | null>(null)
  // Selected InsightCard gap ids
  const [appliedInsightIds, setAppliedInsightIds] = useState<string[]>([])
  // Completed Market report tab switcher
  const [reportTab, setReportTab] = useState<MarketReportTab>('overview')

  // WebsiteBuildFrame controls
  const [device, setDevice] = useState<WebsiteBuildDevice>('desktop')
  const [frameLocale, setFrameLocale] = useState<Locale>(LOCALE)
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)

  useEffect(() => {
    setSelectedPlaceId(data.mapPlaces[0]?.id ?? null)
    setAppliedInsightIds([])
    setSort(null)
    setReportTab('overview')
  }, [data.mapPlaces])

  const changeReportTab = (next: MarketReportTab) => {
    if (next === reportTab) return
    setReportTab(next)
    const work = studio?.workRef?.current
    if (work && work.scrollTop > 0) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      work.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    }
  }

  const rTotal = data.researchSteps.length + 1 // steps + completed report
  const pTotal = data.plan.length + 1 // 4 weeks + mode line
  const bTotal = data.buildSections.length // 4 sections animated queued -> building -> done

  const rDone = rCount >= rTotal
  const pDone = pCount >= pTotal
  const bDone = bCount >= bTotal

  // Phase 0 progressive reveal (last step transitions smoothly into report)
  useEffect(() => {
    if (stage !== 'market' || rDone) return
    const id = setTimeout(() => {
      if (rCount + 1 >= rTotal) {
        transitionStage(shellRef.current, 'report', () => setRCount(rTotal))
      } else {
        setRCount((n) => Math.min(rTotal, n + 1))
      }
    }, STEP_MS.research)
    return () => clearTimeout(id)
  }, [stage, rCount, rDone, rTotal, shellRef])

  // Phase 1 progressive reveal
  useEffect(() => {
    if (stage !== 'launch' || pDone) return
    const id = setTimeout(() => setPCount((n) => Math.min(pTotal, n + 1)), STEP_MS.plan)
    return () => clearTimeout(id)
  }, [stage, pCount, pDone, pTotal])

  // Phase 2 progressive reveal
  useEffect(() => {
    if (stage !== 'website' || bDone) return
    const id = setTimeout(() => setBCount((n) => Math.min(bTotal, n + 1)), STEP_MS.build)
    return () => clearTimeout(id)
  }, [stage, bCount, bDone, bTotal])

  const skipCurrent = () => {
    if (stage === 'market') {
      transitionStage(shellRef.current, 'report', () => setRCount(rTotal))
    } else if (stage === 'launch') {
      setPCount(pTotal)
    } else if (stage === 'website') {
      setBCount(bTotal)
    }
  }

  const toggleInsight = (id: string) => {
    setAppliedInsightIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const statsLanded = useMemo(
    () => data.stats.map((_, index) => rDone || index < rCount),
    [data.stats, rCount, rDone],
  )

  const travel = useFindingTravel(shellRef, stage === 'market' && !rDone, statsLanded)

  const searchSnapshot: MarketRailSnapshot = useMemo(() => {
    const sourcePairs = MARKET_SOURCES[ar ? 'ar' : 'en']
    const sources: SearchActivitySource[] = []
    data.researchSteps.forEach((step, stepIndex) => {
      const pair = sourcePairs[stepIndex] ?? sourcePairs[0]
      const isDone = rDone || stepIndex < rCount
      const isReading = !isDone && stepIndex === rCount
      const state = isDone ? 'done' : isReading ? 'reading' : 'queued'
      pair.forEach((label, idx) => {
        sources.push({ id: `${step.id}-src-${idx}`, label, state })
      })
    })

    const findings: SearchActivityFinding[] = data.researchSteps
      .slice(0, rDone ? data.researchSteps.length : Math.min(rCount, data.researchSteps.length))
      .map((step) => ({
        id: step.id,
        label:
          step.count !== undefined && step.countLabel
            ? `${formatNum(step.count)} ${step.countLabel}`
            : step.done,
      }))

    const activeStep = data.researchSteps[Math.min(rCount, data.researchSteps.length - 1)]
    const doneSources = sources.filter((s) => s.state === 'done').length
    const query = activeStep ? (rDone ? data.mapAreaLabel : activeStep.working) : data.mapAreaLabel
    const sceneStatus = rDone
      ? appliedInsightIds.length > 0
        ? ar
          ? `${formatNum(findings.length)} نتائج جاهزة · ${formatNum(appliedInsightIds.length)} فرص مفعّلة`
          : `${findings.length} findings ready · ${appliedInsightIds.length} gaps applied`
        : ar
          ? `التقرير جاهز · ${formatNum(findings.length)} نتائج`
          : `Report ready · ${findings.length} findings`
      : ar
        ? `قراءة ${formatNum(doneSources)} من ${formatNum(sources.length)} مصادر`
        : `Read ${doneSources} of ${sources.length} sources`

    const summaryFindings = findings
      .slice(0, 2)
      .map((f) => f.label)
      .join(ar ? '، ' : ' · ')

    return {
      query,
      rCount,
      rTotal,
      rDone,
      sources,
      sourceCount: doneSources || (rDone ? sources.length : Math.min(sources.length, rCount * 2 + 1)),
      findings,
      sceneStatus,
      appliedCount: appliedInsightIds.length,
      summaryFindings,
    }
  }, [data.researchSteps, data.mapAreaLabel, rCount, rTotal, rDone, appliedInsightIds.length])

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
      { key: 'rating', label: simCopy.tableCols.rating, sortable: true },
      { key: 'price', label: simCopy.tableCols.price, align: 'end', sortable: true },
      { key: 'hours', label: simCopy.tableCols.hours },
    ],
    [],
  )

  const sortedCompetitors = useMemo(() => {
    const list = [...data.competitorMeta]
    if (!sort) return list
    const dir = sort.direction === 'asc' ? 1 : -1
    list.sort((a, b) => {
      if (sort.key === 'rating') return (a.rating - b.rating) * dir
      if (sort.key === 'price') return (a.price - b.price) * dir
      return 0
    })
    return list
  }, [data.competitorMeta, sort])

  const tableRows: DataTableRow[] = useMemo(
    () =>
      sortedCompetitors.map((comp) => ({
        id: comp.id,
        cells: {
          name: <StackCell primary={comp.name} secondary={comp.signature} />,
          rating: `${formatScatterRating(comp.rating)} (${formatNum(comp.reviews)})`,
          price: comp.priceDisplay,
          hours: comp.hours,
        },
      })),
    [sortedCompetitors],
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

  const activeStageId: SimStageId = 'launch'
  const activeStageState = pDone ? 'done' : 'running'
  // Bilingual preview inside WebsiteBuildFrame responds to frameLocale
  const frameSimCopy: SimCopy = frameLocale === 'ar' ? SIM_AR : SIM_EN
  const frameData = frameSimCopy.themes[theme]
  const frameBusinessName = useMemo(() => frameSimCopy.deriveBusinessName(owner, theme), [frameSimCopy, owner, theme])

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

  const websiteSnapshot: WebsiteRailSnapshot = useMemo(
    () => ({
      address: previewUrl,
      bCount,
      bTotal,
      bDone,
      sections: frameSections.map((s) => ({ id: s.id, title: s.title, tag: s.tag, state: s.state })),
    }),
    [previewUrl, bCount, bTotal, bDone, frameSections],
  )

  const launchSnapshot: LaunchRailSnapshot = useMemo(
    () => ({ pCount, pTotal, pDone, receipt, closed }),
    [pCount, pTotal, pDone, receipt, closed],
  )

  useEffect(() => {
    onSnapshot?.({
      businessName,
      market: searchSnapshot,
      website: websiteSnapshot,
      launch: launchSnapshot,
    })
  }, [onSnapshot, businessName, searchSnapshot, websiteSnapshot, launchSnapshot])

  const goStage = (next: Stage) => {
    if (studio?.goToStage) studio.goToStage(next)
    else navigate(next)
  }

  if (stage === 'menu')
    return (
      <div className="studio-menu" data-phone={phone}>
        <div className="studio-devices">
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>
            {ar ? 'سطح المكتب' : 'Desktop'}
          </button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>
            {ar ? 'الهاتف' : 'Phone'}
          </button>
        </div>
        <Storefront
          theme={theme}
          business={businessName}
          owner={owner}
          mobile={phone}
          onConfirm={(order) => {
            setReceipt(order)
            setClosed(false)
            goStage('launch')
          }}
        />
      </div>
    )

  if (stage === 'market')
    return (
      <div className="studio-page">
        <section className="studio-market">
          <div className="studio-research-stats" data-st-morph="stats">
            {data.stats.map((s, index) => {
              const revealed = statsLanded[index] && !travel.held.has(index)
              const arrived = travel.arrived.has(index)
              return (
                <div key={s.label} data-arrived={arrived ? '' : undefined} data-landed={revealed ? 'true' : 'false'}>
                  <StatTile
                    label={s.label}
                    value={revealed ? s.value : '—'}
                    unit={revealed ? s.unit : undefined}
                    foot={s.foot}
                    delta={revealed ? s.delta : undefined}
                    aria-live="off"
                  />
                </div>
              )
            })}
          </div>

          {!rDone ? (
            <>
              <div data-st-morph="feed">
                <ActivityFeed
                  heading={simCopy.activityHeading}
                  subtitle={simCopy.activitySubtitle(data.mapAreaLabel)}
                  squadmate="machu"
                  steps={activitySteps}
                  locale={LOCALE}
                />
              </div>
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}
              >
                <Button variant="ghost" size="sm" pill onClick={skipCurrent}>
                  {simCopy.skip}
                </Button>
              </div>
            </>
          ) : (
            <div className="studio-report">
              <div className="studio-report-bar">
                <SegmentedControl
                  value={reportTab}
                  aria-label={ar ? 'أقسام تقرير السوق' : 'Market report views'}
                  className="studio-report-tabs"
                  onValueChange={(next) => {
                    if (next === 'overview' || next === 'pricing' || next === 'reviews') {
                      changeReportTab(next)
                    }
                  }}
                >
                  <SegmentedControlIndicator />
                  {REPORT_TABS.map((tab) => (
                    <SegmentedControlItem key={tab.id} value={tab.id}>
                      <span>{tab.label}</span>
                      {tab.id === 'reviews' && appliedInsightIds.length > 0 && (
                        <span className="studio-report-tab-badge" aria-label={ar ? `${formatNum(appliedInsightIds.length)} مفعّلة` : `${appliedInsightIds.length} applied`}>
                          {formatNum(appliedInsightIds.length)}
                        </span>
                      )}
                    </SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </div>

              <div key={reportTab} className="studio-report-panel" data-tab={reportTab}>
                {reportTab === 'overview' && (
                  <>
                    <div className="studio-report-grid studio-report-grid--overview">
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
                            sort={sort}
                            onSortChange={setSort}
                          />
                        </div>
                      </Card>
                    </div>

                    <div className="studio-report-foot">
                      <Button variant="ghost" size="sm" pill onClick={() => changeReportTab('pricing')}>
                        {ar ? 'استكشف الأسعار والساعات ←' : 'Explore pricing & hours →'}
                      </Button>
                      <Button variant="solid" size="sm" pill onClick={() => goStage('website')}>
                        {simCopy.continueToBuild}
                      </Button>
                    </div>
                  </>
                )}

                {reportTab === 'pricing' && (
                  <>
                    <div className="studio-report-grid studio-report-grid--pricing">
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
                    </div>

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
                  </>
                )}

                {reportTab === 'reviews' && (
                  <>
                    <Card title={simCopy.reviewThemesTitle} subtitle={data.reviewThemesSubtitle}>
                      <div className="studio-review-grid">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <h3 className="studio-review-heading">{simCopy.reviewPraiseHeading}</h3>
                          <Bars rows={data.reviewPraise} locale={LOCALE} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <h3 className="studio-review-heading">{simCopy.reviewComplaintsHeading}</h3>
                          <Bars rows={data.reviewComplaints} locale={LOCALE} />
                        </div>
                      </div>
                    </Card>

                    <div className="studio-insights-block">
                      <div className="studio-insights-head">
                        <h2>{simCopy.insightsTitle}</h2>
                        <p>{simCopy.insightsSubtitle}</p>
                      </div>
                      <div className="studio-insights-grid">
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

                    <div className="studio-report-foot">
                      <Button variant="solid" size="md" pill onClick={() => goStage('website')}>
                        {simCopy.continueToBuild}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    )

  if (stage === 'launch')
    return (
      <div className="studio-page">
        {!closed && (
          <section className="studio-receipt">
            <header>
              <strong>
                {ar ? 'تم تأكيد الطلب' : 'Order confirmed'} #{formatNum(receipt?.number ?? 42)}
              </strong>
              <button type="button" onClick={() => setClosed(true)}>
                {ar ? 'إغلاق' : 'Close'}
              </button>
            </header>
            <p>{ar ? 'الاستلام خلال ١٢ دقيقة · فرع العليا' : 'Estimated pickup in 12 minutes · Olaya counter'}</p>
            {receipt ? (
              <>
                {receipt.items.map((item) => (
                  <div key={item.configKey}>
                    {formatNum(item.quantity)} × {item.title}
                  </div>
                ))}
                <strong>{formatPrice(receipt.total, LOCALE)}</strong>
              </>
            ) : (
              businessName
            )}
          </section>
        )}
        <section style={{ display: 'grid', gap: 14, gridTemplateColumns: 'minmax(0,1fr)' }}>
          <StageTrack
            title={simCopy.stageTrackTitle}
            ownerTag={simCopy.stageOwnerTags[activeStageId]}
            stages={simCopy.stages}
            activeStageId={activeStageId}
            activeState={activeStageState}
            locale={LOCALE}
          />

          <Card title={simCopy.planDetailsTitle} variant="inset">
            <div className="studio-plan-grid">
              {data.plan.slice(0, Math.min(pCount, data.plan.length)).map((item) => {
                const [agentName] = copy.ag[item.agent]
                return (
                  <div key={item.week} className="studio-plan-item">
                    <div className="studio-plan-item__head">
                      <div className="studio-plan-item__title">
                        <Badge tone="info">{item.week}</Badge>
                        <strong>{item.title}</strong>
                      </div>
                      <span className="studio-plan-item__agent">
                        <AgentGlyph id={item.agent} size={18} />
                        {agentName}
                      </span>
                    </div>
                    <p>{item.desc}</p>
                  </div>
                )
              })}
            </div>
          </Card>

          {!pDone ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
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
            </div>
          )}
        </section>
      </div>
    )

  return (
    <div className="studio-page">
      <WebsiteBuildFrame
        address={previewUrl}
        labels={{ mobile: ar ? 'الهاتف' : 'Phone' }}
        status={bDone ? 'ready' : 'building'}
        agent="angkor"
        showSteps={false}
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
        <div
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}
        >
          <ChatWorking label={simCopy.workingBuild} locale={LOCALE} />
          <Button variant="ghost" size="sm" pill onClick={skipCurrent}>
            {simCopy.skip}
          </Button>
        </div>
      ) : (
        <Button onClick={() => goStage('menu')}>{ar ? 'جرّب القائمة' : 'Try the menu'}</Button>
      )}
    </div>
  )
}
