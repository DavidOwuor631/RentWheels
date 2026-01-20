"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "next-auth/react";

export default function CheckoutPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { data: session } = useSession();
    const carId = searchParams.get("carId");

    const [car, setCar] = useState<any>(null);
    const [days, setDays] = useState(1);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (carId) {
            fetch(`/api/cars?id=${carId}`).then(res => res.json()).then(data => {
                // Since API returns array, we filter or need new endpoint. For now fetch list and find.
                // Optimization: Create /api/cars/[id] route.
                // For quickness: use filtered list from getAll or update API.
                // Let's assume GET /api/cars fetches all and we find.
                // Actually, Car Details page worked because it was server side. Client side needs endpoint.
                // I will implement GET /api/cars/[id] later, but for now let's mock or use the list.
                if (Array.isArray(data)) {
                    const found = data.find((c: any) => c.id === carId);
                    setCar(found);
                }
            });
        }
    }, [carId]);

    async function handleCheckout(e: React.FormEvent) {
        e.preventDefault();
        if (!session) {
            router.push("/login?callbackUrl=/checkout");
            return;
        }
        setLoading(true);

        // Mock Payment Delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const totalCost = car.pricePerDay * days;
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(startDate.getDate() + days);

        const res = await fetch("/api/rentals", {
            method: "POST",
            body: JSON.stringify({
                carId,
                startDate,
                endDate,
                totalCost
            })
        });

        if (res.ok) {
            alert("Payment Successful! Car Rented.");
            router.push("/admin/dashboard"); // Or profile
        } else {
            alert("Booking failed.");
        }
        setLoading(false);
    }

    if (!car) return <div className="p-8">Loading or Car Not Found...</div>;

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <h1 className="text-3xl font-bold mb-8">Checkout</h1>

            <div className="bg-muted p-6 rounded-lg mb-8 space-y-4">
                <h2 className="font-semibold text-xl">Order Summary</h2>
                <div className="flex justify-between">
                    <span>Car</span>
                    <span>{car.make} {car.model}</span>
                </div>
                <div className="flex justify-between">
                    <span>Price per day</span>
                    <span>${car.pricePerDay}</span>
                </div>
                <div className="flex justify-center items-center gap-4 py-4">
                    <label>Duration (days):</label>
                    <Input
                        type="number"
                        min="1"
                        value={days}
                        onChange={(e) => setDays(parseInt(e.target.value))}
                        className="w-20"
                    />
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-4">
                    <span>Total</span>
                    <span>${(car.pricePerDay * days).toFixed(2)}</span>
                </div>
            </div>

            <form onSubmit={handleCheckout} className="space-y-6">
                <div className="grid gap-4">
                    <h3 className="font-medium">Payment Details (Mock)</h3>
                    <Input placeholder="Card Number (4242 4242 4242 4242)" disabled />
                    <div className="grid grid-cols-2 gap-4">
                        <Input placeholder="MM/YY" disabled />
                        <Input placeholder="CVC" disabled />
                    </div>
                </div>

                <Button size="lg" className="w-full" disabled={loading}>
                    {loading ? "Processing Payment..." : `Pay $${(car.pricePerDay * days).toFixed(2)}`}
                </Button>
            </form>
        </div>
    );
}
