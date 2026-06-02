// Painel de debug top-left — toggles de visualização da simulação. Expansível conforme novas features de debug forem adicionadas.

interface DebugPanelProps {
  showTrajectories: boolean
  showCollisionPoints: boolean
  flatColors: boolean
  onToggleTrajectories: () => void
  onToggleCollisionPoints: () => void
  onToggleFlatColors: () => void
}

export default function DebugPanel({
  showTrajectories,
  showCollisionPoints,
  flatColors,
  onToggleTrajectories,
  onToggleCollisionPoints,
  onToggleFlatColors,
}: DebugPanelProps) {
  return (
    <div className="absolute top-6 left-6 bg-white/5 border border-white/10 backdrop-blur-sm rounded-md p-4 flex flex-col gap-2 min-w-48">
      <p className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1">Debug</p>
      <DebugToggle
        label="Show Trajectories"
        active={showTrajectories}
        onToggle={onToggleTrajectories}
      />
      <DebugToggle
        label="Show Collision Points"
        active={showCollisionPoints}
        onToggle={onToggleCollisionPoints}
      />
      <DebugToggle
        label="Flat Colors"
        active={flatColors}
        onToggle={onToggleFlatColors}
      />
    </div>
  )
}

interface DebugToggleProps {
  label: string
  active: boolean
  onToggle: () => void
}

function DebugToggle({ label, active, onToggle }: DebugToggleProps) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors text-left"
    >
      <div className={`w-3 h-3 rounded-sm border transition-colors ${
        active ? 'bg-white border-white' : 'bg-transparent border-white/30'
      }`} />
      {label}
    </button>
  )
}