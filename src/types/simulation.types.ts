// Tipos centrais da simulação. importados por todos os módulos de simulation/ e componentes de cena.

import * as THREE from 'three'

export interface DroneConfig {
  id: string
  startPosition: THREE.Vector3
  color?: THREE.ColorRepresentation
}

export interface SimulationState {
  isPlaying: boolean
  progress: number  // 0–1
  duration: number  // segundos
}

export interface TrajectoryPoint {
  position: THREE.Vector3
  timestamp: number
}