import { env } from "#/env";

import { useSession } from '@tanstack/react-start/server'

export type SessionData = {
    token?: string
}

export async function useAppSession() {
    return useSession<SessionData>({
        name: 'sid',
        password: env.SESSION_ID_COOKIE_SECRET,
        maxAge: 7 * 24 * 60 * 60,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax'
        }
    })
}