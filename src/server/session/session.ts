import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { useAppSession } from './cookies'

export const ensureSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    if (!(await isLoggedIn())) {
      throw redirect({ to: '/login' })
    }
  },
)

export const isLoggedIn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await useAppSession()

    if (!session.data.token) {
      return false
    }

    // TODO: decode the token and check expiry

    return true
  },
)
