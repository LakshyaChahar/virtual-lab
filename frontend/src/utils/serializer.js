import Matter from 'matter-js'

export function serializeWorld(world, extra = {}) {
  const bodies = Matter.Composite.allBodies(world)
    .filter(b => !b.isStatic)
    .map(body => ({
      id: String(body.id),
      type: body.plugin?.type ?? 'rectangle',
      x: body.position.x,
      y: body.position.y,
      angle: body.angle,
      width: body.bounds.max.x - body.bounds.min.x,
      height: body.bounds.max.y - body.bounds.min.y,
      radius: body.circleRadius ?? undefined,
      sides: body.plugin?.sides ?? undefined,
      mass: body.mass,
      friction: body.friction,
      frictionAir: body.frictionAir,
      restitution: body.restitution,
      isStatic: false,
      fillStyle: body.plugin?.color ?? '#E94560',
      label: body.label,
    }))

  const constraints = Matter.Composite.allConstraints(world)
    .map(c => ({
      id: String(c.id),
      bodyAId: c.bodyA ? String(c.bodyA.id) : null,
      bodyBId: c.bodyB ? String(c.bodyB.id) : null,
      pointA: c.pointA,
      pointB: c.pointB,
      stiffness: c.stiffness,
      damping: c.damping,
      length: c.length,
    }))

  return {
    gravity: extra.gravity ?? { x: 0, y: 1 },
    bodies,
    constraints,
  }
}

export function deserializeWorld(world, snapshot, addBody, addConstraint, clearAll) {
  if (clearAll) clearAll()

  const idMap = {}

  for (const b of snapshot.bodies) {
    const body = addBody(b.type, b.x, b.y, {
      width: b.width,
      height: b.height,
      radius: b.radius,
      sides: b.sides ?? 6,
      mass: b.mass,
      friction: b.friction,
      restitution: b.restitution,
      fillStyle: b.fillStyle,
      label: b.label,
      isStatic: b.isStatic ?? false,
      frictionAir: b.frictionAir ?? 0.01,
    })
    if (body) idMap[b.id] = body
  }

  for (const c of snapshot.constraints) {
    addConstraint({
      bodyA: idMap[c.bodyAId],
      bodyB: idMap[c.bodyBId],
      pointA: c.pointA,
      pointB: c.pointB,
      stiffness: c.stiffness,
      damping: c.damping,
      length: c.length,
    })
  }
}