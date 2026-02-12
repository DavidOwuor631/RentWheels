
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Assuming a global prisma instance exists
import { getServerSession } from "next-auth"; // For authentication
// You might need to adjust the import path for auth options depending on your setup
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { carId, rating, comment } = body;

        if (!carId || !rating) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const user = session.user as any;

        if (!user.id) {
            return NextResponse.json({ error: "User ID missing" }, { status: 400 });
        }

        // Verify user has rented this car? (Optional logic, for now open to all)
        // For stricter reviews, check if user.rentals includes carId and status is COMPLETED.

        const review = await prisma.review.create({
            data: {
                userId: user.id,
                carId,
                rating: Number(rating),
                comment,
            },
        });

        return NextResponse.json(review);
    } catch (error) {
        console.error("Error creating review:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const carId = searchParams.get("carId");

    if (!carId) {
        return NextResponse.json({ error: "Car ID required" }, { status: 400 });
    }

    try {
        const reviews = await prisma.review.findMany({
            where: { carId },
            include: {
                user: {
                    select: { name: true }, // Select minimal user info
                },
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(reviews);
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
