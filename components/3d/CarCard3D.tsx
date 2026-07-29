"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Car } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Box, Sparkles, Fuel, Users, Gauge, ArrowRight } from "lucide-react";

interface CarCard3DProps {
    car: Car;
}

export function CarCard3D({ car }: CarCard3DProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [transform, setTransform] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)");
    const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -12; // tilt max 12 deg
        const rotateY = ((x - centerX) / centerX) * 12;

        setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
        setGlarePos({
            x: (x / rect.width) * 100,
            y: (y / rect.height) * 100,
            opacity: 0.35,
        });
    };

    const handleMouseLeave = () => {
        setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)");
        setGlarePos((prev) => ({ ...prev, opacity: 0 }));
    };

    const images = (Array.isArray(car.images) ? car.images : []) as string[];
    const mainImage = images[0] || "/placeholder-car.jpg";

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="group relative rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-xl transition-all duration-200 ease-out overflow-hidden"
            style={{
                transform,
                transformStyle: "preserve-3d",
            }}
        >
            {/* Dynamic Glare Overlay */}
            <div
                className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
                style={{
                    background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,${glarePos.opacity}), transparent 60%)`,
                }}
            />

            {/* 3D Badge Indicator */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 border border-cyan-500/40 text-[11px] font-bold text-cyan-400 backdrop-blur-md shadow-lg">
                <Box className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: "8s" }} />
                <span>3D View Ready</span>
            </div>

            {/* Image Section with 3D Depth translation */}
            <div
                className="relative aspect-[16/10] overflow-hidden bg-slate-950"
                style={{ transform: "translateZ(20px)" }}
            >
                {images[0] ? (
                    <img
                        src={mainImage}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-slate-500 font-medium">
                        No 3D Preview Available
                    </div>
                )}
                {/* Gradient vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
            </div>

            {/* Content Section with elevated 3D depth */}
            <div className="p-5 space-y-4 relative z-10" style={{ transform: "translateZ(35px)" }}>
                <div>
                    <div className="flex items-center justify-between text-xs text-cyan-400 font-semibold tracking-wider uppercase mb-1">
                        <span>{car.category}</span>
                        <span className="text-slate-400">{car.year}</span>
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-100 group-hover:text-cyan-400 transition-colors">
                        {car.make} {car.model}
                    </h3>
                </div>

                {/* Micro Specs Pill Bar */}
                <div className="grid grid-cols-3 gap-2 text-xs py-2 border-y border-slate-800/80 text-slate-300">
                    <div className="flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{car.transmission}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Fuel className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{car.fuelType}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{car.seats} Seats</span>
                    </div>
                </div>

                {/* Pricing & CTA */}
                <div className="flex items-center justify-between pt-1">
                    <div>
                        <span className="text-xs text-slate-400 block">Daily Rate</span>
                        <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                            KES {car.pricePerDay.toLocaleString()}
                        </p>
                    </div>

                    <Link href={`/cars/${car.id}`}>
                        <Button
                            size="sm"
                            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-950/50 group-hover:translate-x-1 transition-all"
                        >
                            Explore 3D <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
