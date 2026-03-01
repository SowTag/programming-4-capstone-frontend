import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authwall/_sidebar/maps/$id/')({
  staticData: { title: 'Map details' },
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return <div>Map data for ID {id}</div>
}
