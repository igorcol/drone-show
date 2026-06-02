// UI de controle da simulação. Play/Pause/Reset desacoplados da cena. Comunica via callbacks.

interface SimControlsProps {
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onReset: () => void
}

export default function SimControls({ isPlaying, onPlay, onPause, onReset }: SimControlsProps) {
  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
      <button
        onClick={isPlaying ? onPause : onPlay}
        className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-md backdrop-blur-sm border border-white/10 transition-all"
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <button
        onClick={onReset}
        className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-md backdrop-blur-sm border border-white/10 transition-all"
      >
        Reset
      </button>
    </div>
  )
}