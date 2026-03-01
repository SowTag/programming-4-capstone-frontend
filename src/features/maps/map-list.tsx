import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
    MapIcon,
    PlusIcon,
    GridIcon,
    RulerIcon,
} from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Badge } from '#/components/ui/badge'
import { Spinner } from '#/components/ui/spinner'
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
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
    Field,
    FieldLabel,
    FieldError,
} from '#/components/ui/field'
import {
    Empty,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
    EmptyDescription,
} from '#/components/ui/empty'
import { createMap } from '#/server/maps/create'
import type { MapList as MapListType } from '#/server/types/maps'

type MapListProps = {
    maps: MapListType[]
}

export function MapList({ maps }: MapListProps) {
    return (
        <div className="flex flex-col gap-6 p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Maps</h1>
                    <p className="text-muted-foreground text-sm mt-0.5">
                        {maps.length} map{maps.length !== 1 ? 's' : ''} in your collection
                    </p>
                </div>
                <CreateMapDialog />
            </div>

            {maps.length === 0 ? (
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
                    {maps.map((map) => (
                        <MapCard key={map.id} map={map} />
                    ))}
                </div>
            )}
        </div>
    )
}

function MapCard({ map }: { map: MapListType }) {
    return (
        <Card
            size="sm"
            className="group/map-card cursor-pointer transition-all duration-200 hover:ring-primary/30 hover:shadow-md"
            onClick={() => { window.location.href = `/maps/${map.id}` }}
        >
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MapIcon className="size-4 text-primary shrink-0" />
                    <span className="truncate">{map.name}</span>
                </CardTitle>
                <CardDescription className="sr-only">Map details</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="gap-1.5 font-mono">
                        <GridIcon className="size-3" />
                        {map.width} × {map.height}
                    </Badge>
                    <Badge variant="outline" className="gap-1.5 font-mono text-muted-foreground">
                        <RulerIcon className="size-3" />
                        {(map.width * map.height).toLocaleString()} cells
                    </Badge>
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
        if (width < 1 || width > 1000) errs.width = 'Width must be between 1 and 1000'
        if (height < 1 || height > 1000) errs.height = 'Height must be between 1 and 1000'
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
                            Grid size: <span className="font-mono font-medium text-foreground">{width} × {height}</span>{' '}
                            = <span className="font-mono font-medium text-foreground">{(width * height).toLocaleString()}</span> cells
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