import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { formatDistanceToNow } from 'date-fns'
import {
  ActivityIcon,
  AlertCircleIcon,
  ClockIcon,
  EyeOffIcon,
  GaugeIcon,
  NetworkIcon,
  RefreshCwIcon,
  ServerIcon,
  TimerIcon,
  ZapIcon,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { Button } from '#/components/ui/button'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { Label } from '#/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '#/components/ui/select'
import { Spinner } from '#/components/ui/spinner'
import { EndpointTrafficCard } from '#/features/server-stats/components/endpoint-traffic.tsx'
import { OverviewCard } from '#/features/server-stats/components/overview-card.tsx'
import { ResponseTimesCard } from '#/features/server-stats/components/response-times-card.tsx'
import { StatusCodesCard } from '#/features/server-stats/components/status-codes.tsx'
import { getServerStatsQuery } from '#/server/metadata/stats'

export const Route = createFileRoute('/_authwall/_sidebar/server-stats/')({
  staticData: {
    title: 'Server statistics',
  },
  component: RouteComponent,
})

const STATS_ENDPOINT = '/api/metadata/stats'

const AUTO_REFRESH_OPTIONS = [
  { value: '0', label: 'Disabled' },
  { value: '1000', label: '1 second' },
  { value: '3000', label: '3 seconds' },
  { value: '5000', label: '5 seconds' },
  { value: '10000', label: '10 seconds' },
  { value: '30000', label: '30 seconds' },
] as const

function RouteComponent() {
  const { data, isLoading, isError, refetch, isRefetching } =
    useQuery(getServerStatsQuery)

  const [refreshInterval, setRefreshInterval] = useState('0')
  const [hideStatsEndpoint, setHideStatsEndpoint] = useState(false)
  const [isFocused, setIsFocused] = useState(() => document.hasFocus())

  useEffect(() => {
    const onFocus = () => setIsFocused(true)
    const onBlur = () => setIsFocused(false)
    window.addEventListener('focus', onFocus)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  const focusedRefetch = useCallback(() => {
    if (document.hasFocus()) {
      void refetch()
    }
  }, [refetch])

  useEffect(() => {
    const ms = parseInt(refreshInterval)
    if (ms <= 0) return

    const intervalId = setInterval(focusedRefetch, ms)
    return () => clearInterval(intervalId)
  }, [refreshInterval, focusedRefetch])

  const isAutoReloadActive = refreshInterval !== '0'
  const isPaused = isAutoReloadActive && !isFocused

  const triggerLabel = (() => {
    if (!isAutoReloadActive) return 'Auto-reload off'
    if (isPaused) return 'Paused'
    const opt = AUTO_REFRESH_OPTIONS.find((o) => o.value === refreshInterval)
    return `Every ${opt?.label ?? refreshInterval}`
  })()

  function filterEndpoints<T>(record: Record<string, T>): Record<string, T> {
    if (!hideStatsEndpoint) return record
    return Object.fromEntries(
      Object.entries(record).filter(([key]) => key !== STATS_ENDPOINT),
    )
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <Empty className="border min-h-80">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Spinner />
            </EmptyMedia>
            <EmptyTitle>Loading statistics</EmptyTitle>
            <EmptyDescription>
              Fetching initial server statistics...
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="p-6">
        <Empty className="border min-h-80">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="text-destructive bg-destructive/10"
            >
              <AlertCircleIcon />
            </EmptyMedia>
            <EmptyTitle>Failed to load statistics</EmptyTitle>
            <EmptyDescription>
              We couldn't fetch server stats right now. Please try again.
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
    <div className="flex flex-col gap-8 p-6">
      {/* for now a slightly hacky way to make the mobile layout nicer */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight mb-1">
            Server Statistics
          </h1>
          <p className="text-muted-foreground">
            Live performance metrics and endpoint traffic
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Checkbox
              id="hide-stats"
              checked={hideStatsEndpoint}
              onCheckedChange={(checked) => setHideStatsEndpoint(checked)}
            />
            <Label
              htmlFor="hide-stats"
              className="text-xs text-muted-foreground cursor-pointer whitespace-nowrap"
            >
              <EyeOffIcon className="size-4" />
              Hide stats endpoint
            </Label>
          </div>
          <Select
            value={refreshInterval}
            onValueChange={(v) => setRefreshInterval(v ?? '0')}
          >
            <SelectTrigger
              className={
                isPaused
                  ? 'border-yellow-500 text-yellow-600 dark:border-yellow-400 dark:text-yellow-400'
                  : ''
              }
            >
              <TimerIcon className="size-3.5" />
              <span>{triggerLabel}</span>
            </SelectTrigger>
            <SelectContent>
              {AUTO_REFRESH_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCwIcon
              data-icon="inline-start"
              className={isRefetching ? 'animate-spin' : ''}
            />
            Reload
          </Button>
        </div>
      </div>

      {/* main overview */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <ServerIcon className="size-5 text-primary" />
          <h2 className="text-xl font-semibold">Overview</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <OverviewCard
            icon={<ClockIcon className="size-4" />}
            label="Uptime"
            value={formatDistanceToNow(new Date(data.bootTime))}
            description="Since last boot"
          />
          <OverviewCard
            icon={<ActivityIcon className="size-4" />}
            label="Total Requests"
            value={data.requests.totalRequests.toLocaleString()}
            description="Across all endpoints"
          />
          <OverviewCard
            icon={<ZapIcon className="size-4" />}
            label="Most Popular"
            value={data.popularEndpoints.mostPopular}
            description={`${data.popularEndpoints.requestCount} requests`}
            truncateValue
          />
          <OverviewCard
            icon={<NetworkIcon className="size-4" />}
            label="Endpoints"
            value={String(Object.keys(data.endpointCounts).length)}
            description="Monitored routes"
          />
        </div>
      </section>

      {/* response times */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <GaugeIcon className="size-5 text-primary" />
          <h2 className="text-xl font-semibold">Response Times</h2>
        </div>
        <ResponseTimesCard
          responseTimes={filterEndpoints(data.responseTimes)}
        />
      </section>

      {/* endpoint traffic */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <ActivityIcon className="size-5 text-primary" />
          <h2 className="text-xl font-semibold">Endpoint traffic</h2>
        </div>
        <EndpointTrafficCard
          endpointCounts={filterEndpoints(data.endpointCounts)}
        />
      </section>

      {/* status codes */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <NetworkIcon className="size-5 text-primary" />
          <h2 className="text-xl font-semibold">Status codes</h2>
        </div>
        <StatusCodesCard
          statusCodes={data.statusCodes}
          totalRequests={data.requests.totalRequests}
        />
      </section>
    </div>
  )
}
