"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";

export function TestPaymentButton({ rentalId }: { rentalId: string }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSimulate = async () => {
        if (!confirm("Simulate successful M-Pesa payment for this rental?")) return;

        setLoading(true);
        try {
            const res = await fetch("/api/mpesa/simulate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ rentalId })
            });

            if (res.ok) {
                alert("Payment simulated successfully!");
                router.refresh();
            } else {
                alert("Simulation failed.");
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant="outline"
            size="sm"
            onClick={handleSimulate}
            disabled={loading}
            className="text-xs h-7 border-green-200 hover:bg-green-50 text-green-700"
        >
            {loading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <RefreshCw className="w-3 h-3 mr-1" />}
            Simulate M-Pesa Callback
        </Button>
    );
}
