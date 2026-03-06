import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'

export function OverviewCard({
  icon,
  label,
  value,
  description,
  truncateValue,
}: {
  icon: React.ReactNode
  label: string
  value: string
  description: string
  truncateValue?: boolean
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <span className="text-muted-foreground">{icon}</span>
      </CardHeader>
      <CardContent>
        <div
          className={`text-2xl font-bold ${truncateValue ? 'truncate' : ''}`}
          title={truncateValue ? value : undefined}
        >
          {value}
        </div>
        <p className="text-muted-foreground text-xs">{description}</p>
      </CardContent>
    </Card>
  )
}
