import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCarPlacementRecommendations } from "@/lib/ai-service";
import { GeminiApiError } from "@/lib/gemini";
import { isWithinKenya } from "@/lib/kenya-hubs";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

interface AuthUser {
    id: string;
    role: string;
    companyId?: string | null;
}

async function authorizeFleetAdmin(): Promise<
    { user: AuthUser } | { response: NextResponse }
> {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return {
            response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
        };
    }

    const user = session.user as AuthUser;
    if (user.role !== "ADMIN" && user.role !== "COMPANY_ADMIN") {
        return {
            response: NextResponse.json(
                { error: "Forbidden. Admin privileges required." },
                { status: 403 }
            ),
        };
    }

    return { user };
}

export async function GET(req: Request) {
    const auth = await authorizeFleetAdmin();
    if ("response" in auth) return auth.response;

    const rateLimit = checkRateLimit(
        `ai-placement-get:${getClientIdentifier(req, auth.user.id)}`,
        20,
        5 * 60_000
    );
    if (!rateLimit.allowed) {
        return NextResponse.json(
            { error: "Rate limit exceeded. Please wait before refreshing again." },
            {
                status: 429,
                headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
            }
        );
    }

    try {
        const result = await getCarPlacementRecommendations({
            companyId:
                auth.user.role === "COMPANY_ADMIN" ? auth.user.companyId ?? null : null,
        });

        return NextResponse.json(result, {
            status: 200,
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        if (error instanceof GeminiApiError) {
            return NextResponse.json(
                { error: error.message, code: error.code },
                { status: error.statusCode }
            );
        }

        console.error("Placement GET API error:", error);
        return NextResponse.json(
            { error: "Failed to load fleet placement recommendations." },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    const auth = await authorizeFleetAdmin();
    if ("response" in auth) return auth.response;

    const rateLimit = checkRateLimit(
        `ai-placement-post:${getClientIdentifier(req, auth.user.id)}`,
        10,
        5 * 60_000
    );
    if (!rateLimit.allowed) {
        return NextResponse.json(
            {
                error: "Too many AI placement analyses requested. Please wait a few minutes.",
            },
            {
                status: 429,
                headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
            }
        );
    }

    try {
        let body: Record<string, unknown> = {};
        try {
            const parsed = await req.json();
            if (parsed && typeof parsed === "object") {
                body = parsed as Record<string, unknown>;
            }
        } catch {
            // Empty body is acceptable
        }

        const regionFocus =
            typeof body.regionFocus === "string"
                ? body.regionFocus.trim().slice(0, 80)
                : undefined;
        const season =
            typeof body.season === "string" ? body.season.trim().slice(0, 80) : undefined;
        const customGoal =
            typeof body.customGoal === "string"
                ? body.customGoal.trim().slice(0, 300)
                : undefined;

        const result = await getCarPlacementRecommendations({
            companyId:
                auth.user.role === "COMPANY_ADMIN" ? auth.user.companyId ?? null : null,
            regionFocus,
            season,
            customGoal,
        });

        return NextResponse.json(result, {
            status: 200,
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        if (error instanceof GeminiApiError) {
            return NextResponse.json(
                { error: error.message, code: error.code },
                { status: error.statusCode }
            );
        }

        console.error("Placement POST API error:", error);
        return NextResponse.json(
            { error: "Failed to generate AI placement recommendations." },
            { status: 500 }
        );
    }
}

// Relocate a vehicle to an AI-recommended Kenyan hub
export async function PATCH(req: Request) {
    const auth = await authorizeFleetAdmin();
    if ("response" in auth) return auth.response;

    try {
        let body: Record<string, unknown>;
        try {
            body = (await req.json()) as Record<string, unknown>;
        } catch {
            return NextResponse.json(
                { error: "Invalid JSON request body." },
                { status: 400 }
            );
        }

        const carId = typeof body.carId === "string" ? body.carId.trim() : "";
        const address = typeof body.address === "string" ? body.address.trim() : "";
        const latitude = Number(body.latitude);
        const longitude = Number(body.longitude);

        if (!carId || !address) {
            return NextResponse.json(
                { error: "carId and address are required." },
                { status: 400 }
            );
        }

        if (!isWithinKenya(latitude, longitude)) {
            return NextResponse.json(
                { error: "Coordinates must be valid GPS points within Kenya." },
                { status: 400 }
            );
        }

        const existingCar = await prisma.car.findUnique({
            where: { id: carId },
            select: { id: true, companyId: true },
        });

        if (!existingCar) {
            return NextResponse.json({ error: "Vehicle not found." }, { status: 404 });
        }

        if (
            auth.user.role === "COMPANY_ADMIN" &&
            existingCar.companyId !== auth.user.companyId
        ) {
            return NextResponse.json(
                { error: "Forbidden. You can only relocate your company's vehicles." },
                { status: 403 }
            );
        }

        const updated = await prisma.car.update({
            where: { id: carId },
            data: {
                address: address.slice(0, 180),
                latitude,
                longitude,
            },
            select: {
                id: true,
                make: true,
                model: true,
                address: true,
                latitude: true,
                longitude: true,
            },
        });

        return NextResponse.json({ success: true, car: updated });
    } catch (error) {
        console.error("Relocate vehicle error:", error);
        return NextResponse.json(
            { error: "Failed to relocate vehicle." },
            { status: 500 }
        );
    }
}
