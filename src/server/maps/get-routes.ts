import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { authenticatedFetch } from '../session/authenticated-fetch'

import result, { unwrapResult } from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

export type RouteSummary = {
  id: string
  algorithm: string
  engine: string
  distanceMetric: string
  status: string
  version: number
  start: { x: number; y: number }
  end: { x: number; y: number }
  createdAt: string
  updatedAt: string
}

export type RouteDetail = {
  id: string
  algorithm: string
  engine: string
  distanceMetric: string
  status: string
  version: number
  start: { x: number; y: number }
  end: { x: number; y: number }
  path: string // base64
  stats: {
    nodesVisited: number
    pathLength: number
    timeTakenMs: number
    totalCost: number
    pathfindingTime: number
    totalTime: number
  }
  createdAt: string
  updatedAt: string
}

const getMapRoutesSchema = z.object({
  mapId: z.string().min(1),
})

export const getMapRoutes = createServerFn({ method: 'GET' })
  .inputValidator(getMapRoutesSchema)
  .handler(async ({ data }): Promise<Result<RouteSummary[], GenericError>> => {
    const request = await authenticatedFetch(`/api/maps/${data.mapId}/routes`)
    const json = await request.json()

    if (request.ok) return result.ok(json as RouteSummary[])

    return result.fail({
      title: "Couldn't load routes",
      description:
        json.message ??
        `Received an unexpected status code: ${request.status}`,
    })
  })

const getRouteDetailSchema = z.object({
  mapId: z.string().min(1),
  routeId: z.string().min(1),
})

export const getRouteDetail = createServerFn({ method: 'GET' })
  .inputValidator(getRouteDetailSchema)
  .handler(async ({ data }): Promise<Result<RouteDetail, GenericError>> => {
    const request = await authenticatedFetch(
      `/api/maps/${data.mapId}/routes/${data.routeId}`,
    )
    const json = await request.json()

    if (request.ok) return result.ok(json as RouteDetail)

    return result.fail({
      title: "Couldn't load route",
      description:
        json.message ??
        `Received an unexpected status code: ${request.status}`,
    })
  })


export const mapRoutesQuery = (mapId: string) =>
  queryOptions({
    queryKey: ['maps', mapId, 'routes'],
    queryFn: () => unwrapResult(getMapRoutes({ data: { mapId } })),
    staleTime: 30 * 1000,
  })

export const routeDetailQuery = (mapId: string, routeId: string) =>
  queryOptions({
    queryKey: ['maps', mapId, 'routes', routeId],
    queryFn: () =>
      unwrapResult(getRouteDetail({ data: { mapId, routeId } })),
    staleTime: 5 * 60 * 1000,
  })
