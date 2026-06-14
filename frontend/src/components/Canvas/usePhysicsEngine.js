import { useEffect, useRef, useCallback } from 'react'
import Matter from 'matter-js'

const { Engine, World, Bodies, Body, Constraint, Runner } = Matter

export function usePhysicsEngine({ gravity = { x: 0, y: 1 } } = {}) {
  const engineRef = useRef(null)
  const worldRef = useRef(null)
  const runnerRef = useRef(null)

  useEffect(() => {
    const engine = Engine.create({
      gravity: { x: gravity.x, y: gravity.y, scale: 0.001 }
    })
    const world = engine.world
    const runner = Runner.create()
    Runner.run(runner, engine)

    engineRef.current = engine
    worldRef.current = world
    runnerRef.current = runner

    const ground = Bodies.rectangle(400, 550, 810, 20, { isStatic: true, label: 'ground' })
const wallLeft = Bodies.rectangle(5, 280, 20, 560, { isStatic: true, label: 'wall-left' })
const wallRight = Bodies.rectangle(795, 280, 20, 560, { isStatic: true, label: 'wall-right' })
const ceiling = Bodies.rectangle(400, 5, 810, 20, { isStatic: true, label: 'ceiling' })
    World.add(world, [ground, wallLeft, wallRight, ceiling])

    return () => {
      Runner.stop(runner)
      World.clear(world)
      Engine.clear(engine)
      engineRef.current = null
      worldRef.current = null
    }
  }, [])

  const addBody = useCallback((type, x, y, options = {}) => {
    if (!worldRef.current) return null

    const {
      width = 80, height = 40, radius = 30, sides = 6,
      mass = 1, friction = 0.1, restitution = 0.3,
      frictionAir = 0.01, isStatic = false,
      fillStyle = '#E94560', label = 'body',
    } = options

    let body

    if (type === 'rectangle') {
      body = Bodies.rectangle(x, y, width, height, {
        mass, friction, restitution, frictionAir, isStatic, label,
        render: { fillStyle }
      })
    } else if (type === 'circle') {
      body = Bodies.circle(x, y, radius, {
        mass, friction, restitution, frictionAir, isStatic, label,
        render: { fillStyle }
      })
    } else if (type === 'polygon') {
      body = Bodies.polygon(x, y, sides, radius, {
        mass, friction, restitution, frictionAir, isStatic, label,
        render: { fillStyle }
      })
    } else {
      return null
    }

    body.plugin = { color: fillStyle, type }
    World.add(worldRef.current, body)
    return body
  }, [])

  const addConstraint = useCallback((options = {}) => {
    if (!worldRef.current) return null

    const {
      bodyA, bodyB,
      pointA = { x: 0, y: 0 },
      pointB = { x: 0, y: 0 },
      stiffness = 0.05,
      damping = 0.1,
      length,
    } = options

    const constraintOptions = {
      pointA, pointB, stiffness, damping,
      ...(length !== undefined ? { length } : {}),
    }
    if (bodyA) constraintOptions.bodyA = bodyA
    if (bodyB) constraintOptions.bodyB = bodyB

    const constraint = Constraint.create(constraintOptions)
    World.add(worldRef.current, constraint)
    return constraint
  }, [])

  const removeBody = useCallback((body) => {
    if (worldRef.current && body) World.remove(worldRef.current, body)
  }, [])

  const removeConstraint = useCallback((constraint) => {
    if (worldRef.current && constraint) World.remove(worldRef.current, constraint)
  }, [])

  const getBodies = useCallback(() => {
    if (!worldRef.current) return []
    return Matter.Composite.allBodies(worldRef.current).filter(b => !b.isStatic)
  }, [])

  const getConstraints = useCallback(() => {
    if (!worldRef.current) return []
    return Matter.Composite.allConstraints(worldRef.current)
  }, [])

  const clearAll = useCallback(() => {
    if (!worldRef.current) return
    const bodies = getBodies()
    const constraints = getConstraints()
    World.remove(worldRef.current, [...bodies, ...constraints])
  }, [getBodies, getConstraints])

  const setGravity = useCallback((x, y) => {
    if (engineRef.current) {
      engineRef.current.gravity.x = x
      engineRef.current.gravity.y = y
    }
  }, [])

  return {
    engineRef, worldRef,
    addBody, removeBody,
    addConstraint, removeConstraint,
    getBodies, getConstraints,
    clearAll, setGravity,
  }
}