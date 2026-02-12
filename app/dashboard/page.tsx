import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { CarCard } from "@/components/cars/CarCard";
import { TestPaymentButton } from "./TestPaymentButton";
import RecommendedCars from "@/components/dashboard/RecommendedCars";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Redirect Company Admin to their dashboard
    if ((session.user as any).role === "COMPANY_ADMIN") {
        redirect("/company/dashboard");
    }

    const rentals = await prisma.rental.findMany({
        where: { userId: (session.user as any).id },
        include: { car: true },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <div className="bg-muted/30 p-8 rounded-xl border border-border">
                <h1 className="text-3xl font-bold mb-2">Welcome back, {session.user?.name}</h1>
                <p className="text-muted-foreground">{session.user?.email}</p>
            </div>

            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Your Rental History</h2>

                {rentals.length === 0 ? (
                    <div className="text-center py-12 bg-muted/20 rounded-xl border border-border border-dashed">
                        <p className="text-muted-foreground mb-4">You haven't rented any cars yet.</p>
                        <a href="/cars" className="font-semibold text-primary hover:underline">
                            Browse out fleet
                        </a>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {rentals.map((rental) => (
                            <div key={rental.id} className="flex flex-col md:flex-row bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                                <div className="md:w-1/4 h-48 md:h-auto bg-muted">
                                    {/* Reusing logic to show first image safely */}
                                    {(() => {
                                        const images = (Array.isArray(rental.car.images) ? rental.car.images : []) as string[];
                                        return images[0] ? (
                                            <img src={images[0]} alt={rental.car.model} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-muted-foreground">No Image</div>
                                        );
                                    })()}
                                </div>
                                <div className="p-6 flex flex-col justify-between flex-1">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-xl font-bold">{rental.car.make} {rental.car.model}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${rental.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                                rental.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {rental.status}
                                            </span>
                                        </div>
                                        <p className="text-muted-foreground">{rental.car.year} • {rental.car.category}</p>

                                        {rental.status === 'PENDING' && (
                                            <div className="mt-2">
                                                <TestPaymentButton rentalId={rental.id} />
                                            </div>
                                        )}


                                        {rental.paymentReference && (
                                            <div className="mt-2 text-sm text-green-600 font-medium">
                                                Paid via M-Pesa: {rental.paymentReference}
                                            </div>
                                        )}


                                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">Pick-up</p>
                                                <p className="font-medium">{new Date(rental.startDate).toLocaleDateString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Drop-off</p>
                                                <p className="font-medium">{new Date(rental.endDate).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 pt-4 border-t flex justify-between items-center">
                                        <p className="text-sm text-muted-foreground">Total Cost</p>
                                        <p className="text-xl font-bold">KES {rental.totalCost.toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* AI Recommendations */}
            <RecommendedCars userId={(session.user as any).id} />
        </div>
    );
}
