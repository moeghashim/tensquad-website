import { createFileRoute } from '@tanstack/react-router'
import { env } from 'cloudflare:workers'
import { z } from 'zod'
import { json, matchesKey, readBody } from '../../lib/waitlist.server'
import type { Signup } from '../../lib/signups'

export const Route = createFileRoute('/api/signups')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = (env as typeof env & { SIGNUPS_ADMIN_KEY?: string }).SIGNUPS_ADMIN_KEY
        if (!key) return json({ error: 'not_configured' }, 503)
        let passcode = request.headers.get('x-admin-key')
        if (passcode === null) {
          const body = await readBody(request)
          if ('error' in body) return body.error
          const parsed = z.object({ passcode: z.string() }).safeParse(body.data)
          passcode = parsed.success ? parsed.data.passcode : ''
        }
        if (!matchesKey(passcode, key)) return json({ error: 'unauthorized' }, 401)
        if (!env.WAITLIST_DB) return json({ error: 'storage_unavailable' }, 503)
        try {
          const { results: signups } = await env.WAITLIST_DB.prepare(
            'SELECT id, email, locale, created_at FROM waitlist_signups ORDER BY created_at DESC, id DESC',
          ).all<Signup>()
          const counts = { total: signups.length, en: 0, ar: 0 }
          for (const row of signups) counts[row.locale]++
          return json({ signups, counts })
        } catch {
          return json({ error: 'storage_unavailable' }, 503)
        }
      },
    },
  },
})
