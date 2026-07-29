"use client";

import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Play, Square, Gauge, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EngineSoundProps {
    carName: string;
    engineType?: string;
    horsepower?: number;
}

export function EngineSoundPlayer({ carName, engineType = "V8 Turbocharger", horsepower = 450 }: EngineSoundProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [rpm, setRpm] = useState(800); // 800 RPM idle
    const [isRevving, setIsRevving] = useState(false);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const oscRef = useRef<OscillatorNode | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);
    const filterNodeRef = useRef<BiquadFilterNode | null>(null);
    const revAnimRef = useRef<number | null>(null);

    const startEngine = () => {
        try {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            const ctx = new AudioContextClass();
            audioCtxRef.current = ctx;

            // Main low-frequency engine pulse oscillator
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(45, ctx.currentTime); // Base idle freq ~45Hz

            filter.type = "lowpass";
            filter.frequency.setValueAtTime(400, ctx.currentTime);

            gain.gain.setValueAtTime(0.01, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.3);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            osc.start();

            oscRef.current = osc;
            gainNodeRef.current = gain;
            filterNodeRef.current = filter;
            setIsPlaying(true);
            setRpm(800);
        } catch (e) {
            console.error("Audio Web API initialization error", e);
        }
    };

    const stopEngine = () => {
        if (gainNodeRef.current && audioCtxRef.current) {
            try {
                gainNodeRef.current.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + 0.3);
                setTimeout(() => {
                    oscRef.current?.stop();
                    audioCtxRef.current?.close();
                    setIsPlaying(false);
                    setRpm(0);
                }, 300);
            } catch (e) {
                setIsPlaying(false);
            }
        } else {
            setIsPlaying(false);
        }
    };

    const revEngine = () => {
        if (!isPlaying || !audioCtxRef.current || !oscRef.current || !filterNodeRef.current) return;
        setIsRevving(true);

        const ctx = audioCtxRef.current;
        const targetRpm = 6800;
        const baseFreq = 45;
        const targetFreq = baseFreq + (targetRpm / 15);

        // Ramp up
        oscRef.current.frequency.cancelScheduledValues(ctx.currentTime);
        oscRef.current.frequency.exponentialRampToValueAtTime(targetFreq, ctx.currentTime + 0.8);

        filterNodeRef.current.frequency.cancelScheduledValues(ctx.currentTime);
        filterNodeRef.current.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.8);

        let currentRpm = 800;
        const startTime = Date.now();

        const updateRpm = () => {
            const elapsed = Date.now() - startTime;
            if (elapsed < 800) {
                currentRpm = Math.min(targetRpm, 800 + Math.floor((elapsed / 800) * (targetRpm - 800)));
                setRpm(currentRpm);
                revAnimRef.current = requestAnimationFrame(updateRpm);
            } else {
                // Ramp down to idle
                if (oscRef.current && filterNodeRef.current && ctx) {
                    oscRef.current.frequency.exponentialRampToValueAtTime(baseFreq, ctx.currentTime + 1.2);
                    filterNodeRef.current.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 1.2);
                }

                const dropStartTime = Date.now();
                const updateRpmDrop = () => {
                    const dropElapsed = Date.now() - dropStartTime;
                    if (dropElapsed < 1200) {
                        currentRpm = Math.max(800, targetRpm - Math.floor((dropElapsed / 1200) * (targetRpm - 800)));
                        setRpm(currentRpm);
                        revAnimRef.current = requestAnimationFrame(updateRpmDrop);
                    } else {
                        setRpm(800);
                        setIsRevving(false);
                    }
                };
                revAnimRef.current = requestAnimationFrame(updateRpmDrop);
            }
        };

        revAnimRef.current = requestAnimationFrame(updateRpm);
    };

    useEffect(() => {
        return () => {
            if (revAnimRef.current) cancelAnimationFrame(revAnimRef.current);
            stopEngine();
        };
    }, []);

    // Tachometer angle calculation (800 to 8000 RPM -> -120 to +120 deg)
    const gaugeAngle = -120 + ((rpm / 8000) * 240);

    return (
        <div className="relative overflow-hidden rounded-2xl bg-slate-950 border border-slate-800/80 p-6 text-white shadow-2xl backdrop-blur-xl">
            {/* Ambient metallic lighting glow */}
            <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
            <div className="absolute -left-20 -bottom-20 h-48 w-48 rounded-full bg-red-500/10 blur-3xl" />

            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">

                {/* Left Specs & Controls */}
                <div className="space-y-3 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-xs font-semibold text-red-400 uppercase tracking-widest">
                        <Zap className="w-3.5 h-3.5 animate-pulse" /> Acoustic Sound Generator
                    </div>
                    <h3 className="text-xl font-bold tracking-tight text-slate-100">{carName} Engine Audio</h3>
                    <p className="text-xs text-slate-400">{engineType} • {horsepower} HP Acoustic Simulation</p>

                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                        {!isPlaying ? (
                            <Button
                                onClick={startEngine}
                                className="bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-semibold shadow-lg shadow-red-900/40 rounded-xl"
                            >
                                <Play className="w-4 h-4 mr-2 fill-current" /> Start Ignition
                            </Button>
                        ) : (
                            <>
                                <Button
                                    onClick={stopEngine}
                                    variant="outline"
                                    className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 rounded-xl"
                                >
                                    <Square className="w-4 h-4 mr-2" /> Stop Engine
                                </Button>
                                <Button
                                    onClick={revEngine}
                                    disabled={isRevving}
                                    className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold shadow-lg shadow-cyan-900/40 rounded-xl animate-pulse"
                                >
                                    <Volume2 className="w-4 h-4 mr-2" /> {isRevving ? "REV! REV!" : "Rev Throttle"}
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* Right Realistic Tachometer Gauge */}
                <div className="relative flex flex-col items-center justify-center">
                    <div className="relative w-44 h-44 rounded-full border-4 border-slate-800 bg-slate-900/90 shadow-inner flex items-center justify-center">
                        {/* Gauge Dial Marks */}
                        <svg className="absolute inset-0 w-full h-full p-2" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="42" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="3 4" />
                            {/* Redline zone */}
                            <path d="M 75 75 A 40 40 0 0 0 85 45" fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                        </svg>

                        {/* Gauge Needle */}
                        <div
                            className="absolute w-1 h-20 bg-gradient-to-t from-red-600 to-red-400 rounded-full origin-bottom transition-transform duration-75 shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                            style={{
                                bottom: "50%",
                                transform: `rotate(${gaugeAngle}deg)`,
                            }}
                        />

                        {/* Center Hub */}
                        <div className="w-6 h-6 rounded-full bg-slate-700 border-2 border-slate-950 shadow-md z-10 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-red-500" />
                        </div>

                        {/* RPM Digital Overlay */}
                        <div className="absolute bottom-6 text-center z-10">
                            <span className="font-mono text-xl font-extrabold text-slate-100 tracking-wider">
                                {isPlaying ? rpm : 0}
                            </span>
                            <span className="block text-[9px] uppercase tracking-widest text-slate-400 font-semibold">
                                RPM x1000
                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
