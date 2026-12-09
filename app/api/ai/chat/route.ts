import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { answerCarQuestion, ChatTurn } from "@/lib/ai-service";
import { GeminiApiError } from "@/lib/gemini";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 10;

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as { id?: string } | undefined)?.id ?? null;

        // Rate limit: 20 chat requests per minute per user/IP
        const clientKey = `ai-chat:${getClientIdentifier(req, userId)}`;
        const rateLimit = checkRateLimit(clientKey, 20, 60_000);
        if (!rateLimit.allowed) {
            return NextResponse.json(
                {
                    error: "Too many messages sent. Please wait a moment before asking again.",
                },
                {
                    status: 429,
                    headers: {
                        "Retry-After": String(rateLimit.retryAfterSeconds),
                    },
                }
            );
        }

        let body: unknown;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json(
                { error: "Invalid JSON request body." },
                { status: 400 }
            );
        }

        const payload = body as { message?: unknown; history?: unknown };

        if (typeof payload?.message !== "string") {
            return NextResponse.json(
                { error: "Message is required and must be text." },
                { status: 400 }
            );
        }

        const trimmedMessage = payload.message.trim();
        if (trimmedMessage.length === 0) {
            return NextResponse.json(
                { error: "Message cannot be empty." },
                { status: 400 }
            );
        }

        if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
            return NextResponse.json(
                {
                    error: `Message is too long. Please keep questions under ${MAX_MESSAGE_LENGTH} characters.`,
                },
                { status: 400 }
            );
        }

        const sanitizedHistory: ChatTurn[] = [];
        if (Array.isArray(payload.history)) {
            for (const item of payload.history.slice(-MAX_HISTORY_ITEMS)) {
                if (
                    item &&
                    typeof item === "object" &&
                    ((item as ChatTurn).role === "user" ||
                        (item as ChatTurn).role === "assistant") &&
                    typeof (item as ChatTurn).content === "string"
                ) {
                    const content = (item as ChatTurn).content.trim();
                    if (content) {
                        sanitizedHistory.push({
                            role: (item as ChatTurn).role,
                            content: content.slice(0, MAX_MESSAGE_LENGTH),
                        });
                    }
                }
            }
        }

        const result = await answerCarQuestion({
            message: trimmedMessage,
            history: sanitizedHistory,
        });

        return NextResponse.json(result, {
            status: 200,
            headers: {
                "Cache-Control": "no-store",
                "X-RateLimit-Remaining": String(rateLimit.remaining),
            },
        });
    } catch (error) {
        if (error instanceof GeminiApiError) {
            return NextResponse.json(
                { error: error.message, code: error.code },
                { status: error.statusCode }
            );
        }

        console.error("Car chat API error:", error);
        return NextResponse.json(
            { error: "Unable to process your question right now. Please try again." },
            { status: 500 }
        );
    }
}
