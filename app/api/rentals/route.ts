import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { carId, startDate, endDate } = body;

        if (!carId || !startDate || !endDate) {
            return NextResponse.json(
                { error: "carId, startDate, and endDate are required" },
                { status: 400 }
            );
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
            return NextResponse.json(
                { error: "Invalid rental date range" },
                { status: 400 }
            );
        }

        const car = await prisma.car.findUnique({
            where: { id: String(carId) },
            select: { id: true, pricePerDay: true, availability: true },
        });

        if (!car) {
            return NextResponse.json({ error: "Car not found" }, { status: 404 });
        }

        if (!car.availability) {
            return NextResponse.json(
                { error: "Selected vehicle is currently unavailable" },
                { status: 409 }
            );
        }

        // Always compute cost server-side to prevent client-side price tampering
        const diffDays = Math.ceil(
            Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
        );
        const days = Math.max(1, diffDays);
        const computedTotalCost = days * car.pricePerDay;

        const rental = await prisma.rental.create({
            data: {
                userId: (session.user as any).id,
                carId: car.id,
                startDate: start,
                endDate: end,
                totalCost: computedTotalCost,
                status: "PENDING",
            },
        });

        return NextResponse.json(rental, { status: 201 });
    } catch (error) {
        console.error("Booking failed:", error);
        return NextResponse.json({ error: "Booking failed" }, { status: 500 });
    }
}
