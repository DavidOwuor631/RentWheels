"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CheckoutFormProps {
    car: any;
    user: any;
}

export function CheckoutForm({ car, user }: CheckoutFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [amount, setAmount] = useState(0);

    // Calculate total cost when dates change
    const calculateTotal = (start: string, end: string) => {
        if (!start || !end) return 0;
        const s = new Date(start);
        const e = new Date(end);
        const diffTime = Math.abs(e.getTime() - s.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const days = diffDays > 0 ? diffDays : 1; // Minimum 1 day
        return days * car.pricePerDay;
    };

    const handleDateChange = (type: 'start' | 'end', value: string) => {
        if (type === 'start') setStartDate(value);
        else setEndDate(value);

        const s = type === 'start' ? value : startDate;
        const e = type === 'end' ? value : endDate;
        if (s && e) {
            setAmount(calculateTotal(s, e));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Create Rental Record (Pending)
            // 2. Trigger STK Push
            const res = await fetch("/api/mpesa/stkpush", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: user.id,
                    carId: car.id,
                    amount: amount,
                    phoneNumber: phoneNumber,
                    startDate,
                    endDate
                }),
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || "Payment failed");

            // In a real app, we'd poll for status or wait for callback.
            // Here we'll simulate success or redirect to dashboard to wait.
            toast.success("M-Pesa STK Push sent! Check your phone.");
            router.push("/dashboard");

        } catch (error: any) {
            toast.error(error.message || "Payment failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Start Date</label>
                    <Input
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => handleDateChange('start', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">End Date</label>
                    <Input
                        type="date"
                        required
                        value={endDate}
                        onChange={(e) => handleDateChange('end', e.target.value)}
                        min={startDate || new Date().toISOString().split('T')[0]}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">M-Pesa Phone Number</label>
                <Input
                    type="tel"
                    placeholder="2547XXXXXXXX"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Format: 254700000000</p>
            </div>

            <div className="pt-4 border-t">
                <div className="flex justify-between items-center mb-4">
                    <span className="font-semibold">Total to Pay</span>
                    <span className="text-2xl font-bold">KES {amount.toLocaleString()}</span>
                </div>

                <Button type="submit" className="w-full h-12 text-lg bg-green-600 hover:bg-green-700" disabled={loading || amount <= 0}>
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                        </>
                    ) : (
                        "Pay with M-Pesa"
                    )}
                </Button>
            </div>
        </form>
    );
}
