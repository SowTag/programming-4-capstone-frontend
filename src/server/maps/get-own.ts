import { createServerFn } from '@tanstack/react-start'
import { authenticatedFetch } from '../session/authenticated-fetch'
import result, {
  unwrapResult
  
  
} from '#/lib/result'
import type {GenericError, Result} from '#/lib/result';
import type { MapList } from '../types/maps'
import { queryOptions } from '@tanstack/react-query'

export const getOwnMaps = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Result<MapList[], GenericError>> => {
    const request = await authenticatedFetch('/api/maps')

    const json = await request.json()

    if (request.ok) return result.ok(json as MapList[])

    return result.fail({
      title: "Couldn't get your maps",
      description: `Received an unexpected status code: ${request.status}`,
    })
  },
)

export const getOwnMapsQuery = queryOptions({
  queryKey: ['maps', 'own'],
  queryFn: () => unwrapResult(getOwnMaps()),
  staleTime: 15 * 60,
})
