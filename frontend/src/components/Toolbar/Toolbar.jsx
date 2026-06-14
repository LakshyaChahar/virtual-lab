import { Square, Circle, Hexagon, MousePointer,
  Link, Zap, Anchor, Trash2,
  Play, Pause, Grid, ArrowUpDown, BarChart2 } from 'lucide-react'
import ToolButton from './ToolButton'
import { useLabStore } from '../../hooks/useLabStore'

const SPAWN_TOOLS = [
  { id: 'select', icon: <MousePointer size={18}/>, label: 'Select / Move' },
  { id: 'rectangle', icon: <Square size={18}/>, label: 'Rectangle' },
  { id: 'circle', icon: <Circle size={18}/>, label: 'Circle' },
  { id: 'polygon', icon: <Hexagon size={18}/>, label: 'Polygon' },
]

const CONSTRAINT_TOOLS = [
  { id: 'spring', icon: <Zap size={18}/>, label: 'Spring Joint' },
  { id: 'distance', icon: <Link size={18}/>, label: 'Distance Constraint' },
  { id: 'pivot', icon: <Anchor size={18}/>, label: 'Fixed Pivot' },
]

export default function Toolbar() {
  const { selectedTool, setSelectedTool,
    showVectors, toggleVectors,
    showGrid, toggleGrid,
    showAnalytics, toggleAnalytics,
    isSimRunning, toggleSim,
  } = useLabStore()

  return (
    <div className="flex flex-col gap-2 p-2 bg-lab-dark border-r border-lab-blue w-14 h-full">
      <div className="flex flex-col gap-1">
        {SPAWN_TOOLS.map(t => (
          <ToolButton key={t.id} {...t}
            active={selectedTool === t.id}
            onClick={() => setSelectedTool(t.id)}
          />
        ))}
      </div>

      <div className="w-8 h-px bg-lab-blue mx-auto my-1"/>

      <div className="flex flex-col gap-1">
        {CONSTRAINT_TOOLS.map(t => (
          <ToolButton key={t.id} {...t}
            active={selectedTool === t.id}
            onClick={() => setSelectedTool(t.id)}
          />
        ))}
      </div>

      <div className="w-8 h-px bg-lab-blue mx-auto my-1"/>

      <ToolButton toolId="delete" icon={<Trash2 size={18}/>}
        label="Delete selected"
        active={selectedTool === 'delete'}
        onClick={() => setSelectedTool('delete')}
      />

      <div className="flex-1"/>

      <ToolButton toolId="grid" icon={<Grid size={18}/>}
        label="Toggle grid" active={showGrid} onClick={toggleGrid}
      />
      <ToolButton toolId="vectors" icon={<ArrowUpDown size={18}/>}
        label="Toggle vectors" active={showVectors} onClick={toggleVectors}
      />
      <ToolButton toolId="analytics" icon={<BarChart2 size={18}/>}
        label="Analytics" active={showAnalytics} onClick={toggleAnalytics}
      />

      <div className="w-8 h-px bg-lab-blue mx-auto my-1"/>

      <ToolButton toolId="playpause"
        icon={isSimRunning ? <Pause size={18}/> : <Play size={18}/>}
        label={isSimRunning ? 'Pause' : 'Resume'}
        active={false}
        onClick={toggleSim}
      />
    </div>
  )
}