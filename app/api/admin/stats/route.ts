import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if ((session.user as any).role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    try {
        const [totalCars, rentals, revenueAgg] = await Promise.all([
            prisma.car.count(),
            prisma.rental.findMany({
                include: {
                    car: {
                        select: {
                            id: true,
                            make: true,
                            model: true,
                            year: true,
                            category: true,
                            pricePerDay: true,
                        },
                    },
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
                orderBy: { createdAt: "desc" },
                take: 10,
            }),
            prisma.rental.aggregate({
                _sum: { totalCost: true },
                where: { status: { in: ["APPROVED", "COMPLETED"] } },
            }),
        ]);

        const totalRevenue = revenueAgg._sum.totalCost ?? 0;

        // Compute monthly revenue from recent rentals
        const monthlyMap: Record<string, number> = {};
        for (const rental of rentals) {
            const label = rental.createdAt.toLocaleString("en-US", { month: "short" });
            monthlyMap[label] = (monthlyMap[label] || 0) + rental.totalCost;
        }
        const chartData = Object.entries(monthlyMap).map(([name, revenue]) => ({
            name,
            revenue,
        }));

        return NextResponse.json({
            totalCars,
            totalRevenue,
            recentRentals: rentals,
            chartData,
        });
    } catch (error) {
        console.error("Failed to fetch admin stats:", error);
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
    }
}
