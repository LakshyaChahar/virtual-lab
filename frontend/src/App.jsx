import { useRef, useState, useEffect } from 'react'
import Toolbar from './components/Toolbar/Toolbar'
import PhysicsCanvas from './components/Canvas/PhysicsCanvas'
import Sidebar from './components/Sidebar/Sidebar'
import AnalyticsPanel from './components/Analytics/AnalyticsPanel'
import { useLabStore } from './hooks/useLabStore'
import { useSocket } from './hooks/useSocket'

function getOrCreateRoomId() {
  const params = new URLSearchParams(window.location.search)
  let roomId = params.get('room')
  if (!roomId) {
    roomId = Math.random().toString(36).substring(2, 8).toUpperCase()
    params.set('room', roomId)
    window.history.replaceState({}, '', `${window.location.pathname}?${params}`)
  }
  return roomId
}

export default function App() {
  const { showAnalytics, setConnectedUsers, connectedUsers,
    setLoadTemplateRequest, setSocket } = useLabStore()
  const engineRef = useRef(null)
  const [engineReady, setEngineReady] = useState(false)
  const [roomId] = useState(getOrCreateRoomId)
  const socketReadyRef = useRef(false)

  const socket = useSocket({
    onRoomUsers: (users) => setConnectedUsers(users),
    onRoomState: (state) => console.log('room state:', state),
  })

  // Wait until socket is actually connected before storing
  useEffect(() => {
    if (!socket?.socket) return
    const onConnect = () => {
      if (!socketReadyRef.current) {
        socketReadyRef.current = true
        setSocket(socket)
      }
    }
    if (socket.socket.connected) {
      onConnect()
    } else {
      socket.socket.on('connect', onConnect)
    }
    return () => socket.socket?.off('connect', onConnect)
  }, [socket?.socket])

  // Listen for template loads from other users
  useEffect(() => {
    if (!socket?.socket) return
    const handler = (template) => setLoadTemplateRequest(template)
    socket.socket.on('lab:load', handler)
    return () => socket.socket.off('lab:load', handler)
  }, [socket?.socket])

  // Join room after socket ready
  useEffect(() => {
    if (!socket?.socket) return
    const onConnect = () => {
      socket.joinRoom(roomId, 'Student-' + Math.floor(Math.random() * 100))
    }
    if (socket.socket.connected) {
      setTimeout(() => onConnect(), 300)
    } else {
      socket.socket.on('connect', onConnect)
    }
    return () => socket.socket?.off('connect', onConnect)
  }, [socket?.socket, roomId])

  return (
    <div className="flex h-screen w-screen bg-lab-dark overflow-hidden">
      <Toolbar />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex items-center justify-between px-4 py-2 bg-lab-mid border-b border-lab-blue text-xs">
          <span className="text-lab-accent font-bold tracking-widest uppercase">
            VIRTUAL-LAB
          </span>
          <span className="text-gray-500">2D Physics Sandbox</span>
          <div className="flex items-center gap-3">
            <span className="text-gray-500">
              Room: <span className="text-white font-bold">{roomId}</span>
            </span>
            <span className="text-gray-500">
              Users: <span className="text-lab-accent font-bold">{connectedUsers.length}</span>
            </span>
          </div>
        </div>
        <div className="flex-1 flex items-stretch justify-center bg-lab-dark overflow-hidden">
          <PhysicsCanvas
            width={800}
            height={560}
            socket={socket}
            onEngineReady={(engine) => {
              engineRef.current = engine
              setEngineReady(true)
            }}
          />
        </div>
        {engineReady && (
          <AnalyticsPanel engineRef={engineRef} visible={showAnalytics}/>
        )}
      </div>
      <Sidebar />
    </div>
  )
}