import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { authenticatedFetch } from '../session/authenticated-fetch'

import result from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

const updateObstaclesSchema = z.object({
  id: z.string().min(1),
  obstacles: z.string(),
})

export const updateObstacles = createServerFn({ method: 'POST' })
  .inputValidator(updateObstaclesSchema)
  .handler(
    async ({ data }): Promise<Result<{ version: number }, GenericError>> => {
      const request = await authenticatedFetch(`/api/maps/${data.id}/obstacles`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          obstacles: data.obstacles,
        }),
      })

      const json = await request.json()

      if (request.ok) {
        return result.ok({ version: json.version })
      }

      return result.fail({
        title: "Couldn't update obstacles",
        description:
          json.message ??
          `Received an unexpected status code: ${request.status}`,
      })
    },
  )
