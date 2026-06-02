// Gera conjuntos de posições 3D para formações geométricas. Usado pelo AssignmentEngine para distribuir drones.

import * as THREE from 'three'

export type FormationType = 'circle' | 'line' | 'grid'

export function generateFormation(
  type: FormationType,
  count: number,
  height: number = 3
): THREE.Vector3[] {
  switch (type) {
    case 'circle':
      return generateCircle(count, height)
    case 'line':
      return generateLine(count, height)
    case 'grid':
      return generateGrid(count, height)
  }
}

function generateCircle(count: number, height: number): THREE.Vector3[] {
  const radius = Math.max(3, count * 0.4)
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    return new THREE.Vector3(
      Math.cos(angle) * radius,
      height,
      Math.sin(angle) * radius
    )
  })
}

function generateLine(count: number, height: number): THREE.Vector3[] {
  const spacing = 2
  const totalWidth = (count - 1) * spacing
  return Array.from({ length: count }, (_, i) => {
    return new THREE.Vector3(
      -totalWidth / 2 + i * spacing,
      height,
      0
    )
  })
}

function generateGrid(count: number, height: number): THREE.Vector3[] {
  const cols = Math.ceil(Math.sqrt(count))
  const rows = Math.ceil(count / cols)
  const spacing = 2.5
  const positions: THREE.Vector3[] = []

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (positions.length >= count) break
      positions.push(new THREE.Vector3(
        (c - (cols - 1) / 2) * spacing,
        height,
        (r - (rows - 1) / 2) * spacing
      ))
    }
  }

  return positions
}