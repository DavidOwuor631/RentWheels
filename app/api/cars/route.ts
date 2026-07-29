import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const category = searchParams.get("category");

        const cars = await prisma.car.findMany({
            where: category ? { category: { equals: category } } : {},
            orderBy: { createdAt: "desc" },
        });

        const formattedCars = cars.map((car: any) => ({
            ...car,
            images: typeof car.images === "string" ? JSON.parse(car.images || "[]") : car.images,
            colorOptions: typeof car.colorOptions === "string" ? JSON.parse(car.colorOptions || "[]") : car.colorOptions,
        }));

        return NextResponse.json(formattedCars);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch cars" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const car = await prisma.car.create({
            data: {
                make: body.make,
                model: body.model,
                year: parseInt(body.year),
                pricePerDay: parseFloat(body.pricePerDay),
                category: body.category,
                images: body.images || [],
                availability: true,
            },
        });

        return NextResponse.json(car, { status: 201 });
    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: "Failed to create car" }, { status: 500 });
    }
}
