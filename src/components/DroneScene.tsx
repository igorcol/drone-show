'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const POINT_A = new THREE.Vector3(-5, 2, 0)
const POINT_B = new THREE.Vector3(5, 2, 0)
const DURATION = 3 // segundos de A até B

export default function DroneScene() {
    const mountRef = useRef<HTMLDivElement>(null)
    const isPlayingRef = useRef(false)
    const progressRef = useRef(0)
    const [isPlaying, setIsPlaying] = useState(false)

    const droneRef = useRef<THREE.Mesh | null>(null)
    const droneLightRef = useRef<THREE.PointLight | null>(null)

    useEffect(() => {
        if (!mountRef.current) return

        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0x0a0a0a)

        const camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        )
        camera.position.set(0, 5, 12)
        camera.lookAt(0, 2, 0)

        const renderer = new THREE.WebGLRenderer({ antialias: true })
        renderer.setSize(window.innerWidth, window.innerHeight)
        mountRef.current.appendChild(renderer.domElement)

        const controls = new OrbitControls(camera, renderer.domElement)
        controls.enableDamping = true
        controls.target.set(0, 2, 0)

        const grid = new THREE.GridHelper(20, 20, 0x333333, 0x222222)
        scene.add(grid)

        // marcadores A (verde) e B (vermelho)
        const markerGeo = new THREE.SphereGeometry(0.08, 8, 8)
        const markerA = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color: 0x00ff88 }))
        markerA.position.copy(POINT_A)
        scene.add(markerA)

        const markerB = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color: 0xff4444 }))
        markerB.position.copy(POINT_B)
        scene.add(markerB)

        // linha da trajetória
        const lineGeo = new THREE.BufferGeometry().setFromPoints([POINT_A, POINT_B])
        const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x333333 }))
        scene.add(line)

        // drone
        const drone = new THREE.Mesh(
            new THREE.SphereGeometry(0.15, 16, 16),
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: 0xffffff,
                emissiveIntensity: 2,
            })
        )
        drone.position.copy(POINT_A)
        scene.add(drone)

        const droneLight = new THREE.PointLight(0xffffff, 2, 5)
        droneLight.position.copy(POINT_A)
        scene.add(droneLight)

        scene.add(new THREE.AmbientLight(0xffffff, 0.1))

        droneRef.current = drone
        droneLightRef.current = droneLight

        const clock = new THREE.Clock()

        const animate = () => {
            requestAnimationFrame(animate)
            const delta = clock.getDelta()

            if (isPlayingRef.current && progressRef.current < 1) {
                progressRef.current = Math.min(progressRef.current + delta / DURATION, 1)
                drone.position.lerpVectors(POINT_A, POINT_B, progressRef.current)
                droneLight.position.copy(drone.position)

                if (progressRef.current >= 1) {
                    isPlayingRef.current = false
                    setIsPlaying(false)
                }
            }

            controls.update()
            renderer.render(scene, camera)
        }
        animate()

        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight
            camera.updateProjectionMatrix()
            renderer.setSize(window.innerWidth, window.innerHeight)
        }
        window.addEventListener('resize', handleResize)

        return () => {
            window.removeEventListener('resize', handleResize)
            controls.dispose()
            renderer.dispose()
            // eslint-disable-next-line react-hooks/exhaustive-deps
            mountRef.current?.removeChild(renderer.domElement)
        }
    }, [])

    const handlePlay = () => {
        if (progressRef.current >= 1) return
        isPlayingRef.current = true
        setIsPlaying(true)
    }

    const handlePause = () => {
        isPlayingRef.current = false
        setIsPlaying(false)
    }

    const handleReset = () => {
        isPlayingRef.current = false
        progressRef.current = 0
        setIsPlaying(false)
        droneRef.current?.position.copy(POINT_A)
        droneLightRef.current?.position.copy(POINT_A)
    }

    return (
        <div className="relative w-screen h-screen">
            <div ref={mountRef} className="w-full h-full" />
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
                <button
                    onClick={isPlaying ? handlePause : handlePlay}
                    className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-md backdrop-blur-sm border border-white/10 transition-all"
                >
                    {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                    onClick={handleReset}
                    className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-md backdrop-blur-sm border border-white/10 transition-all"
                >
                    Reset
                </button>
            </div>
        </div>
    )
}