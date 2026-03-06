import { useQueryClient } from '@tanstack/react-query'
import {
  CalendarIcon,
  ClockIcon,
  GridIcon,
  MapIcon,
  PlusIcon,
  RefreshCwIcon,
  RulerIcon,
  TrashIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/components/ui/dialog'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { Field, FieldError, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { createMap } from '#/server/maps/create'
import { deleteMap } from '#/server/maps/delete'
import type { MapList as MapListType } from '#/server/types/maps'

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const dtf = new Intl.DateTimeFormat('en', {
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
      return rtf.format(Math.round(seconds), division.name)
    }
    seconds /= division.amount
  }

  return dtf.format(new Date(dateStr))
}

function fullDate(dateStr: string): string {
  return dtf.format(new Date(dateStr))
}

type MapListProps = {
  maps: MapListType[]
  isLoading?: boolean
  isError?: boolean
  refetch?: () => void
  isRefetching?: boolean
}

export function MapList({
  maps,
  isLoading,
  isError,
  refetch,
  isRefetching,
}: MapListProps) {
  const sorted = useMemo(
    () =>
      [...maps].sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [maps],
  )

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6 p-6">
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground text-sm">
            {isLoading
              ? 'Loading maps…'
              : isError
                ? 'Error loading maps'
                : `${maps.length} map${maps.length !== 1 ? 's' : ''} in your collection`}
          </p>
          <div className="flex items-center gap-2">
            {refetch && (
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => refetch()}
                disabled={isRefetching || isLoading}
                aria-label="Refresh maps"
              >
                <RefreshCwIcon
                  className={isRefetching || isLoading ? 'animate-spin' : ''}
                />
              </Button>
            )}
            <CreateMapDialog />
          </div>
        </div>

        {isLoading ? (
          <Empty className="border min-h-[320px]">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Spinner />
              </EmptyMedia>
              <EmptyTitle>Loading maps</EmptyTitle>
              <EmptyDescription>
                Fetching your map collection from the server…
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : isError ? (
          <Empty className="border min-h-[320px]">
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="text-destructive bg-destructive/10"
              >
                <MapIcon />
              </EmptyMedia>
              <EmptyTitle>Failed to load maps</EmptyTitle>
              <EmptyDescription>
                We couldn't fetch your maps right now. Please try again.
              </EmptyDescription>
            </EmptyHeader>
            {refetch && (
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
            )}
          </Empty>
        ) : sorted.length === 0 ? (
          <Empty className="border min-h-[320px]">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MapIcon />
              </EmptyMedia>
              <EmptyTitle>No maps yet</EmptyTitle>
              <EmptyDescription>
                Create your first map to start building pathfinding grids.
              </EmptyDescription>
            </EmptyHeader>
            <CreateMapDialog />
          </Empty>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {sorted.map((map) => (
              <MapCard key={map.id} map={map} />
            ))}
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}

function MapCard({ map }: { map: MapListType }) {
  const queryClient = useQueryClient()
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()

    setIsDeleting(true)
    try {
      const result = await deleteMap({ data: { id: map.id } })

      if (!result.ok) {
        toast.error(result.error.title, {
          description: result.error.description,
        })
        return
      }

      toast.success('Map deleted', {
        description: `"${map.name}" has been removed.`,
      })
      await queryClient.invalidateQueries({ queryKey: ['maps', 'own'] })
    } catch {
      toast.error('Something went wrong', {
        description: 'Please try again.',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Card
      size="sm"
      className="group/map-card cursor-pointer transition-all duration-200 hover:ring-primary/30 hover:shadow-md relative"
      onClick={() => {
        window.location.href = `/maps/${map.id}`
      }}
    >
      <AlertDialog>
        <div className="absolute top-2 right-2 opacity-0 group-hover/map-card:opacity-100 transition-opacity">
          <AlertDialogTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={(e) => e.stopPropagation()}
              >
                <TrashIcon />
                <span className="sr-only">Delete map</span>
              </Button>
            }
          />
        </div>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Map</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{map.name}&quot;? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? <Spinner /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CardHeader>
        <CardTitle className="flex items-center gap-2 pr-8">
          <MapIcon className="size-4 text-primary shrink-0" />
          <span className="truncate">{map.name}</span>
        </CardTitle>
        <CardDescription className="sr-only">Map details</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className="gap-1.5 font-mono">
            <GridIcon className="size-3" />
            {map.width} × {map.height}
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 font-mono text-muted-foreground"
          >
            <RulerIcon className="size-3" />
            {(map.width * map.height).toLocaleString()} cells
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="inline-flex items-center gap-1 cursor-default whitespace-nowrap" />
              }
            >
              <CalendarIcon className="size-3 shrink-0" />
              Created {timeAgo(map.createdAt)}
            </TooltipTrigger>
            <TooltipContent>{fullDate(map.createdAt)}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="inline-flex items-center gap-1 cursor-default whitespace-nowrap" />
              }
            >
              <ClockIcon className="size-3 shrink-0" />
              Updated {timeAgo(map.updatedAt)}
            </TooltipTrigger>
            <TooltipContent>{fullDate(map.updatedAt)}</TooltipContent>
          </Tooltip>
        </div>
      </CardContent>
    </Card>
  )
}

function CreateMapDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [width, setWidth] = useState(10)
  const [height, setHeight] = useState(10)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const queryClient = useQueryClient()

  function resetForm() {
    setName('')
    setWidth(10)
    setHeight(10)
    setErrors({})
  }

  function validate() {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = 'Name is required'
    if (width < 1 || width > 1000)
      errs.width = 'Width must be between 1 and 1000'
    if (height < 1 || height > 1000)
      errs.height = 'Height must be between 1 and 1000'
    if (!Number.isInteger(width)) errs.width = 'Width must be a whole number'
    if (!Number.isInteger(height)) errs.height = 'Height must be a whole number'
    return errs
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSubmitting(true)

    try {
      const result = await createMap({
        data: {
          name: name.trim(),
          width,
          height,
        },
      })

      if (!result.ok) {
        toast.error(result.error.title, {
          description: result.error.description,
        })
        return
      }

      toast.success('Map created', {
        description: `"${name.trim()}" is ready to go.`,
      })

      await queryClient.invalidateQueries({ queryKey: ['maps', 'own'] })
      setOpen(false)
      resetForm()
      window.location.href = `/maps/${result.value.id}`
    } catch {
      toast.error('Something went wrong', {
        description: 'Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)
        if (!isOpen) resetForm()
      }}
    >
      <DialogTrigger
        render={
          <Button size="sm">
            <PlusIcon data-icon="inline-start" />
            New map
          </Button>
        }
      />
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create a new map</DialogTitle>
            <DialogDescription>
              Define the name and grid dimensions for your map.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <Field>
              <FieldLabel htmlFor="map-name">Name</FieldLabel>
              <Input
                id="map-name"
                placeholder="My awesome map"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                autoFocus
              />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="map-width">Width</FieldLabel>
                <Input
                  id="map-width"
                  type="number"
                  min={1}
                  max={1000}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  aria-invalid={!!errors.width}
                />
                {errors.width && <FieldError>{errors.width}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="map-height">Height</FieldLabel>
                <Input
                  id="map-height"
                  type="number"
                  min={1}
                  max={1000}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  aria-invalid={!!errors.height}
                />
                {errors.height && <FieldError>{errors.height}</FieldError>}
              </Field>
            </div>

            <p className="text-muted-foreground text-xs">
              Grid size:{' '}
              <span className="font-mono font-medium text-foreground">
                {width} × {height}
              </span>{' '}
              ={' '}
              <span className="font-mono font-medium text-foreground">
                {(width * height).toLocaleString()}
              </span>{' '}
              cells
            </p>
          </div>

          <DialogFooter showCloseButton>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner />
                  Creating…
                </>
              ) : (
                <>
                  <PlusIcon data-icon="inline-start" />
                  Create map
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
