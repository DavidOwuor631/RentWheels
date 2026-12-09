import Link from "next/link";
import { Sparkles, Car, ShieldCheck, MapPin, ArrowRight } from "lucide-react";
import { CarChatInterface } from "@/components/ai/CarChatInterface";
import { Button } from "@/components/ui/button";

export const metadata = {
    title: "AI Car Assistant | RentWheels",
    description:
        "Chat with RentWheels AI to explore available rental vehicles, compare specs, and get tailored car recommendations across Kenya.",
};

export default function AssistantPage() {
    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <div className="grid lg:grid-cols-12 gap-8 items-start">
                {/* Left Info Column */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="space-y-3">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                            <Sparkles className="h-3.5 w-3.5" />
                            Powered by Gemini AI
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Ask RentWheels AI About Any Car
                        </h1>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Get instant answers grounded directly in our live vehicle
                            inventory — daily rates in KES, seat capacity, fuel economy,
                            pickup hubs across Kenya, and trip suitability.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <div className="p-4 rounded-xl border bg-card space-y-1">
                            <div className="flex items-center gap-2 font-semibold text-sm">
                                <Car className="h-4 w-4 text-primary" />
                                Live Inventory Grounding
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Searches real vehicles in the RentWheels database and links
                                directly to available cars you can book immediately.
                            </p>
                        </div>

                        <div className="p-4 rounded-xl border bg-card space-y-1">
                            <div className="flex items-center gap-2 font-semibold text-sm">
                                <MapPin className="h-4 w-4 text-primary" />
                                Kenya Road & Trip Advice
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Ask which vehicle handles Maasai Mara, Naivasha, Mombasa
                                highway runs, or daily Nairobi commutes best.
                            </p>
                        </div>

                        <div className="p-4 rounded-xl border bg-card space-y-1">
                            <div className="flex items-center gap-2 font-semibold text-sm">
                                <ShieldCheck className="h-4 w-4 text-primary" />
                                Safe & Transparent
                            </div>
                            <p className="text-xs text-muted-foreground">
                                All AI calls run securely on our server with rate limiting
                                and strict inventory grounding.
                            </p>
                        </div>
                    </div>

                    <Link href="/cars" className="block">
                        <Button variant="outline" className="w-full justify-between">
                            Browse Full Vehicle Fleet
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>

                {/* Right Chat Column */}
                <div className="lg:col-span-8">
                    <CarChatInterface mode="page" />
                </div>
            </div>
        </div>
    );
}
