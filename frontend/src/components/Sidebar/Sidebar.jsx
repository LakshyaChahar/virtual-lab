import PropertySlider from './PropertySlider'
import TemplatesPanel from './TemplatesPanel'
import { useLabStore } from '../../hooks/useLabStore'

const COLOR_PRESETS = [
  '#E94560', '#61DAFB', '#F39C12', '#2ECC71', '#9B59B6', '#E67E22'
]

export default function Sidebar() {
  const { properties, setProperty, gravityY, setGravityY } = useLabStore()

  return (
    <div className="w-56 h-full bg-lab-dark border-l border-lab-blue p-3 overflow-y-auto text-sm">
      <h3 className="text-lab-accent font-bold uppercase tracking-wider text-xs mb-4 border-b border-lab-blue pb-2">
        Properties
      </h3>

      <p className="text-gray-500 text-xs uppercase mb-2">Dimensions</p>
      <PropertySlider label="Width" property="width"
        value={properties.width} min={10} max={300} step={1} onChange={setProperty}/>
      <PropertySlider label="Height" property="height"
        value={properties.height} min={10} max={300} step={1} onChange={setProperty}/>
      <PropertySlider label="Radius" property="radius"
        value={properties.radius} min={5} max={150} step={1} onChange={setProperty}/>
      <PropertySlider label="Sides" property="sides"
        value={properties.sides} min={3} max={12} step={1} onChange={setProperty}/>

      <div className="w-full h-px bg-lab-blue my-3"/>

      <p className="text-gray-500 text-xs uppercase mb-2">Physics</p>
      <PropertySlider label="Mass" property="mass"
        value={properties.mass} min={0.1} max={20} step={0.1} onChange={setProperty}/>
      <PropertySlider label="Friction" property="friction"
        value={properties.friction} min={0} max={1} step={0.01} onChange={setProperty}/>
      <PropertySlider label="Restitution" property="restitution"
        value={properties.restitution} min={0} max={1} step={0.01} onChange={setProperty}/>

      <div className="w-full h-px bg-lab-blue my-3"/>

      <p className="text-gray-500 text-xs uppercase mb-2">Environment</p>
      <PropertySlider label="Gravity Y" property="gravityY"
        value={gravityY} min={-2} max={3} step={0.1}
        onChange={(_, v) => setGravityY(v)}/>

      <div className="w-full h-px bg-lab-blue my-3"/>

      <p className="text-gray-500 text-xs uppercase mb-2">Color</p>
      <div className="flex gap-2 flex-wrap">
        {COLOR_PRESETS.map(c => (
          <button key={c}
            onClick={() => setProperty('color', c)}
            className={`w-7 h-7 rounded-full transition-transform
              ${properties.color === c ? 'ring-2 ring-white scale-110' : 'hover:scale-110'}`}
            style={{ background: c }}
          />
        ))}
      </div>
      <input type="color"
        value={properties.color}
        onChange={e => setProperty('color', e.target.value)}
        className="mt-2 w-full h-8 rounded cursor-pointer bg-transparent"
      />

      <div className="w-full h-px bg-lab-blue my-3"/>

      <TemplatesPanel/>
    </div>
  )
}