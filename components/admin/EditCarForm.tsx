"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateCar } from "@/app/actions/admin";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

interface EditCarFormProps {
    car: any;
}

export function EditCarForm({ car }: EditCarFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        const result = await updateCar(car.id, formData);

        if (result.success) {
            alert("Car updated successfully!");
            router.push("/admin");
            router.refresh();
        } else {
            alert("Error: " + result.error);
            setLoading(false);
        }
    }

    // Prepare default images string
    const defaultImages = Array.isArray(car.images) ? (car.images as string[]).join(", ") : "";

    return (
        <form action={handleSubmit} className="bg-card border rounded-xl p-8 shadow-sm space-y-8">
            {/* Basic Info */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Make</label>
                        <Input name="make" defaultValue={car.make} required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Model</label>
                        <Input name="model" defaultValue={car.model} required />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Year</label>
                        <Input name="year" type="number" defaultValue={car.year} required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Price Per Day (KES)</label>
                        <Input name="pricePerDay" type="number" defaultValue={car.pricePerDay} required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Category</label>
                        <select name="category" defaultValue={car.category} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                            <option value="SUV">SUV</option>
                            <option value="Sedan">Sedan</option>
                            <option value="Truck">Truck</option>
                            <option value="Luxury">Luxury</option>
                            <option value="Economy">Economy</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Specs */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">Specifications</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Transmission</label>
                        <select name="transmission" defaultValue={car.transmission} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                            <option value="Automatic">Automatic</option>
                            <option value="Manual">Manual</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Fuel Type</label>
                        <select name="fuelType" defaultValue={car.fuelType} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                            <option value="Petrol">Petrol</option>
                            <option value="Diesel">Diesel</option>
                            <option value="Hybrid">Hybrid</option>
                            <option value="Electric">Electric</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Seats</label>
                        <Input name="seats" type="number" defaultValue={car.seats} required />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Exterior Color</label>
                        <Input name="exteriorColor" defaultValue={car.exteriorColor} required />
                    </div>
                </div>
            </div>

            {/* Images */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">Images</h3>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Image URLs (Comma separated)</label>
                    <Input name="images" defaultValue={defaultImages} />
                    <p className="text-xs text-muted-foreground">Paste direct image links here. Separate multiple links with commas.</p>
                </div>
            </div>

            <div className="pt-4 flex justify-end gap-4">
                <Link href="/admin">
                    <Button variant="outline" type="button">Cancel</Button>
                </Link>
                <Button type="submit" disabled={loading} className="w-40">
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Update Vehicle
                </Button>
            </div>
        </form>
    );
}
