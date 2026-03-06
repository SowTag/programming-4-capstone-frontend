import { createServerFn } from '@tanstack/react-start'

import { authenticatedFetch } from '../session/authenticated-fetch'

import result from '#/lib/result'
import type { GenericError, Result } from '#/lib/result'

export const deleteOwnAccount = createServerFn({ method: 'POST' }).handler(
  async (): Promise<Result<null, GenericError>> => {
    const response = await authenticatedFetch('/api/users/me', {
      method: 'DELETE',
    })

    if (response.ok) return result.ok(null)

    return result.fail({
      title: "Couldn't delete your account",
      description: `Got status code: ${response.status}`,
    })
  },
)
