import { useState, useEffect } from 'react'
import Matter from 'matter-js'
import EnergyChart from './EnergyChart'

export default function AnalyticsPanel({ engineRef, visible }) {
  const [bodies, setBodies] = useState([])

  useEffect(() => {
    if (!visible) return

    const id = setInterval(() => {
      try {
        const engine = engineRef.current
        if (!engine || !engine.world) return

        const all = Matter.Composite.allBodies(engine.world)
          .filter(b => !b.isStatic)
          .map(b => ({
            id: b.id,
            label: b.label || 'body',
            x: b.position.x.toFixed(1),
            y: b.position.y.toFixed(1),
            vx: b.velocity.x.toFixed(2),
            vy: b.velocity.y.toFixed(2),
            omega: b.angularVelocity.toFixed(3),
            mass: b.mass.toFixed(2),
          }))
        setBodies(all)
      } catch(e) {
        console.log('analytics error:', e.message)
      }
    }, 100)

    return () => clearInterval(id)
  }, [visible, engineRef])

  if (!visible) return null

  return (
    <div className="absolute bottom-0 left-14 right-56 bg-lab-dark border-t border-lab-blue z-10">
      <div className="overflow-x-auto max-h-36">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-lab-mid text-gray-400">
              {['Label','X','Y','Vx','Vy','Omega','Mass'].map(h => (
                <th key={h} className="px-2 py-1 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bodies.map(b => (
              <tr key={b.id} className="border-t border-lab-blue hover:bg-lab-mid">
                <td className="px-2 py-1 text-lab-accent">{b.label}</td>
                <td className="px-2 py-1 text-white">{b.x}</td>
                <td className="px-2 py-1 text-white">{b.y}</td>
                <td className="px-2 py-1 text-blue-400">{b.vx}</td>
                <td className="px-2 py-1 text-blue-400">{b.vy}</td>
                <td className="px-2 py-1 text-yellow-400">{b.omega}</td>
                <td className="px-2 py-1 text-green-400">{b.mass}</td>
              </tr>
            ))}
            {bodies.length === 0 && (
              <tr>
                <td colSpan={7} className="px-2 py-3 text-center text-gray-600">
                  Spawn some bodies to see analytics
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <EnergyChart engineRef={engineRef}/>
    </div>
  )
}