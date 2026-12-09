import type { AgentSlug } from '@tensquads/ui/schemas'

export const SQUADMATE_PORTRAITS_BASE = '/squadmates/portraits'
export const SHOWCASE_PORTRAITS_BASE = '/mascots/portraits'

export type PortraitVariant = 'bust' | 'full' | 'showcase'

export interface PortraitSources {
  src: string
  srcSet: string
  x1: string
  x2: string
}

/**
 * Centralised URL builder for squadmate v2 portraits.
 * - `bust`: 64 / 128 px round bust crops served from `/squadmates/portraits`
 * - `full`: 160 / 320 px full-body cut-outs (320×396) served from `/squadmates/portraits`
 * - `showcase`: 320 / 640 px design-system portraits served from `/mascots/portraits`
 */
export function portraitSources(slug: AgentSlug | string, variant: PortraitVariant): PortraitSources {
  if (variant === 'showcase') {
    const x1 = `${SHOWCASE_PORTRAITS_BASE}/${slug}-320.webp`
    const x2 = `${SHOWCASE_PORTRAITS_BASE}/${slug}-640.webp`
    return { src: x1, srcSet: `${x1} 1x, ${x2} 2x`, x1, x2 }
  }
  if (variant === 'bust') {
    const x1 = `${SQUADMATE_PORTRAITS_BASE}/${slug}-bust-64.webp`
    const x2 = `${SQUADMATE_PORTRAITS_BASE}/${slug}-bust-128.webp`
    return { src: x1, srcSet: `${x1} 1x, ${x2} 2x`, x1, x2 }
  }
  const x1 = `${SQUADMATE_PORTRAITS_BASE}/${slug}-full-160.webp`
  const x2 = `${SQUADMATE_PORTRAITS_BASE}/${slug}-full-320.webp`
  return { src: x1, srcSet: `${x1} 1x, ${x2} 2x`, x1, x2 }
}
