import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle, Trash2, Pencil, MapPin } from "lucide-react";
import { deleteCar } from "@/app/actions/admin";

export default async function AdminDashboard() {
    const cars = await prisma.car.findMany({
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h1 className="text-3xl font-bold">Vehicle Management</h1>
                <div className="flex items-center gap-3">
                    <Link href="/admin/placements">
                        <Button variant="outline">
                            <MapPin className="mr-2 h-4 w-4" />
                            AI Placement Map
                        </Button>
                    </Link>
                    <Link href="/admin/cars/new">
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add New Vehicle
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-muted border-b text-left">
                            <th className="p-4 font-medium">Image</th>
                            <th className="p-4 font-medium">Vehicle Info</th>
                            <th className="p-4 font-medium">Pricing</th>
                            <th className="p-4 font-medium">Category</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {cars.map((car) => {
                            const images = (Array.isArray(car.images) ? car.images : []) as string[];
                            const image = images[0] || "";

                            return (
                                <tr key={car.id} className="hover:bg-muted/50">
                                    <td className="p-4 w-24">
                                        <div className="w-16 h-12 bg-muted rounded overflow-hidden">
                                            {image && (
                                                <img src={image} alt={car.model} className="w-full h-full object-cover" />
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-semibold">{car.make} {car.model}</div>
                                        <div className="text-muted-foreground text-xs">{car.year} • {car.transmission}</div>
                                    </td>
                                    <td className="p-4 font-medium">
                                        KES {car.pricePerDay.toLocaleString()}
                                    </td>
                                    <td className="p-4">
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                            {car.category}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right flex justify-end gap-2">
                                        <Link href={`/admin/cars/${car.id}/edit`}>
                                            <Button variant="ghost" size="icon" className="text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                        <form action={async () => {
                                            "use server";
                                            await deleteCar(car.id);
                                        }}>
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </form>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {cars.length === 0 && (
                    <div className="p-12 text-center text-muted-foreground">
                        No vehicles found. Add one to get started.
                    </div>
                )}
            </div>
        </div>
    );
}
