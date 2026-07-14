import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";

// S3 Client configuration initialized lazily when needed
let s3Client: S3Client | null = null;

function getS3Client() {
    if (s3Client) return s3Client;

    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const region = process.env.AWS_REGION || "us-east-1";
    const endpoint = process.env.AWS_S3_ENDPOINT;

    if (!accessKeyId || !secretAccessKey) {
        throw new Error("AWS credentials missing. Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.");
    }

    s3Client = new S3Client({
        region,
        credentials: {
            accessKeyId,
            secretAccessKey,
        },
        endpoint: endpoint || undefined,
        // forcePathStyle is required for S3-compatible services like MinIO or LocalStack
        forcePathStyle: !!endpoint,
    });

    return s3Client;
}

/**
 * Uploads a file to the configured storage provider (S3 or local filesystem).
 * @param file The File object from the request's FormData
 * @returns The public URL of the uploaded file
 */
export async function uploadFile(file: File): Promise<string> {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize and generate unique filename
    const fileExtension = path.extname(file.name);
    const sanitizedBase = path.basename(file.name, fileExtension)
        .replace(/[^a-zA-Z0-9]/g, "-")
        .toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const fileName = `${sanitizedBase}-${uniqueSuffix}${fileExtension || ".jpg"}`;

    const provider = process.env.STORAGE_PROVIDER || "local";

    if (provider === "s3") {
        const bucketName = process.env.AWS_S3_BUCKET;
        if (!bucketName) {
            throw new Error("AWS_S3_BUCKET environment variable is missing.");
        }

        const client = getS3Client();

        await client.send(
            new PutObjectCommand({
                Bucket: bucketName,
                Key: fileName,
                Body: buffer,
                ContentType: file.type,
            })
        );

        // Generate the public URL
        const publicUrlPrefix = process.env.AWS_S3_PUBLIC_URL;
        if (publicUrlPrefix) {
            // Trim trailing slash from prefix if exists
            const cleanPrefix = publicUrlPrefix.endsWith("/") ? publicUrlPrefix.slice(0, -1) : publicUrlPrefix;
            return `${cleanPrefix}/${fileName}`;
        }

        const endpoint = process.env.AWS_S3_ENDPOINT;
        if (endpoint) {
            // Trim trailing slash from endpoint
            const cleanEndpoint = endpoint.endsWith("/") ? endpoint.slice(0, -1) : endpoint;
            return `${cleanEndpoint}/${bucketName}/${fileName}`;
        }

        const region = process.env.AWS_REGION || "us-east-1";
        return `https://${bucketName}.s3.${region}.amazonaws.com/${fileName}`;
    } else {
        // Local fallback (development and testing)
        const uploadDir = path.join(process.cwd(), "public", "uploads");

        // Ensure directory exists
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filePath = path.join(uploadDir, fileName);
        await fs.promises.writeFile(filePath, buffer);

        // Return relative public path in Next.js public directory
        return `/uploads/${fileName}`;
    }
}
