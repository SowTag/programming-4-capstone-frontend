import { useSuspenseQuery } from '@tanstack/react-query'
import { MapPinIcon, CrosshairIcon, RouteIcon, SquareIcon, PlayIcon, SaveIcon, XIcon, ChevronUpIcon, ChevronDownIcon, EyeIcon } from 'lucide-react'

import type { Tool } from './map-editor'
import { RouteHistoryPanel } from './route-history-panel'
import { getAlgorithmInfo } from '#/lib/algorithm-metadata'
import { algorithmMetadataQuery } from '#/server/metadata/algorithms'

import { Button } from '#/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '#/components/ui/select'
import { Separator } from '#/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '#/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '#/components/ui/tooltip'
import { useEffect } from 'react'

export type MapToolbarProps = {
  activeTool: Tool
  onToolChange: (tool: Tool) => void
  
  engine: string
  onEngineChange: (engine: string) => void
  
  algorithm: string
  onAlgorithmChange: (algorithm: string) => void
  
  distanceMetric: string
  onDistanceMetricChange: (metric: string) => void
  
  onSaveObstacles: () => void
  onRunPathfinding: () => void
  
  isSaving: boolean
  isPathfinding: boolean
  
  waypoints: {x: number, y: number}[]
  onWaypointsChange: (wps: {x: number, y: number}[]) => void

  mapId: string
  selectedRouteId: string | null
  onSelectRoute: (routeId: string | null) => void
  isPreviewMode: boolean
}

export function MapToolbar({
  activeTool,
  onToolChange,
  engine,
  onEngineChange,
  algorithm,
  onAlgorithmChange,
  distanceMetric,
  onDistanceMetricChange,
  onSaveObstacles,
  onRunPathfinding,
  isSaving,
  isPathfinding,
  waypoints,
  onWaypointsChange,
  mapId,
  selectedRouteId,
  onSelectRoute,
  isPreviewMode,
}: MapToolbarProps) {
  const { data: metadata } = useSuspenseQuery(algorithmMetadataQuery)

  const engines = Object.keys(metadata)
  const algorithms = metadata[engine] ? Object.keys(metadata[engine]) : []
  const distanceMetrics = metadata[engine]?.[algorithm] || []

  useEffect(() => {
    if (!engines.includes(engine) && engines.length > 0) {
      onEngineChange(engines[0])
    }
  }, [engines, engine, onEngineChange])

  useEffect(() => {
    if (!algorithms.includes(algorithm) && algorithms.length > 0) {
      onAlgorithmChange(algorithms[0])
    }
  }, [algorithms, algorithm, onAlgorithmChange])

  useEffect(() => {
    if (!distanceMetrics.includes(distanceMetric) && distanceMetrics.length > 0) {
      onDistanceMetricChange(distanceMetrics[0])
    }
  }, [distanceMetrics, distanceMetric, onDistanceMetricChange])

  return (
    <div className="flex flex-col gap-6 p-4 w-72 shrink-0 border-r border-border overflow-y-auto hidden md:flex">
      {isPreviewMode && (
        <div className="flex items-center gap-2 px-3 py-2 text-xs bg-primary/10 border border-primary/20 rounded-lg text-primary">
          <EyeIcon className="size-3.5 shrink-0" />
          <div className="flex-1">
            <span className="font-medium">Previewing route</span>
            <p className="text-primary/70 text-[10px] mt-0.5">Map shown at route's version. Click route again to exit.</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="size-5 text-primary hover:text-primary shrink-0"
            onClick={() => onSelectRoute(null)}
          >
            <XIcon className="size-3" />
          </Button>
        </div>
      )}
      <div className={isPreviewMode ? 'opacity-40 pointer-events-none' : ''}>
        <h3 className="text-sm font-medium mb-3">Draw tools</h3>
        <TooltipProvider delay={300}>
          <ToggleGroup
            value={[activeTool]}
            spacing={2}
            onValueChange={(newValues: string[]) => {
              if (newValues.length > 0) {
                const newTool = newValues[newValues.length - 1] as Tool
                onToolChange(newTool)
              }
            }}
            className="justify-start flex-wrap gap-2"
          >
            <Tooltip>
              <TooltipTrigger render={
                <ToggleGroupItem 
                  value="start" 
                  aria-label="Set start"
                  className="data-[state=off]:grayscale data-[state=off]:opacity-50 hover:bg-muted/50 data-[state=on]:bg-primary/10 rounded-md transition-all border border-transparent data-[state=on]:border-primary/20"
                />
              }>
                <MapPinIcon className="size-4 text-primary" />
                <span className="sr-only">Start</span>
              </TooltipTrigger>
              <TooltipContent>Set start point</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger render={
                <ToggleGroupItem 
                  value="end" 
                  aria-label="Set end"
                  className="data-[state=off]:grayscale data-[state=off]:opacity-50 hover:bg-muted/50 data-[state=on]:bg-destructive/10 rounded-md transition-all border border-transparent data-[state=on]:border-destructive/20"
                />
              }>
                <CrosshairIcon className="size-4 text-destructive" />
                <span className="sr-only">End</span>
              </TooltipTrigger>
              <TooltipContent>Set end point</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger render={
                <ToggleGroupItem 
                  value="waypoint" 
                  aria-label="Add waypoint"
                  className="data-[state=off]:grayscale data-[state=off]:opacity-50 hover:bg-muted/50 data-[state=on]:bg-chart-3/10 rounded-md transition-all border border-transparent data-[state=on]:border-chart-3/20"
                />
              }>
                <RouteIcon className="size-4 text-chart-3" />
                <span className="sr-only">Waypoint</span>
              </TooltipTrigger>
              <TooltipContent>Add waypoint</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger render={
                <ToggleGroupItem 
                  value="obstacle" 
                  aria-label="Draw obstacles"
                  className="data-[state=off]:opacity-50 hover:bg-muted/50 data-[state=on]:bg-foreground/5 rounded-md transition-all border border-transparent data-[state=on]:border-foreground/10"
                />
              }>
                <SquareIcon className="size-4" />
                <span className="sr-only">Obstacle</span>
              </TooltipTrigger>
              <TooltipContent>Draw obstacles (walls)</TooltipContent>
            </Tooltip>
          </ToggleGroup>
        </TooltipProvider>
      </div>

      <Separator />

      {waypoints.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Waypoints</h3>
          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
            {waypoints.map((wp, idx) => (
              <div key={idx} className="flex items-center gap-1 text-xs bg-muted/50 pl-2 pr-1 py-1 rounded">
                <span className="text-muted-foreground font-mono flex-1">
                  #{idx + 1} ({wp.x}, {wp.y})
                </span>
                <div className="flex items-center">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="size-5"
                    disabled={idx === 0}
                    onClick={() => {
                      const newWps = [...waypoints]
                      ;[newWps[idx - 1], newWps[idx]] = [newWps[idx], newWps[idx - 1]]
                      onWaypointsChange(newWps)
                    }}
                  >
                    <ChevronUpIcon className="size-3" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="size-5"
                    disabled={idx === waypoints.length - 1}
                    onClick={() => {
                      const newWps = [...waypoints]
                      ;[newWps[idx + 1], newWps[idx]] = [newWps[idx], newWps[idx + 1]]
                      onWaypointsChange(newWps)
                    }}
                  >
                    <ChevronDownIcon className="size-3" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="size-5 text-destructive hover:text-destructive"
                    onClick={() => onWaypointsChange(waypoints.filter((_, i) => i !== idx))}
                  >
                    <XIcon className="size-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => onWaypointsChange([])}>
            Clear waypoints
          </Button>
          <Separator className="my-2" />
        </div>
      )}

      <div className={`flex flex-col gap-4 ${isPreviewMode ? 'opacity-40 pointer-events-none' : ''}`}>
        <h3 className="text-sm font-medium">Algorithm settings</h3>
        
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-muted-foreground">Execution engine</label>
          <Select value={engine} onValueChange={v => v && onEngineChange(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select engine">
                {engine ? getAlgorithmInfo('executionEngine', engine).title : ''}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {engines.map(e => {
                const info = getAlgorithmInfo('executionEngine', e)
                return (
                  <SelectItem key={e} value={e}>
                    <div className="flex flex-col text-left mb-1 mt-1">
                      <span className="font-medium text-sm">{info.title}</span>
                      <span className="text-xs text-muted-foreground">{info.description}</span>
                    </div>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-muted-foreground">Search algorithm</label>
          <Select value={algorithm} onValueChange={v => v && onAlgorithmChange(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select algorithm">
                {algorithm ? getAlgorithmInfo('pathfinding', algorithm).title : ''}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {algorithms.map(a => {
                const info = getAlgorithmInfo('pathfinding', a)
                return (
                  <SelectItem key={a} value={a}>
                    <div className="flex flex-col text-left mb-1 mt-1">
                      <span className="font-medium text-sm">{info.title}</span>
                      <span className="text-xs text-muted-foreground">{info.description}</span>
                    </div>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-muted-foreground">Distance metric</label>
          <Select value={distanceMetric} onValueChange={v => v && onDistanceMetricChange(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select metric">
                {distanceMetric ? getAlgorithmInfo('distanceMode', distanceMetric).title : ''}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {distanceMetrics.map(m => {
                const info = getAlgorithmInfo('distanceMode', m)
                return (
                  <SelectItem key={m} value={m}>
                    <div className="flex flex-col text-left mb-1 mt-1">
                      <span className="font-medium text-sm">{info.title}</span>
                      <span className="text-xs text-muted-foreground max-w-[200px] whitespace-normal break-words">{info.description}</span>
                    </div>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className={`mt-auto flex flex-col gap-3 pt-6 ${isPreviewMode ? 'opacity-40 pointer-events-none' : ''}`}>
        <Button 
          variant="outline" 
          onClick={onSaveObstacles} 
          disabled={isSaving || isPathfinding}
        >
          <SaveIcon data-icon="inline-start" />
          {isSaving ? 'Saving...' : 'Save obstacles'}
        </Button>
        <Button 
          onClick={onRunPathfinding} 
          disabled={isSaving || isPathfinding}
        >
          <PlayIcon data-icon="inline-start" />
          {isPathfinding ? 'Computing...' : 'Find path'}
        </Button>
      </div>

      <Separator />

      <RouteHistoryPanel
        mapId={mapId}
        selectedRouteId={selectedRouteId}
        onSelectRoute={onSelectRoute}
      />
    </div>
  )
}
