import { memo, type ComponentProps, type ReactNode } from 'react'
import {
  BuildStatus,
  SearchActivity,
  SiteBuildMap,
  type BuildStatusStage,
  type SearchActivityFinding,
  type SearchActivitySource,
  type SiteBuildMapSection,
  type SiteBuildMapSectionKind,
} from '@tensquads/ui/react'
import { LOCALE } from '../../lib/locale'
import { copy, STEP_KEYS, type AnswerMap } from './data'
import type { Stage } from './Studio'
import { formatPrice } from '../storefront/data'
import type { Receipt } from '../storefront/types'

const ar = LOCALE === 'ar'
const STAGE_ORDER: readonly Stage[] = ['idea', 'market', 'website', 'menu', 'launch']
const STAGE_AGENTS = {
  idea: 'petra',
  market: 'machu',
  website: 'angkor',
  menu: 'pisa',
  launch: 'rio',
} as const
const STAGE_LABELS: Record<Stage, string> = ar
  ? { idea: 'الفكرة', market: 'السوق', website: 'الموقع', menu: 'القائمة', launch: 'الإطلاق' }
  : { idea: 'Idea', market: 'Market', website: 'Website', menu: 'Menu', launch: 'Launch' }

const BRIEF_FIELDS: ReadonlyArray<{ key: (typeof STEP_KEYS)[number]; label: string }> = ar
  ? [
      { key: 'name', label: 'المالك' },
      { key: 'kind', label: 'المرحلة' },
      { key: 'what', label: 'الفكرة' },
      { key: 'pains', label: 'التركيز الأسبوعي' },
      { key: 'mode', label: 'الاستقلالية' },
    ]
  : [
      { key: 'name', label: 'Owner' },
      { key: 'kind', label: 'Stage' },
      { key: 'what', label: 'Concept' },
      { key: 'pains', label: 'Weekly focus' },
      { key: 'mode', label: 'Autonomy' },
    ]

const SITE_KINDS: Record<string, SiteBuildMapSectionKind> = {
  hero: 'hero',
  menu: 'grid',
  orders: 'row',
  hours: 'map',
}

function formatNum(n: number): string {
  return new Intl.NumberFormat(ar ? 'ar-EG-u-nu-arab' : 'en-US').format(n)
}

export interface MarketRailSnapshot {
  readonly query: string
  readonly rCount: number
  readonly rTotal: number
  readonly rDone: boolean
  readonly sources: readonly SearchActivitySource[]
  readonly sourceCount: number
  readonly findings: readonly SearchActivityFinding[]
  readonly sceneStatus: string
  readonly appliedCount: number
  readonly summaryFindings: string
}

export interface WebsiteRailSnapshot {
  readonly address: string
  readonly bCount: number
  readonly bTotal: number
  readonly bDone: boolean
  readonly sections: ReadonlyArray<{ id: string; title: string; tag: string; state: 'queued' | 'building' | 'done' }>
}

export interface LaunchRailSnapshot {
  readonly pCount: number
  readonly pTotal: number
  readonly pDone: boolean
  readonly receipt: Receipt | null
  readonly closed: boolean
}

export interface BuildRailInput {
  readonly stage: Stage
  readonly answers: AnswerMap
  readonly answerLabels: Readonly<Partial<Record<(typeof STEP_KEYS)[number], string>>>
  readonly businessName: string
  readonly market: MarketRailSnapshot
  readonly website: WebsiteRailSnapshot
  readonly launch: LaunchRailSnapshot
}

export interface BuildRailModel {
  readonly heading: string
  readonly stages: BuildStatusStage[]
  readonly title: string
  readonly status: string
  readonly progress: number
  readonly stepText: string
  readonly stripName: string
}

export function buildRailModel(input: BuildRailInput): BuildRailModel {
  const { stage, answers, answerLabels, market, website, launch } = input
  const activeIndex = STAGE_ORDER.indexOf(stage)
  const answeredCount = STEP_KEYS.filter((k) => {
    const v = answers[k]
    return Array.isArray(v) ? v.length > 0 : Boolean(v && v.trim())
  }).length
  const separator = ar ? '، ' : ' · '
  const ideaAnswers = STEP_KEYS.map((k) => answerLabels[k]).filter((v): v is string => Boolean(v && v.trim()))
  const allDone = stage === 'launch' && launch.pDone

  const doneDetail: Record<Stage, string> = {
    idea: ideaAnswers.length ? ideaAnswers.slice(0, 3).join(separator) : input.businessName,
    market:
      market.summaryFindings ||
      (market.appliedCount > 0
        ? ar
          ? `${formatNum(market.appliedCount)} فرص مفعّلة`
          : `${formatNum(market.appliedCount)} gaps applied`
        : ar
          ? 'التقرير جاهز'
          : 'Report ready'),
    website: ar
      ? `${formatNum(website.sections.length)} أقسام · ${website.address}`
      : `${formatNum(website.sections.length)} sections · ${website.address}`,
    menu: ar ? 'جاهزة للطلب الصوتي واللمسي' : 'Voice & tap ordering ready',
    launch: ar ? 'خطة الأسابيع الأربعة جاهزة' : '4-week rollout ready',
  }

  const nextDetail: Record<Stage, string> = {
    idea: doneDetail.idea,
    market: ar ? `${copy.ag.machu[0]} · بحث المنافسين` : `${copy.ag.machu[0]} · Competitor check`,
    website: ar ? `${copy.ag.angkor[0]} · بناء الصفحة` : `${copy.ag.angkor[0]} · Page build`,
    menu: ar ? `${copy.ag.pisa[0]} · قائمة الطلبات` : `${copy.ag.pisa[0]} · Order menu`,
    launch: ar ? `${copy.ag.rio[0]} · خطة الإطلاق` : `${copy.ag.rio[0]} · Launch rollout`,
  }

  const stages: BuildStatusStage[] = STAGE_ORDER.map((id, index) => {
    const state = allDone || index < activeIndex ? 'done' : index === activeIndex ? 'running' : 'queued'
    return {
      id,
      label: STAGE_LABELS[id],
      state,
      agent: STAGE_AGENTS[id],
      detail: state === 'queued' ? nextDetail[id] : doneDetail[id],
    }
  })

  let title = ''
  let status = ''
  let progress = 1

  if (stage === 'idea') {
    const done = answeredCount >= STEP_KEYS.length
    title = ar
      ? done
        ? 'بترا جهّزت ملخصك'
        : 'بترا تكتب ملخصك'
      : done
        ? 'Petra has your brief'
        : 'Petra is writing your brief'
    status = ar
      ? done
        ? `${formatNum(STEP_KEYS.length)} من ${formatNum(STEP_KEYS.length)} إجابات · جاهز لدراسة السوق`
        : `${formatNum(answeredCount)} من ${formatNum(STEP_KEYS.length)} إجابات`
      : done
        ? `${answeredCount} of ${STEP_KEYS.length} answers · ready for market research`
        : `${answeredCount} of ${STEP_KEYS.length} answers`
    progress = answeredCount / STEP_KEYS.length
  } else if (stage === 'market') {
    title = ar
      ? market.rDone
        ? 'ماتشو أنهى دراسة السوق'
        : 'ماتشو يدرس السوق'
      : market.rDone
        ? 'Machu finished the market check'
        : 'Machu is researching your market'
    status = market.sceneStatus
    progress = market.rTotal > 0 ? Math.min(1, market.rCount / market.rTotal) : 0
  } else if (stage === 'website') {
    title = ar
      ? website.bDone
        ? 'أنغكور أنهى بناء الموقع'
        : 'أنغكور يبني موقعك'
      : website.bDone
        ? 'Angkor finished your site'
        : 'Angkor is building your site'
    const doneSections = website.sections.filter((s) => s.state === 'done').length
    status = ar
      ? website.bDone
        ? `${formatNum(website.sections.length)} أقسام جاهزة للمعاينة`
        : `${formatNum(doneSections)} من ${formatNum(website.sections.length)} أقسام جاهزة`
      : website.bDone
        ? `${website.sections.length} sections ready to preview`
        : `${doneSections} of ${website.sections.length} sections built`
    progress = website.bTotal > 0 ? Math.min(1, website.bCount / website.bTotal) : 0
  } else if (stage === 'menu') {
    title = ar ? 'قائمة بيزا جاهزة للتجربة' : 'Pisa’s menu is ready'
    status = ar ? 'جرّب الطلب باللمس أو الصوت' : 'Try tap or voice ordering'
    progress = 1
  } else if (launch.pDone) {
    title = ar ? 'ريو جهّز خطة الإطلاق' : 'Rio’s launch plan is ready'
    status = launch.receipt
      ? ar
        ? `الطلب #${formatNum(launch.receipt.number)} · ${formatPrice(launch.receipt.total, LOCALE)}`
        : `Order #${launch.receipt.number} · ${formatPrice(launch.receipt.total, LOCALE)}`
      : ar
        ? 'جاهز للمراجعة والنشر'
        : 'Ready to review and launch'
    progress = 1
  } else {
    title = ar ? 'ريو يرتّب خطة الإطلاق' : 'Rio is staging your rollout'
    status = ar
      ? `${formatNum(Math.min(launch.pCount, Math.max(0, launch.pTotal - 1)))} من ${formatNum(Math.max(1, launch.pTotal - 1))} أسابيع`
      : `Week ${Math.min(launch.pCount, Math.max(1, launch.pTotal - 1))} of ${Math.max(1, launch.pTotal - 1)}`
    progress = launch.pTotal > 0 ? Math.min(1, launch.pCount / launch.pTotal) : 0
  }

  const stepNum = allDone ? STAGE_ORDER.length : Math.max(1, activeIndex + 1)
  const stepText = ar
    ? `الخطوة ${formatNum(stepNum)} من ${formatNum(STAGE_ORDER.length)}`
    : `Step ${stepNum} of ${STAGE_ORDER.length}`
  const heading = ar ? 'حالة البناء' : 'Build status'
  const stripName = [heading, stepText, title].join(separator)

  return { heading, stages, title, status, progress, stepText, stripName }
}

export function BriefSheet({
  answerLabels,
}: {
  readonly answerLabels: Readonly<Partial<Record<(typeof STEP_KEYS)[number], string>>>
}) {
  const waitingIndex = BRIEF_FIELDS.findIndex((f) => !answerLabels[f.key])
  const waitingLabel = ar ? 'بانتظار إجابتك' : 'Waiting for your answer'
  return (
    <dl className="studio-brief-sheet">
      {BRIEF_FIELDS.map((field, index) => {
        const value = answerLabels[field.key] ?? null
        const state = value ? 'filled' : index === waitingIndex ? 'waiting' : 'empty'
        return (
          <div key={field.key} className="studio-brief-sheet__field" data-state={state}>
            <dt>{field.label}</dt>
            <dd>{value ?? (state === 'waiting' ? waitingLabel : '—')}</dd>
          </div>
        )
      })}
    </dl>
  )
}

function SummarySheet({ rows }: { readonly rows: ReadonlyArray<{ label: string; value: string; state?: 'filled' | 'waiting' | 'empty' }> }) {
  return (
    <dl className="studio-brief-sheet">
      {rows.map((row) => (
        <div key={row.label} className="studio-brief-sheet__field" data-state={row.state ?? 'filled'}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export type BuildRailProps = Omit<ComponentProps<'section'>, 'title' | 'children'> & {
  readonly model: BuildRailModel
  readonly input: BuildRailInput
}

/**
 * Strictly read-only BuildStatus panel for the inline-end rail and phone Drawer.
 * Contains zero inputs, zero textareas, and zero buttons.
 */
export const BuildRail = memo(function BuildRail({ model, input, ...props }: BuildRailProps) {
  const { stage, answerLabels, market, website, launch, businessName } = input

  let scene: ReactNode = null
  if (stage === 'idea') {
    scene = <BriefSheet answerLabels={answerLabels} />
  } else if (stage === 'market') {
    scene = (
      <SearchActivity
        state={market.rDone ? 'done' : 'searching'}
        query={market.query}
        sources={market.sources}
        sourceCount={market.sourceCount}
        status={market.sceneStatus}
        findings={market.findings}
        locale={LOCALE}
      />
    )
  } else if (stage === 'website') {
    const mapSections: SiteBuildMapSection[] = website.sections.map((sec) => ({
      id: sec.id,
      label: sec.title,
      shortLabel: sec.tag,
      state: sec.state,
      kind: SITE_KINDS[sec.id] ?? 'row',
    }))
    scene = <SiteBuildMap address={website.address} sections={mapSections} locale={LOCALE} />
  } else if (stage === 'menu') {
    scene = (
      <SummarySheet
        rows={[
          { label: ar ? 'المتجر' : 'Storefront', value: businessName },
          { label: ar ? 'طريقة الطلب' : 'Ordering', value: ar ? 'لمس + محاكاة صوتية' : 'Tap + voice simulation' },
          { label: ar ? 'الحالة' : 'Status', value: ar ? 'جاهز لتجربة الطلب' : 'Ready for test order' },
        ]}
      />
    )
  } else {
    scene = (
      <SummarySheet
        rows={[
          { label: ar ? 'المتجر' : 'Storefront', value: businessName },
          {
            label: ar ? 'إيصال الطلب' : 'Test receipt',
            value: launch.receipt
              ? `#${formatNum(launch.receipt.number)} · ${formatPrice(launch.receipt.total, LOCALE)}`
              : ar
                ? '#٤٢ · طلب تجريبي'
                : '#42 · Sample order',
          },
          {
            label: ar ? 'حالة الإطلاق' : 'Rollout',
            value: launch.pDone
              ? ar
                ? 'خطة الأسابيع الأربعة مكتملة'
                : '4-week rollout ready'
              : ar
                ? 'جارٍ إعداد خطة الإطلاق…'
                : 'Staging launch rollout…',
            state: launch.pDone ? 'filled' : 'waiting',
          },
        ]}
      />
    )
  }

  return (
    <BuildStatus
      {...props}
      heading={model.heading}
      stages={model.stages}
      title={model.title}
      status={model.status}
      progress={model.progress}
      locale={LOCALE}
    >
      {scene}
    </BuildStatus>
  )
})
