import Link from "next/link";
import { Car } from "@prisma/client";
import { Button } from "@/components/ui/button";

interface CarCardProps {
    car: Car;
}

export function CarCard({ car }: CarCardProps) {
    const images = (Array.isArray(car.images) ? car.images : []) as string[];

    return (
        <div className="group relative border border-border rounded-lg overflow-hidden bg-card hover:shadow-lg transition-shadow">
            <div className="aspect-[16/9] bg-muted relative overflow-hidden">
                {images[0] ? (
                    <img
                        src={images[0]}
                        alt={`${car.make} ${car.model}`}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        No Image
                    </div>
                )}
            </div>
            <div className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-semibold text-lg">{car.make} {car.model}</h3>
                        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mt-1">
                            <span className="bg-muted px-2 py-0.5 rounded">{car.transmission}</span>
                            <span className="bg-muted px-2 py-0.5 rounded">{car.fuelType}</span>
                            <span className="bg-muted px-2 py-0.5 rounded">{car.seats} Seats</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{car.year} • {car.category}</p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold text-lg">KES {car.pricePerDay.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">/ day</p>
                    </div>
                </div>

                <div className="pt-2">
                    <Link href={`/cars/${car.id}`}>
                        <Button className="w-full" variant="outline">
                            View Details
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
