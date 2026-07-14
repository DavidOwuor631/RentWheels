import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadFile } from "@/lib/storage";

export async function POST(req: Request) {
    // 1. Guard against unauthorized users
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 401 });
    }

    try {
        const formData = await req.formData();
        const files = formData.getAll("files") as File[];

        if (!files || files.length === 0) {
            return NextResponse.json({ error: "No files uploaded." }, { status: 400 });
        }

        const urls: string[] = [];

        // 2. Validate and upload each file
        for (const file of files) {
            // Check mime type (images only)
            if (!file.type.startsWith("image/")) {
                return NextResponse.json({ error: `File "${file.name}" is not a valid image.` }, { status: 400 });
            }

            // Size check: limit to 5MB
            const limit = 5 * 1024 * 1024; // 5MB
            if (file.size > limit) {
                return NextResponse.json({ error: `File "${file.name}" exceeds the maximum 5MB size limit.` }, { status: 400 });
            }

            const url = await uploadFile(file);
            urls.push(url);
        }

        return NextResponse.json({ urls });
    } catch (error: any) {
        console.error("Upload error details:", error);
        return NextResponse.json(
            { error: error.message || "An unexpected error occurred during file upload." },
            { status: 500 }
        );
    }
}
