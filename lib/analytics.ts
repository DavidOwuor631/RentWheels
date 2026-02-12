
import { prisma } from "@/lib/prisma";

export async function getAnalyticsData() {
    const [
        totalCars,
        totalUsers,
        totalRentals,
        revenueResult
    ] = await Promise.all([
        prisma.car.count(),
        prisma.user.count({ where: { role: "USER" } }),
        prisma.rental.count(),
        prisma.rental.aggregate({
            _sum: { totalCost: true },
            where: {
                OR: [
                    { status: "APPROVED" },
                    { status: "COMPLETED" },
                    { status: "PENDING" } // Include pending for demo if needed
                ]
            }
        })
    ]);

    const totalRevenue = revenueResult._sum.totalCost || 0;

    // Monthly Revenue (Simple - last 6 months)
    // This is a simplified group-by simulation since raw query might be complex with Prisma types
    const rentals = await prisma.rental.findMany({
        where: { status: { in: ["APPROVED", "COMPLETED"] } },
        select: { totalCost: true, createdAt: true },
        orderBy: { createdAt: "asc" }
    });

    const monthlyRevenue: Record<string, number> = {};
    rentals.forEach(r => {
        const month = r.createdAt.toISOString().slice(0, 7); // YYYY-MM
        monthlyRevenue[month] = (monthlyRevenue[month] || 0) + r.totalCost;
    });

    const chartData = Object.entries(monthlyRevenue).map(([name, value]) => ({ name, value }));

    return {
        totalCars,
        totalUsers,
        totalRentals,
        totalRevenue,
        chartData
    };
}
