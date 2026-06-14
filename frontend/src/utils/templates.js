export const TEMPLATES = [
  {
    name: 'Simple Pendulum',
    description: 'A classic pendulum demonstrating simple harmonic motion.',
    tags: ['pendulum', 'SHM'],
    world: {
      gravity: { x: 0, y: 1 },
      bodies: [
        { id: 'bob', type: 'circle', x: 550, y: 300, radius: 20,
          mass: 2, friction: 0, frictionAir: 0, restitution: 0, fillStyle: '#E94560' },
      ],
      constraints: [
        { id: 'string', bodyAId: null, bodyBId: 'bob',
          pointA: { x: 400, y: 100 }, pointB: { x: 0, y: 0 },
          stiffness: 0.1, damping: 0.0, length: 250 }
      ]
    }
  },

  {
    name: "Newton's Cradle",
    description: 'Five steel balls demonstrating elastic collision and momentum transfer.',
    tags: ['collision', 'momentum'],
    world: {
      gravity: { x: 0, y: 1 },
      bodies: [
        { id: 'b1', type: 'circle', x: 320, y: 300, radius: 22, mass: 1, restitution: 1, friction: 0, fillStyle: '#61DAFB' },
        { id: 'b2', type: 'circle', x: 364, y: 300, radius: 22, mass: 1, restitution: 1, friction: 0, fillStyle: '#61DAFB' },
        { id: 'b3', type: 'circle', x: 408, y: 300, radius: 22, mass: 1, restitution: 1, friction: 0, fillStyle: '#61DAFB' },
        { id: 'b4', type: 'circle', x: 452, y: 300, radius: 22, mass: 1, restitution: 1, friction: 0, fillStyle: '#61DAFB' },
        { id: 'b5', type: 'circle', x: 496, y: 300, radius: 22, mass: 1, restitution: 1, friction: 0, fillStyle: '#61DAFB' },
      ],
      constraints: [
        { id: 'c1a', bodyAId: null, bodyBId: 'b1', pointA: { x: 320, y: 100 }, stiffness: 0.9, damping: 0, length: 200 },
        { id: 'c2a', bodyAId: null, bodyBId: 'b2', pointA: { x: 364, y: 100 }, stiffness: 0.9, damping: 0, length: 200 },
        { id: 'c3a', bodyAId: null, bodyBId: 'b3', pointA: { x: 408, y: 100 }, stiffness: 0.9, damping: 0, length: 200 },
        { id: 'c4a', bodyAId: null, bodyBId: 'b4', pointA: { x: 452, y: 100 }, stiffness: 0.9, damping: 0, length: 200 },
        { id: 'c5a', bodyAId: null, bodyBId: 'b5', pointA: { x: 496, y: 100 }, stiffness: 0.9, damping: 0, length: 200 },
      ]
    }
  },

  {
    name: 'Spring-Mass Oscillator',
    description: "Demonstrates Hooke's Law: F = -kx",
    tags: ['springs', 'SHM', 'Hooke'],
    world: {
      gravity: { x: 0, y: 0 },
      bodies: [
        { id: 'mass', type: 'rectangle', x: 500, y: 300,
          width: 60, height: 60, mass: 5, friction: 0.01,
          restitution: 0, fillStyle: '#F39C12' },
        { id: 'wall', type: 'rectangle', x: 200, y: 300,
          width: 20, height: 120, mass: 1, isStatic: true, fillStyle: '#0F3460' },
      ],
      constraints: [
        { id: 'spring', bodyAId: 'wall', bodyBId: 'mass',
          pointA: { x: 0, y: 0 }, pointB: { x: -30, y: 0 },
          stiffness: 0.02, damping: 0.05, length: 150 }
      ]
    }
  },
]