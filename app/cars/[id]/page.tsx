import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CarCard } from "@/components/cars/CarCard";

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

export default async function CarDetailsPage({ params }: { params: { id: string } }) {
    const car = await prisma.car.findUnique({
        where: { id: params.id },
    });

    if (!car) {
        return <div>Car not found</div>;
    }

    const recommendations = await getRecommendations(car);

    return (
        <div className="container mx-auto px-4 py-8 space-y-12">
            <div className="grid md:grid-cols-2 gap-8">
                <div className="aspect-[16/9] bg-muted rounded-lg overflow-hidden">
                    {car.images[0] ? (
                        <img src={car.images[0]} alt={car.model} className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex items-center justify-center h-full">No Image</div>
                    )}
                </div>

                <div className="space-y-6">
                    <div>
                        <h1 className="text-4xl font-bold">{car.make} {car.model}</h1>
                        <p className="text-xl text-muted-foreground mt-2">{car.year} • {car.category}</p>
                    </div>

                    <div className="text-3xl font-bold border-l-4 border-primary pl-4">
                        ${car.pricePerDay} <span className="text-base font-normal text-muted-foreground">/ day</span>
                    </div>

                    <div className="prose prose-sm">
                        <h3 className="font-semibold text-lg">Features</h3>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Premium Leather Interior</li>
                            <li>GPS Navigation</li>
                            <li>Bluetooth & CarPlay</li>
                            <li>24/7 Roadside Assistance</li>
                        </ul>
                    </div>

                    <div className="pt-4">
                        <Link href={`/checkout?carId=${car.id}`}>
                            <Button size="lg" className="w-full md:w-auto px-8">
                                Rent This Car
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6 border-t pt-8">
                <h2 className="text-2xl font-bold">Recommended for You</h2>
                <p className="text-muted-foreground">Based on your interest in the {car.model}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {recommendations.map(rec => (
                        <CarCard key={rec.id} car={rec} />
                    ))}
                    {recommendations.length === 0 && <p>No similar cars found.</p>}
                </div>
            </div>
        </div>
    );
}
