import { TEMPLATES } from '../../utils/templates'
import { useLabStore } from '../../hooks/useLabStore'

export default function TemplatesPanel() {
  const { setLoadTemplateRequest, socket } = useLabStore()

  const handleClick = (template) => {
    setLoadTemplateRequest(template)
    if (socket) {
      socket.socket?.emit('lab:load', template)
    }
  }

  return (
    <div className="mt-3">
      <p className="text-gray-500 text-xs uppercase mb-2">Templates</p>
      <div className="flex flex-col gap-2">
        {TEMPLATES.map(t => (
          <button
            key={t.name}
            onClick={() => handleClick(t)}
            className="text-left bg-lab-mid hover:bg-lab-blue rounded p-2 transition-colors"
          >
            <div className="text-xs font-bold text-lab-accent">{t.name}</div>
            <div className="text-xs text-gray-400 mt-0.5">{t.description}</div>
          </button>
        ))}
      </div>
    </div>
  )
}