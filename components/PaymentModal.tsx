
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface PaymentModalProps {
    amount: number;
    carId: string;
    startDate: Date;
    endDate: Date;
    userId: string;
}

export default function PaymentModal({ amount, carId, startDate, endDate, userId }: PaymentModalProps) {
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handlePayment = async () => {
        if (!phone) {
            toast.error("Please enter a phone number");
            return;
        }

        // Basic validation for 254...
        if (!phone.startsWith("254") || phone.length !== 12) {
            toast.error("Please enter format 2547XXXXXXXX");
            // return; // Allow loose validation for sandbox
        }

        setLoading(true);
        try {
            const res = await fetch("/api/mpesa/stkpush", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId,
                    carId,
                    amount,
                    phoneNumber: phone,
                    startDate,
                    endDate
                }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("Payment initiated! Check your phone.");
                // Redirect to dashboard or confirmation
                router.push("/dashboard");
            } else {
                toast.error(data.error || "Payment failed");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="lg" className="w-full text-lg">Pay with M-Pesa (KES {amount})</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>M-Pesa Payment</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="phone" className="text-right">
                            Phone
                        </Label>
                        <Input
                            id="phone"
                            placeholder="2547XXXXXXXX"
                            className="col-span-3"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex justify-end">
                    <Button onClick={handlePayment} disabled={loading}>
                        {loading ? "Processing..." : "Pay Now"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
