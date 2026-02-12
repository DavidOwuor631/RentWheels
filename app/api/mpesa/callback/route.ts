import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // Safaricom Callback Structure
        const { Body } = body;
        const { stkCallback } = Body;
        const { ResultCode, CallbackMetadata, MerchantRequestID } = stkCallback;

        // ResultCode 0 = Success
        if (ResultCode === 0) {
            const meta = CallbackMetadata.Item;
            const amountItem = meta.find((i: any) => i.Name === "Amount");
            const receiptItem = meta.find((i: any) => i.Name === "MpesaReceiptNumber");
            const phoneItem = meta.find((i: any) => i.Name === "PhoneNumber");

            if (receiptItem && receiptItem.Value) {
                console.log("Payment Successful:", receiptItem.Value);

                // Find rental by CheckoutRequestID (using findFirst as it's not unique constraint, though should be)
                const rental = await prisma.rental.findFirst({
                    where: { checkoutRequestId: stkCallback.CheckoutRequestID }
                });

                if (rental) {
                    await prisma.rental.update({
                        where: { id: rental.id },
                        data: {
                            status: "APPROVED",
                            // @ts-ignore
                            paymentStatus: "COMPLETED",
                            paymentReference: receiptItem.Value.toString()
                        }
                    });
                    console.log(`Rental ${rental.id} approved.`);
                } else {
                    console.error("Rental not found for CheckoutRequestID:", stkCallback.CheckoutRequestID);
                }
            }
        } else {
            console.log("Payment Failed/Cancelled for CheckoutRequestID:", stkCallback.CheckoutRequestID);
            // Optional: Update status to CANCELLED or FAILED
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Callback Error:", error);
        return NextResponse.json({ error: "Callback failed" }, { status: 500 });
    }
}
