type Success<T> = {
  ok: true
  value: T
}

type Failure<TError> = {
  ok: false
  error: TError
}

export type Result<T, TError> = Success<T> | Failure<TError>

const ok = <T>(value: T): Result<T, never> => ({ ok: true, value })
const fail = <TError>(error: TError): Result<never, TError> => ({
  ok: false,
  error,
})

export async function unwrapResult<T, TError extends GenericError>(
  promise: Promise<Result<T, TError>>,
): Promise<T> {
  const res = await promise
  if (!res.ok) throw new Error(res.error.description)
  return res.value
}

export type GenericError = { title: string; description: string }

export default { ok, fail }
