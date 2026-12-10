// English copy and deterministic data for the post-interview launch simulation.
import type {
  BarsRow,
  CompetitorMapPlace,
  HoursGridGap,
  HoursGridRow,
  StageTrackStage,
  StatTileProps,
  WebsiteBuildTagTone,
} from '@tensquads/ui/react'
import type { StorefrontTheme } from '../storefront/Storefront'
import type { AgentId } from './data'

export interface SimStep {
  agent: AgentId
  working: string
  done: string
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
  competitors: BarsRow[]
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
  findingsTitle: string
  findings: (kind: string, painLabel?: string) => string[]
  plan: PlanWeek[]
  buildSections: BuildSectionSpec[]
}

export interface SimCopy {
  phaseBadges: { research: string; plan: string; build: string }
  skip: string
  continueToPlan: string
  continueToBuild: string
  workingResearch: string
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
  workingResearch: 'Gathering local market numbers…',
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
          agent: 'machu',
          working: 'Checking 9 specialty cafés within 3 km…',
          done: 'Checked 9 specialty cafés within 3 km',
        },
        {
          agent: 'delphi',
          working: 'Estimating morning and afternoon drink demand…',
          done: 'Sized weekday morning and late-afternoon peaks',
        },
        {
          agent: 'zurich',
          working: 'Comparing matcha, karak, and pastry margins…',
          done: 'Modelled 68% gross margin on signature drinks',
        },
        {
          agent: 'rio',
          working: 'Mapping neighborhood coffee search and social reach…',
          done: 'Found strong local search for iced matcha & karak',
        },
      ],
      stats: [
        {
          label: 'Avg competitor drink',
          value: '$6.40',
          foot: '9 cafés within 3 km',
        },
        {
          label: 'Est. weekly orders',
          value: '340',
          delta: { text: '+18% wknd', tone: 'positive' },
          foot: 'Direct pickup + web',
        },
        {
          label: 'Suggested launch price',
          value: '$5.80',
          delta: { text: '68% margin', tone: 'neutral' },
          foot: 'Signature 12 oz cup',
        },
      ],
      barsTitle: 'Nearby café signature drink prices',
      barsSubtitle: '12 oz iced matcha / specialty latte',
      barsCaption: 'Your suggested launch price sits just under the neighborhood median.',
      competitors: [
        { label: 'Kora Roasters', value: 7.2, display: '$7.20' },
        { label: 'Velvet Matcha Bar', value: 6.75, display: '$6.75' },
        { label: 'Saffron & Steam', value: 6.2, display: '$6.20' },
        { label: 'Your launch target', value: 5.8, display: '$5.80', tone: 'info' },
        { label: 'Corner Drip', value: 5.4, display: '$5.40' },
      ],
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
      findingsTitle: 'Key findings',
      findings: (kind, painLabel) => [
        kind === 'existing'
          ? 'Direct web pre-orders before 9:30 AM can lift weekday ticket count without adding counter queues.'
          : 'Only 2 of 9 nearby cafés pair ceremonial matcha with spiced karak—a clear menu wedge.',
        'Bundling a morning pastry with a signature drink adds $3.40 to average order value.',
        painLabel
          ? `Automating "${painLabel.toLowerCase()}" frees up ~6 hours a week for tasting and prep.`
          : 'Direct web ordering saves 22–28% compared to third-party delivery commissions.',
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
          agent: 'machu',
          working: 'Checking 11 burger spots within 3 km…',
          done: 'Checked 11 burger spots within 3 km',
        },
        {
          agent: 'delphi',
          working: 'Sizing lunch rush and late-night order volume…',
          done: 'Mapped peak demand at 12:30 PM and 8:30 PM',
        },
        {
          agent: 'zurich',
          working: 'Checking double-smash and combo food costs…',
          done: 'Modelled 62% margin on burger + fries combos',
        },
        {
          agent: 'rio',
          working: 'Reviewing local food reels and promo hooks…',
          done: 'Identified combo drops as top local click driver',
        },
      ],
      stats: [
        {
          label: 'Avg competitor burger',
          value: '$13.90',
          foot: '11 spots within 3 km',
        },
        {
          label: 'Est. weekly orders',
          value: '290',
          delta: { text: '+24% Fri–Sat', tone: 'positive' },
          foot: 'Direct pickup + web',
        },
        {
          label: 'Suggested launch price',
          value: '$12.50',
          delta: { text: '62% margin', tone: 'neutral' },
          foot: 'Double smash burger',
        },
      ],
      barsTitle: 'Nearby smash-burger prices',
      barsSubtitle: 'Double patty with cheese',
      barsCaption: 'Competitive entry price leaves room for high-margin fries and shakes.',
      competitors: [
        { label: 'Iron Griddle Co.', value: 15.5, display: '$15.50' },
        { label: 'Double Stack Club', value: 14.2, display: '$14.20' },
        { label: 'Char & Melt', value: 13.4, display: '$13.40' },
        { label: 'Your launch target', value: 12.5, display: '$12.50', tone: 'info' },
        { label: 'Patty Shack', value: 11.8, display: '$11.80' },
      ],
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
      findingsTitle: 'Key findings',
      findings: (kind, painLabel) => [
        kind === 'existing'
          ? 'Shifting repeat Friday regulars to direct web ordering cuts commission drag immediately.'
          : 'Most nearby spots close by 10 PM—late-night pickup (10 PM–midnight) is underserved.',
        'Adding a one-tap fries & house-sauce combo lifts average check by $5.20.',
        painLabel
          ? `Handing "${painLabel.toLowerCase()}" to the squad keeps the grill line moving during rush.`
          : 'Clear 15-minute pickup estimates cut "where is my order?" calls in half.',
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
          agent: 'machu',
          working: 'Checking 7 Mexican & taco spots within 3 km…',
          done: 'Checked 7 Mexican & taco spots within 3 km',
        },
        {
          agent: 'delphi',
          working: 'Estimating dinner and weekend group orders…',
          done: 'Sized dinner rush and 4-person taco-box demand',
        },
        {
          agent: 'zurich',
          working: 'Calculating birria plate and salsa-bar margins…',
          done: 'Modelled 64% margin on birria plates & drinks',
        },
        {
          agent: 'rio',
          working: 'Scanning local cravings for birria & agua fresca…',
          done: 'Found high local search for birria tacos + consommé',
        },
      ],
      stats: [
        {
          label: 'Avg competitor plate',
          value: '$15.20',
          foot: '7 spots within 3 km',
        },
        {
          label: 'Est. weekly orders',
          value: '260',
          delta: { text: '+29% dinner', tone: 'positive' },
          foot: 'Direct pickup + web',
        },
        {
          label: 'Suggested launch price',
          value: '$13.80',
          delta: { text: '64% margin', tone: 'neutral' },
          foot: '3 birria tacos + consommé',
        },
      ],
      barsTitle: 'Nearby birria taco plate prices',
      barsSubtitle: '3-taco plate with consommé',
      barsCaption: 'Priced cleanly below sit-down competitors with room for horchata add-ons.',
      competitors: [
        { label: 'Casa Sol Kitchen', value: 16.5, display: '$16.50' },
        { label: 'El Barrio Grill', value: 15.4, display: '$15.40' },
        { label: 'Mercado Masa', value: 14.6, display: '$14.60' },
        { label: 'Your launch target', value: 13.8, display: '$13.80', tone: 'info' },
        { label: 'Taquería Verde', value: 13.1, display: '$13.10' },
      ],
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
      findingsTitle: 'Key findings',
      findings: (kind, painLabel) => [
        kind === 'existing'
          ? 'Pre-scheduled weekend family taco boxes can double Friday evening order size.'
          : 'Only 1 spot nearby offers slow-braised birria with house consommé for direct pickup.',
        'Pairing agua fresca or horchata on the order screen lifts average ticket by $4.10.',
        painLabel
          ? `Offloading "${painLabel.toLowerCase()}" gives you back prep time for slow-braised batches.`
          : 'Direct web ordering keeps catering and group-tray inquiries out of DMs.',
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
