import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const { rentalId } = await req.json();

        // Simulate a successful M-Pesa callback update
        const rental = await prisma.rental.update({
            where: { id: rentalId },
            data: {
                status: "APPROVED",
                paymentReference: `QWE${Math.floor(Math.random() * 100000)}MOCK`
            }
        });

        return NextResponse.json({ success: true, rental });
    } catch (error) {
        return NextResponse.json({ error: "Failed to simulate" }, { status: 500 });
    }
}
