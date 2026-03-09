import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { authenticatedFetch } from '../session/authenticated-fetch'
import type { MapFull } from '../types/maps'

import result, { unwrapResult } from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

const getMapSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().optional(),
})

export const getMap = createServerFn({ method: 'GET' })
  .inputValidator(getMapSchema)
  .handler(async ({ data }): Promise<Result<MapFull, GenericError>> => {
    const url = data.version != null
      ? `/api/maps/${data.id}?version=${data.version}`
      : `/api/maps/${data.id}`
    const request = await authenticatedFetch(url)
    
    const json = await request.json()
    
    if (request.ok) return result.ok(json as MapFull)
      
    return result.fail({
      title: "Couldn't get map",
      description: json.message ?? `Received an unexpected status code: ${request.status}`,
    })
  })

export const getMapQuery = (id: string) =>
  queryOptions({
    queryKey: ['maps', id],
    queryFn: () => unwrapResult(getMap({ data: { id } })),
    staleTime: 5 * 60 * 1000,
  })

export const getMapVersionQuery = (id: string, version: number) =>
  queryOptions({
    queryKey: ['maps', id, 'version', version],
    queryFn: () => unwrapResult(getMap({ data: { id, version } })),
    staleTime: 'static', // versioned maps are immutable
  })

