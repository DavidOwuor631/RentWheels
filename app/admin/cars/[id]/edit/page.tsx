import { prisma } from "@/lib/prisma";
import { EditCarForm } from "@/components/admin/EditCarForm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default async function EditCarPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const car = await prisma.car.findUnique({
        where: { id },
    });

    if (!car) {
        redirect("/admin");
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <Link href="/admin" className="text-sm text-muted-foreground flex items-center hover:text-primary mb-2">
                    <ChevronLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                </Link>
                <h1 className="text-3xl font-bold">Edit Vehicle</h1>
                <p className="text-muted-foreground">Update the details of the vehicle.</p>
            </div>

            <EditCarForm car={car} />
        </div>
    );
}
