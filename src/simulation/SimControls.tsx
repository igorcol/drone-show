// UI de controle da simulação. Play/Pause/Reset e timeline scrubbing. Comunica via callbacks.

interface SimControlsProps {
  isPlaying: boolean
  progress: number
  onPlay: () => void
  onPause: () => void
  onReset: () => void
  onSeek: (progress: number) => void
}

export default function SimControls({
  isPlaying,
  progress,
  onPlay,
  onPause,
  onReset,
  onSeek,
}: SimControlsProps) {
  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 w-80">
      <input
        type="range"
        min={0}
        max={1}
        step={0.001}
        value={progress}
        onChange={e => onSeek(parseFloat(e.target.value))}
        className="w-full accent-white cursor-pointer"
      />
      <div className="flex gap-3">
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
    </div>
  )
}