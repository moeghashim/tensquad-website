import { LOCALE } from '../../lib/locale'

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

/** Convert ASCII digits to Arabic-Indic digits on the Arabic build. */
export function localizeDigits(value: string | number): string {
  const str = String(value)
  if (LOCALE !== 'ar') return str
  return str.replace(/[0-9]/g, digit => ARABIC_DIGITS[Number(digit)])
}

/** Format a two-digit index like 01 / ٠١. */
export function stepNumber(n: number): string {
  return localizeDigits(String(n).padStart(2, '0'))
}

/** Format a price in USD (EN) or SAR (AR) with Arabic-Indic digits in AR. */
export function money(value: number): string {
  if (LOCALE === 'ar') {
    const formatted = Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', '٫')
    return `${localizeDigits(formatted)} ر.س`
  }
  return `$${value.toFixed(2)}`
}

/** Concept photos shared between the Hero live stage and Showcase studio theater. */
export const CONCEPT_PHOTOS = [
  ['/kiosk/cafe/latte.jpg', '/kiosk/cafe/matcha.jpg', '/kiosk/cafe/cortado.jpg'],
  ['/kiosk/burgers/classic-smash.jpg', '/kiosk/burgers/nashville-chicken.jpg', '/kiosk/burgers/truffle-swiss.jpg'],
  ['/kiosk/mexican/birria-tacos.jpg', '/kiosk/mexican/churros.jpg', '/kiosk/mexican/guacamole.jpg'],
] as const

export const CONCEPT_RATINGS = [
  ['4.9', '4.8', '4.9'],
  ['4.9', '4.8', '4.7'],
  ['4.9', '4.8', '4.8'],
] as const
