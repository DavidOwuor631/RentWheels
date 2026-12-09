
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, AlertCircle, MapPin } from "lucide-react";
import Link from "next/link";

export default async function CompanyDashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        redirect("/login");
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    // Check if correct role
    if (userRole !== "COMPANY_ADMIN") {
        return <div className="p-10 text-center">Unauthorized. Company Admins only.</div>
    }

    // Fetch Company Data
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { company: { include: { cars: true } } }
    });

    if (!user || !user.company) {
        return <div className="p-10 text-center">Company profile not found.</div>
    }

    const { company } = user;

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4 bg-muted/30 p-8 rounded-xl border border-border">
                <div>
                    <h1 className="text-3xl font-bold mb-2">{company.name} Dashboard</h1>
                    <p className="text-muted-foreground">Manage your fleet and bookings</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/company/placements">
                        <Button variant="outline">
                            <MapPin className="w-4 h-4 mr-2" />
                            AI Placement Map
                        </Button>
                    </Link>
                    <Button>Add New Car</Button>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Fleet</CardTitle>
                        <Car className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{company.cars.length}</div>
                    </CardContent>
                </Card>
                {/* More stats can go here */}
            </div>

            <div className="space-y-4">
                <h2 className="text-2xl font-bold">Your Vehicles</h2>
                {company.cars.length === 0 ? (
                    <div className="p-8 border border-dashed rounded-lg text-center text-muted-foreground flex flex-col items-center gap-2">
                        <AlertCircle className="w-8 h-8" />
                        No cars added yet. Start building your fleet!
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Reuse CarCard or a simplified list */}
                        {company.cars.map(car => (
                            <div key={car.id} className="p-4 border rounded-lg">
                                <h3 className="font-bold">{car.make} {car.model}</h3>
                                <p className="text-sm text-muted-foreground">{car.year}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
