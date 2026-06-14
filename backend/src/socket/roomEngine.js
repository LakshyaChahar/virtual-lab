const rooms = new Map()

function getOrCreateRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      host: null,
      users: new Map(),
      bodies: new Map(),
      constraints: new Map(),
      gravity: { x: 0, y: 1 },
      paused: false,
    })
  }
  return rooms.get(roomId)
}

function getRoomSnapshot(room) {
  return {
    id: room.id,
    host: room.host,
    users: Array.from(room.users.values()),
    bodies: Array.from(room.bodies.values()),
    constraints: Array.from(room.constraints.values()),
    gravity: room.gravity,
    paused: room.paused,
  }
}

export function registerSocketEvents(socket, io) {

  socket.on('room:join', ({ roomId, userName, userColor }) => {
    const room = getOrCreateRoom(roomId)

    socket.join(roomId)
    socket.data.roomId = roomId
    socket.data.name = userName || 'Student'
    socket.data.color = userColor || '#E94560'

    if (!room.host) room.host = socket.id

    room.users.set(socket.id, {
      id: socket.id,
      name: socket.data.name,
      color: socket.data.color,
      isHost: socket.id === room.host,
    })

    socket.emit('room:state', getRoomSnapshot(room))
    io.to(roomId).emit('room:users', Array.from(room.users.values()))

    console.log(`[Room ${roomId}] ${socket.data.name} joined. Users: ${room.users.size}`)
  })

  socket.on('body:added', (bodyData) => {
    const room = rooms.get(socket.data.roomId)
    if (!room) return
    room.bodies.set(bodyData.id, bodyData)
    socket.to(socket.data.roomId).emit('body:added', bodyData)
  })

  socket.on('body:moved', (delta) => {
    const room = rooms.get(socket.data.roomId)
    if (!room) return
    const body = room.bodies.get(delta.id)
    if (body) {
      body.x = delta.x
      body.y = delta.y
      body.angle = delta.angle
    }
    socket.to(socket.data.roomId).emit('body:moved', delta)
  })

  socket.on('body:deleted', ({ id }) => {
    const room = rooms.get(socket.data.roomId)
    if (!room) return
    room.bodies.delete(id)
    socket.to(socket.data.roomId).emit('body:deleted', { id })
  })

  socket.on('constraint:added', (constraintData) => {
    const room = rooms.get(socket.data.roomId)
    if (!room) return
    room.constraints.set(constraintData.id, constraintData)
    socket.to(socket.data.roomId).emit('constraint:added', constraintData)
  })

  socket.on('constraint:deleted', ({ id }) => {
    const room = rooms.get(socket.data.roomId)
    if (!room) return
    room.constraints.delete(id)
    socket.to(socket.data.roomId).emit('constraint:deleted', { id })
  })

  socket.on('sim:gravity', ({ x, y }) => {
    const room = rooms.get(socket.data.roomId)
    if (!room) return
    room.gravity = { x, y }
    io.to(socket.data.roomId).emit('sim:gravity', { x, y })
  })

  socket.on('sim:pause', () => {
    const room = rooms.get(socket.data.roomId)
    if (room) room.paused = true
    io.to(socket.data.roomId).emit('sim:pause')
  })

  socket.on('sim:resume', () => {
    const room = rooms.get(socket.data.roomId)
    if (room) room.paused = false
    io.to(socket.data.roomId).emit('sim:resume')
  })

  socket.on('sim:clear', () => {
    const room = rooms.get(socket.data.roomId)
    if (room) { room.bodies.clear(); room.constraints.clear() }
    io.to(socket.data.roomId).emit('sim:clear')
  })

  socket.on('lab:load', (template) => {
    socket.to(socket.data.roomId).emit('lab:load', template)
  })

  socket.on('disconnect', () => {
    const roomId = socket.data.roomId
    if (!roomId) return
    const room = rooms.get(roomId)
    if (!room) return

    room.users.delete(socket.id)

    if (room.host === socket.id && room.users.size > 0) {
      room.host = room.users.keys().next().value
      const newHost = room.users.get(room.host)
      if (newHost) newHost.isHost = true
    }

    if (room.users.size === 0) {
      rooms.delete(roomId)
    } else {
      io.to(roomId).emit('room:users', Array.from(room.users.values()))
    }

    console.log(`[Room ${roomId}] ${socket.data.name} left.`)
  })
}