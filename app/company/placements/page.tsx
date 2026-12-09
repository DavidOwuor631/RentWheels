import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getCarPlacementRecommendations } from "@/lib/ai-service";
import { PlacementDashboard } from "@/components/admin/PlacementDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Company AI Placement Map | RentWheels",
    description:
        "Kenya fleet map and Gemini AI placement recommendations for your rental company.",
};

export default async function CompanyPlacementsPage() {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        redirect("/login?callbackUrl=/company/placements");
    }

    const user = session.user as { role?: string; companyId?: string | null };
    if (user.role !== "COMPANY_ADMIN" && user.role !== "ADMIN") {
        return (
            <div className="p-10 text-center">
                Unauthorized. Company Admins only.
            </div>
        );
    }

    const initialData = await getCarPlacementRecommendations({
        companyId: user.role === "COMPANY_ADMIN" ? user.companyId ?? null : null,
    });

    return (
        <div className="container mx-auto px-4 py-8 space-y-6">
            <Link
                href="/company/dashboard"
                className="text-sm text-muted-foreground inline-flex items-center hover:text-primary"
            >
                <ChevronLeft className="w-4 h-4 mr-1" /> Back to Company Dashboard
            </Link>
            <PlacementDashboard initialData={initialData} />
        </div>
    );
}
