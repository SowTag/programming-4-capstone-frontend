import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'

export function ResponseTimesCard({
  responseTimes,
}: {
  responseTimes: Record<string, { avg: number; max: number; min: number }>
}) {
  const entries = Object.entries(responseTimes).sort(
    (a, b) => b[1].avg - a[1].avg,
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Min / Avg / Max (ms)</CardTitle>
        <CardDescription>
          Response time range per endpoint. The bar spans min→max, the marker
          shows the average.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {entries.map(([endpoint, stats]) => {
          const globalMax = Math.max(
            ...Object.values(responseTimes).map((s) => s.max),
          )
          const scale = globalMax > 0 ? 100 / globalMax : 1

          const minPct = stats.min * scale
          const maxPct = stats.max * scale
          const avgPct = stats.avg * scale

          return (
            <div key={endpoint} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-mono text-muted-foreground truncate max-w-[60%]"
                  title={endpoint}
                >
                  {endpoint}
                </span>
                <span className="text-xs font-mono tabular-nums text-foreground">
                  {stats.avg.toFixed(1)}ms avg
                </span>
              </div>

              <div className="relative h-3 w-full rounded-full bg-muted">
                {/* min–max range */}
                <div
                  className="absolute top-0 h-full rounded-full bg-chart-2/40"
                  style={{
                    left: `${minPct}%`,
                    width: `${Math.max(maxPct - minPct, 1)}%`,
                  }}
                />
                {/* avg marker */}
                <div
                  className="absolute top-0 h-full w-1 rounded-full bg-chart-1"
                  style={{ left: `${avgPct}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums">
                <span>min {stats.min.toFixed(1)}ms</span>
                <span>max {stats.max.toFixed(1)}ms</span>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
