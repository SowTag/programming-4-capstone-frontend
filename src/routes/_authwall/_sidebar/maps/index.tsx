import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

import { Toaster } from '#/components/ui/sonner'
import { MapList } from '#/features/maps/map-list'
import { getOwnMapsQuery } from '#/server/maps/get-own'

export const Route = createFileRoute('/_authwall/_sidebar/maps/')({
  staticData: { title: 'Maps' },
  component: RouteComponent,
})

function RouteComponent() {
  const {
    data: maps,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery(getOwnMapsQuery)

  return (
    <>
      <MapList
        maps={maps ?? []}
        isLoading={isLoading}
        isError={isError}
        refetch={refetch}
        isRefetching={isRefetching}
      />
      <Toaster />
    </>
  )
}
