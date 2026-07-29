import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CarCard3D } from "@/components/3d/CarCard3D";
import { ThreeDCarViewer } from "@/components/3d/ThreeDCarViewer";
import { EngineSoundPlayer } from "@/components/3d/EngineSoundPlayer";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import MapComponent from "@/components/MapComponent";
import ReviewSection from "@/components/ReviewSection";
import {
    Calendar, Gauge, Fuel, Cog, Users, Car as CarIcon,
    Info, DollarSign, CheckCircle2, Box, Sparkles
} from "lucide-react";

// Logic-based AI: Recommend cars of same category or similar price
async function getRecommendations(currentCar: any) {
    return await prisma.car.findMany({
        where: {
            AND: [
                { id: { not: currentCar.id } },
                {
                    OR: [
                        { category: currentCar.category },
                        { pricePerDay: { lte: currentCar.pricePerDay * 1.2, gte: currentCar.pricePerDay * 0.8 } }
                    ]
                }
            ]
        },
        take: 3,
    });
}

function SpecItem({ label, value, icon: Icon }: { label: string, value: string | number | null | undefined, icon?: any }) {
    if (!value) return null;
    return (
        <div className="flex items-center justify-between py-2 border-b border-slate-800/60 last:border-0">
            <span className="text-slate-400 flex items-center gap-2">
                {Icon && <Icon className="w-4 h-4 text-cyan-400" />}
                {label}
            </span>
            <span className="font-semibold text-slate-100 text-right">{value}</span>
        </div>
    );
}

export default async function CarDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const car = await prisma.car.findUnique({
        where: { id },
    }) as any;

    if (!car) {
        return <div className="p-8 text-center text-xl text-slate-400">Car not found</div>;
    }

    const images = typeof car.images === "string" ? JSON.parse(car.images || "[]") : (Array.isArray(car.images) ? car.images : []);
    const colorOptions = typeof car.colorOptions === "string" ? JSON.parse(car.colorOptions || "[]") : (Array.isArray(car.colorOptions) ? car.colorOptions : ["#111827", "#dc2626", "#2563eb", "#059669", "#d97706", "#f8fafc"]);
    const recommendations = await getRecommendations(car);

    return (
        <div className="container mx-auto px-4 py-8 space-y-12">

            {/* Interactive WebGL 3D Showroom Hero */}
            <div className="space-y-4">
                <ThreeDCarViewer
                    carName={`${car.make} ${car.model}`}
                    make={car.make}
                    model={car.model}
                    initialColor={colorOptions[0]}
                    colorOptions={colorOptions}
                    horsepower={car.horsepower}
                    torque={car.torque}
                    engine={car.engine}
                />
            </div>

            {/* Middle Grid: Engine Audio & Primary Booking Info */}
            <div className="grid lg:grid-cols-3 gap-8">

                {/* Left 2 Cols: Engine Sound Generator & Photo Gallery */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Acoustic Sound Synthesizer */}
                    <EngineSoundPlayer
                        carName={`${car.make} ${car.model}`}
                        engineType={car.engine}
                        horsepower={car.horsepower}
                    />

                    {/* High Res Photos Grid */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                            <Box className="w-4 h-4 text-cyan-400" /> High-Resolution Photo Gallery
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {images.map((img, i) => (
                                <div key={i} className="aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800 hover:border-cyan-500 transition-colors group">
                                    <img src={img} alt="Gallery view" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Booking & Highlights (Right - 1col wide) */}
                <div className="space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary">{car.condition}</Badge>
                            <Badge variant="outline">{car.category}</Badge>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight">{car.make} {car.model}</h1>
                        <p className="text-xl text-muted-foreground mt-1">{car.year} • {car.transmission} • {car.fuelType}</p>
                    </div>

                    <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
                        <div>
                            <p className="text-sm text-muted-foreground mb-1">Daily Rate</p>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-bold text-primary">KES {car.pricePerDay.toLocaleString()}</span>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                <span>Free Cancellation (up to 24h)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                <span>Instant Confirmation</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                <span>Insurance Included</span>
                            </div>
                        </div>

                        <Link href={`/checkout?carId=${car.id}`} className="block">
                            <Button size="lg" className="w-full font-semibold text-lg h-12">
                                Rent This Car
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Comprehensive Specifications Grid */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold border-b pb-2">Vehicle Specifications</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

                    {/* Column 1: Performance */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Performance</h3>
                        <div className="bg-muted/30 rounded-lg p-4 space-y-1">
                            <SpecItem label="Engine" value={car.engine} icon={Cog} />
                            <SpecItem label="Horsepower" value={`${car.horsepower} hp`} icon={Gauge} />
                            <SpecItem label="Torque" value={`${car.torque} lb-ft`} icon={Gauge} />
                            <SpecItem label="Drivetrain" value={car.drivetrain} icon={CarIcon} />
                            <SpecItem label="Transmission" value={car.transmission} icon={Cog} />
                        </div>
                    </div>

                    {/* Column 2: Overview */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Overview</h3>
                        <div className="bg-muted/30 rounded-lg p-4 space-y-1">
                            <SpecItem label="Body Type" value={car.bodyType} icon={CarIcon} />
                            <SpecItem label="Condition" value={car.condition} icon={Info} />
                            <SpecItem label="Stock #" value={car.stockNumber} icon={Info} />
                            <SpecItem label="VIN" value={car.vin} icon={Info} />
                            <SpecItem label="Year" value={car.year} icon={Calendar} />
                        </div>
                    </div>

                    {/* Column 3: Dimensions & Fuel */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Dimensions & Fuel</h3>
                        <div className="bg-muted/30 rounded-lg p-4 space-y-1">
                            <SpecItem label="Fuel Type" value={car.fuelType} icon={Fuel} />
                            <SpecItem label="Fuel Tank" value={`${car.fuelCapacity} L`} icon={Fuel} />
                            <SpecItem label="Economy" value={car.fuelEconomy} icon={Fuel} />
                            <SpecItem label="Wheelbase" value={car.wheelbase} icon={CarIcon} />
                            <SpecItem label="GVWR" value={car.gvwr} icon={CarIcon} />
                        </div>
                    </div>

                    {/* Column 4: Interior & Wheels */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Design & Wheels</h3>
                        <div className="bg-muted/30 rounded-lg p-4 space-y-1">
                            <SpecItem label="Doors" value="4" icon={CarIcon} />
                            <SpecItem label="Passengers" value={car.seats} icon={Users} />
                            <SpecItem label="Ext. Color" value={car.exteriorColor} icon={Info} />
                            <SpecItem label="Int. Color" value={car.interiorColor} icon={Info} />
                            <SpecItem label="Tires" value={car.tires} icon={CarIcon} />
                        </div>
                    </div>

                </div>
            </div>

            {/* Map & Reviews Section */}
            <div className="grid md:grid-cols-2 gap-8 border-t pt-8">
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold">Pickup Location</h2>
                    <MapComponent lat={car.latitude} lng={car.longitude} address={car.address} />
                    <p className="text-muted-foreground text-sm">{car.address}</p>
                </div>
                <div>
                    <ReviewSection carId={car.id} />
                </div>
            </div>

            {/* Recommendations */}
            <div className="space-y-6 border-t pt-8">
                <h2 className="text-2xl font-bold">Similar Vehicles</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {recommendations.map(rec => (
                        <CarCard3D key={rec.id} car={rec} />
                    ))}
                    {recommendations.length === 0 && <p className="text-muted-foreground">No similar cars found.</p>}
                </div>
            </div>
        </div>
    );
}
