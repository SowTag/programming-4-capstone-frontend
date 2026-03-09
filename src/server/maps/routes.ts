import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { authenticatedFetch } from '../session/authenticated-fetch'

import result from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

const findRouteSchema = z.object({
  mapId: z.string().min(1),
  start: z.object({ x: z.number(), y: z.number() }),
  end: z.object({ x: z.number(), y: z.number() }),
  algorithm: z.string(),
  distanceMetric: z.string(),
  engine: z.string(),
  waypoints: z.array(z.object({ x: z.number(), y: z.number() })).optional(),
})

export type PathfindingStats = {
  nodesVisited: number
  pathLength: number
  timeTakenMs: number
  totalCost: number
  pathfindingTime: number
  totalTime: number
}

export type PathfindingResponse = {
  algorithm: string
  distanceMetric: string
  engine: string
  id: string
  status: string
  version: number
  start: { x: number; y: number }
  end: { x: number; y: number }
  path: string // base64
  stats: PathfindingStats
}

export const findRoute = createServerFn({ method: 'POST' })
  .inputValidator(findRouteSchema)
  .handler(
    async ({ data }): Promise<Result<PathfindingResponse, GenericError>> => {
      const { mapId, ...payload } = data
      const request = await authenticatedFetch(`/api/maps/${mapId}/routes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const json = await request.json()

      if (request.ok) {
        return result.ok(json as PathfindingResponse)
      }

      return result.fail({
        title: "Pathfinding failed",
        description:
          json.message ??
          `Received an unexpected status code: ${request.status}`,
      })
    },
  )
