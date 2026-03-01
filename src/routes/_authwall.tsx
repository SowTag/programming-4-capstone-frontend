import { ensureSession } from '#/server/session/session'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authwall')({
    beforeLoad: async () => {
        await ensureSession();
    }
})
