import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThreeDCarViewer } from "@/components/3d/ThreeDCarViewer";
import { CarCard3D } from "@/components/3d/CarCard3D";
import { prisma } from "@/lib/prisma";
import { Sparkles, Box, ShieldCheck, Zap, ArrowRight, Compass } from "lucide-react";

export default async function Home() {
    const featuredCars = await prisma.car.findMany({
        take: 3,
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950">

            {/* Hero Section with 3D Real-time Showroom */}
            <section className="relative overflow-hidden pt-12 pb-20 px-4">
                {/* Background ambient lighting glows */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/10 blur-[140px] pointer-events-none rounded-full" />
                <div className="absolute top-1/3 right-10 w-[400px] h-[300px] bg-blue-600/10 blur-[140px] pointer-events-none rounded-full" />

                <div className="container mx-auto space-y-10 relative z-10">
                    <div className="text-center space-y-4 max-w-4xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-semibold text-cyan-400 backdrop-blur-md shadow-xl">
                            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                            Next-Generation 3D WebGL Vehicle Experience
                        </div>

                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
                            Drive the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">Extraordinary.</span>
                        </h1>

                        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
                            Experience hyper-realistic 3D car inspection, real-time paint customizer, acoustic V8 audio revs, and instant M-Pesa digital booking.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                            <Link href="/cars">
                                <Button size="lg" className="h-13 px-8 text-base font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-2xl shadow-xl shadow-cyan-950/60">
                                    <Box className="w-5 h-5 mr-2" /> Explore 3D Fleet
                                </Button>
                            </Link>
                            <Link href="/signup">
                                <Button size="lg" variant="outline" className="h-13 px-8 text-base font-bold border-slate-800 bg-slate-900/80 text-slate-200 hover:bg-slate-800 rounded-2xl">
                                    Create Account <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* WebGL 3D Interactive Hero Canvas */}
                    <div className="max-w-5xl mx-auto pt-4">
                        <ThreeDCarViewer
                            carName="RentWheels Cyber Coupe"
                            make="Porsche"
                            model="911 GT3 RS"
                            initialColor="#dc2626"
                            colorOptions={["#dc2626", "#111827", "#2563eb", "#059669", "#d97706", "#f8fafc"]}
                            horsepower={518}
                            torque={342}
                            engine="4.0L Naturally Aspirated Flat-6"
                        />
                    </div>
                </div>
            </section>

            {/* Featured 3D Vehicle Grid */}
            <section className="py-20 bg-slate-900/50 border-t border-slate-800/80 relative">
                <div className="container mx-auto px-4 space-y-12">
                    <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 block mb-1">
                                Premium Collection
                            </span>
                            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Featured 3D Vehicles</h2>
                        </div>
                        <Link href="/cars">
                            <Button variant="ghost" className="text-cyan-400 hover:text-cyan-300 font-bold">
                                View All Cars <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {featuredCars.map((car) => (
                            <CarCard3D key={car.id} car={car} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Highlight */}
            <section className="py-20 border-t border-slate-800/80 bg-slate-950">
                <div className="container mx-auto px-4 grid md:grid-cols-3 gap-8">
                    <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 hover:border-cyan-500/50 transition-colors">
                        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
                            <Box className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-100">3D Interactive Showroom</h3>
                        <p className="text-sm text-slate-400">
                            Rotate cars 360°, customize paint finishes in real-time, and inspect 3D hotspots before booking.
                        </p>
                    </div>

                    <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 hover:border-cyan-500/50 transition-colors">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-100">Instant M-Pesa express</h3>
                        <p className="text-sm text-slate-400">
                            Hyper-realistic interactive payment simulation with 256-bit encrypted Safaricom STK Push.
                        </p>
                    </div>

                    <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 hover:border-cyan-500/50 transition-colors">
                        <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/30 flex items-center justify-center">
                            <Zap className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-100">Acoustic Audio Revs</h3>
                        <p className="text-sm text-slate-400">
                            Listen to realistic V8 and Turbocharged engine startup and rev sounds with live tachometer meters.
                        </p>
                    </div>
                </div>
            </section>

        </div>
    );
}
