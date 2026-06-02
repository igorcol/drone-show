// Distribui drones para posições de uma formação. Por índice agora (placeholder). Hungarian Algorithm entra na Fase 3 com Collision Detector.

import * as THREE from 'three'
import { Drone } from './Drone'

export interface Assignment {
  drone: Drone
  targetPosition: THREE.Vector3
}

export function assignDronesToFormation(
  drones: Drone[],
  targetPositions: THREE.Vector3[]
): Assignment[] {
  if (drones.length !== targetPositions.length) {
    throw new Error(`Mismatch: ${drones.length} drones, ${targetPositions.length} positions`)
  }

  // Placeholder. Assignment por índice direto
  // substituir por Hungarian Algorithm na Fase 3
  return drones.map((drone, i) => ({
    drone,
    targetPosition: targetPositions[i],
  }))
}