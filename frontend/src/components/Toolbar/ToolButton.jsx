export default function ToolButton({ icon, label, active, onClick }) {
  return (
    <button
      title={label}
      onClick={onClick}
      className={`
        relative group flex items-center justify-center
        w-10 h-10 rounded-lg transition-all duration-200
        ${active
          ? 'bg-lab-accent text-white shadow-lg'
          : 'bg-lab-mid text-gray-400 hover:bg-lab-blue hover:text-white'
        }
      `}
    >
      {icon}
      <span className="
        absolute left-full ml-2 px-2 py-1 rounded
        bg-black text-white text-xs whitespace-nowrap
        opacity-0 group-hover:opacity-100
        pointer-events-none transition-opacity z-50
      ">
        {label}
      </span>
    </button>
  )
}