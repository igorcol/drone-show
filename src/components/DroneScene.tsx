// Componente principal da simulação — monta a cena, instancia os drones e conecta a UI. Ponto de entrada do simulador.

'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createSceneSetup, handleResize } from '@/simulation/SceneSetup'
import { SimulationEngine } from '@/simulation/SimulationEngine'
import { Drone } from '@/simulation/Drone'
import { Trajectory } from '@/simulation/Trajectory'
import { FormationType, generateFormation } from '@/simulation/Formation'
import { assignDronesToFormation } from '@/simulation/AssignmentEngine'
import { SimulationState } from '@/types/simulation.types'
import SimControls from '@/simulation/SimControls'
import { CollisionReport } from '@/simulation/CollisionDetector'
import DebugPanel from './DebugPanel'

const DURATION = 3
const DRONE_COUNT = 9

const INITIAL_POSITIONS = Array.from({ length: DRONE_COUNT }, (_, i) => ({
  id: `drone-${i + 1}`,
  startPosition: new THREE.Vector3(
    (Math.random() - 0.5) * 10,
    Math.random() * 3 + 1,
    (Math.random() - 0.5) * 10
  ),
  color: new THREE.Color().setHSL(i / DRONE_COUNT, 1, 0.6).getHex(),
}))

const FORMATIONS: { label: string; type: FormationType }[] = [
  { label: 'Círculo', type: 'circle' },
  { label: 'Linha', type: 'line' },
  { label: 'Grid', type: 'grid' },
]

export default function DroneScene() {
  const mountRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<SimulationEngine | null>(null)
  const [simState, setSimState] = useState<SimulationState>({
    isPlaying: false,
    progress: 0,
    duration: DURATION,
  })
  const [activeFormation, setActiveFormation] = useState<FormationType | null>(null)
  const [collisionReport, setCollisionReport] = useState<CollisionReport | null>(null)

  // Debug states
  const [showTrajectories, setShowTrajectories] = useState(false)
  const [showCollisionPoints, setShowCollisionPoints] = useState(false)
  const [flatColors, setFlatColors] = useState(false)

  useEffect(() => {
    if (!mountRef.current) return

    const { scene, camera, renderer, controls } = createSceneSetup(mountRef.current)

    const engine = new SimulationEngine({
      scene,
      camera,
      renderer,
      controls,
      duration: DURATION,
      onStateChange: setSimState,
      onCollisionReport: (report) => {
        setCollisionReport(report)
      },
    })

    INITIAL_POSITIONS.forEach(config => {
      const endPosition = config.startPosition.clone().add(new THREE.Vector3(2, 0, 0))
      const trajectory = new Trajectory(config.startPosition, endPosition, DURATION)
      const drone = new Drone(config, trajectory)
      engine.addDrone(drone)
    })

    engine.start()
    engineRef.current = engine

    const onResize = () => handleResize(camera, renderer)
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      engine.dispose()
      renderer.dispose()
      // eslint-disable-next-line react-hooks/exhaustive-deps
      mountRef.current?.removeChild(renderer.domElement)
    }
  }, [])

  const handleFormation = (type: FormationType) => {
    const engine = engineRef.current
    if (!engine) return

    const drones = engine.getDrones()
    const targetPositions = generateFormation(type, drones.length)
    const assignments = assignDronesToFormation(drones, targetPositions)

    engine.transitionToFormation(assignments)
    setActiveFormation(type)
  }

  const handleToggleTrajectories = () => {
    const next = !showTrajectories
    setShowTrajectories(next)
    engineRef.current?.setTrajectoriesVisible(next)
  }

  const handleToggleCollisionPoints = () => {
    const next = !showCollisionPoints
    setShowCollisionPoints(next)
    engineRef.current?.setCollisionPointsVisible(next)
  }

  const handleToggleFlatColors = () => {
    const next = !flatColors
    setFlatColors(next)
    engineRef.current?.setFlatColors(next)
  }

  return (
    <div className="relative w-screen h-screen">
      <div ref={mountRef} className="w-full h-full" />

      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-2">
        {FORMATIONS.map(({ label, type }) => (
          <button
            key={type}
            onClick={() => handleFormation(type)}
            className={`px-5 py-2 text-sm rounded-md backdrop-blur-sm border transition-all
              ${activeFormation === type
                ? 'bg-white text-black border-white'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      <DebugPanel
        showTrajectories={showTrajectories}
        showCollisionPoints={showCollisionPoints}
        flatColors={flatColors}
        onToggleTrajectories={handleToggleTrajectories}
        onToggleCollisionPoints={handleToggleCollisionPoints}
        onToggleFlatColors={handleToggleFlatColors}
      />

      {collisionReport && collisionReport.hasConflicts && (
        <div className="absolute top-20 right-6 bg-red-950/80 border border-red-500/40 backdrop-blur-sm rounded-md p-4 w-64">
          <p className="text-red-400 text-sm font-medium mb-2">
            ⚠ {collisionReport.conflicts.length} conflito{collisionReport.conflicts.length > 1 ? 's' : ''} detectado{collisionReport.conflicts.length > 1 ? 's' : ''}
          </p>
          <div className="flex flex-col gap-1">
            {collisionReport.conflicts.map((c, i) => (
              <p key={i} className="text-red-300/70 text-xs">
                {c.droneIdA} ↔ {c.droneIdB} · {Math.round(c.distance * 100) / 100}m · t={Math.round(c.timestamp * 100)}%
              </p>
            ))}
          </div>
        </div>
      )}

      {collisionReport && !collisionReport.hasConflicts && (
        <div className="absolute top-20 right-6 bg-green-950/80 border border-green-500/40 backdrop-blur-sm rounded-md p-4 w-64">
          <p className="text-green-400 text-sm font-medium">✓ Nenhum conflito detectado</p>
        </div>
      )}

      <SimControls
        isPlaying={simState.isPlaying}
        progress={simState.progress}
        onPlay={() => engineRef.current?.play()}
        onPause={() => engineRef.current?.pause()}
        onReset={() => engineRef.current?.reset()}
        onSeek={(progress) => engineRef.current?.seekTo(progress)}
      />
    </div>
  )
}