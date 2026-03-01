import { createServerFn } from '@tanstack/react-start'
import { authenticatedFetch } from '../session/authenticated-fetch'
import result, {
  unwrapResult


} from '#/lib/result'
import type { GenericError, Result } from '#/lib/result';
import { queryOptions } from '@tanstack/react-query'

export type AlgorithmsMetadataResponse = {
  distanceMode: string[]
  executionEngine: string[]
  pathfinding: string[]
}

export const getAlgorithmsMetadata = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Result<AlgorithmsMetadataResponse, GenericError>> => {
    const request = await authenticatedFetch('/api/metadata/algorithms')

    const json = await request.json()

    if (request.ok) return result.ok(json as AlgorithmsMetadataResponse)

    return result.fail({
      title: "Couldn't get algorithm metadata",
      description: `Received an unexpected status code: ${request.status}`,
    })
  },
)

export const getAlgorithmsMetadataQuery = queryOptions({
  queryKey: ['metadata', 'algorithms'],
  queryFn: () => unwrapResult(getAlgorithmsMetadata()),
  staleTime: 'static',
})
