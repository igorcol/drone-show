// Representa a trajetória de um drone entre dois pontos. Usado pelo Drone para calcular posição em qualquer momento do show.

import * as THREE from 'three'
import { TrajectoryPoint } from '@/types/simulation.types'

export class Trajectory {
  readonly points: TrajectoryPoint[]
  readonly duration: number

  constructor(
    private readonly start: THREE.Vector3,
    private readonly end: THREE.Vector3,
    duration: number
  ) {
    this.duration = duration
    this.points = [
      { position: start.clone(), timestamp: 0 },
      { position: end.clone(), timestamp: duration },
    ]
  }

  getPositionAt(progress: number): THREE.Vector3 {
    return new THREE.Vector3().lerpVectors(this.start, this.end, progress)
  }

  getStartPosition(): THREE.Vector3 {
    return this.start.clone()
  }

  // cria e adiciona à cena a linha e os marcadores A/B
  addVisualsToScene(scene: THREE.Scene): void {
    const markerGeo = new THREE.SphereGeometry(0.08, 8, 8)

    const markerA = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color: 0x00ff88 }))
    markerA.position.copy(this.start)
    scene.add(markerA)

    const markerB = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color: 0xff4444 }))
    markerB.position.copy(this.end)
    scene.add(markerB)

    const lineGeo = new THREE.BufferGeometry().setFromPoints([this.start, this.end])
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x333333 }))
    scene.add(line)
  }
}