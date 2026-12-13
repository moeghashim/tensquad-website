import { ALL } from '../home/agents'
import { portraitSources } from '../../lib/portraits'
import { copy } from './copy'

export type Member = keyof typeof copy.people
export const squad = Object.keys(copy.people) as Member[]
export const tint = (slug: Member) => ALL.find(agent => agent.slug === slug)!.light

export function Portrait({ slug, bust = false }: { slug: Member; bust?: boolean }) {
  const { src, srcSet } = portraitSources(slug, bust ? 'bust' : 'full')
  return <img src={src} srcSet={srcSet} alt="" width={bust ? 64 : 160} height={bust ? 64 : 198}
    style={bust ? { backgroundColor: tint(slug) } : undefined} />
}
