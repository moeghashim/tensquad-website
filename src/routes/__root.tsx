import type { ReactNode } from 'react'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { SquadmatePortraits } from '@tensquads/ui/squadmates'
import appCss from '../styles/app.css?url'
import { copy } from '../components/home/copy'
import { DIR, LOCALE } from '../lib/locale'
import { BRAND_TITLE, FAVICON, FAVICON_16, FAVICON_PNG, TOUCH_ICON } from '../lib/brand'

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={LOCALE} dir={DIR}>
      <head>
        <HeadContent />
      </head>
      <body>
        <SquadmatePortraits baseUrl="/squadmates/portraits">
          {children}
        </SquadmatePortraits>
        <Scripts />
      </body>
    </html>
  )
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: BRAND_TITLE },
      { name: 'description', content: copy.meta.description },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: FAVICON },
      ...(FAVICON_PNG ? [{ rel: 'icon', type: 'image/png', sizes: '32x32', href: FAVICON_PNG }] : []),
      ...(FAVICON_16 ? [{ rel: 'icon', type: 'image/png', sizes: '16x16', href: FAVICON_16 }] : []),
      ...(TOUCH_ICON ? [{ rel: 'apple-touch-icon', href: TOUCH_ICON }] : []),
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
})
