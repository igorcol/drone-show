// Componente principal da simulação. Monta a cena, instancia os drones e conecta a UI. Ponto de entrada do simulador.

'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createSceneSetup, handleResize } from '@/simulation/SceneSetup'
import { SimulationEngine } from '@/simulation/SimulationEngine'
import { Drone } from '@/simulation/Drone'
import { Trajectory } from '@/simulation/Trajectory'
import { SimulationState } from '@/types/simulation.types'
import SimControls from '@/simulation/SimControls'

const DURATION = 3

const DRONE_CONFIGS = [
    {
        id: 'drone-1',
        startPosition: new THREE.Vector3(-6, 2, -2),
        endPosition: new THREE.Vector3(6, 2, -2),
        color: 0xffffff,
    },
    {
        id: 'drone-2',
        startPosition: new THREE.Vector3(-6, 3, 0),
        endPosition: new THREE.Vector3(6, 1, 0),
        color: 0x00ffff,
    },
    {
        id: 'drone-3',
        startPosition: new THREE.Vector3(-6, 1, 2),
        endPosition: new THREE.Vector3(6, 3, 2),
        color: 0xff44ff,
    },
    {
        id: 'drone-4',
        startPosition: new THREE.Vector3(0, 4, -4),
        endPosition: new THREE.Vector3(0, 1, 4),
        color: 0xffff00,
    },
    {
        id: 'drone-5',
        startPosition: new THREE.Vector3(-4, 2, -4),
        endPosition: new THREE.Vector3(4, 2, 4),
        color: 0xff8800,
    },
]

export default function DroneScene() {
    const mountRef = useRef<HTMLDivElement>(null)
    const engineRef = useRef<SimulationEngine | null>(null)
    const [simState, setSimState] = useState<SimulationState>({
        isPlaying: false,
        progress: 0,
        duration: DURATION,
    })

    useEffect(() => {
        if (!mountRef.current) return

        const { scene, camera, renderer, controls } = createSceneSetup(mountRef.current)

        const engine = new SimulationEngine({
            scene,
            camera,
            renderer,
            controls,
            duration: DURATION,
            onStateChange: setSimState,
        })

        DRONE_CONFIGS.forEach(config => {
            const trajectory = new Trajectory(config.startPosition, config.endPosition, DURATION)
            trajectory.addVisualsToScene(scene)
            const drone = new Drone(config, trajectory)
            engine.addDrone(drone)
        })

        engine.start()
        engineRef.current = engine

        const onResize = () => handleResize(camera, renderer)
        window.addEventListener('resize', onResize)

        return () => {
            window.removeEventListener('resize', onResize)
            engine.dispose()
            renderer.dispose()
            // eslint-disable-next-line react-hooks/exhaustive-deps
            mountRef.current?.removeChild(renderer.domElement)
        }
    }, [])

    return (
        <div className="relative w-screen h-screen">
            <div ref={mountRef} className="w-full h-full" />
            <SimControls
                isPlaying={simState.isPlaying}
                onPlay={() => engineRef.current?.play()}
                onPause={() => engineRef.current?.pause()}
                onReset={() => engineRef.current?.reset()}
            />
        </div>
    )
}