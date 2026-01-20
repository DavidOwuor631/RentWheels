import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    // In production, check for ADMIN role
    if (!session) { // || (session.user as any).role !== "ADMIN"
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const totalCars = await prisma.car.count();
        const rentals = await prisma.rental.findMany({
            include: { car: true, user: true },
            orderBy: { createdAt: 'desc' },
            take: 10
        });

        const totalRevenue = rentals.reduce((acc, curr) => acc + curr.totalCost, 0);

        // Mock data for charts if DB is emptyish
        const chartData = [
            { name: 'Jan', revenue: 4000 },
            { name: 'Feb', revenue: 3000 },
            { name: 'Mar', revenue: 2000 },
            { name: 'Apr', revenue: 2780 },
            { name: 'May', revenue: 1890 },
            { name: 'Jun', revenue: 2390 },
        ];

        return NextResponse.json({
            totalCars,
            totalRevenue,
            recentRentals: rentals,
            chartData
        });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
    }
}
