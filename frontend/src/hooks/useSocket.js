import { useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'

let globalSocket = null

export function useSocket({
  onBodyAdded,
  onBodyMoved,
  onBodyDeleted,
  onConstraintAdded,
  onRoomState,
  onRoomUsers,
} = {}) {
  const socketRef = useRef(null)

  useEffect(() => {
    if (!globalSocket) {
      globalSocket = io('http://localhost:3001', {
        transports: ['websocket'],
        autoConnect: true,
      })
    }
    socketRef.current = globalSocket

    const on = (event, handler) => {
      if (handler) socketRef.current.on(event, handler)
    }

    on('body:added', onBodyAdded)
    on('body:moved', onBodyMoved)
    on('body:deleted', onBodyDeleted)
    on('constraint:added', onConstraintAdded)
    on('room:state', onRoomState)
    on('room:users', onRoomUsers)

    return () => {
      const off = (event, handler) => {
        if (handler) socketRef.current?.off(event, handler)
      }
      off('body:added', onBodyAdded)
      off('body:moved', onBodyMoved)
      off('body:deleted', onBodyDeleted)
      off('constraint:added', onConstraintAdded)
      off('room:state', onRoomState)
      off('room:users', onRoomUsers)
    }
  }, [])

  const joinRoom = useCallback((roomId, userName, userColor) => {
    socketRef.current?.emit('room:join', { roomId, userName, userColor })
  }, [])

  const emitBodyAdded = useCallback((bodyData) => {
    socketRef.current?.emit('body:added', bodyData)
  }, [])

  const lastMoveTime = useRef({})
  const emitBodyMoved = useCallback((delta) => {
    const now = Date.now()
    const last = lastMoveTime.current[delta.id] || 0
    if (now - last < 33) return
    lastMoveTime.current[delta.id] = now
    socketRef.current?.emit('body:moved', delta)
  }, [])

  const emitBodyDeleted = useCallback((id) => {
    socketRef.current?.emit('body:deleted', { id })
  }, [])

  const emitConstraintAdded = useCallback((data) => {
    socketRef.current?.emit('constraint:added', data)
  }, [])

  const emitGravity = useCallback((x, y) => {
    socketRef.current?.emit('sim:gravity', { x, y })
  }, [])

  const emitClear = useCallback(() => {
    socketRef.current?.emit('sim:clear')
  }, [])

  return {
    socket: socketRef.current,
    joinRoom,
    emitBodyAdded,
    emitBodyMoved,
    emitBodyDeleted,
    emitConstraintAdded,
    emitGravity,
    emitClear,
  }
}