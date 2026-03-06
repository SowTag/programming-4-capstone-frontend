import { createFileRoute } from '@tanstack/react-router'

import { ensureSession } from '#/server/session/session'

export const Route = createFileRoute('/_authwall')({
  beforeLoad: async () => {
    await ensureSession()
  },
})
