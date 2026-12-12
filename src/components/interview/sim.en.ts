// English copy and deterministic data for the post-interview launch simulation.
import type {
  BarsRow,
  BarsTarget,
  CompetitorMapPlace,
  HoursGridGap,
  HoursGridRow,
  InsightCardMetric,
  ScatterPlotHighlight,
  StageTrackStage,
  StatTileProps,
  WebsiteBuildTagTone,
} from '@tensquads/ui/react'
import type { StorefrontTheme } from '../storefront/Storefront'
import type { AgentId } from './data'

export interface SimStep {
  id: string
  agent: AgentId
  working: string
  done: string
  count?: number
  countLabel?: string
}

export interface CompetitorMeta {
  id: string
  name: string
  signature: string
  price: number
  priceDisplay: string
  rating: number
  reviews: number
  hours: string
}

export interface SimInsight {
  id: string
  title: string
  finding: string
  metric?: InsightCardMetric
  squadmate: AgentId
}

export interface PlanWeek {
  week: string
  title: string
  desc: string
  agent: AgentId
}

export type SimStageId = 'research' | 'website' | 'orders' | 'launch'

export interface BuildSectionSpec {
  id: 'hero' | 'menu' | 'orders' | 'hours'
  tag: string
  tagTone?: WebsiteBuildTagTone
  title: string
  body: string
  why: string
  variant?: 'hero' | 'default'
}

export interface ThemeSimData {
  researchSteps: SimStep[]
  stats: Array<Pick<StatTileProps, 'label' | 'value' | 'unit' | 'foot' | 'delta'>>
  barsTitle: string
  barsSubtitle: string
  barsCaption: string
  barsTarget: BarsTarget
  competitors: BarsRow[]
  competitorMeta: CompetitorMeta[]
  scatterTitle: string
  scatterSubtitle: string
  scatterXDomain: readonly [number, number]
  scatterTarget: ScatterPlotHighlight
  mapTitle: string
  mapSubtitle: string
  mapAreaLabel: string
  mapRadius: string
  mapSpotLabel: string
  mapPlaces: CompetitorMapPlace[]
  hoursTitle: string
  hoursSubtitle: string
  hoursCaption: string
  hoursStart: number
  hoursEnd: number
  hoursGap: HoursGridGap
  hoursRows: HoursGridRow[]
  reviewThemesSubtitle: string
  reviewPraise: BarsRow[]
  reviewComplaints: BarsRow[]
  insights: (kind: string, painLabel?: string) => SimInsight[]
  plan: PlanWeek[]
  buildSections: BuildSectionSpec[]
}

export interface SimCopy {
  phaseBadges: { research: string; plan: string; build: string }
  skip: string
  continueToPlan: string
  continueToBuild: string
  activityHeading: string
  activitySubtitle: (area: string) => string
  tableTitle: string
  tableSubtitle: string
  tableCaption: string
  tableCols: { name: string; rating: string; price: string; hours: string }
  scatterXLabel: string
  scatterYLabel: string
  reviewThemesTitle: string
  reviewPraiseHeading: string
  reviewComplaintsHeading: string
  insightsTitle: string
  insightsSubtitle: string
  insightActionLabel: string
  insightAppliedLabel: string
  workingPlan: string
  workingBuild: string
  openFullScreen: string
  closeFullScreen: string
  previewReady: (business: string) => string
  stageTrackTitle: string
  planDetailsTitle: string
  stages: StageTrackStage[]
  stageOwnerTags: Record<SimStageId, string>
  researchIntro: (owner: string, kind: string) => string
  planIntro: (business: string) => string
  buildIntro: (business: string) => string
  finalHeading: (owner: string) => string
  deriveBusinessName: (owner: string, theme: StorefrontTheme) => string
  themes: Record<StorefrontTheme, ThemeSimData>
}

function firstWord(owner: string, fallback: string): string {
  const cleaned = owner.trim().split(/\s+/)[0]
  return cleaned || fallback
}

export const SIM_EN: SimCopy = {
  phaseBadges: {
    research: 'Phase 1 · Research',
    plan: 'Phase 2 · Launch plan',
    build: 'Phase 3 · Website',
  },
  skip: 'Skip',
  continueToPlan: 'Continue to launch plan',
  continueToBuild: 'Continue to build website',
  activityHeading: 'Squad research feed',
  activitySubtitle: (area) => `Machu & squad · ${area}`,
  tableTitle: 'Nearby competitors',
  tableSubtitle: 'Select a row to sync with the map and chart',
  tableCaption: 'Nearby competitors with signature item, rating, price, and hours (demo data)',
  tableCols: { name: 'Place', rating: 'Rating', price: 'Price', hours: 'Hours' },
  scatterXLabel: 'Price ($)',
  scatterYLabel: 'Rating',
  reviewThemesTitle: 'What guests mention in reviews',
  reviewPraiseHeading: 'Most praised',
  reviewComplaintsHeading: 'Common complaints',
  insightsTitle: 'Market gaps to act on',
  insightsSubtitle: 'Toggle any finding to include it in your launch plan',
  insightActionLabel: 'Use this',
  insightAppliedLabel: 'Used',
  workingPlan: 'Drafting your 4-week plan…',
  workingBuild: 'Angkor is assembling your site…',
  openFullScreen: 'Open full screen',
  closeFullScreen: 'Close',
  previewReady: (business) => `${business} is live in preview.`,
  stageTrackTitle: 'Launch stages',
  planDetailsTitle: '4-week rollout',
  stages: [
    { id: 'research', label: 'Research', owner: 'machu' },
    { id: 'website', label: 'Website', owner: 'angkor' },
    { id: 'orders', label: 'Orders', owner: 'pisa' },
    { id: 'launch', label: 'Launch', owner: 'rio' },
  ],
  stageOwnerTags: {
    research: 'Machu · Research',
    website: 'Angkor · Website',
    orders: 'Pisa · Orders',
    launch: 'Rio · Launch',
  },
  researchIntro: (owner, kind) =>
    kind === 'existing'
      ? `Got it, ${owner}. Before we touch anything, I sent the squad to benchmark your neighborhood and menu pricing.`
      : `Got it, ${owner}. I sent the squad to check nearby spots, local demand, and menu pricing before we plan the launch.`,
  planIntro: (business) =>
    `Here is the 4-week rollout for ${business}. Every week has a clear owner on your squad.`,
  buildIntro: (business) =>
    `Angkor is building the first storefront for ${business} now—menu, photos, reviews, and direct ordering.`,
  finalHeading: (owner) => `Your squad is ready to take over, ${owner}.`,
  deriveBusinessName: (owner, theme) => {
    const first = firstWord(owner, 'House')
    const suffix = first.endsWith('s') ? "'" : "'s"
    if (theme === 'burgers') return `${first}${suffix} Burger Bar`
    if (theme === 'cantina') return `${first}${suffix} Cantina`
    return `${first}${suffix} Café`
  },
  themes: {
    cafe: {
      researchSteps: [
        {
          id: 'cafe-competitors',
          agent: 'machu',
          working: 'Checking specialty cafés within 3 km…',
          done: 'Checked specialty cafés within 3 km',
          count: 9,
          countLabel: 'cafés',
        },
        {
          id: 'cafe-reviews',
          agent: 'delphi',
          working: 'Reading nearby reviews and peak demand…',
          done: 'Sized weekday morning and afternoon peaks',
          count: 657,
          countLabel: 'reviews',
        },
        {
          id: 'cafe-margins',
          agent: 'zurich',
          working: 'Comparing matcha, karak, and pastry margins…',
          done: 'Modelled 68% gross margin on signature drinks',
          count: 14,
          countLabel: 'menu items',
        },
        {
          id: 'cafe-search',
          agent: 'rio',
          working: 'Mapping neighborhood coffee search and social reach…',
          done: 'Found strong local search for iced matcha & karak',
          count: 4,
          countLabel: 'channels',
        },
      ],
      stats: [
        {
          label: 'Avg competitor drink',
          value: '$6.40',
          foot: '9 cafés within 3 km',
        },
        {
          label: 'Reviews analyzed',
          value: '657',
          foot: 'Across 4 nearby spots · 4.5 avg',
        },
        {
          label: 'Est. weekly orders',
          value: '340',
          delta: { text: '+18% wknd', tone: 'positive' },
          foot: 'Direct pickup + web',
        },
      ],
      barsTitle: 'Nearby café signature drink prices',
      barsSubtitle: '12 oz iced matcha / specialty latte',
      barsCaption: 'Your suggested launch price sits just under the neighborhood median.',
      barsTarget: { value: 5.8, label: 'Target price ($5.80)' },
      competitors: [
        { label: 'Kora Roasters', value: 7.2, display: '$7.20' },
        { label: 'Velvet Matcha Bar', value: 6.75, display: '$6.75' },
        { label: 'Saffron & Steam', value: 6.2, display: '$6.20' },
        { label: 'Your launch target', value: 5.8, display: '$5.80', highlight: true },
        { label: 'Corner Drip', value: 5.4, display: '$5.40' },
      ],
      competitorMeta: [
        {
          id: 'kora',
          name: 'Kora Roasters',
          signature: 'Iced oat matcha',
          price: 7.2,
          priceDisplay: '$7.20',
          rating: 4.6,
          reviews: 210,
          hours: '9 AM – 9 PM',
        },
        {
          id: 'velvet',
          name: 'Velvet Matcha Bar',
          signature: 'Strawberry matcha',
          price: 6.75,
          priceDisplay: '$6.75',
          rating: 4.5,
          reviews: 164,
          hours: '10 AM – 10 PM',
        },
        {
          id: 'saffron',
          name: 'Saffron & Steam',
          signature: 'Cardamom karak',
          price: 6.2,
          priceDisplay: '$6.20',
          rating: 4.7,
          reviews: 188,
          hours: '9 AM – 11 PM',
        },
        {
          id: 'corner',
          name: 'Corner Drip',
          signature: 'Cold brew',
          price: 5.4,
          priceDisplay: '$5.40',
          rating: 4.2,
          reviews: 95,
          hours: '9 AM – 6 PM',
        },
      ],
      scatterTitle: 'Price vs. guest rating',
      scatterSubtitle: 'Nearby cafés compared with your planned launch position (demo data)',
      scatterXDomain: [5.0, 7.6],
      scatterTarget: { x: 5.8, y: 4.7, label: 'Your spot' },
      mapTitle: 'Nearby cafés on the map',
      mapSubtitle: 'Select a pin to inspect pricing, hours, and guest notes (demo data)',
      mapAreaLabel: 'Midtown District',
      mapRadius: '3 km',
      mapSpotLabel: 'Your spot',
      mapPlaces: [
        {
          id: 'kora',
          number: 1,
          name: 'Kora Roasters',
          position: { x: 26, y: 30 },
          details: {
            badge: '$7.20 · $$$',
            facts: [
              { label: 'Signature', value: 'Iced oat matcha · $7.20' },
              { label: 'Rating', value: '4.6 (210 reviews)' },
              { label: 'Hours', value: '9:00 AM – 9:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Consistent ceremonial matcha foam', tone: 'success' },
              { label: 'Gap', value: 'Opens late for morning commuters', tone: 'danger' },
            ],
          },
        },
        {
          id: 'velvet',
          number: 2,
          name: 'Velvet Matcha Bar',
          position: { x: 74, y: 28 },
          details: {
            badge: '$6.75 · $$',
            facts: [
              { label: 'Signature', value: 'Strawberry matcha · $6.75' },
              { label: 'Rating', value: '4.5 (164 reviews)' },
              { label: 'Hours', value: '10:00 AM – 10:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Strong afternoon foot traffic', tone: 'success' },
              { label: 'Gap', value: 'No direct web pre-order', tone: 'danger' },
            ],
          },
        },
        {
          id: 'saffron',
          number: 3,
          name: 'Saffron & Steam',
          position: { x: 70, y: 72 },
          details: {
            badge: '$6.20 · $$',
            facts: [
              { label: 'Signature', value: 'Cardamom karak · $6.20' },
              { label: 'Rating', value: '4.7 (188 reviews)' },
              { label: 'Hours', value: '9:00 AM – 11:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Loyal evening karak regulars', tone: 'success' },
              { label: 'Gap', value: 'Long counter lines on weekends', tone: 'danger' },
            ],
          },
        },
        {
          id: 'corner',
          number: 4,
          name: 'Corner Drip',
          position: { x: 24, y: 70 },
          details: {
            badge: '$5.40 · $',
            facts: [
              { label: 'Signature', value: 'Cold brew · $5.40' },
              { label: 'Rating', value: '4.2 (95 reviews)' },
              { label: 'Hours', value: '9:00 AM – 6:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Fast grab-and-go counter', tone: 'success' },
              { label: 'Gap', value: 'No matcha or specialty pastries', tone: 'danger' },
            ],
          },
        },
      ],
      hoursTitle: 'Neighborhood café hours',
      hoursSubtitle: 'Nearby cafés open at 9:00 AM or later—early commuters are underserved',
      hoursCaption: 'Opening hours from 07:00 to 24:00 (demo data)',
      hoursStart: 7,
      hoursEnd: 24,
      hoursGap: { start: 7, end: 9, label: 'Open gap · 7–9 AM' },
      hoursRows: [
        { id: 'your-spot', label: 'Your spot', spans: [{ start: 7, end: 22 }] },
        { id: 'kora', label: 'Kora Roasters', spans: [{ start: 9, end: 21 }] },
        { id: 'velvet', label: 'Velvet Matcha Bar', spans: [{ start: 10, end: 22 }] },
        { id: 'saffron', label: 'Saffron & Steam', spans: [{ start: 9, end: 23 }] },
        { id: 'corner', label: 'Corner Drip', spans: [{ start: 9, end: 18 }] },
      ],
      reviewThemesSubtitle: 'Share of 657 nearby café reviews (demo data)',
      reviewPraise: [
        { label: 'Matcha & espresso quality', value: 64, display: '64%' },
        { label: 'Cozy seating & vibe', value: 48, display: '48%' },
        { label: 'Fast counter pickup', value: 39, display: '39%' },
      ],
      reviewComplaints: [
        { label: 'Opens too late (9–10 AM)', value: 52, display: '52%' },
        { label: 'Weekend counter queues', value: 41, display: '41%' },
        { label: 'No direct web pre-order', value: 33, display: '33%' },
      ],
      insights: (kind, painLabel) => [
        {
          id: 'cafe-morning-gap',
          title: kind === 'existing' ? 'Capture pre-9:30 AM web orders' : 'Open at 7 AM for commuters',
          finding:
            kind === 'existing'
              ? 'Direct web pre-orders before 9:30 AM lift weekday ticket count without adding counter queues.'
              : 'All four nearby cafés open at 9:00 AM or later—pairing ceremonial matcha with spiced karak at 7 AM wins the commuter window.',
          metric: { value: '7–9 AM', label: '0 of 4 nearby open' },
          squadmate: 'machu',
        },
        {
          id: 'cafe-pastry-bundle',
          title: 'Bundle a morning pastry with drinks',
          finding: 'Offering a one-tap cardamom bun or croissant add-on beside signature cups lifts average order value.',
          metric: { value: '+$3.40', label: 'Avg order lift' },
          squadmate: 'zurich',
        },
        {
          id: 'cafe-direct-web',
          title: painLabel ? `Hand "${painLabel.toLowerCase()}" to the squad` : 'Route repeat orders to your own site',
          finding: painLabel
            ? `Automating "${painLabel.toLowerCase()}" gives you back ~6 hours a week for tasting and prep.`
            : 'Direct web pickup skips third-party delivery app commissions on repeat morning orders.',
          metric: painLabel
            ? { value: '~6 hrs', label: 'Saved per week' }
            : { value: '22–28%', label: 'Commission saved' },
          squadmate: 'rio',
        },
      ],
      plan: [
        {
          week: 'Week 1',
          title: 'Menu & drink pricing',
          desc: 'Zurich locks signature drink margins while Angkor publishes your ordering website.',
          agent: 'zurich',
        },
        {
          week: 'Week 2',
          title: 'Menu photos & local listings',
          desc: 'Alexandria organizes seasonal drinks, milk options, and allergen tags.',
          agent: 'alexandria',
        },
        {
          week: 'Week 3',
          title: 'Neighborhood launch campaign',
          desc: 'Rio schedules morning teaser posts and a local opening-week offer.',
          agent: 'rio',
        },
        {
          week: 'Week 4',
          title: 'Live pickup orders & guest replies',
          desc: 'Pisa routes web orders to the bar and Kyoto answers hours and catering questions.',
          agent: 'pisa',
        },
      ],
      buildSections: [
        {
          id: 'hero',
          tag: 'Hero',
          tagTone: 'discovery',
          title: 'Your signature matcha & karak first',
          body: 'Opens with your $5.80 signature cup, morning pickup promise, and a direct path to order.',
          why: 'Puts your best-seller and early 7 AM pickup window above the fold before commuters scroll.',
          variant: 'hero',
        },
        {
          id: 'menu',
          tag: 'Menu',
          tagTone: 'info',
          title: 'Interactive drinks & pastry menu',
          body: 'Tap any drink below to customize milk, sweetness, and ice with live pricing.',
          why: 'Fast one-tap modifiers cut counter wait times and lift pastry add-on orders.',
        },
        {
          id: 'orders',
          tag: 'Order & checkout',
          tagTone: 'success',
          title: 'Direct pickup bag, zero commission',
          body: 'Guests build their bag, pick a tip, and get an instant pickup number right on your domain.',
          why: 'Direct web ordering saves 22–28% compared to third-party delivery apps.',
        },
        {
          id: 'hours',
          tag: 'Hours & location',
          tagTone: 'default',
          title: 'Open 7:00 AM – 10:00 PM daily',
          body: 'Midtown District · 10-minute pickup window · Early commuter pre-orders open at 7:00 AM.',
          why: 'Highlights the 7–9 AM window where all four nearby cafés are still closed.',
        },
      ],
    },
    burgers: {
      researchSteps: [
        {
          id: 'burgers-competitors',
          agent: 'machu',
          working: 'Checking burger spots within 3 km…',
          done: 'Checked burger spots within 3 km',
          count: 11,
          countLabel: 'spots',
        },
        {
          id: 'burgers-reviews',
          agent: 'delphi',
          working: 'Reading nearby reviews and sizing lunch and late-night demand…',
          done: 'Read nearby reviews; peaks at 12:30 PM and 8:30 PM',
          count: 855,
          countLabel: 'reviews',
        },
        {
          id: 'burgers-margins',
          agent: 'zurich',
          working: 'Checking double-smash and combo food costs…',
          done: 'Modelled 62% margin on burger + fries combos',
          count: 12,
          countLabel: 'combos',
        },
        {
          id: 'burgers-search',
          agent: 'rio',
          working: 'Reviewing local food reels and promo hooks…',
          done: 'Identified combo drops as top local click driver',
          count: 4,
          countLabel: 'channels',
        },
      ],
      stats: [
        {
          label: 'Avg competitor burger',
          value: '$13.90',
          foot: '11 spots within 3 km',
        },
        {
          label: 'Reviews analyzed',
          value: '855',
          foot: 'Across 4 nearby spots · 4.4 avg',
        },
        {
          label: 'Est. weekly orders',
          value: '290',
          delta: { text: '+24% Fri–Sat', tone: 'positive' },
          foot: 'Direct pickup + web',
        },
      ],
      barsTitle: 'Nearby smash-burger prices',
      barsSubtitle: 'Double patty with cheese',
      barsCaption: 'Competitive entry price leaves room for high-margin fries and shakes.',
      barsTarget: { value: 12.5, label: 'Target price ($12.50)' },
      competitors: [
        { label: 'Iron Griddle Co.', value: 15.5, display: '$15.50' },
        { label: 'Double Stack Club', value: 14.2, display: '$14.20' },
        { label: 'Char & Melt', value: 13.4, display: '$13.40' },
        { label: 'Your launch target', value: 12.5, display: '$12.50', highlight: true },
        { label: 'Patty Shack', value: 11.8, display: '$11.80' },
      ],
      competitorMeta: [
        {
          id: 'iron-griddle',
          name: 'Iron Griddle Co.',
          signature: 'Double smash',
          price: 15.5,
          priceDisplay: '$15.50',
          rating: 4.6,
          reviews: 312,
          hours: '11 AM – 10 PM',
        },
        {
          id: 'double-stack',
          name: 'Double Stack Club',
          signature: 'Truffle melt',
          price: 14.2,
          priceDisplay: '$14.20',
          rating: 4.4,
          reviews: 240,
          hours: '12 PM – 10 PM',
        },
        {
          id: 'char-melt',
          name: 'Char & Melt',
          signature: 'Smoky BBQ double',
          price: 13.4,
          priceDisplay: '$13.40',
          rating: 4.5,
          reviews: 175,
          hours: '11 AM – 9 PM',
        },
        {
          id: 'patty-shack',
          name: 'Patty Shack',
          signature: 'Classic burger',
          price: 11.8,
          priceDisplay: '$11.80',
          rating: 4.1,
          reviews: 128,
          hours: '11 AM – 10 PM',
        },
      ],
      scatterTitle: 'Price vs. guest rating',
      scatterSubtitle: 'Nearby burger spots compared with your planned launch position (demo data)',
      scatterXDomain: [11.0, 16.5],
      scatterTarget: { x: 12.5, y: 4.6, label: 'Your spot' },
      mapTitle: 'Nearby burger spots on the map',
      mapSubtitle: 'Select a pin to inspect pricing, hours, and guest notes (demo data)',
      mapAreaLabel: 'Westside Corridor',
      mapRadius: '3 km',
      mapSpotLabel: 'Your spot',
      mapPlaces: [
        {
          id: 'iron-griddle',
          number: 1,
          name: 'Iron Griddle Co.',
          position: { x: 24, y: 28 },
          details: {
            badge: '$15.50 · $$$',
            facts: [
              { label: 'Signature', value: 'Double smash · $15.50' },
              { label: 'Rating', value: '4.6 (312 reviews)' },
              { label: 'Hours', value: '11:00 AM – 10:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Crisp seared edges and brioche buns', tone: 'success' },
              { label: 'Gap', value: 'Closes at 10 PM on weekends', tone: 'danger' },
            ],
          },
        },
        {
          id: 'double-stack',
          number: 2,
          name: 'Double Stack Club',
          position: { x: 76, y: 32 },
          details: {
            badge: '$14.20 · $$',
            facts: [
              { label: 'Signature', value: 'Truffle melt · $14.20' },
              { label: 'Rating', value: '4.4 (240 reviews)' },
              { label: 'Hours', value: '12:00 PM – 10:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Popular Friday lunch combos', tone: 'success' },
              { label: 'Gap', value: 'Fries often arrive cold via delivery apps', tone: 'danger' },
            ],
          },
        },
        {
          id: 'char-melt',
          number: 3,
          name: 'Char & Melt',
          position: { x: 68, y: 74 },
          details: {
            badge: '$13.40 · $$',
            facts: [
              { label: 'Signature', value: 'Smoky BBQ double · $13.40' },
              { label: 'Rating', value: '4.5 (175 reviews)' },
              { label: 'Hours', value: '11:00 AM – 9:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'House sauces rated highly', tone: 'success' },
              { label: 'Gap', value: 'No online pickup timer', tone: 'danger' },
            ],
          },
        },
        {
          id: 'patty-shack',
          number: 4,
          name: 'Patty Shack',
          position: { x: 28, y: 68 },
          details: {
            badge: '$11.80 · $',
            facts: [
              { label: 'Signature', value: 'Classic burger · $11.80' },
              { label: 'Rating', value: '4.1 (128 reviews)' },
              { label: 'Hours', value: '11:00 AM – 10:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Budget-friendly lunch option', tone: 'success' },
              { label: 'Gap', value: 'Limited customization and toppings', tone: 'danger' },
            ],
          },
        },
      ],
      hoursTitle: 'Neighborhood burger hours',
      hoursSubtitle: 'Nearby burger spots close by 10:00 PM—late-night pickup is open to win',
      hoursCaption: 'Opening hours from 07:00 to 24:00 (demo data)',
      hoursStart: 7,
      hoursEnd: 24,
      hoursGap: { start: 22, end: 24, label: 'Open gap · 10 PM–12 AM' },
      hoursRows: [
        { id: 'your-spot', label: 'Your spot', spans: [{ start: 11, end: 24 }] },
        { id: 'iron-griddle', label: 'Iron Griddle Co.', spans: [{ start: 11, end: 22 }] },
        { id: 'double-stack', label: 'Double Stack Club', spans: [{ start: 12, end: 22 }] },
        { id: 'char-melt', label: 'Char & Melt', spans: [{ start: 11, end: 21 }] },
        { id: 'patty-shack', label: 'Patty Shack', spans: [{ start: 11, end: 22 }] },
      ],
      reviewThemesSubtitle: 'Share of 855 nearby burger reviews (demo data)',
      reviewPraise: [
        { label: 'Crisp seared edges', value: 67, display: '67%' },
        { label: 'House sauces & melts', value: 51, display: '51%' },
        { label: 'Generous combo portions', value: 43, display: '43%' },
      ],
      reviewComplaints: [
        { label: 'Closed after 10 PM', value: 49, display: '49%' },
        { label: 'Fries arrive cold via apps', value: 44, display: '44%' },
        { label: 'Unclear pickup wait times', value: 31, display: '31%' },
      ],
      insights: (kind, painLabel) => [
        {
          id: 'burgers-late-night',
          title: kind === 'existing' ? 'Shift Friday regulars to direct web' : 'Stay open until midnight',
          finding:
            kind === 'existing'
              ? 'Moving repeat Friday regulars onto direct web pickup cuts delivery commission drag immediately.'
              : 'All four nearby burger spots close by 10:00 PM—late-night pickup from 10 PM to midnight is wide open.',
          metric: { value: '10 PM–12 AM', label: '0 of 4 nearby open' },
          squadmate: 'machu',
        },
        {
          id: 'burgers-combo-lift',
          title: 'One-tap fries & house-sauce combo',
          finding: 'Prompting a single-tap fries and sauce upgrade inside the burger drawer lifts average check during rush.',
          metric: { value: '+$5.20', label: 'Avg check lift' },
          squadmate: 'zurich',
        },
        {
          id: 'burgers-pickup-timer',
          title: painLabel ? `Hand "${painLabel.toLowerCase()}" to the squad` : 'Show live 15-minute pickup slots',
          finding: painLabel
            ? `Handing "${painLabel.toLowerCase()}" to the squad keeps the grill line moving during Friday rush.`
            : 'Clear 15-minute pickup estimates cut "where is my order?" calls in half and keep fries crisp.',
          metric: { value: '15 min', label: 'Direct pickup target' },
          squadmate: 'pisa',
        },
      ],
      plan: [
        {
          week: 'Week 1',
          title: 'Combo pricing & storefront',
          desc: 'Zurich sets combo margins while Angkor builds your direct ordering site.',
          agent: 'zurich',
        },
        {
          week: 'Week 2',
          title: 'Menu modifiers & kitchen prep',
          desc: 'Alexandria configures patties, sauces, and add-ons cleanly for fast checkout.',
          agent: 'alexandria',
        },
        {
          week: 'Week 3',
          title: 'Drop campaign & local buzz',
          desc: 'Rio launches short-form sizzle clips and a weekend combo drop.',
          agent: 'rio',
        },
        {
          week: 'Week 4',
          title: 'Rush-hour orders & support live',
          desc: 'Pisa manages pickup slots and Kyoto handles dietary and group-order questions.',
          agent: 'pisa',
        },
      ],
      buildSections: [
        {
          id: 'hero',
          tag: 'Hero',
          tagTone: 'discovery',
          title: 'Your double smash front and center',
          body: 'Leads with your $12.50 double smash, 15-minute pickup promise, and late-night grill hours.',
          why: 'Puts your best-seller first and anchors price below the $13.90 neighborhood average.',
          variant: 'hero',
        },
        {
          id: 'menu',
          tag: 'Menu',
          tagTone: 'info',
          title: 'Tap-to-build burgers, fries & shakes',
          body: 'Try customizing patties, cheese, heat, and toppings live inside the storefront below.',
          why: 'One-tap combo add-ons lift average order value by $5.20 during rush hours.',
        },
        {
          id: 'orders',
          tag: 'Order & checkout',
          tagTone: 'success',
          title: 'Fast pickup bag without app fees',
          body: 'Direct order bag with instant totals and pickup confirmation number.',
          why: 'Shifts repeat Friday regulars off commission apps onto your own domain.',
        },
        {
          id: 'hours',
          tag: 'Hours & location',
          tagTone: 'default',
          title: 'Open 11:00 AM – 12:00 AM daily',
          body: 'Westside Corridor · 15-minute grill pickup · Late-night orders until midnight.',
          why: 'Captures the 10 PM–12 AM window after all four nearby burger spots close.',
        },
      ],
    },
    cantina: {
      researchSteps: [
        {
          id: 'cantina-competitors',
          agent: 'machu',
          working: 'Checking Mexican & taco spots within 3 km…',
          done: 'Checked Mexican & taco spots within 3 km',
          count: 7,
          countLabel: 'spots',
        },
        {
          id: 'cantina-reviews',
          agent: 'delphi',
          working: 'Reading reviews and estimating dinner and group orders…',
          done: 'Read nearby reviews; sized dinner rush and taco-box demand',
          count: 635,
          countLabel: 'reviews',
        },
        {
          id: 'cantina-margins',
          agent: 'zurich',
          working: 'Calculating birria plate and salsa-bar margins…',
          done: 'Modelled 64% margin on birria plates & drinks',
          count: 10,
          countLabel: 'plates',
        },
        {
          id: 'cantina-search',
          agent: 'rio',
          working: 'Scanning local cravings for birria & agua fresca…',
          done: 'Found high local search for birria tacos + consommé',
          count: 4,
          countLabel: 'channels',
        },
      ],
      stats: [
        {
          label: 'Avg competitor plate',
          value: '$15.20',
          foot: '7 spots within 3 km',
        },
        {
          label: 'Reviews analyzed',
          value: '635',
          foot: 'Across 4 nearby spots · 4.5 avg',
        },
        {
          label: 'Est. weekly orders',
          value: '260',
          delta: { text: '+29% dinner', tone: 'positive' },
          foot: 'Direct pickup + web',
        },
      ],
      barsTitle: 'Nearby birria taco plate prices',
      barsSubtitle: '3-taco plate with consommé',
      barsCaption: 'Priced cleanly below sit-down competitors with room for horchata add-ons.',
      barsTarget: { value: 13.8, label: 'Target price ($13.80)' },
      competitors: [
        { label: 'Casa Sol Kitchen', value: 16.5, display: '$16.50' },
        { label: 'El Barrio Grill', value: 15.4, display: '$15.40' },
        { label: 'Mercado Masa', value: 14.6, display: '$14.60' },
        { label: 'Your launch target', value: 13.8, display: '$13.80', highlight: true },
        { label: 'Taquería Verde', value: 13.1, display: '$13.10' },
      ],
      competitorMeta: [
        {
          id: 'casa-sol',
          name: 'Casa Sol Kitchen',
          signature: 'Birria plate',
          price: 16.5,
          priceDisplay: '$16.50',
          rating: 4.7,
          reviews: 224,
          hours: '4 PM – 11 PM',
        },
        {
          id: 'el-barrio',
          name: 'El Barrio Grill',
          signature: 'Carne asada tacos',
          price: 15.4,
          priceDisplay: '$15.40',
          rating: 4.4,
          reviews: 158,
          hours: '5 PM – 11 PM',
        },
        {
          id: 'mercado-masa',
          name: 'Mercado Masa',
          signature: 'Mole poblano',
          price: 14.6,
          priceDisplay: '$14.60',
          rating: 4.5,
          reviews: 141,
          hours: '4 PM – 10 PM',
        },
        {
          id: 'taqueria-verde',
          name: 'Taquería Verde',
          signature: 'Street taco trio',
          price: 13.1,
          priceDisplay: '$13.10',
          rating: 4.3,
          reviews: 112,
          hours: '3 PM – 10 PM',
        },
      ],
      scatterTitle: 'Price vs. guest rating',
      scatterSubtitle: 'Nearby cantinas compared with your planned launch position (demo data)',
      scatterXDomain: [12.5, 17.5],
      scatterTarget: { x: 13.8, y: 4.7, label: 'Your spot' },
      mapTitle: 'Nearby cantinas on the map',
      mapSubtitle: 'Select a pin to inspect pricing, hours, and guest notes (demo data)',
      mapAreaLabel: 'Arts Quarter',
      mapRadius: '3 km',
      mapSpotLabel: 'Your spot',
      mapPlaces: [
        {
          id: 'casa-sol',
          number: 1,
          name: 'Casa Sol Kitchen',
          position: { x: 28, y: 26 },
          details: {
            badge: '$16.50 · $$$',
            facts: [
              { label: 'Signature', value: 'Birria plate · $16.50' },
              { label: 'Rating', value: '4.7 (224 reviews)' },
              { label: 'Hours', value: '4:00 PM – 11:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Sit-down dinner atmosphere', tone: 'success' },
              { label: 'Gap', value: 'Closed for weekday lunch', tone: 'danger' },
            ],
          },
        },
        {
          id: 'el-barrio',
          number: 2,
          name: 'El Barrio Grill',
          position: { x: 74, y: 30 },
          details: {
            badge: '$15.40 · $$',
            facts: [
              { label: 'Signature', value: 'Carne asada tacos · $15.40' },
              { label: 'Rating', value: '4.4 (158 reviews)' },
              { label: 'Hours', value: '5:00 PM – 11:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Generous salsa bar', tone: 'success' },
              { label: 'Gap', value: 'No clear dietary or allergen filters', tone: 'danger' },
            ],
          },
        },
        {
          id: 'mercado-masa',
          number: 3,
          name: 'Mercado Masa',
          position: { x: 70, y: 74 },
          details: {
            badge: '$14.60 · $$',
            facts: [
              { label: 'Signature', value: 'Mole poblano · $14.60' },
              { label: 'Rating', value: '4.5 (141 reviews)' },
              { label: 'Hours', value: '4:00 PM – 10:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Fresh hand-pressed tortillas', tone: 'success' },
              { label: 'Gap', value: 'Dinner-only pickup', tone: 'danger' },
            ],
          },
        },
        {
          id: 'taqueria-verde',
          number: 4,
          name: 'Taquería Verde',
          position: { x: 24, y: 72 },
          details: {
            badge: '$13.10 · $',
            facts: [
              { label: 'Signature', value: 'Street taco trio · $13.10' },
              { label: 'Rating', value: '4.3 (112 reviews)' },
              { label: 'Hours', value: '3:00 PM – 10:00 PM' },
            ],
            notes: [
              { label: 'Strength', value: 'Quick counter service', tone: 'success' },
              { label: 'Gap', value: 'No birria consommé or group trays', tone: 'danger' },
            ],
          },
        },
      ],
      hoursTitle: 'Neighborhood cantina hours',
      hoursSubtitle: 'Nearby Mexican spots open at 3–5 PM—weekday lunch is uncovered',
      hoursCaption: 'Opening hours from 07:00 to 24:00 (demo data)',
      hoursStart: 7,
      hoursEnd: 24,
      hoursGap: { start: 11, end: 15, label: 'Open gap · 11 AM–3 PM' },
      hoursRows: [
        { id: 'your-spot', label: 'Your spot', spans: [{ start: 11, end: 23 }] },
        { id: 'casa-sol', label: 'Casa Sol Kitchen', spans: [{ start: 16, end: 23 }] },
        { id: 'el-barrio', label: 'El Barrio Grill', spans: [{ start: 17, end: 23 }] },
        { id: 'mercado-masa', label: 'Mercado Masa', spans: [{ start: 16, end: 22 }] },
        { id: 'taqueria-verde', label: 'Taquería Verde', spans: [{ start: 15, end: 22 }] },
      ],
      reviewThemesSubtitle: 'Share of 635 nearby cantina reviews (demo data)',
      reviewPraise: [
        { label: 'Fresh hand-pressed tortillas', value: 62, display: '62%' },
        { label: 'Rich house salsas', value: 54, display: '54%' },
        { label: 'Slow-braised birria flavor', value: 46, display: '46%' },
      ],
      reviewComplaints: [
        { label: 'Closed for weekday lunch', value: 56, display: '56%' },
        { label: 'Missing dietary & halal tags', value: 38, display: '38%' },
        { label: 'No group or family trays', value: 34, display: '34%' },
      ],
      insights: (kind, painLabel) => [
        {
          id: 'cantina-lunch-gap',
          title: kind === 'existing' ? 'Pre-schedule weekend family boxes' : 'Open at 11 AM for weekday lunch',
          finding:
            kind === 'existing'
              ? 'Pre-scheduled weekend family taco boxes double Friday evening order size without kitchen bottlenecks.'
              : 'Nearby cantinas open at 3–5 PM—serving slow-braised birria for weekday lunch captures an uncovered window.',
          metric: { value: '11 AM–3 PM', label: '0 of 4 nearby open' },
          squadmate: 'machu',
        },
        {
          id: 'cantina-drink-pairing',
          title: 'Pair agua fresca on the order screen',
          finding: 'Suggesting horchata or hibiscus agua fresca right inside the bag lifts average ticket cleanly.',
          metric: { value: '+$4.10', label: 'Avg ticket lift' },
          squadmate: 'zurich',
        },
        {
          id: 'cantina-group-trays',
          title: painLabel ? `Hand "${painLabel.toLowerCase()}" to the squad` : 'Move group trays out of DMs',
          finding: painLabel
            ? `Offloading "${painLabel.toLowerCase()}" gives you back prep time for slow-braised batches.`
            : 'Structured direct web ordering keeps catering and 4-person taco boxes organized without back-and-forth messages.',
          metric: { value: '4-person', label: 'Ready-to-order boxes' },
          squadmate: 'pisa',
        },
      ],
      plan: [
        {
          week: 'Week 1',
          title: 'Plate pricing & cantina site',
          desc: 'Zurich sets taco-plate and tray margins while Angkor builds your website.',
          agent: 'zurich',
        },
        {
          week: 'Week 2',
          title: 'Menu notes & salsa heat levels',
          desc: 'Alexandria organizes fillings, salsas, and family-box options.',
          agent: 'alexandria',
        },
        {
          week: 'Week 3',
          title: 'Birria launch & local tasting',
          desc: 'Rio runs neighborhood dinner promos and weekend box reminders.',
          agent: 'rio',
        },
        {
          week: 'Week 4',
          title: 'Live pickup & catering replies',
          desc: 'Pisa tracks dinner pickup batches and Kyoto handles spice and catering questions.',
          agent: 'pisa',
        },
      ],
      buildSections: [
        {
          id: 'hero',
          tag: 'Hero',
          tagTone: 'discovery',
          title: 'Slow-braised birria & house consommé first',
          body: 'Highlights your $13.80 birria plate, clear dietary filters, and lunch + dinner pickup.',
          why: 'Only one nearby spot offers birria for pickup—leading with it sets your menu apart.',
          variant: 'hero',
        },
        {
          id: 'menu',
          tag: 'Menu',
          tagTone: 'info',
          title: 'Interactive cantina menu & dietary filters',
          body: 'Filter by Halal, Vegan, or spice level and inspect every ingredient below.',
          why: 'Clear allergen and dietary chips answer common questions before guests message you.',
        },
        {
          id: 'orders',
          tag: 'Order & checkout',
          tagTone: 'success',
          title: 'Direct pickup bag & group trays',
          body: 'Guests assemble taco plates, sides, and agua fresca with instant pickup totals.',
          why: 'Keeps family boxes and catering inquiries structured instead of scattered in DMs.',
        },
        {
          id: 'hours',
          tag: 'Hours & location',
          tagTone: 'default',
          title: 'Open 11:00 AM – 11:00 PM daily',
          body: 'Arts Quarter · Lunch pickup from 11:00 AM · Weekend family trays ready to pre-order.',
          why: 'Wins the 11 AM–3 PM lunch window while nearby sit-down cantinas are still closed.',
        },
      ],
    },
  },
}
