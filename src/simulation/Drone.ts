// Entidade drone. encapsula mesh, luz e movimento. Suporta dois modos visuais: light (glow multicamada) e flat (cor sólida).

import * as THREE from "three";
import { DroneConfig } from "@/types/simulation.types";
import { Trajectory } from "./Trajectory";

export class Drone {
  readonly id: string;
  private readonly core: THREE.Mesh;
  private readonly innerGlow: THREE.Mesh;
  private readonly outerGlow: THREE.Mesh;
  private readonly light: THREE.PointLight;
  private trajectory: Trajectory;
  private readonly originalColor: number;
  private flatMode: boolean = false;

  constructor(config: DroneConfig, trajectory: Trajectory) {
    this.id = config.id;
    this.trajectory = trajectory;
    this.originalColor = (config.color as number) ?? 0xffffff;

    const color = this.originalColor;

    // núcleo. pequeno e opaco
    this.core = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 16, 16),
      new THREE.MeshBasicMaterial({ color }),
    );

    // glow interno
    this.innerGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 16, 16),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );

    // glow externo
    this.outerGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 16, 16),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.06,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );

    this.light = new THREE.PointLight(color, 4, 6);

    const start = trajectory.getStartPosition();
    this.core.position.copy(start);
    this.innerGlow.position.copy(start);
    this.outerGlow.position.copy(start);
    this.light.position.copy(start);
  }

  addToScene(scene: THREE.Scene): void {
    scene.add(this.core);
    scene.add(this.innerGlow);
    scene.add(this.outerGlow);
    scene.add(this.light);
  }

  removeFromScene(scene: THREE.Scene): void {
    scene.remove(this.core);
    scene.remove(this.innerGlow);
    scene.remove(this.outerGlow);
    scene.remove(this.light);
  }

  updatePosition(progress: number): void {
    const position = this.trajectory.getPositionAt(progress);
    this.core.position.copy(position);
    this.innerGlow.position.copy(position);
    this.outerGlow.position.copy(position);
    this.light.position.copy(position);
  }

  resetPosition(): void {
    const start = this.trajectory.getStartPosition();
    this.core.position.copy(start);
    this.innerGlow.position.copy(start);
    this.outerGlow.position.copy(start);
    this.light.position.copy(start);
  }

  getCurrentPosition(): THREE.Vector3 {
    return this.core.position.clone();
  }

  getPositionAt(progress: number): THREE.Vector3 {
    return this.trajectory.getPositionAt(progress);
  }

  setTrajectory(trajectory: Trajectory): void {
    this.trajectory = trajectory;
  }

  setFlatMode(flat: boolean): void {
    this.flatMode = flat;
    this.innerGlow.visible = !flat;
    this.outerGlow.visible = !flat;
    this.light.intensity = flat ? 2 : 4;

    const coreMat = this.core.material as THREE.MeshBasicMaterial;

    if (flat) {
      coreMat.blending = THREE.NormalBlending;
      this.core.scale.setScalar(1.8); // maior no flat pra compensar o glow
    } else {
      coreMat.blending = THREE.AdditiveBlending;
      this.core.scale.setScalar(1);
    }

    coreMat.needsUpdate = true;
  }

  setConflictState(severity: "collision" | "warning" | null): void {
    const color =
      severity === "collision"
        ? 0xff2222
        : severity === "warning"
          ? 0xff8800
          : this.originalColor;

    const hex = new THREE.Color(color);

    (this.core.material as THREE.MeshBasicMaterial).color.set(hex);
    (this.innerGlow.material as THREE.MeshBasicMaterial).color.set(hex);
    (this.outerGlow.material as THREE.MeshBasicMaterial).color.set(hex);
    this.light.color.set(hex);
  }

  dispose(): void {
    this.core.geometry.dispose();
    this.innerGlow.geometry.dispose();
    this.outerGlow.geometry.dispose();
    (this.core.material as THREE.Material).dispose();
    (this.innerGlow.material as THREE.Material).dispose();
    (this.outerGlow.material as THREE.Material).dispose();
  }
}
