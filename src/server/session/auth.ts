import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { useAppSession } from './cookies'

import { env } from '#/env'
import Result from '#/lib/result'

export const login = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({ username: z.string().min(2), password: z.string().min(6) }),
  )
  .handler(async ({ data }) => {
    const req = await fetch(env.API_BASE_URL + '/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    const response = await req.json()

    if (!req.ok) {
      return Result.fail({
        title: 'Login failed',
        description: response.error?.message ?? 'Please try again.',
      })
    }

    const session = await useAppSession()
    await session.update({ token: response.token })

    return Result.ok({ token: response.token })
  })

export const signup = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({ username: z.string().min(2), password: z.string().min(6) }),
  )
  .handler(async ({ data }) => {
    const req = await fetch(env.API_BASE_URL + '/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    const response = await req.json().catch(() => null)

    if (!req.ok) {
      return Result.fail({
        title: 'Signup failed',
        description: response?.error?.message ?? 'Something went wrong.',
      })
    }

    const loginReq = await fetch(env.API_BASE_URL + '/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    const loginRes = await loginReq.json().catch(() => null)

    if (!loginReq.ok) {
      return Result.fail({
        title: 'Login failed',
        description:
          loginRes?.error?.message ?? 'Account created but failed to log in.',
      })
    }

    const session = await useAppSession()
    await session.update({ token: loginRes.token })

    return Result.ok({ token: loginRes.token })
  })
