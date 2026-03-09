import { useSuspenseQuery, useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'

import { MapEditor, type Tool } from '#/features/maps/components/map-editor'
import { MapToolbar } from '#/features/maps/components/map-toolbar'
import { deserializePath } from '#/features/maps/utils/path'
import { base64ToUint8Array } from '#/features/maps/utils/bitfield'
import { getMapQuery, getMapVersionQuery } from '#/server/maps/get'
import { findRoute } from '#/server/maps/routes'
import { updateObstacles } from '#/server/maps/update-obstacles'
import { routeDetailQuery } from '#/server/maps/get-routes'

export const Route = createFileRoute('/_authwall/_sidebar/maps/$id/')({
  staticData: { title: 'Map viewer' },
  loader: async ({ context, params }) => {
    // try to make sure it's loaded
    try {
      await context.queryClient.ensureQueryData(getMapQuery(params.id))
    } catch (e) {
      // let it handle in the component or error boundary (page)
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()
  const queryClient = useQueryClient()
  
  const { data: map } = useSuspenseQuery(getMapQuery(id))

  // Editor State
  const [activeTool, setActiveTool] = useState<Tool>('obstacle')
  const [obstaclesBase64, setObstaclesBase64] = useState<string>(map.obstacles)
  const [start, setStart] = useState<{ x: number; y: number } | null>(null)
  const [end, setEnd] = useState<{ x: number; y: number } | null>(null)
  const [waypoints, setWaypoints] = useState<{ x: number; y: number }[]>(map.waypoints || [])
  const [path, setPath] = useState<{ x: number; y: number }[] | null>(null)

  // Algorithm configuration state
  const [engine, setEngine] = useState<string>('')
  const [algorithm, setAlgorithm] = useState<string>('')
  const [distanceMetric, setDistanceMetric] = useState<string>('')

  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null)

  // Fetch route detail when a route is selected for preview
  const { data: previewRouteDetail } = useQuery({
    ...routeDetailQuery(id, selectedRouteId ?? ''),
    enabled: !!selectedRouteId,
  })

  // Fetch versioned map when previewing a route
  const { data: previewMap } = useQuery({
    ...getMapVersionQuery(id, previewRouteDetail?.version ?? 0),
    enabled: !!previewRouteDetail?.version,
  })

  const isPreviewMode = !!selectedRouteId && !!previewRouteDetail

  // Compute preview path coordinates
  const previewPath = (() => {
    if (!previewRouteDetail?.path) return null
    try {
      const buffer = base64ToUint8Array(previewRouteDetail.path)
      return deserializePath({ start: previewRouteDetail.start, buffer })
    } catch {
      return null
    }
  })()

  const editorWidth = isPreviewMode && previewMap
    ? previewMap.dimensions.width
    : map.dimensions.width
  const editorHeight = isPreviewMode && previewMap
    ? previewMap.dimensions.height
    : map.dimensions.height
  const editorObstacles = isPreviewMode && previewMap
    ? previewMap.obstacles
    : obstaclesBase64
  const editorStart = isPreviewMode
    ? previewRouteDetail.start
    : start
  const editorEnd = isPreviewMode
    ? previewRouteDetail.end
    : end
  const editorWaypoints = isPreviewMode
    ? []
    : waypoints
  const editorPath = isPreviewMode
    ? previewPath
    : path


    const { mutate: doUpdateObstacles, isPending: isSaving } = useMutation({
    mutationFn: async () => {
      const res = await updateObstacles({ data: { id, obstacles: obstaclesBase64 } })
      if (!res.ok) throw new Error(res.error.title)
      return res.value
    },
    onSuccess: () => {
      toast.success('Obstacles saved')
      queryClient.invalidateQueries({ queryKey: ['maps', id] })
    },
    onError: (err) => {
      toast.error('Failed to save obstacles', { description: err.message })
    }
  })

  const { mutate: doFindRoute, isPending: isPathfinding } = useMutation({
    mutationFn: async () => {
      if (!start || !end) {
        throw new Error('Please set a start and end point first')
      }
      const res = await findRoute({
        data: {
          mapId: id,
          start,
          end,
          engine,
          algorithm,
          distanceMetric,
          waypoints: waypoints.length > 0 ? waypoints : undefined,
        }
      })
      if (!res.ok) throw new Error(res.error.title)
      return res.value
    },
    onSuccess: (data) => {
      toast.success('Path found!', { description: `Took ${data.stats.pathfindingTime.toFixed(2)}ms to find a path of length ${data.stats.pathLength}`})
      
      const buffer = base64ToUint8Array(data.path)
      const pathCoords = deserializePath({ start: data.start, buffer })
      setPath(pathCoords)
      queryClient.invalidateQueries({ queryKey: ['maps', id, 'routes'] })
    },
    onError: (err) => {
      toast.error('Pathfinding failed', { description: err.message })
      setPath(null)
    }
  })

  const handleRunPathfinding = () => {
    if (obstaclesBase64 !== map.obstacles) {
      // save obstacles first
      doUpdateObstacles(undefined, {
        onSuccess: () => doFindRoute()
      })
    } else {
      doFindRoute()
    }
  }

  // No-op handlers for preview mode
  const noopPos = () => {}
  const noopWaypoints = () => {}
  const noopObstacles = () => {}

  return (
    <div className="flex w-full h-full overflow-hidden">
      <MapToolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        engine={engine}
        onEngineChange={setEngine}
        algorithm={algorithm}
        onAlgorithmChange={setAlgorithm}
        distanceMetric={distanceMetric}
        onDistanceMetricChange={setDistanceMetric}
        onSaveObstacles={() => doUpdateObstacles()}
        onRunPathfinding={handleRunPathfinding}
        isSaving={isSaving}
        isPathfinding={isPathfinding}
        waypoints={waypoints}
        onWaypointsChange={setWaypoints}
        mapId={id}
        selectedRouteId={selectedRouteId}
        onSelectRoute={setSelectedRouteId}
        isPreviewMode={isPreviewMode}
      />
      
      <div className="flex-1 h-full p-4 min-w-0">
        <MapEditor
          width={editorWidth}
          height={editorHeight}
          obstaclesBase64={editorObstacles}
          start={editorStart}
          end={editorEnd}
          waypoints={editorWaypoints}
          path={editorPath}
          activeTool={isPreviewMode ? 'obstacle' : activeTool}
          onStartChange={isPreviewMode ? noopPos : setStart}
          onEndChange={isPreviewMode ? noopPos : setEnd}
          onWaypointsChange={isPreviewMode ? noopWaypoints : setWaypoints}
          onObstaclesChange={isPreviewMode ? noopObstacles : setObstaclesBase64}
          readOnly={isPreviewMode}
        />
      </div>
    </div>
  )
}
