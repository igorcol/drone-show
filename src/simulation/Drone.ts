// Entidade drone . encapsula mesh, luz e movimento. Recebe uma Trajectory e se posiciona dado um progresso 0–1.

import * as THREE from "three";
import { DroneConfig } from "@/types/simulation.types";
import { Trajectory } from "./Trajectory";

export class Drone {
  readonly id: string;
  private readonly mesh: THREE.Mesh;
  private readonly light: THREE.PointLight;
  private trajectory: Trajectory;
  private readonly originalColor: number;

  constructor(config: DroneConfig, trajectory: Trajectory) {
    this.id = config.id;
    this.trajectory = trajectory;

    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 16),
      new THREE.MeshStandardMaterial({
        color: config.color ?? 0xffffff,
        emissive: config.color ?? 0xffffff,
        emissiveIntensity: 2,
      }),
    );

    this.originalColor = (config.color as number) ?? 0xffffff;
    this.light = new THREE.PointLight(config.color ?? 0xffffff, 2, 5);

    const startPosition = trajectory.getStartPosition();
    this.mesh.position.copy(startPosition);
    this.light.position.copy(startPosition);
  }

  addToScene(scene: THREE.Scene): void {
    scene.add(this.mesh);
    scene.add(this.light);
  }

  removeFromScene(scene: THREE.Scene): void {
    scene.remove(this.mesh);
    scene.remove(this.light);
  }

  updatePosition(progress: number): void {
    const position = this.trajectory.getPositionAt(progress);
    this.mesh.position.copy(position);
    this.light.position.copy(position);
  }

  resetPosition(): void {
    const start = this.trajectory.getStartPosition();
    this.mesh.position.copy(start);
    this.light.position.copy(start);
  }

  // retorna posição atual do mesh na cena
  getCurrentPosition(): THREE.Vector3 {
    return this.mesh.position.clone();
  }

  // delega para a trajetória. usado pelo CollisionDetector
  getPositionAt(progress: number): THREE.Vector3 {
    return this.trajectory.getPositionAt(progress);
  }

  // atualiza cor do drone baseado na severidade do conflito
  setConflictState(severity: "collision" | "warning" | null): void {
    const material = this.mesh.material as THREE.MeshStandardMaterial;

    const color =
      severity === "collision"
        ? 0xff2222
        : severity === "warning"
          ? 0xff8800
          : this.originalColor;

    material.color.setHex(color);
    material.emissive.setHex(color);
    this.light.color.setHex(color);
  }

  // substitui trajetória . usado pelo engine em transições de formação
  setTrajectory(trajectory: Trajectory): void {
    this.trajectory = trajectory;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
