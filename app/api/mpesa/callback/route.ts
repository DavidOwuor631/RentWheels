import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        // Optional shared-secret verification for Safaricom callback URLs
        const expectedSecret = process.env.MPESA_CALLBACK_SECRET;
        if (expectedSecret) {
            const url = new URL(req.url);
            const providedSecret =
                req.headers.get("x-mpesa-callback-secret") ||
                url.searchParams.get("secret");

            if (providedSecret !== expectedSecret) {
                return NextResponse.json({ error: "Unauthorized callback" }, { status: 401 });
            }
        }

        const body = await req.json();
        const stkCallback = body?.Body?.stkCallback;

        if (!stkCallback || typeof stkCallback.CheckoutRequestID !== "string") {
            return NextResponse.json({ error: "Malformed callback payload" }, { status: 400 });
        }

        const { ResultCode, CallbackMetadata } = stkCallback;

        // ResultCode 0 = Success
        if (ResultCode === 0) {
            const meta = Array.isArray(CallbackMetadata?.Item)
                ? CallbackMetadata.Item
                : [];
            const receiptItem = meta.find((i: any) => i?.Name === "MpesaReceiptNumber");

            if (receiptItem && receiptItem.Value) {
                console.log("Payment Successful:", receiptItem.Value);

                const rental = await prisma.rental.findFirst({
                    where: { checkoutRequestId: stkCallback.CheckoutRequestID },
                });

                if (rental) {
                    await prisma.rental.update({
                        where: { id: rental.id },
                        data: {
                            status: "APPROVED",
                            paymentStatus: "COMPLETED",
                            paymentReference: String(receiptItem.Value),
                        },
                    });
                    console.log(`Rental ${rental.id} approved.`);
                } else {
                    console.error(
                        "Rental not found for CheckoutRequestID:",
                        stkCallback.CheckoutRequestID
                    );
                }
            }
        } else {
            console.log(
                "Payment Failed/Cancelled for CheckoutRequestID:",
                stkCallback.CheckoutRequestID
            );
            const rental = await prisma.rental.findFirst({
                where: { checkoutRequestId: stkCallback.CheckoutRequestID },
            });
            if (rental) {
                await prisma.rental.update({
                    where: { id: rental.id },
                    data: { paymentStatus: "FAILED" },
                });
            }
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Callback Error:", error);
        return NextResponse.json({ error: "Callback failed" }, { status: 500 });
    }
}
