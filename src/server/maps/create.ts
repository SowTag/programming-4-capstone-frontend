import { createServerFn } from '@tanstack/react-start'
import { authenticatedFetch } from '../session/authenticated-fetch'
import result from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'
import { z } from 'zod'

const createMapSchema = z.object({
    name: z.string().min(1),
    width: z.number().int().min(1).max(1000),
    height: z.number().int().min(1).max(1000),
})

export type CreateMapData = z.infer<typeof createMapSchema>

type CreateMapResponse = {
    id: string
}

export const createMap = createServerFn({ method: 'POST' })
    .inputValidator(createMapSchema)
    .handler(async ({ data }): Promise<Result<CreateMapResponse, GenericError>> => {
        const request = await authenticatedFetch('/api/maps', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: data.name,
                width: data.width,
                height: data.height,
            }),
        })

        const json = await request.json()

        if (request.ok) return result.ok({ id: json.id } as CreateMapResponse)

        return result.fail({
            title: "Couldn't create map",
            description: json.message ?? `Received an unexpected status code: ${request.status}`,
        })
    })
