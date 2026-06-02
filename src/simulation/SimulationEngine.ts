// Motor da simulação. Dono do loop de animação, clock e estado de playback. Coordena todos os drones e transições entre formações.

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Drone } from "./Drone";
import { Trajectory } from "./Trajectory";
import { Assignment } from "./AssignmentEngine";
import { SimulationState } from "@/types/simulation.types";
import { detectCollisions, CollisionReport } from "./CollisionDetector";

interface SimulationEngineConfig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  duration: number;
  onStateChange: (state: SimulationState) => void;
  onCollisionReport: (report: CollisionReport) => void;
}

// easing: começa devagar, acelera no meio, desacelera no final
function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export class SimulationEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly clock: THREE.Clock;
  private readonly onStateChange: (state: SimulationState) => void;

  private drones: Drone[] = [];
  private isPlaying: boolean = false;
  private progress: number = 0;
  private readonly duration: number;
  private animationId: number = 0;

  private assignmentLines: THREE.Line[] = [];
  private readonly onCollisionReport: (report: CollisionReport) => void;

  constructor(config: SimulationEngineConfig) {
    this.renderer = config.renderer;
    this.scene = config.scene;
    this.camera = config.camera;
    this.controls = config.controls;
    this.duration = config.duration;
    this.onStateChange = config.onStateChange;
    this.onCollisionReport = config.onCollisionReport;
    this.clock = new THREE.Clock();
  }

  addDrone(drone: Drone): void {
    drone.addToScene(this.scene);
    this.drones.push(drone);
  }

  play(): void {
    if (this.progress >= 1) return;
    this.clearAssignmentLines();
    this.isPlaying = true;
    this.emitState();
  }

  pause(): void {
    this.isPlaying = false;
    this.emitState();
  }

  reset(): void {
    this.isPlaying = false;
    this.progress = 0;
    this.drones.forEach((drone) => drone.resetPosition());
    this.emitState();
  }

  // move todos os drones para um momento específico sem precisar de play
  seekTo(progress: number): void {
    this.isPlaying = false;
    this.progress = Math.max(0, Math.min(1, progress));
    const easedProgress = smoothstep(this.progress);
    this.drones.forEach((drone) => drone.updatePosition(easedProgress));
    this.emitState();
  }

  // atualiza trajetórias de todos os drones para a nova formação
  transitionToFormation(assignments: Assignment[]): void {
    this.isPlaying = false;
    this.progress = 0;

    assignments.forEach(({ drone, targetPosition }) => {
      const currentPosition = drone.getCurrentPosition();
      const trajectory = new Trajectory(
        currentPosition,
        targetPosition,
        this.duration,
      );
      drone.setTrajectory(trajectory);
    });

    this.showAssignmentLines(assignments);

    // roda detector após atribuir novas trajetórias
    const report = detectCollisions(this.drones);
    this.onCollisionReport(report);

    this.emitState();
  }

  start(): void {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate);
      const delta = this.clock.getDelta();

      if (this.isPlaying && this.progress < 1) {
        this.progress = Math.min(this.progress + delta / this.duration, 1);
        const easedProgress = smoothstep(this.progress);
        this.drones.forEach((drone) => drone.updatePosition(easedProgress));

        if (this.progress >= 1) {
          this.isPlaying = false;
          this.emitState();
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };

    animate();
  }

  getDrones(): Drone[] {
    return this.drones;
  }

  // mostra linhas de cada drone até seu destino — torna o assignment visível
  showAssignmentLines(assignments: Assignment[]): void {
    this.clearAssignmentLines();

    assignments.forEach(({ drone, targetPosition }) => {
      const points = [drone.getCurrentPosition(), targetPosition];
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color: 0x444444 }),
      );
      this.scene.add(line);
      this.assignmentLines.push(line);
    });
  }

  private clearAssignmentLines(): void {
    this.assignmentLines.forEach((line) => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
      this.scene.remove(line);
    });
    this.assignmentLines = [];
  }

  dispose(): void {
    cancelAnimationFrame(this.animationId);
    this.drones.forEach((drone) => {
      drone.removeFromScene(this.scene);
      drone.dispose();
    });
  }

  private emitState(): void {
    this.onStateChange({
      isPlaying: this.isPlaying,
      progress: this.progress,
      duration: this.duration,
    });
  }
}
