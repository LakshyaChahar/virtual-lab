import { useEffect, useRef, useCallback } from 'react'
import Matter from 'matter-js'
import { usePhysicsEngine } from './usePhysicsEngine'
import { useMouseInteraction } from './useMouseInteraction'
import { useLabStore } from '../../hooks/useLabStore'
import { deserializeWorld } from '../../utils/serializer'

const GRID_COLOR = 'rgba(255,255,255,0.04)'
const SELECT_COLOR = '#E94560'
const GROUND_COLOR = '#0F3460'

export default function PhysicsCanvas({ width = 800, height = 600, onEngineReady, socket }) {
  const canvasRef = useRef(null)
  const animFrameRef = useRef(null)

  const physics = usePhysicsEngine({ gravity: { x: 0, y: 1 } })

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onEngineReady && physics.engineRef.current) {
        onEngineReady(physics.engineRef.current)
      }
    }, 200)
    return () => clearTimeout(timer)
  }, [])

  const { selectedTool, selectedBodyId, setSelectedBodyId,
    showVectors, showGrid, properties,
    loadTemplateRequest, setLoadTemplateRequest } = useLabStore()

  useEffect(() => {
    if (!loadTemplateRequest || !physics.worldRef.current) return
    deserializeWorld(
      physics.worldRef.current,
      loadTemplateRequest.world,
      physics.addBody,
      physics.addConstraint,
      physics.clearAll
    )
    const g = loadTemplateRequest.world.gravity
    if (g) physics.setGravity(g.x, g.y)
    setLoadTemplateRequest(null)
  }, [loadTemplateRequest])

  // Sync remote body additions
  useEffect(() => {
    if (!socket?.socket) return
    const handler = (bodyData) => {
      physics.addBody(bodyData.type, bodyData.x, bodyData.y, {
        width: bodyData.width,
        height: bodyData.height,
        radius: bodyData.radius,
        sides: bodyData.sides ?? 6,
        mass: bodyData.mass,
        friction: bodyData.friction,
        restitution: bodyData.restitution,
        fillStyle: bodyData.fillStyle,
        label: bodyData.label,
      })
    }
    socket.socket.on('body:added', handler)
    return () => socket.socket.off('body:added', handler)
  }, [socket?.socket])

  // Sync remote constraint additions
  useEffect(() => {
    if (!socket?.socket) return
    const handler = (constraintData) => {
      const allBodies = Matter.Composite.allBodies(physics.worldRef.current)
      const bodyA = allBodies.find(b => String(b.id) === constraintData.bodyAId)
      const bodyB = allBodies.find(b => String(b.id) === constraintData.bodyBId)
      if (bodyA && bodyB) {
        physics.addConstraint({
          bodyA,
          bodyB,
          pointA: constraintData.pointA,
          pointB: constraintData.pointB,
          stiffness: constraintData.stiffness,
          damping: constraintData.damping,
        })
      }
    }
    socket.socket.on('constraint:added', handler)
    return () => socket.socket.off('constraint:added', handler)
  }, [socket?.socket])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !physics.engineRef.current) return
    const ctx = canvas.getContext('2d')

    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#1A1A2E'
    ctx.fillRect(0, 0, width, height)

    if (showGrid) {
      ctx.strokeStyle = GRID_COLOR
      ctx.lineWidth = 1
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke()
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
      }
    }

    const constraints = physics.getConstraints()
    constraints.forEach(c => drawConstraint(ctx, c))

    const bodies = Matter.Composite.allBodies(physics.worldRef.current)
    bodies.forEach(body => {
      if (body.label === 'ground' || body.label === 'ceiling') {
        drawGround(ctx, body, width)
      } else if (body.isStatic) {
        drawStaticBody(ctx, body)
      } else {
        drawBody(ctx, body, body.id === selectedBodyId)
      }
      if (showVectors && !body.isStatic) {
        drawVelocityVector(ctx, body)
        drawForceVector(ctx, body)
      }
    })
  }, [physics, showGrid, showVectors, selectedBodyId, width, height])

  useEffect(() => {
    const loop = () => {
      draw()
      animFrameRef.current = requestAnimationFrame(loop)
    }
    animFrameRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [draw])

  const { handleMouseDown, handleMouseMove, handleMouseUp, handleContextMenu } =
    useMouseInteraction({ canvasRef, physics, selectedTool, setSelectedBodyId, properties, socket })

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="cursor-crosshair block"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
    />
  )
}

function drawBody(ctx, body, isSelected) {
  const vertices = body.vertices
  const color = body.plugin?.color ?? '#E94560'
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(vertices[0].x, vertices[0].y)
  for (let i = 1; i < vertices.length; i++) {
    ctx.lineTo(vertices[i].x, vertices[i].y)
  }
  ctx.closePath()
  ctx.fillStyle = color + 'CC'
  ctx.fill()
  ctx.strokeStyle = isSelected ? SELECT_COLOR : color
  ctx.lineWidth = isSelected ? 3 : 1.5
  ctx.stroke()
  if (isSelected) {
    ctx.shadowColor = SELECT_COLOR
    ctx.shadowBlur = 12
    ctx.stroke()
    ctx.shadowBlur = 0
  }
  ctx.restore()
}

function drawStaticBody(ctx, body) {
  const vertices = body.vertices
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(vertices[0].x, vertices[0].y)
  for (let i = 1; i < vertices.length; i++) {
    ctx.lineTo(vertices[i].x, vertices[i].y)
  }
  ctx.closePath()
  ctx.fillStyle = '#0F346088'
  ctx.strokeStyle = '#16213E'
  ctx.lineWidth = 2
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function drawGround(ctx, body, canvasWidth) {
  const vertices = body.vertices
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(vertices[0].x, vertices[0].y)
  for (let i = 1; i < vertices.length; i++) {
    ctx.lineTo(vertices[i].x, vertices[i].y)
  }
  ctx.closePath()
  ctx.fillStyle = GROUND_COLOR
  ctx.fill()
  const y = Math.min(...vertices.map(v => v.y))
  ctx.strokeStyle = '#E94560'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, y)
  ctx.lineTo(canvasWidth, y)
  ctx.stroke()
  ctx.restore()
}

function drawConstraint(ctx, constraint) {
  const { bodyA, bodyB, pointA, pointB } = constraint
  if (!bodyA && !bodyB) return
  const ax = (bodyA ? bodyA.position.x : 0) + (pointA?.x ?? 0)
  const ay = (bodyA ? bodyA.position.y : 0) + (pointA?.y ?? 0)
  const bx = (bodyB ? bodyB.position.x : 0) + (pointB?.x ?? 0)
  const by = (bodyB ? bodyB.position.y : 0) + (pointB?.y ?? 0)
  const isRigid = constraint.stiffness >= 0.9
  ctx.save()
  ctx.strokeStyle = isRigid ? '#68A063' : '#F39C12'
  ctx.lineWidth = isRigid ? 3 : 1.5
  ctx.setLineDash(isRigid ? [] : [4, 4])
  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.lineTo(bx, by)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()
}

function drawVelocityVector(ctx, body) {
  const { x, y } = body.position
  const { x: vx, y: vy } = body.velocity
  drawArrow(ctx, x, y, x + vx * 8, y + vy * 8, '#61DAFB')
}

function drawForceVector(ctx, body) {
  const { x, y } = body.position
  const ax = body.force.x / (body.mass || 1)
  const ay = body.force.y / (body.mass || 1)
  if (Math.abs(ax) > 0.0001 || Math.abs(ay) > 0.0001) {
    drawArrow(ctx, x, y, x + ax * 500, y + ay * 500, '#2ECC71')
  }
}

function drawArrow(ctx, x1, y1, x2, y2, color) {
  const dx = x2 - x1, dy = y2 - y1
  const len = Math.sqrt(dx * dx + dy * dy)
  if (len < 5) return
  const angle = Math.atan2(dy, dx)
  const headLen = Math.min(12, len * 0.4)
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 1.5
  ctx.globalAlpha = 0.85
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6))
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}