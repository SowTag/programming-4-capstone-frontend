import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import {
  AlertCircleIcon,
  CalculatorIcon,
  CpuIcon,
  RefreshCwIcon,
  RouteIcon,
} from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { Toaster } from '#/components/ui/sonner'
import { Spinner } from '#/components/ui/spinner'
import { getAlgorithmInfo } from '#/lib/algorithm-metadata'
import { getAlgorithmsMetadataQuery } from '#/server/algorithms/metadata'

export const Route = createFileRoute('/_authwall/_sidebar/algorithms/')({
  staticData: { title: 'Algorithms' },
  component: RouteComponent,
})

function RouteComponent() {
  const {
    data: algorithms,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery(getAlgorithmsMetadataQuery)

  if (isLoading) {
    return (
      <div className="p-6">
        <Empty className="border min-h-[320px]">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Spinner />
            </EmptyMedia>
            <EmptyTitle>Loading Algorithms</EmptyTitle>
            <EmptyDescription>
              Fetching available algorithms metadata...
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  if (isError || !algorithms) {
    return (
      <div className="p-6">
        <Empty className="border min-h-[320px]">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="text-destructive bg-destructive/10"
            >
              <AlertCircleIcon />
            </EmptyMedia>
            <EmptyTitle>Failed to load metadata</EmptyTitle>
            <EmptyDescription>
              We couldn't fetch the algorithms metadata right now. Please try
              again.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCwIcon
              data-icon="inline-start"
              className={isRefetching ? 'animate-spin' : ''}
            />
            Try again
          </Button>
        </Empty>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-8 p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">
            Algorithms Metadata
          </h1>
          <p className="text-muted-foreground">
            Available configuration options for pathfinding
          </p>
        </div>

        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <RouteIcon className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Pathfinding algorithms</h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
            {algorithms.pathfinding.map((key) => {
              const info = getAlgorithmInfo('pathfinding', key)
              return (
                <Card key={key}>
                  <CardHeader>
                    <CardTitle>{info.title}</CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {key}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {info.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <CalculatorIcon className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Distance metrics</h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
            {algorithms.distanceMode.map((key) => {
              const info = getAlgorithmInfo('distanceMode', key)
              return (
                <Card key={key}>
                  <CardHeader>
                    <CardTitle>{info.title}</CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {key}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {info.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <CpuIcon className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Execution engines</h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
            {algorithms.executionEngine.map((key) => {
              const info = getAlgorithmInfo('executionEngine', key)
              return (
                <Card key={key}>
                  <CardHeader>
                    <CardTitle>{info.title}</CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {key}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {info.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      </div>
      <Toaster />
    </>
  )
}
