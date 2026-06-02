// Distribui drones para posições de uma formação usando Hungarian Algorithm.
// minimiza distância total de voo e evita cruzamento de trajetórias.

import * as THREE from "three";
import { Drone } from "./Drone";
import { hungarianAlgorithm } from "./HungarianAlgorithm";

export interface Assignment {
  drone: Drone;
  targetPosition: THREE.Vector3;
}

export function assignDronesToFormation(
  drones: Drone[],
  targetPositions: THREE.Vector3[],
): Assignment[] {
  if (drones.length !== targetPositions.length) {
    throw new Error(
      `Mismatch: ${drones.length} drones, ${targetPositions.length} positions`,
    );
  }

  // monta matriz de custos N×N. custo = distância euclidiana entre drone e posição
  const costMatrix = drones.map((drone) => {
    const current = drone.getCurrentPosition();
    return targetPositions.map((target) => current.distanceTo(target));
  });

  const { assignments } = hungarianAlgorithm(costMatrix);

  return drones.map((drone, i) => {
    const assignedIndex = assignments[i];

    if (assignedIndex === -1 || targetPositions[assignedIndex] === undefined) {
      throw new Error(`Hungarian falhou em definir drone Id: ${drone.id}`);
    }

    return {
      drone,
      targetPosition: targetPositions[assignedIndex],
    };
  });
}
