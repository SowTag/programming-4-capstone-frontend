type Success<T> = {
  ok: true
  value: T
}

type Failure<E> = {
  ok: false
  error: E
}

export type Result<T, E> = Success<T> | Failure<E>

const ok = <T>(value: T): Result<T, never> => ({ ok: true, value })
const fail = <E>(error: E): Result<never, E> => ({ ok: false, error })

export async function unwrapResult<T, E extends GenericError>(
  promise: Promise<Result<T, E>>,
): Promise<T> {
  const res = await promise
  if (!res.ok) throw new Error(res.error.description)
  return res.value
}

export type GenericError = { title: string; description: string }

export default { ok, fail }
