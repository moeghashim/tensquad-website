import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'
import { z } from 'zod'
import { json, matchesKey, readBody } from '../../lib/waitlist.server'
import type { Signup } from '../../lib/signups'

async function authorize(request: Request, bodyData?: unknown) {
  const key = (env as typeof env & { SIGNUPS_ADMIN_KEY?: string }).SIGNUPS_ADMIN_KEY
  if (!key) return { error: json({ error: 'not_configured' }, 503) }
  let passcode = request.headers.get('x-admin-key')
  if (passcode === null) {
    const parsed = z.object({ passcode: z.string() }).safeParse(bodyData)
    passcode = parsed.success ? parsed.data.passcode : ''
  }
  if (!matchesKey(passcode, key)) return { error: json({ error: 'unauthorized' }, 401) }
  if (!env.WAITLIST_DB) return { error: json({ error: 'storage_unavailable' }, 503) }
  return { db: env.WAITLIST_DB }
}

export const Route = createFileRoute('/api/signups')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let bodyData: unknown
        if (request.headers.get('x-admin-key') === null) {
          const body = await readBody(request)
          if ('error' in body) return body.error
          bodyData = body.data
        }
        const auth = await authorize(request, bodyData)
        if ('error' in auth) return auth.error
        try {
          const { results: signups } = await auth.db.prepare(
            'SELECT id, email, locale, created_at FROM waitlist_signups ORDER BY created_at DESC, id DESC',
          ).all<Signup>()
          const counts = { total: signups.length, en: 0, ar: 0 }
          for (const row of signups) counts[row.locale]++
          return json({ signups, counts })
        } catch {
          return json({ error: 'storage_unavailable' }, 503)
        }
      },
      DELETE: async ({ request }) => {
        const body = await readBody(request)
        if ('error' in body) return body.error
        const auth = await authorize(request, body.data)
        if ('error' in auth) return auth.error
        const parsed = z.object({ id: z.number().int().positive() }).safeParse(body.data)
        if (!parsed.success) return json({ error: 'invalid_id' }, 400)
        try {
          const result = await auth.db.prepare(
            'DELETE FROM waitlist_signups WHERE id = ?1',
          ).bind(parsed.data.id).run()
          return json({ ok: true, deleted: result.meta.changes > 0 })
        } catch {
          return json({ error: 'storage_unavailable' }, 503)
        }
      },
    },
  },
})
