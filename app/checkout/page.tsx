import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ carId: string }> }) {
    const session = await getServerSession(authOptions);
    if (!session) {
        redirect("/login?callbackUrl=/checkout");
    }

    const { carId } = await searchParams;

    if (!carId) {
        redirect("/cars");
    }

    const car = await prisma.car.findUnique({
        where: { id: carId },
    });

    if (!car) {
        return <div className="p-8 text-center text-xl">Car not found</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Secure Checkout</h1>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Car Summary */}
                <div className="space-y-4">
                    <div className="aspect-video bg-muted rounded-xl overflow-hidden relative">
                        {(() => {
                            const images = (Array.isArray(car.images) ? car.images : []) as string[];
                            return images[0] ? (
                                <img src={images[0]} alt={car.model} className="w-full h-full object-cover" />
                            ) : (
                                <div className="flex items-center justify-center h-full text-muted-foreground">No Image</div>
                            );
                        })()}
                    </div>
                    <h2 className="text-2xl font-bold">{car.make} {car.model}</h2>
                    <p className="text-muted-foreground">{car.year} • {car.category}</p>
                    <div className="text-xl font-bold text-primary">
                        KES {car.pricePerDay.toLocaleString()} / day
                    </div>
                </div>

                {/* Checkout Form */}
                <div className="bg-card border rounded-xl p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4">Rental Details</h2>
                    <CheckoutForm car={car} user={(session.user as any)} />
                </div>
            </div>
        </div>
    );
}
