import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        // Block payment simulation in production unless explicitly enabled
        if (
            process.env.NODE_ENV === "production" &&
            process.env.ALLOW_MPESA_SIMULATE !== "true"
        ) {
            return NextResponse.json(
                { error: "Payment simulation is disabled in production." },
                { status: 403 }
            );
        }

        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { rentalId } = await req.json();
        if (!rentalId || typeof rentalId !== "string") {
            return NextResponse.json(
                { error: "rentalId is required" },
                { status: 400 }
            );
        }

        const existing = await prisma.rental.findUnique({
            where: { id: rentalId },
            select: { id: true, userId: true },
        });

        if (!existing) {
            return NextResponse.json({ error: "Rental not found" }, { status: 404 });
        }

        const user = session.user as { id?: string; role?: string };
        if (existing.userId !== user.id && user.role !== "ADMIN") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Simulate a successful M-Pesa callback update
        const rental = await prisma.rental.update({
            where: { id: rentalId },
            data: {
                status: "APPROVED",
                paymentStatus: "COMPLETED",
                paymentReference: `QWE${Math.floor(Math.random() * 100000)}MOCK`,
            },
        });

        return NextResponse.json({ success: true, rental });
    } catch (error) {
        console.error("Failed to simulate M-Pesa payment:", error);
        return NextResponse.json({ error: "Failed to simulate" }, { status: 500 });
    }
}
