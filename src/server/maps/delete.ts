import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { authenticatedFetch } from '../session/authenticated-fetch'

import result from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

const deleteMapSchema = z.object({
  id: z.string().min(1),
})

export type DeleteMapData = z.infer<typeof deleteMapSchema>

export const deleteMap = createServerFn({ method: 'POST' })
  .inputValidator(deleteMapSchema)
  .handler(async ({ data }): Promise<Result<void, GenericError>> => {
    const request = await authenticatedFetch(`/api/maps/${data.id}`, {
      method: 'DELETE',
    })

    if (request.ok) return result.ok(undefined)

    return result.fail({
      title: "Couldn't delete map",
      description: `Received an unexpected status code: ${request.status}`,
    })
  })
