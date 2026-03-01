import { redirect } from '@tanstack/react-router'
import { env } from '#/env'
import { useAppSession } from './cookies'

/**
 * A server-side fetch wrapper that:
 * 1. Prepends `API_BASE_URL` to the given path
 * 2. Injects the `Authorization: Bearer <token>` header from the current session
 * 3. On a 401 response, clears the session cookie and redirects to `/login`
 *
 * @param path  - API path (e.g. `/api/maps`). Gets prepended with `API_BASE_URL`.
 * @param init  - Standard `RequestInit` options (method, body, headers, etc.)
 * @returns       The raw `Response` object.
 */
export async function authenticatedFetch(
    path: string,
    init: RequestInit = {},
): Promise<Response> {
    const session = await useAppSession()
    const token = session.data.token

    const headers = new Headers(init.headers)

    if (token) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    const response = await fetch(env.API_BASE_URL + path, {
        ...init,
        headers,
    })

    if (response.status === 401) {
        await session.update({ token: undefined })
        throw redirect({ to: '/login' })
    }

    return response
}
