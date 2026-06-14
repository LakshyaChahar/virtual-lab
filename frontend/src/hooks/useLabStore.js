import { create } from 'zustand'

export const useLabStore = create((set) => ({
  selectedTool: 'rectangle',
  setSelectedTool: (tool) => set({ selectedTool: tool }),

  selectedBodyId: null,
  setSelectedBodyId: (id) => set({ selectedBodyId: id }),

  properties: {
    width: 80,
    height: 40,
    radius: 30,
    sides: 6,
    mass: 1,
    friction: 0.1,
    restitution: 0.3,
    color: '#E94560',
  },
  setProperty: (key, value) =>
    set((state) => ({
      properties: { ...state.properties, [key]: value }
    })),

  showVectors: false,
  toggleVectors: () => set((state) => ({ showVectors: !state.showVectors })),

  showGrid: true,
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

  showAnalytics: false,
  toggleAnalytics: () => set((state) => ({ showAnalytics: !state.showAnalytics })),

  isSimRunning: true,
  toggleSim: () => set((state) => ({ isSimRunning: !state.isSimRunning })),

  gravityY: 1.0,
  setGravityY: (val) => set({ gravityY: val }),

  roomId: null,
  setRoomId: (id) => set({ roomId: id }),

  connectedUsers: [],
  setConnectedUsers: (users) => set({ connectedUsers: users }),

  loadTemplateRequest: null,
  setLoadTemplateRequest: (template) => set({ loadTemplateRequest: template }),

  socket: null,
  setSocket: (socket) => set({ socket }),
}))