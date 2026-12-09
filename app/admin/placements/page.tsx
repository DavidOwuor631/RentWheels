import { getCarPlacementRecommendations } from "@/lib/ai-service";
import { PlacementDashboard } from "@/components/admin/PlacementDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "AI Placement Recommendations | RentWheels Admin",
    description:
        "Interactive Kenya fleet map and Gemini AI car placement demand recommendations.",
};

export default async function AdminPlacementsPage() {
    const initialData = await getCarPlacementRecommendations();
    return <PlacementDashboard initialData={initialData} />;
}
