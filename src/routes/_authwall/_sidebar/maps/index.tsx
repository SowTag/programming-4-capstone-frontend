import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authwall/_sidebar/maps/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authwall/_sidebar/maps"!</div>
}
