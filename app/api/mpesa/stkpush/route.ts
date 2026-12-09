import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getAccessToken() {
    const consumerKey = process.env.MPESA_CONSUMER_KEY;
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    const url =
        "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";

    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

    const response = await fetch(url, {
        headers: {
            Authorization: `Basic ${auth}`,
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(`M-Pesa OAuth failed with status ${response.status}`);
    }

    const data = await response.json();
    if (!data?.access_token) {
        throw new Error("M-Pesa OAuth did not return an access token");
    }
    return data.access_token as string;
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const authenticatedUserId = (session.user as { id?: string }).id;
        if (!authenticatedUserId) {
            return NextResponse.json({ error: "Invalid user session" }, { status: 401 });
        }

        const body = await req.json();
        const { carId, phoneNumber, startDate, endDate } = body;

        if (!carId || !phoneNumber || !startDate || !endDate) {
            return NextResponse.json(
                { error: "carId, phoneNumber, startDate, and endDate are required" },
                { status: 400 }
            );
        }

        const sanitizedPhone = String(phoneNumber).replace(/\s+/g, "");
        if (!/^254[17]\d{8}$/.test(sanitizedPhone)) {
            return NextResponse.json(
                { error: "Invalid Kenyan M-Pesa phone number. Use format 2547XXXXXXXX." },
                { status: 400 }
            );
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
            return NextResponse.json({ error: "Invalid rental date range" }, { status: 400 });
        }

        const car = await prisma.car.findUnique({
            where: { id: String(carId) },
            select: { id: true, pricePerDay: true, availability: true },
        });

        if (!car) {
            return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
        }

        if (!car.availability) {
            return NextResponse.json(
                { error: "Selected vehicle is currently unavailable" },
                { status: 409 }
            );
        }

        // Compute total cost strictly server-side from database rate
        const diffDays = Math.ceil(
            Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
        );
        const days = Math.max(1, diffDays);
        const computedAmount = days * car.pricePerDay;

        // 1. Create Rental Record (Pending)
        const rental = await prisma.rental.create({
            data: {
                userId: authenticatedUserId,
                carId: car.id,
                startDate: start,
                endDate: end,
                totalCost: computedAmount,
                status: "PENDING",
                paymentStatus: "PENDING",
                paymentPhoneNumber: sanitizedPhone,
            },
        });

        // 2. STK Push
        const consumerKey = process.env.MPESA_CONSUMER_KEY;
        const consumerSecret = process.env.MPESA_CONSUMER_SECRET;

        // MOCK MODE: If credentials are not set, simulate success in development
        if (!consumerKey || !consumerSecret || consumerKey.includes("your_consumer_key")) {
            console.log("Using MOCK M-Pesa Mode (credentials not configured)");
            await new Promise((r) => setTimeout(r, 800));

            const mockId = `ws_CO_MOCK_${Date.now()}`;

            await prisma.rental.update({
                where: { id: rental.id },
                data: { checkoutRequestId: mockId },
            });

            return NextResponse.json({
                rentalId: rental.id,
                mpesa: {
                    ResponseCode: "0",
                    ResponseDescription: "Success. Request accepted for processing",
                    CustomerMessage: "Success. Request accepted for processing",
                    CheckoutRequestID: mockId,
                },
            });
        }

        const accessToken = await getAccessToken();
        const url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";
        const shortCode = process.env.MPESA_SHORTCODE;
        const passkey = process.env.MPESA_PASSKEY;
        const callbackUrl =
            process.env.MPESA_CALLBACK_URL || "https://example.com/api/mpesa/callback";

        const date = new Date();
        const timestamp =
            date.getFullYear() +
            ("0" + (date.getMonth() + 1)).slice(-2) +
            ("0" + date.getDate()).slice(-2) +
            ("0" + date.getHours()).slice(-2) +
            ("0" + date.getMinutes()).slice(-2) +
            ("0" + date.getSeconds()).slice(-2);

        const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64");

        const stkBody = {
            BusinessShortCode: shortCode,
            Password: password,
            Timestamp: timestamp,
            TransactionType: "CustomerPayBillOnline",
            Amount:
                process.env.NODE_ENV === "production"
                    ? Math.round(computedAmount)
                    : 1, // Sandbox limit often requires KES 1
            PartyA: sanitizedPhone,
            PartyB: shortCode,
            PhoneNumber: sanitizedPhone,
            CallBackURL: callbackUrl,
            AccountReference: `RentWheels-${rental.id}`,
            TransactionDesc: "Car Rental Payment",
        };

        const stkResponse = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(stkBody),
        });

        if (!stkResponse.ok) {
            console.error("M-Pesa STK push HTTP error:", stkResponse.status);
            return NextResponse.json(
                { error: "Unable to initiate M-Pesa payment right now." },
                { status: 502 }
            );
        }

        const stkData = await stkResponse.json();

        // 3. Update Rental with CheckoutRequestID
        if (stkData?.CheckoutRequestID) {
            await prisma.rental.update({
                where: { id: rental.id },
                data: { checkoutRequestId: stkData.CheckoutRequestID },
            });
        }

        return NextResponse.json({ rentalId: rental.id, mpesa: stkData });
    } catch (error) {
        console.error("M-Pesa Error:", error);
        return NextResponse.json(
            { error: "Failed to initiate M-Pesa payment." },
            { status: 500 }
        );
    }
}
