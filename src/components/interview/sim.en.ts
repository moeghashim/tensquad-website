// English copy and deterministic data for the post-interview launch simulation.
// Only the build for LOCALE 'en' ships this module.
import type { BarsRow, StatTileProps } from '@tensquads/ui/react'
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

export interface ThemeSimData {
  researchSteps: SimStep[]
  stats: Array<Pick<StatTileProps, 'label' | 'value' | 'unit' | 'foot' | 'delta'>>
  barsTitle: string
  barsSubtitle: string
  barsCaption: string
  competitors: BarsRow[]
  findingsTitle: string
  findings: (kind: string, painLabel?: string) => string[]
  plan: PlanWeek[]
  buildSteps: Array<{ label: string; working: string; done: string }>
}

export interface SimCopy {
  phaseBadges: { research: string; plan: string; build: string }
  skip: string
  continueToPlan: string
  continueToBuild: string
  workingResearch: string
  workingPlan: string
  workingBuild: string
  buildProgressLabel: (done: number, total: number) => string
  openFullScreen: string
  closeFullScreen: string
  previewReady: (business: string) => string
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
  buildProgressLabel: (done, total) => `Build progress (${done}/${total})`,
  openFullScreen: 'Open full screen',
  closeFullScreen: 'Close',
  previewReady: (business) => `${business} is live in preview.`,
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
      buildSteps: [
        { label: 'Header', working: 'Setting up café header and hours…', done: 'Café header and pickup badge ready' },
        { label: 'Menu', working: 'Writing matcha, karak, and pastry menu…', done: 'Signature drinks and pastry menu loaded' },
        { label: 'Photos', working: 'Arranging hero and drink cards…', done: 'Visual cards and warm palette applied' },
        { label: 'Reviews', working: 'Adding local guest notes and ratings…', done: 'Guest reviews section placed' },
        { label: 'Order panel', working: 'Connecting direct pickup order bag…', done: 'Order bag and checkout ready' },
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
      findingsTitle: 'Key findings',
      findings: (kind, painLabel) => [
        kind === 'existing'
          ? 'Shifting repeat Friday regulars to direct web ordering cuts commission drag immediately.'
          : 'Most nearby spots close by 10 PM—late-evening pickup (9–11 PM) is underserved.',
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
      buildSteps: [
        { label: 'Header', working: 'Building bold grill header and pickup status…', done: 'Header and pickup timer ready' },
        { label: 'Menu', working: 'Loading double smash, fries, and shakes…', done: 'Burgers, sides, and sauces loaded' },
        { label: 'Photos', working: 'Styling food cards and combo highlights…', done: 'Menu cards and badges styled' },
        { label: 'Reviews', working: 'Placing neighborhood favorites and ratings…', done: 'Guest reviews section placed' },
        { label: 'Order panel', working: 'Wiring fast combo bag and checkout…', done: 'Order bag and checkout ready' },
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
      buildSteps: [
        { label: 'Header', working: 'Setting up cantina header and kitchen hours…', done: 'Cantina header and badge ready' },
        { label: 'Menu', working: 'Adding birria tacos, bowls, and agua fresca…', done: 'Taco plates and drinks loaded' },
        { label: 'Photos', working: 'Laying out dish cards and salsa tags…', done: 'Dish cards and warm colors styled' },
        { label: 'Reviews', working: 'Adding local dinner reviews…', done: 'Guest reviews section placed' },
        { label: 'Order panel', working: 'Connecting pickup bag and group trays…', done: 'Order bag and checkout ready' },
      ],
    },
  },
}
