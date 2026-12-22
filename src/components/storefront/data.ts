import { LOCALE, type Locale } from '../../lib/locale'
import type {
  AllergenId,
  BunStyle,
  BurgerConfig,
  BurgerMenuId,
  BurgerMenuItem,
  BuzzQuote,
  CafeDrinkConfig,
  CafeDrinkId,
  CafeMenuItem,
  CaffeineOption,
  CheeseOption,
  DietaryRuleId,
  DishCategory,
  DrinkTemp,
  HeatLevel,
  ItemBuzz,
  MexicanDish,
  MexicanDishId,
  MexicanSpice,
  MilkOption,
  PattyCount,
  SideId,
  SideMenuItem,
  StorefrontTheme,
  SugarOption,
  TipPercent,
  ToppingId,
} from './types'

export const ALL_TOPPINGS: ToppingId[] = [
  'pickles',
  'lettuce',
  'tomato',
  'onions',
  'bacon',
  'mushrooms',
  'jalapenos',
  'sauce',
]

export const PATTY_OPTIONS: PattyCount[] = ['single', 'double', 'triple']
export const CHEESE_OPTIONS: CheeseOption[] = ['american', 'swiss', 'cheddar', 'none']
export const HEAT_OPTIONS: HeatLevel[] = ['mild', 'medium', 'spicy']
export const BUN_OPTIONS: BunStyle[] = ['brioche', 'lettuce_wrap', 'gluten_free']

export const TEMP_OPTIONS: DrinkTemp[] = ['hot', 'iced']
export const MILK_OPTIONS: MilkOption[] = ['whole', 'oat', 'almond', 'none']
export const SUGAR_OPTIONS: SugarOption[] = ['none', 'less', 'regular', 'extra']
export const CAFFEINE_OPTIONS: CaffeineOption[] = ['regular', 'decaf', 'extra_shot']
export const TIP_OPTIONS: TipPercent[] = [0, 10, 15, 20]

export const DIETARY_RULE_LIST: DietaryRuleId[] = [
  'halal',
  'kosher',
  'no_alcohol',
  'no_pork',
  'vegan',
]

export const MEXICAN_SPICE_OPTIONS: MexicanSpice[] = ['mild', 'medium', 'spicy']

// Round each component in the display currency (cents or whole riyals).
export function orderTotals(subtotal: number, locale: Locale, tipPercent = 0) {
  const scale = locale === 'ar' ? 3.75 : 100
  const units = Math.round(subtotal * scale)
  const vat = Math.round(units * 15 / 100)
  const tip = Math.round(units * tipPercent / 100)
  return { vat: vat / scale, tip: tip / scale, total: (units + vat + tip) / scale }
}

/** Consistent currency formatter: USD ($) for EN, SAR (ر.س) for AR. */
export function formatCount(value: number, locale: Locale = LOCALE): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG-u-nu-arab' : 'en-US').format(value)
}

export function formatRating(value: number, locale: Locale = LOCALE): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG-u-nu-arab' : 'en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatPrice(amountUsd: number, locale: Locale = LOCALE): string {
  if (locale === 'ar') {
    // Whole riyals: menus in riyals are priced in round numbers.
    const sar = Math.round(amountUsd * 3.75)
    return `${new Intl.NumberFormat('ar-EG-u-nu-arab').format(sar)} ر.س`
  }
  return `$${amountUsd.toFixed(2)}`
}

/** Live studio photo variant swap for burgers. */
export function getBurgerImage(
  menuId: BurgerMenuId,
  cfg: Pick<BurgerConfig, 'patties' | 'cheese' | 'bun' | 'toppings'>,
): string {
  if (menuId === 'classic_smash') {
    if (cfg.cheese === 'none') return '/kiosk/burgers/classic-smash-no-cheese.jpg'
    if (
      cfg.patties === 'triple' ||
      (cfg.toppings.includes('bacon') && !cfg.toppings.includes('pickles')) ||
      cfg.cheese === 'cheddar'
    ) {
      return '/kiosk/burgers/classic-smash-triple-bacon.jpg'
    }
    return '/kiosk/burgers/classic-smash.jpg'
  }
  if (menuId === 'truffle_swiss') {
    if (cfg.cheese === 'none') return '/kiosk/burgers/truffle-swiss-no-cheese.jpg'
    return '/kiosk/burgers/truffle-swiss.jpg'
  }
  if (menuId === 'nashville_chicken') {
    if (cfg.bun === 'lettuce_wrap') return '/kiosk/burgers/nashville-lettuce-wrap.jpg'
    return '/kiosk/burgers/nashville-chicken.jpg'
  }
  return '/kiosk/burgers/smoky-bbq.jpg'
}

export function getBurgerPrice(menu: BurgerMenuItem, cfg: BurgerConfig): number {
  const pattyValue: Record<PattyCount, number> = { single: 1, double: 2, triple: 3 }
  const pattyDelta = (pattyValue[cfg.patties] - pattyValue[menu.defaults.patties]) * 2.5
  const gfDelta = cfg.bun === 'gluten_free' ? 1.5 : 0
  const extraBacon =
    cfg.toppings.includes('bacon') && !menu.defaults.toppings.includes('bacon') ? 1.75 : 0
  const extraMushrooms =
    cfg.toppings.includes('mushrooms') && !menu.defaults.toppings.includes('mushrooms') ? 1.0 : 0
  return Math.max(8, menu.price + pattyDelta + gfDelta + extraBacon + extraMushrooms)
}

export function getCafeDrinkPrice(menu: CafeMenuItem, cfg: CafeDrinkConfig): number {
  const altMilk = cfg.milk === 'oat' || cfg.milk === 'almond' ? 0.75 : 0
  const extraShot = cfg.caffeine === 'extra_shot' ? 1.25 : 0
  return menu.price + altMilk + extraShot
}

export interface StorefrontCopy {
  themes: Record<
    StorefrontTheme,
    {
      tagline: string
      heroTitle: string
      heroSub: string
      confirmSub: string
    }
  >
  greeting: (owner: string) => string
  ui: {
    clear: string
    orderTitle: string
    itemsCount: (n: number) => string
    emptyOrder: string
    subtotal: string
    baristaTip: (pct: number) => string
    total: string
    placeOrder: string
    continueToTip: string
    orderConfirmed: (num: number) => string
    startNewOrder: string
    addToOrder: string
    addShort: string
    addedBadge: (qty: number) => string
    removeItem: string
    increaseQty: string
    decreaseQty: string
    customerBuzz: string
    sidesTitle: string
    drinksTitle: string
    reviewsTitle: string
    readRaves: string
    orderedToday: (n: number) => string
    wouldOrderAgain: string
    reviewsCount: (n: number) => string
    verifiedOrder: string
    backToMenu: string
    closeModal: string
    // Burger control labels
    patties: string
    cheese: string
    heat: string
    bun: string
    plainNoToppings: string
    // Cafe control labels
    temp: string
    milk: string
    sugar: string
    caffeine: string
    tipHeading: string
    tipSub: string
    noTip: string
    backToOrder: string
    // Cantina labels
    dietaryFilter: string
    ingredientsBtn: string
    ingredientsTitle: string
    everyIngredient: string
    safeMatch: string
    notSuitable: string
    calories: (cal: number) => string
    withPork: string
    beefOnly: string
    porkOption: string
    spiceLevel: string
    notKosher: string
    clearFilters: string
  }
  burgerLabels: {
    patties: Record<PattyCount, string>
    cheese: Record<CheeseOption, string>
    heat: Record<HeatLevel, string>
    bun: Record<BunStyle, string>
    toppings: Record<ToppingId, string>
  }
  cafeLabels: {
    temp: Record<DrinkTemp, string>
    milk: Record<MilkOption, string>
    milkShort: Record<MilkOption, string>
    sugar: Record<SugarOption, string>
    sugarShort: Record<SugarOption, string>
    caffeine: Record<CaffeineOption, string>
    caffeineShort: Record<CaffeineOption, string>
  }
  cantinaLabels: {
    categories: Record<DishCategory, string>
    dietary: Record<DietaryRuleId, string>
    spice: Record<MexicanSpice, string>
    allergens: Record<AllergenId, string>
    exclusions: {
      containsPork: string
      containsAlcohol: string
      notKosherPorkDairy: string
      notKosher: string
      notVegan: string
    }
  }
  burgers: BurgerMenuItem[]
  burgerBuzz: Record<BurgerMenuId, ItemBuzz>
  sides: SideMenuItem[]
  drinks: SideMenuItem[]
  cafeMenu: CafeMenuItem[]
  cafeBuzz: BuzzQuote[]
  cantinaMenu: MexicanDish[]
  cantinaBuzz: BuzzQuote[]
}

const EN_COPY: StorefrontCopy = {
  themes: {
    burgers: {
      tagline: 'Smashed to order · Smoked charcoal & brioche',
      heroTitle: 'What can we fire up for you?',
      heroSub: 'Customize patties, cheese, heat, bun & toppings — tap to build your order.',
      confirmSub: 'Sent straight to the grill · Ready in ~6 mins',
    },
    cafe: {
      tagline: 'Botanical espresso bar · Hot & iced craft drinks',
      heroTitle: 'Crafted hot or iced, your way.',
      heroSub: 'Dial in temperature, milk, sweetness & espresso shot — fresh to the bar.',
      confirmSub: 'Crafting your drinks now · Ready at the espresso bar',
    },
    cantina: {
      tagline: 'Fire-roasted Mexican kitchen · Full allergen clarity',
      heroTitle: 'Bold cantina flavors, zero guesswork.',
      heroSub: 'Filter by dietary needs, tap any dish to inspect ingredients, and customize heat.',
      confirmSub: 'Prepared fresh in our cantina kitchen · Ready shortly',
    },
  },
  greeting: (owner) => `Welcome, ${owner}`,
  ui: {
    clear: 'Clear',
    orderTitle: 'Your Order',
    itemsCount: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
    emptyOrder: 'Tap any item on the menu to start your order.',
    subtotal: 'Subtotal',
    baristaTip: (pct) => `Barista Tip (${pct}%)`,
    total: 'Total',
    placeOrder: 'Place Order',
    continueToTip: 'Checkout',
    orderConfirmed: (num) => `Order #${num} Confirmed`,
    startNewOrder: 'Start New Order',
    addToOrder: 'Add to order',
    addShort: 'Add',
    addedBadge: (qty) => `In order (${qty})`,
    removeItem: 'Remove item',
    increaseQty: 'Increase quantity',
    decreaseQty: 'Decrease quantity',
    customerBuzz: 'Guest Raves',
    sidesTitle: 'Sides',
    drinksTitle: 'Cold Drinks',
    reviewsTitle: 'Customer Reviews',
    readRaves: 'Reviews',
    orderedToday: (n) => `${n} today`,
    wouldOrderAgain: 'Would order again',
    reviewsCount: (n) => `${n.toLocaleString('en-US')} reviews`,
    verifiedOrder: 'Verified order',
    backToMenu: 'Back to menu',
    closeModal: 'Close',
    patties: 'Patties',
    cheese: 'Cheese',
    heat: 'Heat',
    bun: 'Bun',
    plainNoToppings: 'Plain',
    temp: 'Temp',
    milk: 'Milk',
    sugar: 'Sugar',
    caffeine: 'Shot',
    tipHeading: 'Would you like to leave a tip?',
    tipSub: '100% goes to the baristas crafting your drinks.',
    noTip: 'No tip',
    backToOrder: 'Back to order',
    dietaryFilter: 'Dietary:',
    ingredientsBtn: 'Ingredients',
    ingredientsTitle: 'Ingredient & Allergy Breakdown',
    everyIngredient: 'Every ingredient inside',
    safeMatch: 'Matches filters',
    notSuitable: 'Excluded by filter',
    calories: (cal) => `${cal} cal`,
    withPork: 'With Pork',
    beefOnly: 'Beef Only',
    porkOption: 'Protein',
    spiceLevel: 'Spice',
    notKosher: 'Not Kosher',
    clearFilters: 'Reset',
  },
  burgerLabels: {
    patties: { single: '1×', double: '2×', triple: '3×' },
    cheese: { american: 'Amer.', swiss: 'Swiss', cheddar: 'Ched.', none: 'None' },
    heat: { mild: 'Mild', medium: 'Med', spicy: 'Spicy' },
    bun: { brioche: 'Brioche', lettuce_wrap: 'Lettuce', gluten_free: 'GF' },
    toppings: {
      pickles: 'Pickles',
      lettuce: 'Lettuce',
      tomato: 'Tomato',
      onions: 'Onions',
      bacon: 'Bacon',
      mushrooms: 'Mushrooms',
      jalapenos: 'Jalapeños',
      sauce: 'Sauce',
    },
  },
  cafeLabels: {
    temp: { hot: 'Hot', iced: 'Iced' },
    milk: { whole: 'Whole milk', oat: 'Oat milk', almond: 'Almond milk', none: 'No milk' },
    milkShort: { whole: 'Whole', oat: 'Oat', almond: 'Almond', none: 'None' },
    sugar: { none: 'No sugar', less: 'Less sugar', regular: 'Regular', extra: 'Extra sweet' },
    sugarShort: { none: '0%', less: '50%', regular: '100%', extra: '125%' },
    caffeine: { regular: 'Regular', decaf: 'Decaf', extra_shot: 'Extra shot' },
    caffeineShort: { regular: 'Reg', decaf: 'Decaf', extra_shot: '+Shot' },
  },
  cantinaLabels: {
    categories: { appetizer: 'Appetizers', meal: 'Mains', dessert: 'Desserts' },
    dietary: {
      halal: 'Halal',
      kosher: 'Kosher',
      no_alcohol: 'No Alcohol',
      no_pork: 'No Pork',
      vegan: 'Vegan',
    },
    spice: { mild: 'Mild', medium: 'Medium', spicy: 'Spicy' },
    allergens: {
      nuts: 'Nuts / Peanuts',
      dairy: 'Dairy',
      gluten: 'Gluten',
      egg: 'Egg',
      sesame: 'Sesame',
    },
    exclusions: {
      containsPork: 'Contains Pork',
      containsAlcohol: 'Contains Alcohol',
      notKosherPorkDairy: 'Not Kosher (Pork + Dairy)',
      notKosher: 'Not Kosher',
      notVegan: 'Not Vegan',
    },
  },
  burgers: [
    {
      id: 'classic_smash',
      name: 'Classic Smash',
      shortName: 'Smash',
      tagline: 'Lacy seared beef, American cheese, pickles, lettuce & house sauce',
      price: 11.5,
      image: '/kiosk/burgers/classic-smash.jpg',
      defaults: {
        patties: 'double',
        cheese: 'american',
        heat: 'mild',
        bun: 'brioche',
        toppings: ['pickles', 'lettuce', 'tomato', 'onions', 'sauce'],
      },
    },
    {
      id: 'truffle_swiss',
      name: 'Truffle Swiss',
      shortName: 'Truffle',
      tagline: 'Seared beef, melted Swiss, cremini mushrooms, onions & truffle aioli',
      price: 13.5,
      image: '/kiosk/burgers/truffle-swiss.jpg',
      defaults: {
        patties: 'single',
        cheese: 'swiss',
        heat: 'mild',
        bun: 'brioche',
        toppings: ['mushrooms', 'onions', 'sauce'],
      },
    },
    {
      id: 'nashville_chicken',
      name: 'Nashville Crispy',
      shortName: 'Nashville',
      tagline: 'Spiced buttermilk chicken, pickles, crisp lettuce & comeback sauce',
      price: 12.5,
      image: '/kiosk/burgers/nashville-chicken.jpg',
      defaults: {
        patties: 'single',
        cheese: 'none',
        heat: 'spicy',
        bun: 'brioche',
        toppings: ['pickles', 'lettuce', 'sauce'],
      },
    },
    {
      id: 'smoky_bbq',
      name: 'Smoky BBQ Bacon',
      shortName: 'BBQ Bacon',
      tagline: 'Chargrilled beef, sharp cheddar, smoked bacon, onions & BBQ glaze',
      price: 14.0,
      image: '/kiosk/burgers/smoky-bbq.jpg',
      defaults: {
        patties: 'single',
        cheese: 'cheddar',
        heat: 'medium',
        bun: 'brioche',
        toppings: ['bacon', 'onions', 'pickles', 'sauce'],
      },
    },
  ],
  burgerBuzz: {
    classic_smash: {
      rating: 4.9,
      reviewCount: 1428,
      wouldOrderAgainPct: 98,
      orderedToday: 94,
      hypeBadge: '#1 Fan Favorite',
      flavorTags: ['Lacy Crispy Edges', 'Melted Cheese Pull', 'House Sauce'],
      headlineQuote: 'Those lacy crispy edges ruined every other burger for me.',
      headlineAuthor: 'Maya K.',
      reviews: [
        {
          author: 'Maya K.',
          rating: 5,
          timeAgo: '14m ago',
          verifiedCombo: 'Double · American · Extra Pickles',
          quote: 'Those lacy crispy edges ruined every other burger for me. Juicy inside, crunch on every bite!',
        },
        {
          author: 'Devon R.',
          rating: 5,
          timeAgo: '1h ago',
          verifiedCombo: 'Triple · Cheddar · + Bacon',
          quote: 'Went triple with bacon and my jaw hit the floor. Zero dryness, pure seared beef heaven.',
        },
        {
          author: 'Layla S.',
          rating: 5,
          timeAgo: '3h ago',
          verifiedCombo: 'Double · Brioche · House Sauce',
          quote: 'The toasted brioche + house sauce combo is dangerously addictive. Already planning my next visit.',
        },
      ],
    },
    truffle_swiss: {
      rating: 4.9,
      reviewCount: 892,
      wouldOrderAgainPct: 97,
      orderedToday: 61,
      hypeBadge: "Chef's Obsession",
      flavorTags: ['Black Truffle Aioli', 'Seared Mushrooms', 'Velvety Swiss'],
      headlineQuote: 'Tastes like a $32 steakhouse burger in a toasted brioche.',
      headlineAuthor: 'Marco B.',
      reviews: [
        {
          author: 'Marco B.',
          rating: 5,
          timeAgo: '22m ago',
          verifiedCombo: 'Double · Swiss · Roasted Mushrooms',
          quote: 'Tastes like a $32 steakhouse burger in a toasted brioche. That black truffle aioli is liquid gold.',
        },
        {
          author: 'Priya N.',
          rating: 5,
          timeAgo: '2h ago',
          verifiedCombo: 'Single · Swiss · Extra Mushrooms',
          quote: 'Earthy, rich, and not overpowering — the caramelized onions + Swiss melt together like a dream.',
        },
        {
          author: 'Omar H.',
          rating: 5,
          timeAgo: '4h ago',
          verifiedCombo: 'Double · Medium Heat · Truffle',
          quote: 'Ordered this on a whim and now I cannot order anything else. Smells incredible the second it lands.',
        },
      ],
    },
    nashville_chicken: {
      rating: 4.8,
      reviewCount: 1164,
      wouldOrderAgainPct: 96,
      orderedToday: 78,
      hypeBadge: 'Viral Crunch',
      flavorTags: ['Shatteringly Crispy', 'Nashville Heat', 'Comeback Sauce'],
      headlineQuote: 'You can literally hear the crunch across the table!',
      headlineAuthor: 'Tariq A.',
      reviews: [
        {
          author: 'Tariq A.',
          rating: 5,
          timeAgo: '9m ago',
          verifiedCombo: 'Spicy · Brioche · Pickles',
          quote: 'You can literally hear the crunch across the table! Spicy kick + cool comeback sauce = perfection.',
        },
        {
          author: 'Chloe W.',
          rating: 5,
          timeAgo: '50m ago',
          verifiedCombo: 'Medium · Lettuce Wrap',
          quote: 'Even in a lettuce wrap the chicken stays insanely crispy from first bite to last.',
        },
        {
          author: 'Min-Jun P.',
          rating: 5,
          timeAgo: '2h ago',
          verifiedCombo: 'Spicy · + Jalapeños · + Cheese',
          quote: 'Bold spice that actually has flavor, not just heat. Pairs unreal with a cold milkshake.',
        },
      ],
    },
    smoky_bbq: {
      rating: 4.9,
      reviewCount: 745,
      wouldOrderAgainPct: 97,
      orderedToday: 53,
      hypeBadge: 'Pitmaster Pick',
      flavorTags: ['Hickory Glaze', 'Thick-Cut Bacon', 'Sharp Cheddar'],
      headlineQuote: 'Smoky, sweet, salty crunch — pure backyard BBQ perfection.',
      headlineAuthor: 'Samira T.',
      reviews: [
        {
          author: 'Samira T.',
          rating: 5,
          timeAgo: '31m ago',
          verifiedCombo: 'Double · Sharp Cheddar · Bacon',
          quote: 'Smoky, sweet, salty crunch — pure backyard BBQ perfection. Thick-cut bacon is caramelized just right.',
        },
        {
          author: 'Lucas G.',
          rating: 5,
          timeAgo: '1h ago',
          verifiedCombo: 'Triple · Spicy · + Jalapeños',
          quote: 'Added jalapeños to cut the smoky BBQ glaze and it turned into a 10/10 flavor bomb.',
        },
        {
          author: 'Nadia E.',
          rating: 5,
          timeAgo: '5h ago',
          verifiedCombo: 'Double · Cheddar · Crispy Onions',
          quote: 'Hearty, bold, and messy in the absolute best way. Worth every single napkin.',
        },
      ],
    },
  },
  sides: [
    {
      id: 'fries',
      category: 'side',
      name: 'Crispy Fries',
      shortName: 'Fries',
      price: 4.5,
      image: '/kiosk/sides/fries.jpg',
      rating: 4.9,
      tag: 'Double-Fried Crunch',
      quote: 'Still crispy 15 minutes later — sea salt perfection.',
    },
    {
      id: 'mashed_potato',
      category: 'side',
      name: 'Mashed Potato',
      shortName: 'Mashed Potato',
      price: 5.0,
      image: '/kiosk/sides/mashed-potato.jpg',
      rating: 4.8,
      tag: 'Velvety & Buttery',
      quote: 'Silky roasted-garlic mash that steals the show.',
    },
    {
      id: 'apple_pie',
      category: 'side',
      name: 'Apple Pie',
      shortName: 'Apple Pie',
      price: 4.5,
      image: '/kiosk/sides/apple-pie.jpg',
      rating: 4.9,
      tag: 'Served Warm',
      quote: 'Flaky cinnamon crust with warm spiced apples inside!',
    },
  ],
  drinks: [
    {
      id: 'cola',
      category: 'drink',
      name: 'Cola',
      shortName: 'Cola',
      price: 3.0,
      image: '/kiosk/drinks/cola.jpg',
      rating: 4.8,
      tag: 'Ice-Cold Fizz',
      quote: 'Crisp fountain fizz over pebble ice.',
    },
    {
      id: 'sprite',
      category: 'drink',
      name: 'Sprite',
      shortName: 'Sprite',
      price: 3.0,
      image: '/kiosk/drinks/sprite.jpg',
      rating: 4.7,
      tag: 'Zesty Refresh',
      quote: 'Bright lemon-lime cut for rich burgers.',
    },
    {
      id: 'sparkling_water',
      category: 'drink',
      name: 'Sparkling Water',
      shortName: 'Sparkling',
      price: 3.0,
      image: '/kiosk/drinks/sparkling-water.jpg',
      rating: 4.8,
      tag: 'Ultra-Crisp',
      quote: 'Chilled mineral sparkle with fresh lime.',
    },
    {
      id: 'milkshake',
      category: 'drink',
      name: 'Milkshake',
      shortName: 'Milkshake',
      price: 6.0,
      image: '/kiosk/drinks/milkshake.jpg',
      rating: 5.0,
      tag: 'Hand-Spun Favorite',
      quote: 'Thick, creamy, and mandatory with Crispy Fries!',
    },
  ],
  cafeMenu: [
    {
      id: 'matcha',
      name: 'Matcha',
      shortName: 'Matcha',
      tagline: 'Ceremonial grade matcha whisked silky smooth',
      price: 5.5,
      image: '/kiosk/cafe/matcha.jpg',
      defaults: { temp: 'iced', milk: 'oat', sugar: 'regular', caffeine: 'regular' },
    },
    {
      id: 'karak_tea',
      name: 'Karak Tea',
      shortName: 'Karak',
      tagline: 'Slow-simmered cardamom & saffron spiced milk tea',
      price: 4.5,
      image: '/kiosk/cafe/karak-tea.jpg',
      defaults: { temp: 'hot', milk: 'whole', sugar: 'regular', caffeine: 'regular' },
    },
    {
      id: 'iced_tea',
      name: 'Iced Tea',
      shortName: 'Iced Tea',
      tagline: 'Crisp brewed amber tea with fresh lemon & mint',
      price: 4.0,
      image: '/kiosk/cafe/iced-tea.jpg',
      defaults: { temp: 'iced', milk: 'none', sugar: 'less', caffeine: 'regular' },
    },
    {
      id: 'latte',
      name: 'Latte',
      shortName: 'Latte',
      tagline: 'Double-shot espresso with velvety microfoam',
      price: 5.0,
      image: '/kiosk/cafe/latte.jpg',
      defaults: { temp: 'hot', milk: 'whole', sugar: 'none', caffeine: 'regular' },
    },
    {
      id: 'cortado',
      name: 'Cortado',
      shortName: 'Cortado',
      tagline: 'Equal parts rich espresso & warm steamed milk',
      price: 4.5,
      image: '/kiosk/cafe/cortado.jpg',
      defaults: { temp: 'hot', milk: 'whole', sugar: 'none', caffeine: 'regular' },
    },
  ],
  cafeBuzz: [
    {
      rating: 5.0,
      quote: 'Iced matcha with oat milk and 50% sugar is the smoothest cup in town.',
      author: 'Noura M.',
      itemLabel: 'Iced Matcha',
    },
    {
      rating: 4.9,
      quote: 'The cardamom & saffron aroma on the hot Karak hits before the first sip.',
      author: 'Karim F.',
      itemLabel: 'Karak Tea',
    },
    {
      rating: 4.9,
      quote: 'Dialed-in cortado with zero bitterness — my daily 8am ritual.',
      author: 'Elena V.',
      itemLabel: 'Cortado',
    },
  ],
  cantinaMenu: [
    {
      id: 'guacamole',
      category: 'appetizer',
      name: 'Tableside Guacamole',
      shortName: 'Guacamole',
      price: 10.5,
      calories: 340,
      defaultSpice: 'mild',
      isMeat: false,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: true,
      image: '/kiosk/mexican/guacamole.jpg',
      description: 'Hand-mashed Hass avocados with roasted jalapeño & warm corn totopos.',
      ingredients: [
        { label: 'Hass avocados', icon: '🥑' },
        { label: 'Roasted jalapeño', icon: '🌶️' },
        { label: 'Fresh lime juice', icon: '🍋' },
        { label: 'White onion & tomato', icon: '🍅' },
        { label: 'Fresh cilantro', icon: '🌿' },
        { label: 'Stone-ground corn chips', icon: '🌽' },
      ],
      allergens: [],
      dietaryTags: ['Halal', 'Kosher', 'Vegan', 'Gluten-Free'],
      chefNote: 'Naturally free of all top allergens, pork, and alcohol.',
    },
    {
      id: 'elote',
      category: 'appetizer',
      name: 'Elote Street Corn',
      shortName: 'Elote',
      price: 9.0,
      calories: 390,
      defaultSpice: 'medium',
      isMeat: false,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/elote.jpg',
      description: 'Fire-charred sweet corn tossed with chipotle crema, cotija & tajín.',
      ingredients: [
        { label: 'Fire-charred sweet corn', icon: '🌽' },
        { label: 'Aged Cotija cheese', icon: '🧀', alert: 'Dairy' },
        { label: 'Chipotle crema', icon: '🥛', alert: 'Dairy · Egg' },
        { label: 'Tajín chili-lime', icon: '🌶️' },
        { label: 'Fresh cilantro & lime', icon: '🌿' },
      ],
      allergens: ['dairy', 'egg'],
      dietaryTags: ['Halal', 'Kosher', 'Vegetarian', 'Gluten-Free'],
      chefNote: 'Contains dairy (Cotija & crema) and egg. No pork, no alcohol.',
    },
    {
      id: 'birria_tacos',
      category: 'meal',
      name: 'Birria Quesa-Tacos',
      shortName: 'Birria Tacos',
      price: 16.5,
      calories: 680,
      defaultSpice: 'medium',
      isMeat: true,
      containsPork: true,
      containsAlcohol: false,
      isKosher: false,
      isVegan: false,
      image: '/kiosk/mexican/birria-tacos.jpg',
      description: '3 crispy chile-dipped corn tacos with braised beef & pork carnitas, Oaxaca cheese & consommé.',
      ingredients: [
        { label: 'Braised beef & pork carnitas', icon: '🥩', alert: 'Pork' },
        { label: 'Guajillo & ancho chiles', icon: '🌶️' },
        { label: 'Melted Oaxaca cheese', icon: '🧀', alert: 'Dairy' },
        { label: 'Corn tortillas', icon: '🌽' },
        { label: 'Rich birria consommé', icon: '🍲' },
        { label: 'White onion & cilantro', icon: '🌿' },
      ],
      allergens: ['dairy'],
      dietaryTags: ['Gluten-Free', 'Nut-Free'],
      chefNote: 'Traditional recipe includes pork carnitas and Oaxaca cheese. Toggle Beef Only for no pork.',
    },
    {
      id: 'mole_poblano',
      category: 'meal',
      name: 'Chicken Mole Poblano',
      shortName: 'Chicken Mole',
      price: 19.0,
      calories: 740,
      defaultSpice: 'medium',
      isMeat: true,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/mole-poblano.jpg',
      description: 'Braised halal chicken glazed in rich 24-ingredient Oaxacan chocolate-chile mole.',
      ingredients: [
        { label: 'Halal & Kosher chicken thigh', icon: '🍗' },
        { label: 'Oaxacan dark chocolate', icon: '🍫' },
        { label: 'Toasted peanuts & almonds', icon: '🥜', alert: 'Nuts' },
        { label: 'Toasted sesame seeds', icon: '🫘', alert: 'Sesame' },
        { label: 'Pasilla & ancho chiles', icon: '🌶️' },
        { label: 'Cilantro-lime rice & tortillas', icon: '🍚' },
      ],
      allergens: ['nuts', 'sesame'],
      dietaryTags: ['Halal', 'Kosher', 'Gluten-Free', 'Dairy-Free'],
      chefNote: 'Warning: Mole sauce contains toasted peanuts, almonds & sesame seeds. No pork, dairy, or alcohol.',
    },
    {
      id: 'churros',
      category: 'dessert',
      name: 'Churros con Cajeta',
      shortName: 'Churros',
      price: 8.5,
      calories: 460,
      defaultSpice: 'mild',
      isMeat: false,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/churros.jpg',
      description: 'Crisp cinnamon-sugar pastry sticks with warm goat-milk cajeta caramel.',
      ingredients: [
        { label: 'Wheat flour choux pastry', icon: '🌾', alert: 'Gluten' },
        { label: 'Eggs & butter', icon: '🥚', alert: 'Egg · Dairy' },
        { label: 'Cinnamon & cane sugar', icon: '✨' },
        { label: 'Warm goat-milk cajeta', icon: '🥛', alert: 'Dairy' },
        { label: 'Dark Mexican chocolate dip', icon: '🍫' },
      ],
      allergens: ['gluten', 'dairy', 'egg'],
      dietaryTags: ['Halal', 'Kosher', 'Vegetarian', 'Nut-Free'],
      chefNote: 'Contains wheat gluten, dairy, and egg. Alcohol-free and nut-free.',
    },
    {
      id: 'tres_leches',
      category: 'dessert',
      name: 'Rum Tres Leches Cake',
      shortName: 'Tres Leches',
      price: 9.5,
      calories: 510,
      defaultSpice: 'mild',
      isMeat: false,
      containsPork: false,
      containsAlcohol: true,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/tres-leches.jpg',
      description: 'Sponge cake soaked in three milks & aged dark rum with vanilla bean cream.',
      ingredients: [
        { label: 'Wheat flour sponge cake', icon: '🌾', alert: 'Gluten' },
        { label: 'Three milks & cream', icon: '🥛', alert: 'Dairy' },
        { label: 'Whole eggs', icon: '🥚', alert: 'Egg' },
        { label: 'Aged Mexican dark rum', icon: '🥃', alert: 'Alcohol' },
        { label: 'Vanilla bean & strawberries', icon: '🍓' },
      ],
      allergens: ['gluten', 'dairy', 'egg'],
      dietaryTags: ['Kosher', 'Vegetarian', 'Nut-Free'],
      chefNote: 'Contains alcohol (aged dark rum soak), dairy, wheat gluten, and egg. Not Halal.',
    },
  ],
  cantinaBuzz: [
    {
      rating: 5.0,
      quote: 'Dipping the crispy birria tacos into that consommé is pure magic.',
      author: 'Mateo R.',
      itemLabel: 'Birria Quesa-Tacos',
    },
    {
      rating: 4.9,
      quote: 'Love that I can check Halal and nut allergens on every dish in one tap.',
      author: 'Yasmine K.',
      itemLabel: 'Elote Street Corn',
    },
    {
      rating: 4.9,
      quote: 'Warm cinnamon churros with cajeta caramel disappeared in thirty seconds.',
      author: 'Daniel S.',
      itemLabel: 'Churros con Cajeta',
    },
  ],
}

const AR_COPY: StorefrontCopy = {
  themes: {
    burgers: {
      tagline: 'مشوي طازج عند الطلب · فحم مدخّن وبريوش محمّص',
      heroTitle: 'وش نجهّز لك اليوم؟',
      heroSub: 'اختر عدد الشرائح، الجبن، الحرارة، الخبز والإضافات — واضغط لإضافتها لطلبك.',
      confirmSub: 'وصل طلبك للمطبخ · جاهز خلال ٦ دقائق تقريباً',
    },
    cafe: {
      tagline: 'بار قهوة ومشروبات مختصة · حار وبارد',
      heroTitle: 'مشروبك المفضّل، على ذوقك.',
      heroSub: 'حدّد الحرارة والحليب والسكر وجرعة الإسبريسو — ونحضّره لك فوراً.',
      confirmSub: 'جاري تحضير مشروباتك الآن · الاستلام من البار',
    },
    cantina: {
      tagline: 'مطبخ مكسيكي على النار · شفافية كاملة للمكونات',
      heroTitle: 'نكهات كانتينا جريئة، بوضوح تام.',
      heroSub: 'صفّ القائمة حسب نظامك الغذائي، اضغط على أي طبق لعرض مكوناته، واختر مستوى الحرارة.',
      confirmSub: 'يُحضّر طازجاً في مطبخنا المكسيكي · جاهز قريباً',
    },
  },
  greeting: (owner) => `أهلاً بك يا ${owner}`,
  ui: {
    clear: 'مسح',
    orderTitle: 'طلبك الحالي',
    itemsCount: (n) => (n === 1 ? 'صنف واحد' : `${n} أصناف`),
    emptyOrder: 'اضغط على أي صنف من القائمة لبدء طلبك.',
    subtotal: 'المجموع الفرعي',
    baristaTip: (pct) => `إكرامية الباريستا (${pct}%)`,
    total: 'الإجمالي',
    placeOrder: 'تأكيد الطلب',
    continueToTip: 'إتمام الطلب',
    orderConfirmed: (num) => `تم تأكيد الطلب #${num}`,
    startNewOrder: 'بدء طلب جديد',
    addToOrder: 'أضف للطلب',
    addShort: 'أضف',
    addedBadge: (qty) => `في الطلب (${qty})`,
    removeItem: 'حذف الصنف',
    increaseQty: 'زيادة الكمية',
    decreaseQty: 'تقليل الكمية',
    customerBuzz: 'آراء الضيوف',
    sidesTitle: 'المقبلات والجانبية',
    drinksTitle: 'المشروبات الباردة',
    reviewsTitle: 'تقييمات العملاء',
    readRaves: 'التقييمات',
    orderedToday: (n) => `${n} طلب اليوم`,
    wouldOrderAgain: 'سيطلبونه مجدداً',
    reviewsCount: (n) => `${n.toLocaleString('ar-SA')} تقييم`,
    verifiedOrder: 'طلب موثّق',
    backToMenu: 'العودة للقائمة',
    closeModal: 'إغلاق',
    patties: 'الشرائح',
    cheese: 'الجبن',
    heat: 'الحرارة',
    bun: 'الخبز',
    plainNoToppings: 'سادة بدون إضافات',
    temp: 'الحرارة',
    milk: 'الحليب',
    sugar: 'السكر',
    caffeine: 'الكافيين',
    tipHeading: 'هل ترغب بإضافة إكرامية؟',
    tipSub: 'تذهب ١٠٠٪ للباريستا الذين يحضّرون مشروباتك.',
    noTip: 'بدون إكرامية',
    backToOrder: 'العودة للطلب',
    dietaryFilter: 'النظام الغذائي:',
    ingredientsBtn: 'المكونات',
    ingredientsTitle: 'تفاصيل المكونات والحساسية',
    everyIngredient: 'كل مكون داخل الطبق',
    safeMatch: 'مناسب لاختياراتك',
    notSuitable: 'مستبعد حسب الفلتر',
    calories: (cal) => `${cal} سعرة`,
    withPork: 'بلحم الخنزير',
    beefOnly: 'لحم بقري فقط',
    porkOption: 'اللحم',
    spiceLevel: 'الحرارة',
    notKosher: 'غير كوشر',
    clearFilters: 'إعادة ضبط',
  },
  burgerLabels: {
    patties: { single: '١×', double: '٢×', triple: '٣×' },
    cheese: { american: 'أمريكي', swiss: 'سويس', cheddar: 'شيدر', none: 'بدون' },
    heat: { mild: 'خفيف', medium: 'متوسط', spicy: 'حار' },
    bun: { brioche: 'بريوش', lettuce_wrap: 'خس', gluten_free: 'خالي غلوتين' },
    toppings: {
      pickles: 'مخلل',
      lettuce: 'خس',
      tomato: 'طماطم',
      onions: 'بصل',
      bacon: 'بيكون',
      mushrooms: 'فطر',
      jalapenos: 'هالبينو',
      sauce: 'صوص',
    },
  },
  cafeLabels: {
    temp: { hot: 'حار', iced: 'بارد' },
    milk: { whole: 'حليب كامل', oat: 'حليب شوفان', almond: 'حليب لوز', none: 'بدون حليب' },
    milkShort: { whole: 'كامل', oat: 'شوفان', almond: 'لوز', none: 'بدون' },
    sugar: { none: 'بدون سكر', less: 'سكر خفيف', regular: 'عادي', extra: 'سكر زيادة' },
    sugarShort: { none: '٠٪', less: '٥٠٪', regular: '١٠٠٪', extra: '١٢٥٪' },
    caffeine: { regular: 'عادي', decaf: 'ديكاف', extra_shot: 'شوت إضافي' },
    caffeineShort: { regular: 'عادي', decaf: 'ديكاف', extra_shot: '+شوت' },
  },
  cantinaLabels: {
    categories: { appetizer: 'المقبلات', meal: 'الأطباق الرئيسية', dessert: 'الحلويات' },
    dietary: {
      halal: 'حلال',
      kosher: 'كوشر',
      no_alcohol: 'بدون كحول',
      no_pork: 'بدون خنزير',
      vegan: 'نباتي صرف',
    },
    spice: { mild: 'خفيف', medium: 'متوسط', spicy: 'حار' },
    allergens: {
      nuts: 'مكسرات / فول سوداني',
      dairy: 'ألبان',
      gluten: 'غلوتين',
      egg: 'بيض',
      sesame: 'سمسم',
    },
    exclusions: {
      containsPork: 'يحتوي على لحم خنزير',
      containsAlcohol: 'يحتوي على كحول',
      notKosherPorkDairy: 'غير كوشر (خنزير وألبان)',
      notKosher: 'غير كوشر',
      notVegan: 'غير نباتي صرف',
    },
  },
  burgers: [
    {
      id: 'classic_smash',
      name: 'كلاسيك سماش',
      shortName: 'سماش',
      tagline: 'لحم بقري محمّر بحواف مقرمشة، جبن أمريكي، مخلل وخس وصوص البيت',
      price: 11.5,
      image: '/kiosk/burgers/classic-smash.jpg',
      defaults: {
        patties: 'double',
        cheese: 'american',
        heat: 'mild',
        bun: 'brioche',
        toppings: ['pickles', 'lettuce', 'tomato', 'onions', 'sauce'],
      },
    },
    {
      id: 'truffle_swiss',
      name: 'ترافل سويس',
      shortName: 'ترافل',
      tagline: 'لحم بقري مشوي، جبن سويسري ذائب، فطر كريميني، بصل وأيولي الكمأة',
      price: 13.5,
      image: '/kiosk/burgers/truffle-swiss.jpg',
      defaults: {
        patties: 'single',
        cheese: 'swiss',
        heat: 'mild',
        bun: 'brioche',
        toppings: ['mushrooms', 'onions', 'sauce'],
      },
    },
    {
      id: 'nashville_chicken',
      name: 'ناشفيل كريسبي',
      shortName: 'ناشفيل',
      tagline: 'دجاج مقرمش متبّل باللبن، مخلل، خس طازج وصوص كمباك',
      price: 12.5,
      image: '/kiosk/burgers/nashville-chicken.jpg',
      defaults: {
        patties: 'single',
        cheese: 'none',
        heat: 'spicy',
        bun: 'brioche',
        toppings: ['pickles', 'lettuce', 'sauce'],
      },
    },
    {
      id: 'smoky_bbq',
      name: 'سموكي باربكيو بيكون',
      shortName: 'باربكيو',
      tagline: 'لحم مشوي على الفحم، شيدر معتّق، بيكون مدخّن، بصل وصلصة باربكيو',
      price: 14.0,
      image: '/kiosk/burgers/smoky-bbq.jpg',
      defaults: {
        patties: 'single',
        cheese: 'cheddar',
        heat: 'medium',
        bun: 'brioche',
        toppings: ['bacon', 'onions', 'pickles', 'sauce'],
      },
    },
  ],
  burgerBuzz: {
    classic_smash: {
      rating: 4.9,
      reviewCount: 1428,
      wouldOrderAgainPct: 98,
      orderedToday: 94,
      hypeBadge: 'الأكثر طلباً #١',
      flavorTags: ['حواف مقرمشة', 'جبن ذائب', 'صوص البيت'],
      headlineQuote: 'الحواف المقرمشة خلّتني أنسى كل برغر ثاني.',
      headlineAuthor: 'مايا ك.',
      reviews: [
        {
          author: 'مايا ك.',
          rating: 5,
          timeAgo: 'منذ ١٤ دقيقة',
          verifiedCombo: 'دبل · جبن أمريكي · مخلل إضافي',
          quote: 'الحواف المقرمشة خلّتني أنسى كل برغر ثاني. طري من الداخل ومقرمش في كل قضمة!',
        },
        {
          author: 'ديفون ر.',
          rating: 5,
          timeAgo: 'منذ ساعة',
          verifiedCombo: 'تريبل · شيدر · + بيكون',
          quote: 'طلبت تريبل مع بيكون وكان خيالي. عصارة وطعم شواء مضبوط مئة بالمئة.',
        },
        {
          author: 'ليلى س.',
          rating: 5,
          timeAgo: 'منذ ٣ ساعات',
          verifiedCombo: 'دبل · بريوش · صوص البيت',
          quote: 'خبز البريوش المحمّص مع صوص البيت إدمان حقيقي. أكيد برجع أطلبه.',
        },
      ],
    },
    truffle_swiss: {
      rating: 4.9,
      reviewCount: 892,
      wouldOrderAgainPct: 97,
      orderedToday: 61,
      hypeBadge: 'اختيار الشيف',
      flavorTags: ['أيولي الكمأة', 'فطر مشوي', 'جبن سويسري'],
      headlineQuote: 'طعم ستيك هاوس فاخر داخل خبز بريوش محمّص.',
      headlineAuthor: 'ماركو ب.',
      reviews: [
        {
          author: 'ماركو ب.',
          rating: 5,
          timeAgo: 'منذ ٢٢ دقيقة',
          verifiedCombo: 'دبل · سويسري · فطر مشوي',
          quote: 'طعم ستيك هاوس فاخر داخل خبز بريوش محمّص. صوص الكمأة السوداء خرافي.',
        },
        {
          author: 'بريا ن.',
          rating: 5,
          timeAgo: 'منذ ساعتين',
          verifiedCombo: 'سنجل · سويسري · فطر إضافي',
          quote: 'نكهة غنية ومتوازنة — البصل المكرمل مع الجبن السويسري يذوب في الفم.',
        },
        {
          author: 'عمر ح.',
          rating: 5,
          timeAgo: 'منذ ٤ ساعات',
          verifiedCombo: 'دبل · حرارة متوسطة · ترافل',
          quote: 'جرّبته بالصدفة وصار طلبي الثابت كل مرة. ريحته تفتح النفس أول ما يوصل.',
        },
      ],
    },
    nashville_chicken: {
      rating: 4.8,
      reviewCount: 1164,
      wouldOrderAgainPct: 96,
      orderedToday: 78,
      hypeBadge: 'قرمشة ترند',
      flavorTags: ['قرمشة فائقة', 'بهارات ناشفيل', 'صوص كمباك'],
      headlineQuote: 'صوت القرمشة ينسمع من آخر الطاولة!',
      headlineAuthor: 'طارق أ.',
      reviews: [
        {
          author: 'طارق أ.',
          rating: 5,
          timeAgo: 'منذ ٩ دقائق',
          verifiedCombo: 'حار · بريوش · مخلل',
          quote: 'صوت القرمشة ينسمع من آخر الطاولة! حرارة مضبوطة مع صوص كمباك بارد.',
        },
        {
          author: 'كلوي و.',
          rating: 5,
          timeAgo: 'منذ ٥٠ دقيقة',
          verifiedCombo: 'متوسط · لفائف خس',
          quote: 'حتى مع لفائف الخس يظل الدجاج مقرمش لآخر قضمة.',
        },
        {
          author: 'مين-جون ب.',
          rating: 5,
          timeAgo: 'منذ ساعتين',
          verifiedCombo: 'حار · + هالبينو · + جبن',
          quote: 'تتبيلة حارة بنكهة واضحة مو بس حرارة. روعة مع الميلك شيك البارد.',
        },
      ],
    },
    smoky_bbq: {
      rating: 4.9,
      reviewCount: 745,
      wouldOrderAgainPct: 97,
      orderedToday: 53,
      hypeBadge: 'مفضّل الشواء',
      flavorTags: ['صوص باربكيو مدخّن', 'بيكون مقرمش', 'شيدر معتّق'],
      headlineQuote: 'مدخّن وحلو ومقرمش — نكهة شواء أصلية.',
      headlineAuthor: 'سميرة ت.',
      reviews: [
        {
          author: 'سميرة ت.',
          rating: 5,
          timeAgo: 'منذ ٣١ دقيقة',
          verifiedCombo: 'دبل · شيدر · بيكون',
          quote: 'مدخّن وحلو ومقرمش — نكهة شواء أصلية والبيكون مكرمل بالضبط.',
        },
        {
          author: 'لوكاس ج.',
          rating: 5,
          timeAgo: 'منذ ساعة',
          verifiedCombo: 'تريبل · حار · + هالبينو',
          quote: 'أضفت هالبينو مع صوص الباربكيو وصار انفجار نكهات ١٠ من ١٠.',
        },
        {
          author: 'نادية ع.',
          rating: 5,
          timeAgo: 'منذ ٥ ساعات',
          verifiedCombo: 'دبل · شيدر · بصل مقرمش',
          quote: 'مشبع وغني ولذيذ بكل تفاصيله. يستاهل كل لقمة.',
        },
      ],
    },
  },
  sides: [
    {
      id: 'fries',
      category: 'side',
      name: 'بطاطس مقرمشة',
      shortName: 'بطاطس',
      price: 4.5,
      image: '/kiosk/sides/fries.jpg',
      rating: 4.9,
      tag: 'قلي مزدوج مقرمش',
      quote: 'تظل مقرمشة بملح البحر حتى بعد ١٥ دقيقة.',
    },
    {
      id: 'mashed_potato',
      category: 'side',
      name: 'بطاطس مهروسة',
      shortName: 'مهروسة',
      price: 5.0,
      image: '/kiosk/sides/mashed-potato.jpg',
      rating: 4.8,
      tag: 'كريمية بالزبدة',
      quote: 'بطاطس ناعمة بالثوم المشوي تخطف الأنظار.',
    },
    {
      id: 'apple_pie',
      category: 'side',
      name: 'فطيرة تفاح',
      shortName: 'فطيرة تفاح',
      price: 4.5,
      image: '/kiosk/sides/apple-pie.jpg',
      rating: 4.9,
      tag: 'تُقدّم دافئة',
      quote: 'عجينة مقرمشة بالقرفة وحشوة تفاح دافئة!',
    },
  ],
  drinks: [
    {
      id: 'cola',
      category: 'drink',
      name: 'كولا',
      shortName: 'كولا',
      price: 3.0,
      image: '/kiosk/drinks/cola.jpg',
      rating: 4.8,
      tag: 'باردة ومنعشة',
      quote: 'انتعاش مثالي مع ثلج مجروش.',
    },
    {
      id: 'sprite',
      category: 'drink',
      name: 'سبرايت',
      shortName: 'سبرايت',
      price: 3.0,
      image: '/kiosk/drinks/sprite.jpg',
      rating: 4.7,
      tag: 'ليمون منعش',
      quote: 'توازن رائع مع البرغر الغني.',
    },
    {
      id: 'sparkling_water',
      category: 'drink',
      name: 'مياه فوارة',
      shortName: 'فوارة',
      price: 3.0,
      image: '/kiosk/drinks/sparkling-water.jpg',
      rating: 4.8,
      tag: 'نقية وباردة',
      quote: 'مياه معدنية فوارة مع لمسة ليمون.',
    },
    {
      id: 'milkshake',
      category: 'drink',
      name: 'ميلك شيك',
      shortName: 'ميلك شيك',
      price: 6.0,
      image: '/kiosk/drinks/milkshake.jpg',
      rating: 5.0,
      tag: 'مخفوق طازج',
      quote: 'كريمي وكثيف — لا يفوّت مع البطاطس!',
    },
  ],
  cafeMenu: [
    {
      id: 'matcha',
      name: 'ماتشا',
      shortName: 'ماتشا',
      tagline: 'ماتشا احتفالية مخفوقة بقوام حريري ناعم',
      price: 5.5,
      image: '/kiosk/cafe/matcha.jpg',
      defaults: { temp: 'iced', milk: 'oat', sugar: 'regular', caffeine: 'regular' },
    },
    {
      id: 'karak_tea',
      name: 'شاي كرك',
      shortName: 'كرك',
      tagline: 'شاي بالحليب مطبوخ على مهل بالهيل والزعفران',
      price: 4.5,
      image: '/kiosk/cafe/karak-tea.jpg',
      defaults: { temp: 'hot', milk: 'whole', sugar: 'regular', caffeine: 'regular' },
    },
    {
      id: 'iced_tea',
      name: 'شاي مثلج',
      shortName: 'شاي مثلج',
      tagline: 'شاي كهرماني منعش بالليمون الطازج والنعناع',
      price: 4.0,
      image: '/kiosk/cafe/iced-tea.jpg',
      defaults: { temp: 'iced', milk: 'none', sugar: 'less', caffeine: 'regular' },
    },
    {
      id: 'latte',
      name: 'لاتيه',
      shortName: 'لاتيه',
      tagline: 'دبل شوت إسبريسو مع رغوة حليب مخملية',
      price: 5.0,
      image: '/kiosk/cafe/latte.jpg',
      defaults: { temp: 'hot', milk: 'whole', sugar: 'none', caffeine: 'regular' },
    },
    {
      id: 'cortado',
      name: 'كورتادو',
      shortName: 'كورتادو',
      tagline: 'مقدار متساوٍ من الإسبريسو الغني والحليب المبخّر',
      price: 4.5,
      image: '/kiosk/cafe/cortado.jpg',
      defaults: { temp: 'hot', milk: 'whole', sugar: 'none', caffeine: 'regular' },
    },
  ],
  cafeBuzz: [
    {
      rating: 5.0,
      quote: 'ماتشا بارد بحليب الشوفان وسكر خفيف أنعم كوب جرّبته في المدينة.',
      author: 'نورة م.',
      itemLabel: 'ماتشا بارد',
    },
    {
      rating: 4.9,
      quote: 'ريحة الهيل والزعفران في شاي الكرك الحار تسبق أول رشفة.',
      author: 'كريم ف.',
      itemLabel: 'شاي كرك',
    },
    {
      rating: 4.9,
      quote: 'كورتادو متوازن بدون أي مرارة — طقسي اليومي كل صباح.',
      author: 'إيلينا ف.',
      itemLabel: 'كورتادو',
    },
  ],
  cantinaMenu: [
    {
      id: 'guacamole',
      category: 'appetizer',
      name: 'غواكامولي طازج',
      shortName: 'غواكامولي',
      price: 10.5,
      calories: 340,
      defaultSpice: 'mild',
      isMeat: false,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: true,
      image: '/kiosk/mexican/guacamole.jpg',
      description: 'أفوكادو هاس مهروس يدوياً مع هالبينو مشوي ورقائق ذرة دافئة.',
      ingredients: [
        { label: 'أفوكادو هاس طازج', icon: '🥑' },
        { label: 'هالبينو مشوي', icon: '🌶️' },
        { label: 'عصير ليمون طازج', icon: '🍋' },
        { label: 'بصل أبيض وطماطم', icon: '🍅' },
        { label: 'كزبرة طازجة', icon: '🌿' },
        { label: 'رقائق تورتيلا الذرة', icon: '🌽' },
      ],
      allergens: [],
      dietaryTags: ['حلال', 'كوشر', 'نباتي صرف', 'خالي غلوتين'],
      chefNote: 'خالٍ طبيعياً من جميع مسببات الحساسية الرئيسية والخنزير والكحول.',
    },
    {
      id: 'elote',
      category: 'appetizer',
      name: 'إلوتي ذرة مشوية',
      shortName: 'إلوتي',
      price: 9.0,
      calories: 390,
      defaultSpice: 'medium',
      isMeat: false,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/elote.jpg',
      description: 'ذرة حلوة مشوية على اللهب مع كريما تشيبوتلي وجبن كوتيخا وتاجين.',
      ingredients: [
        { label: 'ذرة حلوة مشوية', icon: '🌽' },
        { label: 'جبن كوتيخا معتّق', icon: '🧀', alert: 'ألبان' },
        { label: 'كريما تشيبوتلي', icon: '🥛', alert: 'ألبان · بيض' },
        { label: 'بهار تاجين بالليمون', icon: '🌶️' },
        { label: 'كزبرة وليمون طازج', icon: '🌿' },
      ],
      allergens: ['dairy', 'egg'],
      dietaryTags: ['حلال', 'كوشر', 'نباتي', 'خالي غلوتين'],
      chefNote: 'يحتوي على ألبان وبيض. خالٍ من الخنزير والكحول.',
    },
    {
      id: 'birria_tacos',
      category: 'meal',
      name: 'بيريا كيسا-تاكو',
      shortName: 'بيريا تاكو',
      price: 16.5,
      calories: 680,
      defaultSpice: 'medium',
      isMeat: true,
      containsPork: true,
      containsAlcohol: false,
      isKosher: false,
      isVegan: false,
      image: '/kiosk/mexican/birria-tacos.jpg',
      description: '٣ تاكو ذرة مقرمشة بالفلفل مع لحم مطهو ببطء وجبن أواكساكا ومرق الكونسوميه.',
      ingredients: [
        { label: 'لحم بقري وكارنيتاس خنزير', icon: '🥩', alert: 'خنزير' },
        { label: 'فلفل غواخيو وأنـتشو', icon: '🌶️' },
        { label: 'جبن أواكساكا ذائب', icon: '🧀', alert: 'ألبان' },
        { label: 'تورتيلا ذرة', icon: '🌽' },
        { label: 'مرق بيريا الغني', icon: '🍲' },
        { label: 'بصل أبيض وكزبرة', icon: '🌿' },
      ],
      allergens: ['dairy'],
      dietaryTags: ['خالي غلوتين', 'بدون مكسرات'],
      chefNote: 'الوصفة التقليدية تشمل لحم خنزير وجبن أواكساكا. اختر "لحم بقري فقط" لإزالة الخنزير.',
    },
    {
      id: 'mole_poblano',
      category: 'meal',
      name: 'تشيكن مولي بوبلانو',
      shortName: 'تشيكن مولي',
      price: 19.0,
      calories: 740,
      defaultSpice: 'medium',
      isMeat: true,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/mole-poblano.jpg',
      description: 'دجاج حلال مطهو ببطء بصلصة المولي المكسيكية الغنية بالشوكولاتة والفلفل.',
      ingredients: [
        { label: 'فخذ دجاج حلال وكوشر', icon: '🍗' },
        { label: 'شوكولاتة أواكساكا الداكنة', icon: '🍫' },
        { label: 'فول سوداني ولوز محمّص', icon: '🥜', alert: 'مكسرات' },
        { label: 'بذور سمسم محمّصة', icon: '🫘', alert: 'سمسم' },
        { label: 'فلفل باسيلا وأنتشو', icon: '🌶️' },
        { label: 'أرز بالكزبرة وتورتيلا ذرة', icon: '🍚' },
      ],
      allergens: ['nuts', 'sesame'],
      dietaryTags: ['حلال', 'كوشر', 'خالي غلوتين', 'خالي ألبان'],
      chefNote: 'تنبيه: صلصة المولي تحتوي على فول سوداني ولوز وسمسم. خالية من الخنزير والألبان والكحول.',
    },
    {
      id: 'churros',
      category: 'dessert',
      name: 'تشوروز بالكراميل',
      shortName: 'تشوروز',
      price: 8.5,
      calories: 460,
      defaultSpice: 'mild',
      isMeat: false,
      containsPork: false,
      containsAlcohol: false,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/churros.jpg',
      description: 'أصابع تشوروز مقرمشة بالقرفة والسكر مع صوص كاخيتا كراميل دافئ.',
      ingredients: [
        { label: 'عجينة شو بدقيق القمح', icon: '🌾', alert: 'غلوتين' },
        { label: 'بيض وزبدة طبيعية', icon: '🥚', alert: 'بيض · ألبان' },
        { label: 'قرفة وسكر قصب', icon: '✨' },
        { label: 'كراميل كاخيتا دافئ', icon: '🥛', alert: 'ألبان' },
        { label: 'تغميسة شوكولاتة مكسيكية', icon: '🍫' },
      ],
      allergens: ['gluten', 'dairy', 'egg'],
      dietaryTags: ['حلال', 'كوشر', 'نباتي', 'بدون مكسرات'],
      chefNote: 'يحتوي على غلوتين القمح والألبان والبيض. خالٍ من الكحول والمكسرات.',
    },
    {
      id: 'tres_leches',
      category: 'dessert',
      name: 'كيك تريس ليتشيس بالرم',
      shortName: 'تريس ليتشيس',
      price: 9.5,
      calories: 510,
      defaultSpice: 'mild',
      isMeat: false,
      containsPork: false,
      containsAlcohol: true,
      isKosher: true,
      isVegan: false,
      image: '/kiosk/mexican/tres-leches.jpg',
      description: 'كيك إسفنجي مشرّب بثلاثة أنواع حليب ورم داكن معتّق مع كريمة الفانيليا.',
      ingredients: [
        { label: 'كيك إسفنجي بدقيق القمح', icon: '🌾', alert: 'غلوتين' },
        { label: 'ثلاثة أنواع حليب وكريمة', icon: '🥛', alert: 'ألبان' },
        { label: 'بيض كامل', icon: '🥚', alert: 'بيض' },
        { label: 'رم مكسيكي معتّق', icon: '🥃', alert: 'كحول' },
        { label: 'فانيليا وفراولة طازجة', icon: '🍓' },
      ],
      allergens: ['gluten', 'dairy', 'egg'],
      dietaryTags: ['كوشر', 'نباتي', 'بدون مكسرات'],
      chefNote: 'يحتوي على كحول (رم معتّق) وألبان وغلوتين وبيض. غير حلال.',
    },
  ],
  cantinaBuzz: [
    {
      rating: 5.0,
      quote: 'تغميس البيريا تاكو المقرمشة في مرق الكونسوميه تجربة لا تُنسى.',
      author: 'ماتيو ر.',
      itemLabel: 'بيريا كيسا-تاكو',
    },
    {
      rating: 4.9,
      quote: 'رائع إني أقدر أتأكد من الحلال ومسببات الحساسية لكل طبق بضغطة واحدة.',
      author: 'ياسمين ك.',
      itemLabel: 'إلوتي ذرة مشوية',
    },
    {
      rating: 4.9,
      quote: 'التشوروز الدافئ بالقرفة وكراميل الكاخيتا اختفى في ثلاثين ثانية.',
      author: 'دانيال س.',
      itemLabel: 'تشوروز بالكراميل',
    },
  ],
}

export function getStorefrontCopy(locale: Locale = LOCALE): StorefrontCopy {
  return locale === 'ar' ? AR_COPY : EN_COPY
}

export const COPY: StorefrontCopy = LOCALE === 'ar' ? AR_COPY : EN_COPY

export function getDishExclusionReasons(
  dish: MexicanDish,
  dietaryRules: DietaryRuleId[],
  locale: Locale = LOCALE,
): string[] {
  const ex = getStorefrontCopy(locale).cantinaLabels.exclusions
  const reasons: string[] = []
  if (dietaryRules.includes('halal')) {
    if (dish.containsPork) reasons.push(ex.containsPork)
    if (dish.containsAlcohol) reasons.push(ex.containsAlcohol)
  }
  if (dietaryRules.includes('kosher') && !dish.isKosher) {
    reasons.push(dish.containsPork ? ex.notKosherPorkDairy : ex.notKosher)
  }
  if (dietaryRules.includes('no_alcohol') && dish.containsAlcohol && !reasons.includes(ex.containsAlcohol)) {
    reasons.push(ex.containsAlcohol)
  }
  if (dietaryRules.includes('no_pork') && dish.containsPork && !reasons.includes(ex.containsPork)) {
    reasons.push(ex.containsPork)
  }
  if (dietaryRules.includes('vegan') && !dish.isVegan) {
    reasons.push(ex.notVegan)
  }
  return reasons
}
