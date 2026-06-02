// Detecta colisões entre trajetórias de drones. dois níveis de severidade: colisão real e zona de perigo. Roda antes do show, não durante.

import * as THREE from "three";
import { Drone } from "./Drone";

export type ConflictSeverity = "collision" | "warning";

export interface Conflict {
  droneIdA: string;
  droneIdB: string;
  timestamp: number;
  distance: number;
  severity: ConflictSeverity;
  position: THREE.Vector3; // ponto 3D onde ocorre o conflito
}

export interface CollisionReport {
  conflicts: Conflict[];
  hasConflicts: boolean;
  hasWarnings: boolean;
  collisionBuffer: number;
  warningBuffer: number;
}

const COLLISION_BUFFER = 0.3; // colisão quase física
const WARNING_BUFFER = 1.5; // violação do buffer de segurança real
const SAMPLE_COUNT = 60;

export function detectCollisions(drones: Drone[]): CollisionReport {
  const conflicts: Conflict[] = [];

  for (let i = 0; i < drones.length; i++) {
    for (let j = i + 1; j < drones.length; j++) {
      const conflict = checkPair(drones[i], drones[j]);
      if (conflict) conflicts.push(conflict);
    }
  }

  return {
    conflicts,
    hasConflicts: conflicts.some((c) => c.severity === "collision"),
    hasWarnings: conflicts.some((c) => c.severity === "warning"),
    collisionBuffer: COLLISION_BUFFER,
    warningBuffer: WARNING_BUFFER,
  };
}

function checkPair(droneA: Drone, droneB: Drone): Conflict | null {
  let minDistance = Infinity;
  let conflictTimestamp = 0;
  let conflictPosition = new THREE.Vector3();

  for (let s = 0; s <= SAMPLE_COUNT; s++) {
    const t = s / SAMPLE_COUNT;
    const posA = droneA.getPositionAt(t);
    const posB = droneB.getPositionAt(t);
    const distance = posA.distanceTo(posB);

    if (distance < minDistance) {
      minDistance = distance;
      conflictTimestamp = t;
      // ponto médio entre os dois drones no momento do conflito
      conflictPosition = new THREE.Vector3().lerpVectors(posA, posB, 0.5);
    }
  }

  if (minDistance < COLLISION_BUFFER) {
    return {
      droneIdA: droneA.id,
      droneIdB: droneB.id,
      timestamp: conflictTimestamp,
      distance: minDistance,
      severity: "collision",
      position: conflictPosition,
    };
  }

  if (minDistance < WARNING_BUFFER) {
    return {
      droneIdA: droneA.id,
      droneIdB: droneB.id,
      timestamp: conflictTimestamp,
      distance: minDistance,
      severity: "warning",
      position: conflictPosition,
    };
  }

  return null;
}
