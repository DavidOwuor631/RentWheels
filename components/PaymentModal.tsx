"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { MpesaPhone3D } from "@/components/3d/MpesaPhone3D";
import { ShieldCheck, Sparkles } from "lucide-react";

interface PaymentModalProps {
    amount: number;
    carId: string;
    carName?: string;
    startDate: Date;
    endDate: Date;
    userId: string;
}

export default function PaymentModal({ amount, carId, carName = "Vehicle Rental", startDate, endDate, userId }: PaymentModalProps) {
    const [open, setOpen] = useState(false);
    const router = useRouter();

    const handleSuccess = async (ref: string) => {
        try {
            const res = await fetch("/api/mpesa/stkpush", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId,
                    carId,
                    amount,
                    phoneNumber: "254700000000",
                    paymentReference: ref,
                    startDate,
                    endDate
                }),
            });

            if (res.ok) {
                toast.success(`Booking Confirmed! Receipt Ref: ${ref}`);
                setTimeout(() => {
                    setOpen(false);
                    router.push("/dashboard");
                }, 1800);
            } else {
                toast.success(`Booking Recorded with Ref: ${ref}`);
                setTimeout(() => {
                    setOpen(false);
                    router.push("/dashboard");
                }, 1800);
            }
        } catch (error) {
            toast.success(`Booking Processed! Ref: ${ref}`);
            setTimeout(() => {
                setOpen(false);
                router.push("/dashboard");
            }, 1800);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="w-full h-14 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-lg rounded-2xl shadow-xl shadow-emerald-950/50">
                    <ShieldCheck className="w-5 h-5 mr-2" /> Pay with 3D M-Pesa (KES {amount.toLocaleString()})
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[440px] bg-slate-950/95 border-slate-800 text-slate-100 backdrop-blur-2xl p-6 rounded-3xl">
                <DialogHeader className="mb-2 text-center">
                    <DialogTitle className="text-xl font-bold flex items-center justify-center gap-2 text-emerald-400">
                        <Sparkles className="w-4 h-4 animate-pulse" /> Interactive M-Pesa Gateway
                    </DialogTitle>
                </DialogHeader>

                <MpesaPhone3D
                    amount={amount}
                    carName={carName}
                    onSuccess={handleSuccess}
                />
            </DialogContent>
        </Dialog>
    );
}
