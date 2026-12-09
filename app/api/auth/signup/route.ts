import { NextResponse } from "next/server";
import { hash } from "bcrypt";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password, name, companyName } = body; // companyName optional

        if (!email || !password || !name) {
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
            );
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return NextResponse.json(
                { message: "Please provide a valid email address" },
                { status: 400 }
            );
        }

        if (typeof password !== "string" || password.length < 8) {
            return NextResponse.json(
                { message: "Password must be at least 8 characters long" },
                { status: 400 }
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: "User already exists" },
                { status: 409 }
            );
        }

        const hashedPassword = await hash(password, 10);

        let role = "USER";
        let companyId = null;

        // If companyName is provided, create company and make user company admin.
        // Platform ADMIN accounts must be provisioned securely via DB/seed, never via self-signup.
        if (companyName && typeof companyName === "string" && companyName.trim()) {
            const company = await prisma.company.create({
                data: {
                    name: companyName.trim(),
                    address: "Nairobi, Kenya"
                }
            });
            companyId = company.id;
            role = "COMPANY_ADMIN";
        }

        const user = await prisma.user.create({
            data: {
                email: normalizedEmail,
                name: String(name).trim(),
                password: hashedPassword,
                role: role as any,
                companyId
            },
        });

        return NextResponse.json(
            { user: { id: user.id, email: user.email, name: user.name } },
            { status: 201 }
        );
    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
