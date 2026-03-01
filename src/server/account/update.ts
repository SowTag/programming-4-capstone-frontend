import { createServerFn } from '@tanstack/react-start'
import { authenticatedFetch } from '../session/authenticated-fetch'
import result, { type GenericError, type Result } from '#/lib/result'
import { z } from 'zod'

const updateSchema = z.object({
    username: z.string().min(2).optional(),
    password: z.string().min(6).optional(),
})

export type UpdateAccountData = z.infer<typeof updateSchema>

export const updateOwnAccount = createServerFn({ method: 'POST' })
    .inputValidator(updateSchema)
    .handler(
        async ({ data }): Promise<Result<null, GenericError>> => {
            const response = await authenticatedFetch('/api/users/me', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            })

            if (response.ok) return result.ok(null)

            const body = await response.json().catch(() => null)

            return result.fail({
                title: "Couldn't update your account",
                description:
                    body?.error?.message ??
                    `Got status code: ${response.status}`,
            })
        },
    )
