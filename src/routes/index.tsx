import { createFileRoute } from '@tanstack/react-router'
import { WaitlistPage } from '../components/waitlist/WaitlistPage'
import { copy } from '../components/waitlist/copy'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: copy.meta.title },
      { name: 'description', content: copy.meta.description },
    ],
  }),
  component: WaitlistPage,
})
