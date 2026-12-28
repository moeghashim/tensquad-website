import { LOCALE } from './locale'

// Brand name per build. The Arabic site is بنّاء ("builder"); the English site is tensquads.
// Always written lowercase in English, including page titles.
export const BRAND = LOCALE === 'ar' ? 'بنّاء' : 'tensquads'
export const BRAND_TITLE = BRAND

// Logo per build: a mark, then the name.
// English: the doorway lockup (2026-12-28): an arch with a coral figure standing in it, then lowercase "tensquads", one SVG at 492x112.
// Arabic: the brick ب tile (the letter laid in bricks, its dot the coral brick), then بنّاء in El Messiri as an
// outlined wordmark (word.scale sets its height relative to the mark).
export const LOGO =
  LOCALE === 'ar'
    ? { src: '/logo/bannaa-icon.svg', darkSrc: null, ratio: 1, word: { src: '/logo/bannaa-word.svg', ratio: 1464 / 1294, scale: 1.25 } }
    : { src: '/logo/wordmark.svg', darkSrc: '/logo/wordmark-dark.svg', ratio: 492 / 112, word: null }
export const APP_ICON = LOCALE === 'ar' ? '/logo/bannaa-icon.svg' : '/logo/app-icon.svg'
export const FAVICON = LOCALE === 'ar' ? '/logo/bannaa-icon.svg' : '/logo/favicon.svg?v=2'
/** PNG fallbacks and home-screen icon. The Arabic brand has no raster set yet. */
export const FAVICON_PNG = LOCALE === 'ar' ? null : '/logo/favicon-32.png?v=2'
export const FAVICON_16 = LOCALE === 'ar' ? null : '/logo/favicon-16.png?v=2'
export const TOUCH_ICON = LOCALE === 'ar' ? null : '/logo/apple-touch-icon.png?v=2'
/** The English logo is one lockup (mark + wordmark); the Arabic one is icon + word. */
export const LOGO_ALT = LOGO.word ? '' : BRAND

/** Pixel sizes for the mark and (Arabic) wordmark at a given base height. */
export const logoSize = (h: number) => ({ width: Math.round(h * LOGO.ratio), height: h })
export const wordSize = (h: number) => {
  const height = Math.round(h * (LOGO.word?.scale ?? 1))
  return { width: Math.round(height * (LOGO.word?.ratio ?? 1)), height }
}
