import { authenticatedFetch } from '#/server/session/authenticated-fetch'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

export const Route = createFileRoute('/_authwall/')({
  beforeLoad: async c => {
    await c.context.queryClient.ensureQueryData(query)
  },
  component: RouteComponent,
})

const f = createServerFn({ method: 'GET' }).handler(async() => {
  const r = await authenticatedFetch('/api/users/me');

  const j = await r.json();

  return j;
})

const query = queryOptions({
  queryKey: ['users', 'me'],
  queryFn: () => f(),
  staleTime: 5 * 60
})

function RouteComponent() {
  const { data, error } = useQuery(query)

  return <div>Hello "/_authwall/"! "{JSON.stringify(data) }" err "{error?.message}"</div>
}
