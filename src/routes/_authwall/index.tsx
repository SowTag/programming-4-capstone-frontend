import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authwall/')({
  beforeLoad: () => {
    throw redirect({ to: '/maps' })
  },
})
