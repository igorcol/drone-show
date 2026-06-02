// Motor da simulação — dono do loop de animação, clock e estado de playback. Coordena todos os drones e transições entre formações.

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Drone } from "./Drone";
import { Trajectory } from "./Trajectory";
import { Assignment } from "./AssignmentEngine";
import {
  Conflict,
  CollisionReport,
  detectCollisions,
} from "./CollisionDetector";
import { SimulationState } from "@/types/simulation.types";

interface SimulationEngineConfig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  duration: number;
  onStateChange: (state: SimulationState) => void;
  onCollisionReport: (report: CollisionReport) => void;
}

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
  private readonly onCollisionReport: (report: CollisionReport) => void;

  private drones: Drone[] = [];
  private isPlaying: boolean = false;
  private progress: number = 0;
  private readonly duration: number;
  private animationId: number = 0;

  private assignmentLines: THREE.Line[] = [];
  private trajectoryObjects: THREE.Object3D[] = [];
  private collisionMarkers: THREE.Mesh[] = [];
  private trajectoriesVisible: boolean = false;
  private collisionPointsVisible: boolean = false;
  private lastReport: CollisionReport | null = null;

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

  seekTo(progress: number): void {
    this.isPlaying = false;
    this.progress = Math.max(0, Math.min(1, progress));
    const easedProgress = smoothstep(this.progress);
    this.drones.forEach((drone) => drone.updatePosition(easedProgress));
    this.emitState();
  }

  transitionToFormation(assignments: Assignment[]): void {
    this.isPlaying = false;
    this.progress = 0;

    this.clearTrajectoryLines();
    this.clearCollisionMarkers();

    assignments.forEach(({ drone, targetPosition }) => {
      const currentPosition = drone.getCurrentPosition();
      const trajectory = new Trajectory(
        currentPosition,
        targetPosition,
        this.duration,
      );
      drone.setTrajectory(trajectory);

      // guarda referência da linha pra toggle posterior
      const objects = trajectory.addVisualsToScene(this.scene);
      objects.forEach((obj) => {
        obj.visible = this.trajectoriesVisible;
        this.trajectoryObjects.push(obj);
      });
    });

    this.showAssignmentLines(assignments);

    const report = detectCollisions(this.drones);
    this.lastReport = report;

    // atualiza cor de cada drone conforme severidade
    const conflictMap = new Map<string, "collision" | "warning">();
    report.conflicts.forEach((c) => {
      const existing = (id: string) => conflictMap.get(id);
      const severity = c.severity;

      // colisão tem prioridade sobre warning
      if (!existing(c.droneIdA) || severity === "collision")
        conflictMap.set(c.droneIdA, severity);
      if (!existing(c.droneIdB) || severity === "collision")
        conflictMap.set(c.droneIdB, severity);
    });

    this.drones.forEach((drone) => {
      drone.setConflictState(conflictMap.get(drone.id) ?? null);
    });

    if (this.collisionPointsVisible) {
      this.renderCollisionMarkers(report.conflicts);
    }

    this.onCollisionReport(report);
    this.emitState();
  }

  setTrajectoriesVisible(visible: boolean): void {
    this.trajectoriesVisible = visible;
    this.trajectoryObjects.forEach((obj) => (obj.visible = visible));
  }

  setCollisionPointsVisible(visible: boolean): void {
    this.collisionPointsVisible = visible;
    if (visible && this.lastReport) {
      this.renderCollisionMarkers(this.lastReport.conflicts);
    } else {
      this.clearCollisionMarkers();
    }
  }

  setFlatColors(flat: boolean): void {
    this.drones.forEach((drone) => drone.setFlatMode(flat));
  }

  getDrones(): Drone[] {
    return this.drones;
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

  dispose(): void {
    cancelAnimationFrame(this.animationId);
    this.clearAssignmentLines();
    this.clearTrajectoryLines();
    this.clearCollisionMarkers();
    this.drones.forEach((drone) => {
      drone.removeFromScene(this.scene);
      drone.dispose();
    });
  }

  private renderCollisionMarkers(conflicts: Conflict[]): void {
    this.clearCollisionMarkers();
    conflicts.forEach((conflict) => {
      const color = conflict.severity === "collision" ? 0xff2222 : 0xff8800;
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 12),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }),
      );
      marker.position.copy(conflict.position);
      this.scene.add(marker);
      this.collisionMarkers.push(marker);
    });
  }

  private showAssignmentLines(assignments: Assignment[]): void {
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

  private clearTrajectoryLines(): void {
    this.trajectoryObjects.forEach((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        obj.geometry.dispose();
        (obj.material as THREE.Material).dispose();
      }
      this.scene.remove(obj);
    });
    this.trajectoryObjects = [];
  }

  private clearCollisionMarkers(): void {
    this.collisionMarkers.forEach((marker) => {
      marker.geometry.dispose();
      (marker.material as THREE.Material).dispose();
      this.scene.remove(marker);
    });
    this.collisionMarkers = [];
  }

  private emitState(): void {
    this.onStateChange({
      isPlaying: this.isPlaying,
      progress: this.progress,
      duration: this.duration,
    });
  }
}
