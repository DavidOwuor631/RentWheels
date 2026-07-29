"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
    Smartphone, CheckCircle2, ShieldCheck, ArrowRight,
    Loader2, Lock, AlertCircle, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MpesaPhone3DProps {
    amount: number;
    carName: string;
    onSuccess: (ref: string) => void;
}

export function MpesaPhone3D({ amount, carName, onSuccess }: MpesaPhone3DProps) {
    const [phoneNumber, setPhoneNumber] = useState("");
    const [step, setStep] = useState<"input" | "push_sent" | "pin_entry" | "success">("input");
    const [timer, setTimer] = useState(30);
    const [pin, setPin] = useState("");
    const [loading, setLoading] = useState(false);
    const [receiptRef, setReceiptRef] = useState("");

    useEffect(() => {
        let interval: any;
        if (step === "push_sent" && timer > 0) {
            interval = setInterval(() => setTimer((t) => t - 1), 1000);
        } else if (step === "push_sent" && timer === 0) {
            setStep("pin_entry");
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const handleSendStkPush = (e: React.FormEvent) => {
        e.preventDefault();
        if (!phoneNumber || phoneNumber.length < 9) return;
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setStep("push_sent");
            setTimer(15);
        }, 1200);
    };

    const handleConfirmPayment = () => {
        setLoading(true);
        setTimeout(() => {
            const mockRef = "QWE" + Math.floor(100000 + Math.random() * 900000);
            setReceiptRef(mockRef);
            setLoading(false);
            setStep("success");

            // Trigger celebration confetti!
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
            });

            onSuccess(mockRef);
        }, 1500);
    };

    return (
        <div className="relative mx-auto max-w-sm">

            {/* 3D Floating Smartphone Frame */}
            <div className="relative rounded-[40px] border-8 border-slate-800 bg-slate-950 p-4 shadow-2xl shadow-cyan-950/40 backdrop-blur-2xl transition-transform duration-500 hover:scale-[1.02]">

                {/* Speaker Notch */}
                <div className="mx-auto h-4 w-28 rounded-full bg-slate-800 mb-4 flex items-center justify-center">
                    <div className="h-1.5 w-8 rounded-full bg-slate-900" />
                </div>

                {/* Smartphone Screen Container */}
                <div className="relative min-h-[460px] rounded-[28px] bg-gradient-to-b from-slate-900 to-slate-950 p-5 text-white overflow-hidden flex flex-col justify-between border border-slate-800">

                    {/* Header bar */}
                    <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                            M-PESA Express
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">SafariiCOM 5G</span>
                    </div>

                    {/* Step 1: Input Phone Number */}
                    {step === "input" && (
                        <form onSubmit={handleSendStkPush} className="space-y-4 my-auto">
                            <div className="text-center space-y-1">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-2">
                                    <Smartphone className="w-6 h-6" />
                                </div>
                                <h4 className="font-extrabold text-lg text-slate-100">Pay for {carName}</h4>
                                <p className="text-xs text-slate-400">Total Amount: <span className="font-bold text-emerald-400 text-sm">KES {amount.toLocaleString()}</span></p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-300">M-Pesa Phone Number</label>
                                <Input
                                    type="tel"
                                    placeholder="0712345678 or 254712345678"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    required
                                    className="bg-slate-900 border-slate-700 text-white rounded-xl text-center text-lg font-mono focus:border-emerald-500"
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full h-11 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-950/50"
                            >
                                {loading ? (
                                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending STK Push...</>
                                ) : (
                                    <><ShieldCheck className="w-4 h-4 mr-2" /> Send STK Prompt</>
                                )}
                            </Button>
                        </form>
                    )}

                    {/* Step 2: Live STK Push Prompt Notification on Phone Screen */}
                    {step === "push_sent" && (
                        <div className="my-auto space-y-5 text-center">
                            <div className="relative p-5 rounded-2xl bg-slate-900 border border-emerald-500/40 shadow-2xl space-y-3 animate-in fade-in slide-in-from-top-4">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                                    Simulated STK Push Received
                                </div>
                                <h5 className="font-bold text-slate-100 text-sm">Do you want to pay KES {amount.toLocaleString()} to RentWheels for {carName}?</h5>

                                <div className="text-xs text-slate-400 flex items-center justify-center gap-1 font-mono">
                                    <ClockIcon className="w-3.5 h-3.5 text-emerald-400 animate-spin" /> Prompt expires in {timer}s
                                </div>

                                <Button
                                    onClick={() => setStep("pin_entry")}
                                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs h-10"
                                >
                                    Press Here to Enter PIN
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: SIM PIN Entry Screen */}
                    {step === "pin_entry" && (
                        <div className="my-auto space-y-4">
                            <div className="text-center space-y-1">
                                <div className="w-10 h-10 rounded-full bg-slate-800 text-emerald-400 flex items-center justify-center mx-auto mb-1">
                                    <Lock className="w-5 h-5" />
                                </div>
                                <h4 className="font-bold text-sm text-slate-100">Enter M-Pesa PIN</h4>
                                <p className="text-[11px] text-slate-400">Authorize KES {amount.toLocaleString()}</p>
                            </div>

                            <Input
                                type="password"
                                maxLength={4}
                                placeholder="••••"
                                value={pin}
                                onChange={(e) => setPin(e.target.value)}
                                className="bg-slate-900 border-slate-700 text-white rounded-xl text-center text-2xl font-mono tracking-widest"
                            />

                            <Button
                                onClick={handleConfirmPayment}
                                disabled={loading || pin.length < 4}
                                className="w-full h-11 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-xl"
                            >
                                {loading ? (
                                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing M-Pesa...</>
                                ) : (
                                    <>Confirm & Authorize</>
                                )}
                            </Button>
                        </div>
                    )}

                    {/* Step 4: Success Receipt */}
                    {step === "success" && (
                        <div className="my-auto space-y-4 text-center animate-in zoom-in-95">
                            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40 shadow-xl">
                                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                            </div>
                            <div>
                                <h4 className="font-extrabold text-xl text-emerald-400">Payment Successful!</h4>
                                <p className="text-xs text-slate-400 mt-1">Confirmed. KES {amount.toLocaleString()} received.</p>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-left text-xs space-y-1 font-mono">
                                <p className="text-slate-400">Ref Code: <span className="text-emerald-400 font-bold">{receiptRef}</span></p>
                                <p className="text-slate-400">Vehicle: <span className="text-white">{carName}</span></p>
                                <p className="text-slate-400">Status: <span className="text-emerald-400">COMPLETED</span></p>
                            </div>
                        </div>
                    )}

                    {/* Footer Lock Indicator */}
                    <div className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1 pt-2 border-t border-slate-800/80">
                        <Lock className="w-3 h-3 text-emerald-500" /> 256-Bit Encrypted Safaricom Sandbox
                    </div>

                </div>

                {/* Home bar indicator */}
                <div className="mx-auto h-1 w-32 rounded-full bg-slate-800 mt-3" />
            </div>

        </div>
    );
}

function ClockIcon({ className }: { className?: string }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
}
