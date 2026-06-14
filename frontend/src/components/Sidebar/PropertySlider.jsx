export default function PropertySlider({ label, property, value, min, max, step = 0.01, onChange }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-lab-accent font-bold">
          {typeof value === 'number' ? value.toFixed(2) : value}
        </span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(property, parseFloat(e.target.value))}
        className="w-full h-1 bg-lab-blue rounded accent-lab-accent"
      />
    </div>
  )
}