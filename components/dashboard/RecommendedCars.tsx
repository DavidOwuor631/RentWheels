
import { getRecommendations } from "@/lib/ai-service";
import { CarCard } from "@/components/cars/CarCard";

export default async function RecommendedCars({ userId }: { userId: string }) {
    const recommendations = await getRecommendations(userId);

    if (recommendations.length === 0) return null;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold">Recommended For You</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recommendations.map((car) => (
                    <CarCard key={car.id} car={car} />
                ))}
            </div>
        </div>
    );
}
