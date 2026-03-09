import { useQuery } from '@tanstack/react-query'
import {
  ClockIcon,
  RouteIcon,
  ChevronRightIcon,
  ZapIcon,
  RulerIcon,
  NavigationIcon,
  TimerIcon,
  MapPinIcon,
  CrosshairIcon,
  HistoryIcon,
  RefreshCwIcon,
  AlertTriangleIcon,
} from 'lucide-react'

import { getAlgorithmInfo } from '#/lib/algorithm-metadata'
import { mapRoutesQuery, routeDetailQuery, type RouteSummary } from '#/server/maps/get-routes'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Separator } from '#/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#/components/ui/tooltip'

const relativeTimeFormat = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const dateTimeFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const DIVISIONS: { amount: number; name: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, name: 'seconds' },
  { amount: 60, name: 'minutes' },
  { amount: 24, name: 'hours' },
  { amount: 7, name: 'days' },
  { amount: 4.34524, name: 'weeks' },
  { amount: 12, name: 'months' },
  { amount: Number.POSITIVE_INFINITY, name: 'years' },
]

function timeAgo(dateStr: string): string {
  let seconds = (new Date(dateStr).getTime() - Date.now()) / 1000
  for (const division of DIVISIONS) {
    if (Math.abs(seconds) < division.amount) {
      return relativeTimeFormat.format(Math.round(seconds), division.name)
    }
    seconds /= division.amount
  }
  return dateTimeFormat.format(new Date(dateStr))
}

function fullDate(dateStr: string): string {
  return dateTimeFormat.format(new Date(dateStr))
}

function statusLabel(status: string) {
  switch (status) {
    case 'SUCCESS_PATH_FOUND':
      return { text: 'Path found', variant: 'default' as const }
    case 'SUCCESS_NO_PATH':
      return { text: 'No path', variant: 'secondary' as const }
    case 'ERROR':
      return { text: 'Error', variant: 'destructive' as const }
    default:
      return { text: status, variant: 'outline' as const }
  }
}

export type RouteHistoryPanelProps = {
  mapId: string
  selectedRouteId: string | null
  onSelectRoute: (routeId: string | null) => void
}

export function RouteHistoryPanel({
  mapId,
  selectedRouteId,
  onSelectRoute,
}: RouteHistoryPanelProps) {
  const {
    data: routes,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery(mapRoutesQuery(mapId))

  const sorted = routes
    ? [...routes].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    : []

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium flex items-center gap-1.5">
          <HistoryIcon className="size-3.5" />
          Route history
        </h3>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => refetch()}
          disabled={isRefetching || isLoading}
          aria-label="Refresh routes"
        >
          <RefreshCwIcon
            className={`size-3 ${isRefetching || isLoading ? 'animate-spin' : ''}`}
          />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
          <RefreshCwIcon className="size-3 animate-spin mr-1.5" />
          Loading routes…
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-2 py-4 text-xs text-muted-foreground">
          <AlertTriangleIcon className="size-4 text-destructive" />
          <span>Failed to load routes</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : sorted.length === 0 ? (
        <div className="text-xs text-muted-foreground text-center py-4">
          No routes computed yet.
          <br />
          <span className="text-muted-foreground/60">
            Run pathfinding to create one.
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-0.5">
          {sorted.map((route) => (
            <RouteCard
              key={route.id}
              route={route}
              mapId={mapId}
              isSelected={selectedRouteId === route.id}
              onSelect={() =>
                onSelectRoute(
                  selectedRouteId === route.id ? null : route.id,
                )
              }
            />
          ))}
        </div>
      )}

      {selectedRouteId && (
        <>
          <Separator />
          <RouteDetailView mapId={mapId} routeId={selectedRouteId} />
        </>
      )}
    </div>
  )
}

function RouteCard({
  route,
  mapId: _mapId,
  isSelected,
  onSelect,
}: {
  route: RouteSummary
  mapId: string
  isSelected: boolean
  onSelect: () => void
}) {
  const status = statusLabel(route.status)
  const algoInfo = getAlgorithmInfo('pathfinding', route.algorithm)
  const engineInfo = getAlgorithmInfo('executionEngine', route.engine)

  return (
    <TooltipProvider>
      <button
        type="button"
        onClick={onSelect}
        className={`
          group flex items-start gap-2 w-full text-left px-2.5 py-2 rounded-md 
          text-xs transition-all duration-150 border cursor-pointer
          ${
            isSelected
              ? 'bg-primary/10 border-primary/30 ring-1 ring-primary/20 shadow-sm'
              : 'bg-muted/30 border-transparent hover:bg-muted/60 hover:border-border/50'
          }
        `}
      >
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <RouteIcon className="size-3 text-primary shrink-0" />
            <span className="font-medium truncate">{algoInfo.title}</span>
            <Badge
              variant={status.variant}
              className="text-[10px] px-1.5 py-0 h-4 shrink-0 ml-auto"
            >
              {status.text}
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="inline-flex items-center gap-0.5 cursor-default whitespace-nowrap" />
                }
              >
                <ZapIcon className="size-2.5" />
                {engineInfo.title}
              </TooltipTrigger>
              <TooltipContent>Execution engine</TooltipContent>
            </Tooltip>
            <span className="text-border">·</span>
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="inline-flex items-center gap-0.5 cursor-default whitespace-nowrap" />
                }
              >
                <RulerIcon className="size-2.5" />
                {getAlgorithmInfo('distanceMode', route.distanceMetric).title}
              </TooltipTrigger>
              <TooltipContent>Distance metric</TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground/70">
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="inline-flex items-center gap-0.5 cursor-default whitespace-nowrap" />
                }
              >
                <ClockIcon className="size-2.5" />
                {timeAgo(route.createdAt)}
              </TooltipTrigger>
              <TooltipContent>{fullDate(route.createdAt)}</TooltipContent>
            </Tooltip>
            <span className="text-border">·</span>
            <span className="font-mono">v{route.version}</span>
          </div>
        </div>

        <ChevronRightIcon
          className={`size-3.5 shrink-0 mt-0.5 text-muted-foreground/50 transition-transform ${
            isSelected ? 'rotate-90 text-primary' : 'group-hover:translate-x-0.5'
          }`}
        />
      </button>
    </TooltipProvider>
  )
}

function RouteDetailView({
  mapId,
  routeId,
}: {
  mapId: string
  routeId: string
}) {
  const { data: route, isLoading, isError } = useQuery(routeDetailQuery(mapId, routeId))

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4 text-xs text-muted-foreground">
        <RefreshCwIcon className="size-3 animate-spin mr-1.5" />
        Loading route details…
      </div>
    )
  }

  if (isError || !route) {
    return (
      <div className="text-xs text-destructive text-center py-3">
        Failed to load route details.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2.5 animate-in fade-in duration-200">
      <h4 className="text-xs font-medium text-muted-foreground">Route details</h4>

      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-1.5 text-xs bg-primary/5 px-2 py-1.5 rounded-md border border-primary/10">
          <MapPinIcon className="size-3 text-primary shrink-0" />
          <div>
            <span className="text-muted-foreground text-[10px] block">Start</span>
            <span className="font-mono text-foreground">
              ({route.start.x}, {route.start.y})
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs bg-destructive/5 px-2 py-1.5 rounded-md border border-destructive/10">
          <CrosshairIcon className="size-3 text-destructive shrink-0" />
          <div>
            <span className="text-muted-foreground text-[10px] block">End</span>
            <span className="font-mono text-foreground">
              ({route.end.x}, {route.end.y})
            </span>
          </div>
        </div>
      </div>

      {route.stats && (
        <div className="grid grid-cols-2 gap-1.5">
          <StatItem
            icon={<NavigationIcon className="size-3" />}
            label="Nodes visited"
            value={route.stats.nodesVisited.toLocaleString()}
          />
          <StatItem
            icon={<RouteIcon className="size-3" />}
            label="Path length"
            value={route.stats.pathLength.toLocaleString()}
          />
          <StatItem
            icon={<TimerIcon className="size-3" />}
            label="Pathfinding"
            value={`${route.stats.pathfindingTime.toFixed(2)}ms`}
          />
          <StatItem
            icon={<ClockIcon className="size-3" />}
            label="Total time"
            value={`${route.stats.totalTime.toFixed(2)}ms`}
          />
        </div>
      )}
    </div>
  )
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs bg-muted/40 px-2 py-1.5 rounded border border-border/50">
      <span className="text-muted-foreground shrink-0">{icon}</span>
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] text-muted-foreground leading-tight">
          {label}
        </span>
        <span className="font-mono text-foreground font-medium truncate">
          {value}
        </span>
      </div>
    </div>
  )
}
