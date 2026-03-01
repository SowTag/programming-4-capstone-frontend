import { createServerFn } from '@tanstack/react-start'
import { useAppSession } from '../session/cookies'
import result, { type GenericError, type Result } from '#/lib/result'

export const logout = createServerFn({ method: 'POST' }).handler(
    async (): Promise<Result<null, GenericError>> => {
        try {
            const session = await useAppSession()
            await session.clear()

            return result.ok(null)
        } catch (error) {
            return result.fail({
                title: "Couldn't log you out",
                description: `Something unexpected happened: ${error}`,
            })
        }
    },
)
