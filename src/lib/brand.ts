import { LOCALE } from './locale'

// Brand name per build. The Arabic site is بنّاء ("builder"); the English site is tensquads.
// Always written lowercase in English, including page titles.
export const BRAND = LOCALE === 'ar' ? 'بنّاء' : 'tensquads'
export const BRAND_TITLE = BRAND

// Logo per build: a mark, then the name.
// English: the Signal lockup (brand v2, D55): a coral figure in a ring, then lowercase "tensquads", one SVG at 475x112.
// Arabic: the brick ب tile (the letter laid in bricks, its dot the coral brick), then بنّاء in El Messiri as an
// outlined wordmark (word.scale sets its height relative to the mark).
export const LOGO =
  LOCALE === 'ar'
    ? { src: '/logo/bannaa-icon.svg', ratio: 1, word: { src: '/logo/bannaa-word.svg', ratio: 1464 / 1294, scale: 1.25 } }
    : { src: '/logo/wordmark.svg', ratio: 475 / 112, word: null }
export const FAVICON = LOCALE === 'ar' ? '/logo/bannaa-icon.svg' : '/logo/favicon.svg'
/** PNG fallback and home-screen icon. The Arabic brand has no raster set yet. */
export const FAVICON_PNG = LOCALE === 'ar' ? null : '/logo/favicon-32.png'
export const TOUCH_ICON = LOCALE === 'ar' ? null : '/logo/apple-touch-icon.png'
/** The English logo is one lockup (mark + wordmark); the Arabic one is icon + word. */
export const LOGO_ALT = LOGO.word ? '' : BRAND

/** Pixel sizes for the mark and (Arabic) wordmark at a given base height. */
export const logoSize = (h: number) => ({ width: Math.round(h * LOGO.ratio), height: h })
export const wordSize = (h: number) => {
  const height = Math.round(h * (LOGO.word?.scale ?? 1))
  return { width: Math.round(height * (LOGO.word?.ratio ?? 1)), height }
}
