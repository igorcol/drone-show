// Detecta colisões entre trajetórias de drones. amostra N pontos no tempo e verifica separação mínima entre cada par. Roda antes do show, não durante.

import { Drone } from './Drone'

export interface Conflict {
  droneIdA: string
  droneIdB: string
  timestamp: number  // progresso 0–1 onde ocorre o conflito
  distance: number   // distância mínima detectada
}

export interface CollisionReport {
  conflicts: Conflict[]
  hasConflicts: boolean
  safetyBuffer: number
}

const SAFETY_BUFFER = 1.5  // metros de separação mínima
const SAMPLE_COUNT = 60    // pontos amostrados por trajetória

export function detectCollisions(drones: Drone[]): CollisionReport {
  const conflicts: Conflict[] = []

  // verifica cada par único de drones
  for (let i = 0; i < drones.length; i++) {
    for (let j = i + 1; j < drones.length; j++) {
      const droneA = drones[i]
      const droneB = drones[j]

      const conflict = checkPair(droneA, droneB)
      if (conflict) conflicts.push(conflict)
    }
  }

  return {
    conflicts,
    hasConflicts: conflicts.length > 0,
    safetyBuffer: SAFETY_BUFFER,
  }
}

function checkPair(droneA: Drone, droneB: Drone): Conflict | null {
  let minDistance = Infinity
  let conflictTimestamp = 0

  for (let s = 0; s <= SAMPLE_COUNT; s++) {
    const t = s / SAMPLE_COUNT
    const posA = droneA.getPositionAt(t)
    const posB = droneB.getPositionAt(t)
    const distance = posA.distanceTo(posB)

    if (distance < minDistance) {
      minDistance = distance
      conflictTimestamp = t
    }
  }

  if (minDistance < SAFETY_BUFFER) {
    return {
      droneIdA: droneA.id,
      droneIdB: droneB.id,
      timestamp: conflictTimestamp,
      distance: minDistance,
    }
  }

  return null
}