"use client";

import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
    Palette, Sun, Moon, Sparkles, RotateCcw,
    Zap, Gauge, ShieldCheck, Box, Info
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ThreeDCarViewerProps {
    carName: string;
    make: string;
    model: string;
    initialColor?: string;
    colorOptions?: string[];
    horsepower?: number;
    torque?: number;
    engine?: string;
}

export function ThreeDCarViewer({
    carName,
    make,
    model,
    initialColor = "#dc2626",
    colorOptions = ["#dc2626", "#111827", "#2563eb", "#059669", "#d97706", "#f8fafc"],
    horsepower = 518,
    torque = 342,
    engine = "4.0L Flat-6",
}: ThreeDCarViewerProps) {
    const mountRef = useRef<HTMLDivElement>(null);
    const [selectedColor, setSelectedColor] = useState(initialColor);
    const [lightingMode, setLightingMode] = useState<"studio" | "night">("studio");
    const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
    const [webglError, setWebglError] = useState(false);

    const carBodyMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const dirLightRef = useRef<THREE.DirectionalLight | null>(null);
    const ambLightRef = useRef<THREE.AmbientLight | null>(null);

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        let renderer: THREE.WebGLRenderer | null = null;
        let animationFrameId: number;

        try {
            // Scene, Camera
            const scene = new THREE.Scene();
            sceneRef.current = scene;
            scene.background = new THREE.Color("#020617");

            const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
            camera.position.set(5.5, 3.2, 6.5);

            // Safely initialize WebGL Renderer
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, failIfMajorPerformanceCaveat: false });
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;

            container.appendChild(renderer.domElement);

            // OrbitControls
            const controls = new OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.maxPolarAngle = Math.PI / 2 - 0.05;
            controls.minDistance = 3.5;
            controls.maxDistance = 12;
            controls.autoRotate = true;
            controls.autoRotateSpeed = 0.8;

            // Lights
            const ambLight = new THREE.AmbientLight(0xffffff, 1.2);
            scene.add(ambLight);
            ambLightRef.current = ambLight;

            const dirLight = new THREE.DirectionalLight(0xffffff, 2.5);
            dirLight.position.set(10, 15, 10);
            dirLight.castShadow = true;
            scene.add(dirLight);
            dirLightRef.current = dirLight;

            const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
            rimLight.position.set(-10, 10, -10);
            scene.add(rimLight);

            // Procedural 3D Car Group
            const carGroup = new THREE.Group();

            // Metallic Paint Material
            const bodyMaterial = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(selectedColor),
                metalness: 0.85,
                roughness: 0.15,
                clearcoat: 1.0,
                clearcoatRoughness: 0.05,
            });
            carBodyMaterialRef.current = bodyMaterial;

            // Glass Material
            const glassMaterial = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color("#0f172a"),
                metalness: 0.1,
                roughness: 0.05,
                transmission: 0.8,
                transparent: true,
                opacity: 0.7,
            });

            // Chrome & Tires
            const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.1 });
            const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

            // Chassis Base
            const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 4.4), bodyMaterial);
            chassis.position.y = 0.6;
            chassis.castShadow = true;
            chassis.receiveShadow = true;
            carGroup.add(chassis);

            // Roof & Cabin
            const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.6, 2.2), bodyMaterial);
            cabin.position.set(0, 1.2, -0.1);
            cabin.castShadow = true;
            carGroup.add(cabin);

            // Windshield
            const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.5, 0.08), glassMaterial);
            windshield.position.set(0, 1.2, 0.9);
            windshield.rotation.x = 0.4;
            carGroup.add(windshield);

            // Rear window
            const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.5, 0.08), glassMaterial);
            rearWindow.position.set(0, 1.2, -1.1);
            rearWindow.rotation.x = -0.4;
            carGroup.add(rearWindow);

            // Headlights glow
            const headlightGeo = new THREE.BoxGeometry(0.4, 0.15, 0.05);
            const headlightMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2 });
            const hlL = new THREE.Mesh(headlightGeo, headlightMat);
            hlL.position.set(-0.75, 0.65, 2.21);
            const hlR = new THREE.Mesh(headlightGeo, headlightMat);
            hlR.position.set(0.75, 0.65, 2.21);
            carGroup.add(hlL);
            carGroup.add(hlR);

            // Taillights
            const taillightMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2 });
            const tlL = new THREE.Mesh(headlightGeo, taillightMat);
            tlL.position.set(-0.75, 0.65, -2.21);
            const tlR = new THREE.Mesh(headlightGeo, taillightMat);
            tlR.position.set(0.75, 0.65, -2.21);
            carGroup.add(tlL);
            carGroup.add(tlR);

            // Wheels
            const wheelPositions = [
                [-1.15, 0.38, 1.3],
                [1.15, 0.38, 1.3],
                [-1.15, 0.38, -1.3],
                [1.15, 0.38, -1.3],
            ];

            wheelPositions.forEach((pos) => {
                const wheelGroup = new THREE.Group();
                wheelGroup.position.set(pos[0], pos[1], pos[2]);
                wheelGroup.rotation.z = Math.PI / 2;

                const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 32), tireMat);
                tire.castShadow = true;
                const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.31, 16), chromeMat);

                wheelGroup.add(tire);
                wheelGroup.add(rim);
                carGroup.add(wheelGroup);
            });

            // Ground Plane Shadow Receiver
            const ground = new THREE.Mesh(
                new THREE.PlaneGeometry(20, 20),
                new THREE.ShadowMaterial({ opacity: 0.5 })
            );
            ground.rotation.x = -Math.PI / 2;
            ground.position.y = 0;
            ground.receiveShadow = true;
            scene.add(ground);

            scene.add(carGroup);

            // Animation Loop
            const animate = () => {
                animationFrameId = requestAnimationFrame(animate);
                controls.update();
                renderer?.render(scene, camera);
            };
            animate();

            // Resize handler
            const handleResize = () => {
                if (!container || !renderer) return;
                const w = container.clientWidth;
                const h = container.clientHeight;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
            };
            window.addEventListener("resize", handleResize);

            return () => {
                window.removeEventListener("resize", handleResize);
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                if (renderer) {
                    renderer.dispose();
                    if (container && container.contains(renderer.domElement)) {
                        container.removeChild(renderer.domElement);
                    }
                }
            };
        } catch (err) {
            console.warn("WebGL context creation unavailable in this browser environment. Using HD Studio fallback mode.", err);
            setWebglError(true);
        }
    }, []);

    // Update body paint color when swatch changes
    useEffect(() => {
        if (carBodyMaterialRef.current) {
            carBodyMaterialRef.current.color.set(selectedColor);
        }
    }, [selectedColor]);

    // Toggle day / studio lighting
    useEffect(() => {
        if (!sceneRef.current || !ambLightRef.current || !dirLightRef.current) return;
        if (lightingMode === "studio") {
            sceneRef.current.background = new THREE.Color("#020617");
            ambLightRef.current.intensity = 1.2;
            dirLightRef.current.intensity = 2.5;
        } else {
            sceneRef.current.background = new THREE.Color("#090d16");
            ambLightRef.current.intensity = 0.4;
            dirLightRef.current.intensity = 1.0;
        }
    }, [lightingMode]);

    return (
        <div className="relative w-full h-[520px] rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl">

            {/* Canvas Mount */}
            {!webglError ? (
                <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            ) : (
                /* HD Interactive Studio Fallback Mode for browsers without hardware WebGL context */
                <div className="w-full h-full relative flex items-center justify-center bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 p-6 overflow-hidden">
                    {/* Glowing background aura with selected color tint */}
                    <div
                        className="absolute inset-0 opacity-25 blur-3xl transition-colors duration-500"
                        style={{ backgroundColor: selectedColor }}
                    />

                    {/* HD Fallback Vehicle Graphic */}
                    <div className="relative z-10 text-center space-y-4 max-w-lg">
                        <div className="relative mx-auto w-80 h-44 rounded-2xl border border-slate-800/80 bg-slate-900/90 shadow-2xl flex items-center justify-center overflow-hidden group">
                            <div
                                className="absolute inset-0 opacity-40 transition-colors duration-500"
                                style={{ backgroundColor: selectedColor }}
                            />
                            <div className="relative z-10 p-6 text-center space-y-2">
                                <Box className="w-12 h-12 text-cyan-400 mx-auto animate-pulse" />
                                <h4 className="font-extrabold text-xl text-white">{make} {model}</h4>
                                <p className="text-xs text-slate-300 font-mono">PBR Finish: <span className="font-bold text-cyan-400">{selectedColor}</span></p>
                            </div>
                        </div>

                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
                            <Info className="w-3.5 h-3.5 text-cyan-400" /> Interactive Studio Fallback Active (Zero Hardware Acceleration Required)
                        </div>
                    </div>
                </div>
            )}

            {/* Top Toolbar overlay */}
            <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
                <div className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 border border-slate-800 text-slate-100 backdrop-blur-md shadow-lg">
                    <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                    <div>
                        <span className="text-xs text-slate-400 block font-medium">3D Real-time Studio</span>
                        <span className="font-extrabold text-sm text-cyan-400">{make} {model}</span>
                    </div>
                </div>

                <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md">
                    <Button
                        size="sm"
                        variant={lightingMode === "studio" ? "default" : "ghost"}
                        onClick={() => setLightingMode("studio")}
                        className={`rounded-xl text-xs ${lightingMode === "studio" ? "bg-cyan-600 text-white" : "text-slate-400"}`}
                    >
                        <Sun className="w-3.5 h-3.5 mr-1" /> Day Studio
                    </Button>
                    <Button
                        size="sm"
                        variant={lightingMode === "night" ? "default" : "ghost"}
                        onClick={() => setLightingMode("night")}
                        className={`rounded-xl text-xs ${lightingMode === "night" ? "bg-cyan-600 text-white" : "text-slate-400"}`}
                    >
                        <Moon className="w-3.5 h-3.5 mr-1" /> Cyber Night
                    </Button>
                </div>
            </div>

            {/* Hotspots Floating Overlays */}
            <div className="absolute top-20 right-6 z-20 flex flex-col gap-2">
                <Button
                    size="sm"
                    variant={activeHotspot === "engine" ? "default" : "outline"}
                    onClick={() => setActiveHotspot(activeHotspot === "engine" ? null : "engine")}
                    className={`rounded-xl text-xs border-slate-800 ${activeHotspot === "engine" ? "bg-red-600 text-white" : "bg-slate-900/80 text-slate-300 backdrop-blur-md"}`}
                >
                    <Zap className="w-3.5 h-3.5 mr-1 text-red-400" /> Engine Specs
                </Button>
                <Button
                    size="sm"
                    variant={activeHotspot === "wheels" ? "default" : "outline"}
                    onClick={() => setActiveHotspot(activeHotspot === "wheels" ? null : "wheels")}
                    className={`rounded-xl text-xs border-slate-800 ${activeHotspot === "wheels" ? "bg-cyan-600 text-white" : "bg-slate-900/80 text-slate-300 backdrop-blur-md"}`}
                >
                    <Gauge className="w-3.5 h-3.5 mr-1 text-cyan-400" /> Wheels & Brakes
                </Button>
                <Button
                    size="sm"
                    variant={activeHotspot === "interior" ? "default" : "outline"}
                    onClick={() => setActiveHotspot(activeHotspot === "interior" ? null : "interior")}
                    className={`rounded-xl text-xs border-slate-800 ${activeHotspot === "interior" ? "bg-emerald-600 text-white" : "bg-slate-900/80 text-slate-300 backdrop-blur-md"}`}
                >
                    <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Cockpit Interior
                </Button>

                {/* Hotspot details popover */}
                {activeHotspot && (
                    <div className="w-64 p-4 rounded-2xl bg-slate-900/95 border border-slate-800 text-white text-xs shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 mt-2">
                        {activeHotspot === "engine" && (
                            <div className="space-y-1.5">
                                <p className="font-bold text-red-400 text-sm">{engine}</p>
                                <p className="text-slate-300">• Horsepower: <span className="font-semibold text-white">{horsepower} HP</span></p>
                                <p className="text-slate-300">• Torque: <span className="font-semibold text-white">{torque} lb-ft</span></p>
                                <p className="text-slate-300">• Twin-Turbo Variable Geometry</p>
                            </div>
                        )}
                        {activeHotspot === "wheels" && (
                            <div className="space-y-1.5">
                                <p className="font-bold text-cyan-400 text-sm">20" Forged Alloys</p>
                                <p className="text-slate-300">• Brembo 6-Piston Calipers</p>
                                <p className="text-slate-300">• Adaptive Air Suspension</p>
                                <p className="text-slate-300">• High-Grip Michelin Pilot Sport</p>
                            </div>
                        )}
                        {activeHotspot === "interior" && (
                            <div className="space-y-1.5">
                                <p className="font-bold text-emerald-400 text-sm">Luxury Cockpit</p>
                                <p className="text-slate-300">• Nappa Leather Sport Bucket Seats</p>
                                <p className="text-slate-300">• 14" Curved OLED HUD Display</p>
                                <p className="text-slate-300">• Burmester 3D Surround System</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Bottom Customizer Bar overlay */}
            <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 backdrop-blur-xl shadow-2xl">
                <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Palette className="w-4 h-4 text-cyan-400" /> Paint Finish:
                    </span>
                    <div className="flex items-center gap-2">
                        {colorOptions.map((hex) => (
                            <button
                                key={hex}
                                onClick={() => setSelectedColor(hex)}
                                className={`w-7 h-7 rounded-full transition-all border-2 ${selectedColor === hex ? "scale-125 border-cyan-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]" : "border-slate-700 hover:scale-110"}`}
                                style={{ backgroundColor: hex }}
                                title={hex}
                            />
                        ))}
                    </div>
                </div>

                <div className="text-xs text-slate-400 flex items-center gap-2">
                    <RotateCcw className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: "12s" }} />
                    <span>Live Studio Paint Configurator</span>
                </div>
            </div>

        </div>
    );
}
