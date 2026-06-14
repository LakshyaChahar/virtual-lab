import { useRef, useCallback } from 'react'
import Matter from 'matter-js'

const { Query, Body } = Matter

export function useMouseInteraction({ canvasRef, physics, selectedTool, setSelectedBodyId, properties, socket }) {
  const draggingBodyRef = useRef(null)
  const dragOffsetRef = useRef({ x: 0, y: 0 })
  const isMouseDownRef = useRef(false)
  const springFirstBodyRef = useRef(null)

  const getCanvasPoint = useCallback((e) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }, [canvasRef])

  const getBodyAtPoint = useCallback((point) => {
    if (!physics.worldRef.current) return null
    const allBodies = Matter.Composite.allBodies(physics.worldRef.current)
      .filter(b => !b.isStatic)
    const found = Query.point(allBodies, point)
    return found.length > 0 ? found[found.length - 1] : null
  }, [physics])

  const handleMouseDown = useCallback((e) => {
    isMouseDownRef.current = true
    const point = getCanvasPoint(e)

    if (selectedTool === 'select') {
      const body = getBodyAtPoint(point)
      if (body) {
        draggingBodyRef.current = body
        dragOffsetRef.current = {
          x: point.x - body.position.x,
          y: point.y - body.position.y,
        }
        setSelectedBodyId(body.id)
        Body.setStatic(body, true)
      } else {
        setSelectedBodyId(null)
      }

    } else if (selectedTool === 'spring' || selectedTool === 'distance') {
      const body = getBodyAtPoint(point)
      if (!springFirstBodyRef.current) {
        if (body) {
          springFirstBodyRef.current = body
          setSelectedBodyId(body.id)
        }
      } else {
        if (body && body.id !== springFirstBodyRef.current.id) {
          const stiffness = selectedTool === 'distance' ? 0.9 : 0.05
          const damping = selectedTool === 'distance' ? 0.1 : 0.05
          const constraint = physics.addConstraint({
            bodyA: springFirstBodyRef.current,
            bodyB: body,
            pointA: { x: 0, y: 0 },
            pointB: { x: 0, y: 0 },
            stiffness,
            damping,
          })
          if (constraint && socket) {
            socket.emitConstraintAdded({
              id: String(constraint.id),
              bodyAId: String(springFirstBodyRef.current.id),
              bodyBId: String(body.id),
              pointA: { x: 0, y: 0 },
              pointB: { x: 0, y: 0 },
              stiffness,
              damping,
            })
          }
        }
        springFirstBodyRef.current = null
        setSelectedBodyId(null)
      }

    } else if (selectedTool === 'pivot') {
      const body = getBodyAtPoint(point)
      if (body) {
        physics.addConstraint({
          bodyB: body,
          pointA: { x: point.x, y: point.y },
          pointB: { x: 0, y: 0 },
          stiffness: 0.9,
          damping: 0.1,
          length: 0,
        })
      }

    } else if (selectedTool === 'delete') {
      const body = getBodyAtPoint(point)
      if (body) {
        physics.removeBody(body)
        setSelectedBodyId(null)
      }

    } else if (selectedTool === 'rectangle') {
      const label = 'rect-' + Math.floor(Math.random() * 9999)
      const body = physics.addBody('rectangle', point.x, point.y, {
        width: properties.width ?? 80,
        height: properties.height ?? 40,
        mass: properties.mass ?? 1,
        friction: properties.friction ?? 0.1,
        restitution: properties.restitution ?? 0.3,
        fillStyle: properties.color ?? '#E94560',
        label,
      })
      if (body && socket) {
        socket.emitBodyAdded({
          id: String(body.id), type: 'rectangle',
          x: point.x, y: point.y,
          width: properties.width ?? 80,
          height: properties.height ?? 40,
          mass: properties.mass ?? 1,
          friction: properties.friction ?? 0.1,
          restitution: properties.restitution ?? 0.3,
          fillStyle: properties.color ?? '#E94560',
          label,
        })
      }

    } else if (selectedTool === 'circle') {
      const label = 'circle-' + Math.floor(Math.random() * 9999)
      const body = physics.addBody('circle', point.x, point.y, {
        radius: properties.radius ?? 30,
        mass: properties.mass ?? 1,
        friction: properties.friction ?? 0.1,
        restitution: properties.restitution ?? 0.6,
        fillStyle: properties.color ?? '#61DAFB',
        label,
      })
      if (body && socket) {
        socket.emitBodyAdded({
          id: String(body.id), type: 'circle',
          x: point.x, y: point.y,
          radius: properties.radius ?? 30,
          mass: properties.mass ?? 1,
          friction: properties.friction ?? 0.1,
          restitution: properties.restitution ?? 0.6,
          fillStyle: properties.color ?? '#61DAFB',
          label,
        })
      }

    } else if (selectedTool === 'polygon') {
      const label = 'poly-' + Math.floor(Math.random() * 9999)
      const body = physics.addBody('polygon', point.x, point.y, {
        sides: properties.sides ?? 6,
        radius: properties.radius ?? 35,
        mass: properties.mass ?? 1,
        friction: properties.friction ?? 0.1,
        restitution: properties.restitution ?? 0.4,
        fillStyle: properties.color ?? '#F39C12',
        label,
      })
      if (body && socket) {
        socket.emitBodyAdded({
          id: String(body.id), type: 'polygon',
          x: point.x, y: point.y,
          sides: properties.sides ?? 6,
          radius: properties.radius ?? 35,
          mass: properties.mass ?? 1,
          friction: properties.friction ?? 0.1,
          restitution: properties.restitution ?? 0.4,
          fillStyle: properties.color ?? '#F39C12',
          label,
        })
      }
    }
  }, [selectedTool, physics, getCanvasPoint, getBodyAtPoint, setSelectedBodyId, properties, socket])

  const handleMouseMove = useCallback((e) => {
    if (!isMouseDownRef.current || !draggingBodyRef.current) return
    const point = getCanvasPoint(e)
    Body.setPosition(draggingBodyRef.current, {
      x: point.x - dragOffsetRef.current.x,
      y: point.y - dragOffsetRef.current.y,
    })
  }, [getCanvasPoint])

  const handleMouseUp = useCallback(() => {
    isMouseDownRef.current = false
    if (draggingBodyRef.current) {
      Body.setStatic(draggingBodyRef.current, false)
      draggingBodyRef.current = null
    }
  }, [])

  const handleContextMenu = useCallback((e) => {
    e.preventDefault()
    const point = getCanvasPoint(e)
    const body = getBodyAtPoint(point)
    if (body) setSelectedBodyId(body.id)
  }, [getCanvasPoint, getBodyAtPoint, setSelectedBodyId])

  return { handleMouseDown, handleMouseMove, handleMouseUp, handleContextMenu }
}