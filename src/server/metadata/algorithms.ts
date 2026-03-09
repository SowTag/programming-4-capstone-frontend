import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'

import { authenticatedFetch } from '../session/authenticated-fetch'

import result, { unwrapResult } from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

export type AlgorithmMetadata = {
  [engine: string]: {
    [algorithm: string]: string[]
  }
}

export const getAlgorithmMetadata = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Result<AlgorithmMetadata, GenericError>> => {
    const request = await authenticatedFetch('/api/metadata/algorithms')

    const json = await request.json()

    if (request.ok) return result.ok(json as AlgorithmMetadata)

    return result.fail({
      title: "Couldn't get algorithms",
      description: `Received an unexpected status code: ${request.status}`,
    })
  },
)

export const algorithmMetadataQuery = queryOptions({
  queryKey: ['metadata', 'algorithms'],
  queryFn: () => unwrapResult(getAlgorithmMetadata()),
  staleTime: 15 * 60 * 1000,
})
