import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { carId, startDate, endDate, totalCost } = body;

        const rental = await prisma.rental.create({
            data: {
                userId: (session.user as any).id,
                carId,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                totalCost,
                status: "APPROVED", // Auto-approve for demo
            },
        });

        return NextResponse.json(rental, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Booking failed" }, { status: 500 });
    }
}
