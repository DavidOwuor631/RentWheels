import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function getAccessToken() {
    const consumerKey = process.env.MPESA_CONSUMER_KEY;
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    const url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";

    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

    const response = await fetch(url, {
        headers: {
            Authorization: `Basic ${auth}`,
        },
    });

    const data = await response.json();
    return data.access_token;
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { userId, carId, amount, phoneNumber, startDate, endDate } = body;

        // 1. Create Rental Record (Pending)
        const rental = await prisma.rental.create({
            data: {
                userId,
                carId,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                totalCost: amount,
                status: "PENDING",
                // @ts-ignore
                paymentStatus: "PENDING",
                paymentPhoneNumber: phoneNumber
            }
        });

        // 2. STK Push
        const consumerKey = process.env.MPESA_CONSUMER_KEY;
        const consumerSecret = process.env.MPESA_CONSUMER_SECRET;

        // MOCK MODE: If credentials are not set, simulate success
        if (!consumerKey || consumerKey.includes("your_consumer_key")) {
            console.log("⚠️ Using MOCK M-Pesa Mode");
            await new Promise(r => setTimeout(r, 1000)); // Simulate delay

            // Fake CheckoutRequestID
            const mockId = `ws_CO_MOCK_${Date.now()}`;

            await prisma.rental.update({
                where: { id: rental.id },
                data: { checkoutRequestId: mockId }
            });

            return NextResponse.json({
                rentalId: rental.id,
                mpesa: {
                    ResponseCode: "0",
                    ResponseDescription: "Success. Request accepted for processing",
                    CustomerMessage: "Success. Request accepted for processing",
                    CheckoutRequestID: mockId
                }
            });
        }

        const accessToken = await getAccessToken();
        const url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";
        const shortCode = process.env.MPESA_SHORTCODE;
        const passkey = process.env.MPESA_PASSKEY;
        const callbackUrl = process.env.MPESA_CALLBACK_URL || "https://example.com/api/callback"; // Needs real URL for callback

        const date = new Date();
        const timestamp = date.getFullYear() +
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
            Amount: /* amount */ 1, // Sandbox limit often requires 1
            PartyA: phoneNumber,
            PartyB: shortCode,
            PhoneNumber: phoneNumber,
            CallBackURL: callbackUrl,
            AccountReference: `RentWheels-${rental.id}`,
            TransactionDesc: "Car Rental Payment"
        };

        const stkResponse = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(stkBody),
        });

        const stkData = await stkResponse.json();

        // 3. Update Rental with CheckoutRequestID logic
        if (stkData.CheckoutRequestID) {
            await prisma.rental.update({
                where: { id: rental.id },
                data: { checkoutRequestId: stkData.CheckoutRequestID }
            });
        }

        return NextResponse.json({ rentalId: rental.id, mpesa: stkData });
    } catch (error: any) {
        console.error("M-Pesa Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
