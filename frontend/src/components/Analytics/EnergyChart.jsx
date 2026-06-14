import { useEffect, useRef, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'
import Matter from 'matter-js'

const MAX_DATA_POINTS = 100
const GROUND_Y = 560

export default function EnergyChart({ engineRef, selectedBodyId }) {
  const [data, setData] = useState([])
  const frameRef = useRef(0)
  const tickRef = useRef(0)
  const prevBodyIdRef = useRef(null)

  // Clear chart when selected body changes
  useEffect(() => {
    if (prevBodyIdRef.current !== selectedBodyId) {
      setData([])
      tickRef.current = 0
      prevBodyIdRef.current = selectedBodyId
    }
  }, [selectedBodyId])

  useEffect(() => {
    if (!engineRef) return

    const sample = () => {
      try {
        const engine = engineRef.current
        if (!engine || !engine.world) {
          frameRef.current = requestAnimationFrame(sample)
          return
        }

        tickRef.current += 1
        if (tickRef.current % 6 !== 0) {
          frameRef.current = requestAnimationFrame(sample)
          return
        }

        const bodies = Matter.Composite.allBodies(engine.world)
          .filter(b => !b.isStatic)

        const target = selectedBodyId
          ? bodies.find(b => b.id === selectedBodyId)
          : null

        const bodiesToSample = target ? [target] : bodies

        let totalKE = 0, totalPE = 0
        for (const body of bodiesToSample) {
          const v2 = body.velocity.x ** 2 + body.velocity.y ** 2
          totalKE += 0.5 * body.mass * v2
          const h = Math.max(0, GROUND_Y - body.position.y)
          totalPE += body.mass * 0.001 * h
        }

        const point = {
          t: tickRef.current / 10,
          KE: parseFloat(totalKE.toFixed(3)),
          PE: parseFloat(totalPE.toFixed(3)),
          TE: parseFloat((totalKE + totalPE).toFixed(3)),
        }

        setData(prev => {
          const next = [...prev, point]
          return next.length > MAX_DATA_POINTS
            ? next.slice(next.length - MAX_DATA_POINTS)
            : next
        })
      } catch(e) {}

      frameRef.current = requestAnimationFrame(sample)
    }

    frameRef.current = requestAnimationFrame(sample)
    return () => cancelAnimationFrame(frameRef.current)
  }, [engineRef, selectedBodyId])

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-lab-dark border border-lab-blue rounded p-2 text-xs">
        {payload.map(p => (
          <div key={p.dataKey} style={{ color: p.color }}>
            {p.dataKey}: {p.value.toFixed(4)}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="bg-lab-dark p-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs text-lab-accent uppercase tracking-widest">
          Energy over time {selectedBodyId ? '— selected body' : '— all bodies'}
        </h4>
        <button
          onClick={() => { setData([]); tickRef.current = 0 }}
          className="text-xs text-gray-500 hover:text-white px-2 py-0.5 rounded border border-lab-blue hover:border-lab-accent transition-colors"
        >
          Clear
        </button>
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-32 text-gray-600 text-xs">
          {selectedBodyId
            ? 'Right-click a body then spawn/move it to see its energy'
            : 'Spawn some bodies to see energy data'}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0F3460" vertical={false}/>
            <XAxis
              dataKey="t"
              tick={{ fill: '#555', fontSize: 9 }}
              tickFormatter={v => `${v.toFixed(0)}s`}
              interval="preserveStartEnd"
              minTickGap={30}
            />
            <YAxis
              tick={{ fill: '#555', fontSize: 9 }}
              width={45}
              tickFormatter={v => v.toFixed(2)}
            />
            <Tooltip content={<CustomTooltip />}/>
            <Legend
              wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }}
              formatter={(value) => (
                <span style={{ color: '#999' }}>{value}</span>
              )}
            />
            <Line
              type="monotone"
              dataKey="KE"
              stroke="#61DAFB"
              dot={false}
              strokeWidth={1.5}
              isAnimationActive={false}
              name="Kinetic"
            />
            <Line
              type="monotone"
              dataKey="PE"
              stroke="#F39C12"
              dot={false}
              strokeWidth={1.5}
              isAnimationActive={false}
              name="Potential"
            />
            <Line
              type="monotone"
              dataKey="TE"
              stroke="#2ECC71"
              dot={false}
              strokeWidth={2}
              strokeDasharray="4 2"
              isAnimationActive={false}
              name="Total"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}