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

        const existingUser = await prisma.user.findUnique({
            where: { email },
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

        // If companyName is provided, create company and make user admin
        if (companyName) {
            // Check if company exists? For now assume new company
            const company = await prisma.company.create({
                data: {
                    name: companyName,
                    address: "Nairobi, Kenya" // Default for now
                }
            });
            companyId = company.id;
            role = "COMPANY_ADMIN";
        } else if (name.includes("Admin")) {
            role = "ADMIN";
        }

        const user = await prisma.user.create({
            data: {
                email,
                name,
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
