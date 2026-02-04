import { CarBrowser } from "@/components/cars/CarBrowser";

export default function DashboardBrowsePage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Browse Fleet</h1>
                <p className="text-muted-foreground">Select a car to rent for your next adventure.</p>
            </div>
            <CarBrowser />
        </div>
    );
}
