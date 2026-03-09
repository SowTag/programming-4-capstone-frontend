import React, { useEffect, useRef, useState } from 'react'

import { Bitfield } from '../utils/bitfield'

export type Tool = 'start' | 'end' | 'waypoint' | 'obstacle'

export type MapEditorProps = {
  width: number
  height: number
  obstaclesBase64: string
  start: { x: number; y: number } | null
  end: { x: number; y: number } | null
  waypoints: { x: number; y: number }[]
  path: { x: number; y: number }[] | null
  activeTool: Tool
  readOnly?: boolean

  onStartChange: (pos: { x: number; y: number }) => void
  onEndChange: (pos: { x: number; y: number }) => void
  onWaypointsChange: (waypoints: { x: number; y: number }[]) => void
  onObstaclesChange: (base64: string) => void
}

function getCssColor(variable: string, defaultColor: string) {
  if (typeof document !== 'undefined') {
    const root = document.documentElement
    const style = getComputedStyle(root)
    const val = style.getPropertyValue(variable)
    if (val) return val.trim()
  }
  return defaultColor
}

export function MapEditor({
  width,
  height,
  obstaclesBase64,
  start,
  end,
  waypoints,
  path,
  activeTool,
  readOnly = false,
  onStartChange,
  onEndChange,
  onWaypointsChange,
  onObstaclesChange,
}: MapEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)

  const [isPanning, setIsPanning] = useState(false)
  
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    if (!containerRef.current) return
    const resizeObserver = new ResizeObserver((entries) => {
      if (!Array.isArray(entries) || !entries.length) return
      const { width, height } = entries[0].contentRect
      setContainerSize({ width, height })
    })
    resizeObserver.observe(containerRef.current)
    return () => resizeObserver.disconnect()
  }, [])

  const [isDrawingObstacles, setIsDrawingObstacles] = useState(false)
  const [drawMode, setDrawMode] = useState<'add' | 'remove' | null>(null)
  const lastTileRef = useRef<{ x: number; y: number } | null>(null)
  
  const [localBitfield, setLocalBitfield] = useState<Bitfield>(() => Bitfield.fromBase64(obstaclesBase64, width * height))

  useEffect(() => {
    setLocalBitfield(Bitfield.fromBase64(obstaclesBase64, width * height))
  }, [obstaclesBase64, width, height])

  useEffect(() => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const tileSize = 20
    const mapW = width * tileSize
    const mapH = height * tileSize
    
    const zoomX = rect.width / mapW
    const zoomY = rect.height / mapH
    const initialZoom = Math.max(0.2, Math.min(2, Math.min(zoomX, zoomY) * 0.9))
    
    const startX = (rect.width - mapW * initialZoom) / 2
    const startY = (rect.height - mapH * initialZoom) / 2
    
    setZoom(initialZoom)
    setPan({ x: startX, y: startY })
  }, [width, height]) 

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    ctx.clearRect(0, 0, rect.width, rect.height)

    ctx.save()
    ctx.translate(pan.x, pan.y)
    ctx.scale(zoom, zoom)

    const tileSize = 20

    const colorBg = getCssColor('--background', '#ffffff')
    const colorGridAlt = getCssColor('--muted', '#f3f4f6')
    const colorObstacle = getCssColor('--foreground', '#000000')
    const colorStart = getCssColor('--primary', 'green')
    const colorEnd = getCssColor('--destructive', 'red')
    const colorPath = getCssColor('--chart-2', 'teal')
    const colorWaypoint = getCssColor('--chart-3', 'orange')

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = colorBg
        } else {
          ctx.fillStyle = colorGridAlt
        }
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize)
      }
    }

    ctx.fillStyle = colorObstacle
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = y * width + x
        if (localBitfield.get(index)) {
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize)
        }
      }
    }

    if (path && path.length > 0) {
      ctx.strokeStyle = colorPath
      ctx.lineWidth = 4
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (let i = 0; i < path.length; i++) {
        const px = path[i].x * tileSize + tileSize / 2
        const py = path[i].y * tileSize + tileSize / 2
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
    }

    for (let i = 0; i < waypoints.length; i++) {
        const wp = waypoints[i]
        ctx.fillStyle = colorWaypoint
        ctx.beginPath()
        ctx.arc(wp.x * tileSize + tileSize / 2, wp.y * tileSize + tileSize / 2, tileSize * 0.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = getCssColor('--background', '#fff')
        ctx.font = `${tileSize * 0.5}px sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(`${i + 1}`, wp.x * tileSize + tileSize / 2, wp.y * tileSize + tileSize / 2)
    }

    if (start) {
      ctx.fillStyle = colorStart
      ctx.fillRect(start.x * tileSize, start.y * tileSize, tileSize, tileSize)
    }

    if (end) {
      ctx.fillStyle = colorEnd
      ctx.fillRect(end.x * tileSize, end.y * tileSize, tileSize, tileSize)
    }

    ctx.restore()
  }, [width, height, localBitfield, start, end, waypoints, path, pan, zoom, containerSize])

  const getTileCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const mapX = (x - pan.x) / zoom
    const mapY = (y - pan.y) / zoom

    const tileSize = 20
    const tileX = Math.floor(mapX / tileSize)
    const tileY = Math.floor(mapY / tileSize)

    return { x: tileX, y: tileY }
  }

  const getLineTiles = (x0: number, y0: number, x1: number, y1: number) => {
    const tiles: { x: number; y: number }[] = []
    let dx = Math.abs(x1 - x0)
    let dy = Math.abs(y1 - y0)
    const sx = x0 < x1 ? 1 : -1
    const sy = y0 < y1 ? 1 : -1
    let err = dx - dy
    let cx = x0
    let cy = y0

    while (true) {
      tiles.push({ x: cx, y: cy })
      if (cx === x1 && cy === y1) break
      const e2 = 2 * err
      if (e2 > -dy) {
        err -= dy
        cx += sx
      }
      if (e2 < dx) {
        err += dx
        cy += sy
      }
    }
    return tiles
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    if (e.button === 1 || e.button === 2) {
      setIsPanning(true)
      return
    }

    if (e.button === 0 && !readOnly) {
      const coords = getTileCoords(e)
      if (coords.x >= 0 && coords.x < width && coords.y >= 0 && coords.y < height) {
        if (activeTool === 'start') {
          onStartChange(coords)
        } else if (activeTool === 'end') {
          onEndChange(coords)
        } else if (activeTool === 'waypoint') {
          onWaypointsChange([...waypoints, coords])
        } else if (activeTool === 'obstacle') {
          setIsDrawingObstacles(true)
          const index = coords.y * width + coords.x
          const isObstacle = localBitfield.get(index)
          const mode = isObstacle ? 'remove' : 'add'
          setDrawMode(mode)
          
          const newBitfield = new Bitfield(localBitfield.length, localBitfield.data)
          newBitfield.set(index, !isObstacle)
          setLocalBitfield(newBitfield)
          lastTileRef.current = coords
        }
      }
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isPanning) {
      setPan((p) => ({
        x: p.x + e.movementX,
        y: p.y + e.movementY,
      }))
      return
    }

    if (isDrawingObstacles && drawMode) {
      const coords = getTileCoords(e)
      if (coords.x >= 0 && coords.x < width && coords.y >= 0 && coords.y < height) {
        const lastTile = lastTileRef.current
        const tilesToPaint = lastTile
          ? getLineTiles(lastTile.x, lastTile.y, coords.x, coords.y)
          : [coords]
        
        let didChange = false
        const bf = new Bitfield(localBitfield.length, localBitfield.data)
        
        for (const tile of tilesToPaint) {
          if (tile.x < 0 || tile.x >= width || tile.y < 0 || tile.y >= height) continue
          const index = tile.y * width + tile.x
          const isCurrentlyObstacle = bf.get(index)

          if (drawMode === 'add' && !isCurrentlyObstacle) {
            bf.set(index, true)
            didChange = true
          } else if (drawMode === 'remove' && isCurrentlyObstacle) {
            bf.set(index, false)
            didChange = true
          }
        }
        
        if (didChange) {
          setLocalBitfield(bf)
        }
        lastTileRef.current = coords
      }
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId)
    if (e.button === 1 || e.button === 2) {
      setIsPanning(false)
      return
    }

    if (e.button === 0 && isDrawingObstacles) {
      setIsDrawingObstacles(false)
      setDrawMode(null)
      lastTileRef.current = null
      onObstaclesChange(localBitfield.toBase64())
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault()
      const zoomSensitivity = 0.001
      const delta = -e.deltaY * zoomSensitivity
      
      const newZoom = Math.min(Math.max(0.1, zoom * (1 + delta)), 10)
      const zoomFactor = newZoom / zoom
      
      const rect = canvas.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top
      
      setPan({
        x: mouseX - (mouseX - pan.x) * zoomFactor,
        y: mouseY - (mouseY - pan.y) * zoomFactor,
      })
      
      setZoom(newZoom)
    }

    canvas.addEventListener('wheel', handleWheelNative, { passive: false })
    return () => canvas.removeEventListener('wheel', handleWheelNative)
  }, [pan, zoom])

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-muted/20 border border-border rounded-lg shadow-inner isolate">
      <canvas
        ref={canvasRef}
        className={`w-full h-full touch-none absolute inset-0 z-0 ${readOnly ? 'cursor-default' : 'cursor-crosshair'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
      />
      <div className="absolute bottom-4 right-4 text-xs font-mono bg-background/80 px-2 py-1 rounded shadow-sm border border-border backdrop-blur z-10 select-none pointer-events-none text-muted-foreground">
        Right click to pan, scroll to zoom 
      </div>
    </div>
  )
}
