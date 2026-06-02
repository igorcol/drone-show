// Representa a trajetória de um drone entre dois pontos. usa Bézier cúbica para curva suave com arco de altitude. Usado pelo Drone para calcular posição em qualquer momento do show.

import * as THREE from "three";
import { TrajectoryPoint } from "@/types/simulation.types";

export class Trajectory {
  readonly points: TrajectoryPoint[];
  readonly duration: number;

  private readonly p0: THREE.Vector3;
  private readonly p1: THREE.Vector3;
  private readonly p2: THREE.Vector3;
  private readonly p3: THREE.Vector3;

  constructor(
    private readonly start: THREE.Vector3,
    private readonly end: THREE.Vector3,
    duration: number,
  ) {
    this.duration = duration;
    this.points = [
      { position: start.clone(), timestamp: 0 },
      { position: end.clone(), timestamp: duration },
    ];

    // pontos de controle. drone sobe no meio do percurso proporcional à distância
    const distance = start.distanceTo(end);
    const arcHeight = Math.max(1.5, distance * 0.3);

    this.p0 = start.clone();
    this.p3 = end.clone();

    this.p1 = new THREE.Vector3().lerpVectors(start, end, 0.33);
    this.p1.y += arcHeight;

    this.p2 = new THREE.Vector3().lerpVectors(start, end, 0.66);
    this.p2.y += arcHeight;
  }

  // Bézier cúbica: B(t) = (1-t)³P0 + 3(1-t)²tP1 + 3(1-t)t²P2 + t³P3
  getPositionAt(progress: number): THREE.Vector3 {
    const t = progress;
    const u = 1 - t;

    return new THREE.Vector3(
      u ** 3 * this.p0.x +
        3 * u ** 2 * t * this.p1.x +
        3 * u * t ** 2 * this.p2.x +
        t ** 3 * this.p3.x,
      u ** 3 * this.p0.y +
        3 * u ** 2 * t * this.p1.y +
        3 * u * t ** 2 * this.p2.y +
        t ** 3 * this.p3.y,
      u ** 3 * this.p0.z +
        3 * u ** 2 * t * this.p1.z +
        3 * u * t ** 2 * this.p2.z +
        t ** 3 * this.p3.z,
    );
  }

  getStartPosition(): THREE.Vector3 {
    return this.start.clone();
  }

  addVisualsToScene(scene: THREE.Scene): THREE.Object3D[] {
    const markerGeo = new THREE.SphereGeometry(0.08, 8, 8);

    const markerA = new THREE.Mesh(
      markerGeo,
      new THREE.MeshBasicMaterial({ color: 0x00ff88 }),
    );
    markerA.position.copy(this.start);
    scene.add(markerA);

    const markerB = new THREE.Mesh(
      markerGeo,
      new THREE.MeshBasicMaterial({ color: 0xff4444 }),
    );
    markerB.position.copy(this.end);
    scene.add(markerB);

    const curvePoints = Array.from({ length: 32 }, (_, i) =>
      this.getPositionAt(i / 31),
    );
    const lineGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
    const line = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0x444444 }),
    );
    scene.add(line);

    return [markerA, markerB, line];
  }
}
