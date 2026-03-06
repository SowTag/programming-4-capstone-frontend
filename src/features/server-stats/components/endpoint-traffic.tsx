import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'
import {
  
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '#/components/ui/chart.tsx'
import type {ChartConfig} from '#/components/ui/chart.tsx';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

export function EndpointTrafficCard({
  endpointCounts,
}: {
  endpointCounts: Record<string, number>
}) {
  const chartData = Object.entries(endpointCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([endpoint, count]) => ({ endpoint, count }))

  const chartConfig = {
    count: { label: 'Requests', color: 'var(--chart-1)' },
  } satisfies ChartConfig

  // Dynamic height based on number of endpoints (40px per bar + margins)
  const chartHeight = Math.max(chartData.length * 40, 120)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Request count by endpoint</CardTitle>
        <CardDescription>
          Total hits per route, sorted by volume.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="w-full"
          style={{ height: chartHeight }}
        >
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="endpoint"
              type="category"
              tickLine={false}
              axisLine={false}
              width={160}
              tick={{ fontSize: 11 }}
              tickFormatter={(value: string) =>
                value.length > 24 ? value.substring(0, 22) + '…' : value
              }
            />
            <XAxis type="number" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={999} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
