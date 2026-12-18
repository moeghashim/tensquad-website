import type { Locale } from '../../lib/locale'

/** The three kiosk styles a simulated launch can build. */
export type StorefrontTheme = 'cafe' | 'burgers' | 'cantina'

export interface StorefrontProps {
  onConfirm?: (receipt: Receipt) => void
  theme: StorefrontTheme
  /** The business name shown in the storefront header (from the interview). */
  business: string
  /** Visitor's name from the interview, used for a greeting line. */
  owner?: string
  /** Compact mode renders inside the interview card's preview frame. */
  compact?: boolean
  /** Optional locale override (e.g. from WebsiteBuildFrame's language toggle). */
  locale?: Locale
  /** Force single-column mobile layout inside narrow device previews. */
  mobile?: boolean
}

/* ── Burgers types ── */

export type BurgerMenuId =
  | 'classic_smash'
  | 'truffle_swiss'
  | 'nashville_chicken'
  | 'smoky_bbq'

export type PattyCount = 'single' | 'double' | 'triple'
export type CheeseOption = 'american' | 'swiss' | 'cheddar' | 'none'
export type HeatLevel = 'mild' | 'medium' | 'spicy'
export type BunStyle = 'brioche' | 'lettuce_wrap' | 'gluten_free'

export type ToppingId =
  | 'pickles'
  | 'lettuce'
  | 'tomato'
  | 'onions'
  | 'bacon'
  | 'mushrooms'
  | 'jalapenos'
  | 'sauce'

export type SideId =
  | 'fries'
  | 'mashed_potato'
  | 'apple_pie'
  | 'cola'
  | 'sprite'
  | 'sparkling_water'
  | 'milkshake'

export interface BurgerConfig {
  patties: PattyCount
  cheese: CheeseOption
  heat: HeatLevel
  bun: BunStyle
  toppings: ToppingId[]
}

export interface BurgerMenuItem {
  id: BurgerMenuId
  name: string
  shortName: string
  tagline: string
  price: number
  image: string
  defaults: BurgerConfig
}

export interface SideMenuItem {
  id: SideId
  category: 'side' | 'drink'
  name: string
  shortName: string
  price: number
  image: string
  rating: number
  tag: string
  quote: string
}

export interface CustomerReview {
  author: string
  rating: number
  timeAgo: string
  verifiedCombo: string
  quote: string
}

export interface ItemBuzz {
  rating: number
  reviewCount: number
  wouldOrderAgainPct: number
  orderedToday: number
  hypeBadge: string
  flavorTags: string[]
  headlineQuote: string
  headlineAuthor: string
  reviews: CustomerReview[]
}

/* ── Café types ── */

export type CafeDrinkId = 'matcha' | 'karak_tea' | 'iced_tea' | 'latte' | 'cortado'
export type DrinkTemp = 'hot' | 'iced'
export type MilkOption = 'whole' | 'oat' | 'almond' | 'none'
export type SugarOption = 'none' | 'less' | 'regular' | 'extra'
export type CaffeineOption = 'regular' | 'decaf' | 'extra_shot'
export type TipPercent = 0 | 10 | 15 | 20

export interface CafeDrinkConfig {
  temp: DrinkTemp
  milk: MilkOption
  sugar: SugarOption
  caffeine: CaffeineOption
}

export interface CafeMenuItem {
  id: CafeDrinkId
  name: string
  shortName: string
  tagline: string
  price: number
  image: string
  defaults: CafeDrinkConfig
}

/* ── Cantina types ── */

export type MexicanDishId =
  | 'guacamole'
  | 'elote'
  | 'birria_tacos'
  | 'mole_poblano'
  | 'churros'
  | 'tres_leches'

export type DishCategory = 'appetizer' | 'meal' | 'dessert'
export type AllergenId = 'nuts' | 'dairy' | 'gluten' | 'egg' | 'sesame'
export type DietaryRuleId = 'halal' | 'kosher' | 'no_alcohol' | 'no_pork' | 'vegan'
export type MexicanSpice = 'mild' | 'medium' | 'spicy'

export interface CantinaDishConfig {
  spice: MexicanSpice
  includePork?: boolean
}

export interface MexicanIngredient {
  label: string
  icon: string
  alert?: string
}

export interface MexicanDish {
  id: MexicanDishId
  category: DishCategory
  name: string
  shortName: string
  price: number
  calories: number
  defaultSpice: MexicanSpice
  isMeat: boolean
  containsPork: boolean
  containsAlcohol: boolean
  isKosher: boolean
  isVegan: boolean
  image: string
  description: string
  ingredients: MexicanIngredient[]
  allergens: AllergenId[]
  dietaryTags: string[]
  chefNote: string
}

/* ── Unified Cart Line Item ── */

export interface OrderLineItem {
  /** Deterministic key for merging identical configurations */
  configKey: string
  title: string
  subtitle?: string
  image: string
  unitPrice: number
  quantity: number
}

export interface BuzzQuote {
  rating: number
  quote: string
  author: string
  itemLabel: string
  burgerId?: BurgerMenuId
}

export type CheckoutStage = 'ordering' | 'tip' | 'confirmed'

export interface Receipt {
  number: number
  items: OrderLineItem[]
  total: number
}
