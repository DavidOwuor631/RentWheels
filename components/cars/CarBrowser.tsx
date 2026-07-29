"use client";

import { useEffect, useState } from "react";
import { Car } from "@prisma/client";
import { CarCard3D } from "@/components/3d/CarCard3D";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CarBrowser() {
    const [cars, setCars] = useState<Car[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchCars();
    }, []);

    async function fetchCars() {
        try {
            const res = await fetch("/api/cars");
            if (!res.ok) {
                throw new Error(`Error: ${res.status}`);
            }
            const data = await res.json();

            if (Array.isArray(data)) {
                setCars(data);
            } else {
                console.error("API returned non-array data:", data);
                setCars([]);
            }
        } catch (error) {
            console.error("Failed to fetch cars:", error);
            setCars([]);
        } finally {
            setLoading(false);
        }
    }

    const filteredCars = cars.filter(car =>
        car.make.toLowerCase().includes(search.toLowerCase()) ||
        car.model.toLowerCase().includes(search.toLowerCase()) ||
        car.category.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-100">Interactive 3D Fleet</h2>
                    <p className="text-slate-400">Hover cars to activate dynamic 3D depth and tilt perspective</p>
                </div>
                <div className="w-full md:w-auto flex gap-2">
                    <Input
                        placeholder="Search make, model, or category..."
                        className="md:w-[320px] bg-slate-900 border-slate-800 text-white rounded-xl"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Button className="bg-cyan-600 hover:bg-cyan-500 font-bold rounded-xl">Search</Button>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-20 text-slate-500 font-semibold">Loading 3D interactive fleet...</div>
            ) : filteredCars.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-lg font-medium text-slate-300">No cars found.</p>
                    <p className="text-slate-500">Try adjusting your search filter.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredCars.map((car) => (
                        <CarCard3D key={car.id} car={car} />
                    ))}
                </div>
            )}
        </div>
    );
}
