import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'
import { z } from 'zod'
import { json, readBody } from '../../lib/waitlist.server'

const signup = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  locale: z.enum(['en', 'ar']).default('en'),
  website: z.string().optional(),
})

export const Route = createFileRoute('/api/waitlist')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await readBody(request)
        if ('error' in body) return body.error
        const parsed = signup.safeParse(body.data)
        if (!parsed.success) return json({ error: 'invalid_signup' }, 400)
        const { email, locale, website } = parsed.data
        if (website) return json({ ok: true, alreadySignedUp: false, spot: 1 })
        if (!env.WAITLIST_DB) return json({ error: 'storage_unavailable' }, 503)
        try {
          const result = await env.WAITLIST_DB.prepare(
            'INSERT OR IGNORE INTO waitlist_signups (email, locale) VALUES (?1, ?2)',
          ).bind(email, locale).run()
          const alreadySignedUp = result.meta.changes === 0
          const spot = await env.WAITLIST_DB.prepare(
            'SELECT COUNT(*) AS spot FROM waitlist_signups WHERE id <= (SELECT id FROM waitlist_signups WHERE email = ?1)',
          ).bind(email).first<number>('spot')
          if (!spot || !Number.isInteger(spot) || spot < 1) return json({ error: 'storage_unavailable' }, 503)
          return json({ ok: true, alreadySignedUp, spot }, alreadySignedUp ? 200 : 201)
        } catch {
          return json({ error: 'storage_unavailable' }, 503)
        }
      },
    },
  },
})
