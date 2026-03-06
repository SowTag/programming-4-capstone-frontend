import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'

import { authenticatedFetch } from '../session/authenticated-fetch'

import result, { unwrapResult } from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

export type ServerStatsResponse = {
  bootTime: string
  endpointCounts: Record<string, number>
  popularEndpoints: {
    mostPopular: string
    requestCount: number
  }
  requests: {
    breakdown: Record<string, Record<string, number>>
    totalRequests: number
  }
  responseTimes: Record<
    string,
    {
      avg: number
      max: number
      min: number
    }
  >
  statusCodes: Record<string, number>
}

// TODO it could be good to return a few things parsed already like the bootTime.
export const getServerStats = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Result<ServerStatsResponse, GenericError>> => {
    const request = await authenticatedFetch('/api/metadata/stats')

    const json = await request.json()

    if (request.ok) return result.ok(json as ServerStatsResponse)

    return result.fail({
      title: "Couldn't get server stats",
      description: `Received an unexpected status code: ${request.status}`,
    })
  },
)

export const getServerStatsQuery = queryOptions({
  queryKey: ['metadata', 'stats'],
  queryFn: () => unwrapResult(getServerStats()),
  staleTime: 60 * 1000,
})
