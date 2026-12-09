// Server-only Google Gemini REST API client.
// Security: Reads GEMINI_API_KEY strictly from server environment variables
// and transmits it via the `x-goog-api-key` HTTP header (never in query params).

export type GeminiErrorCode =
    | "MISSING_KEY"
    | "AUTH_ERROR"
    | "RATE_LIMITED"
    | "TIMEOUT"
    | "BAD_REQUEST"
    | "EMPTY_RESPONSE"
    | "UPSTREAM_ERROR";

export class GeminiApiError extends Error {
    public readonly code: GeminiErrorCode;
    public readonly statusCode: number;

    constructor(message: string, code: GeminiErrorCode, statusCode: number) {
        super(message);
        this.name = "GeminiApiError";
        this.code = code;
        this.statusCode = statusCode;
    }
}

export interface GeminiContentPart {
    text: string;
}

export interface GeminiMessage {
    role: "user" | "model";
    parts: GeminiContentPart[];
}

export interface GenerateGeminiOptions {
    systemInstruction?: string;
    contents: GeminiMessage[];
    temperature?: number;
    maxOutputTokens?: number;
    responseMimeType?: "text/plain" | "application/json";
    timeoutMs?: number;
    model?: string;
}

const DEFAULT_MODEL = "gemini-2.5-flash";
const DEFAULT_TIMEOUT_MS = 20000;

export function isGeminiConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY?.trim();
    if (!key) return false;
    const lowered = key.toLowerCase();
    if (
        lowered.includes("your-gemini") ||
        lowered.includes("your_gemini") ||
        lowered.includes("placeholder") ||
        lowered === "changeme"
    ) {
        return false;
    }
    return true;
}

function getApiKey(): string {
    if (!isGeminiConfigured()) {
        throw new GeminiApiError(
            "Gemini API key is not configured on the server.",
            "MISSING_KEY",
            503
        );
    }
    return process.env.GEMINI_API_KEY!.trim();
}

export function getGeminiModel(override?: string): string {
    return override?.trim() || process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

export async function generateGeminiContent(
    options: GenerateGeminiOptions
): Promise<string> {
    const apiKey = getApiKey();
    const model = getGeminiModel(options.model);
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
    )}:generateContent`;

    const payload: Record<string, unknown> = {
        contents: options.contents,
        generationConfig: {
            temperature: options.temperature ?? 0.4,
            maxOutputTokens: options.maxOutputTokens ?? 1024,
            ...(options.responseMimeType
                ? { responseMimeType: options.responseMimeType }
                : {}),
        },
    };

    if (options.systemInstruction) {
        payload.systemInstruction = {
            parts: [{ text: options.systemInstruction }],
        };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const res = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey,
            },
            body: JSON.stringify(payload),
            signal: controller.signal,
            cache: "no-store",
        });

        if (!res.ok) {
            let upstreamMessage = `HTTP ${res.status}`;
            try {
                const errJson = await res.json();
                if (errJson?.error?.message) {
                    upstreamMessage = String(errJson.error.message);
                }
            } catch {
                // Ignore JSON parse error on error response
            }

            if (res.status === 401 || res.status === 403) {
                console.error("Gemini API auth error:", res.status);
                throw new GeminiApiError(
                    "AI service authentication failed. Please verify the server GEMINI_API_KEY.",
                    "AUTH_ERROR",
                    502
                );
            }

            if (res.status === 429) {
                console.warn("Gemini API rate limit reached.");
                throw new GeminiApiError(
                    "AI service is currently busy. Please wait a moment and try again.",
                    "RATE_LIMITED",
                    429
                );
            }

            if (res.status === 400) {
                console.error("Gemini API bad request:", upstreamMessage);
                throw new GeminiApiError(
                    "The AI request could not be processed.",
                    "BAD_REQUEST",
                    400
                );
            }

            console.error(`Gemini API upstream error (${res.status}):`, upstreamMessage);
            throw new GeminiApiError(
                "AI service is temporarily unavailable. Please try again shortly.",
                "UPSTREAM_ERROR",
                502
            );
        }

        const data = await res.json();
        const candidate = data?.candidates?.[0];
        const parts = candidate?.content?.parts;

        if (!Array.isArray(parts) || parts.length === 0) {
            const finishReason = candidate?.finishReason || data?.promptFeedback?.blockReason;
            console.warn("Gemini API returned empty candidate:", finishReason);
            throw new GeminiApiError(
                "AI could not generate a response for that request. Please rephrase and try again.",
                "EMPTY_RESPONSE",
                502
            );
        }

        const text = parts
            .map((p: { text?: string }) => (typeof p?.text === "string" ? p.text : ""))
            .join("")
            .trim();

        if (!text) {
            throw new GeminiApiError(
                "AI returned an empty response. Please try again.",
                "EMPTY_RESPONSE",
                502
            );
        }

        return text;
    } catch (error: unknown) {
        if (error instanceof GeminiApiError) {
            throw error;
        }

        if (error instanceof Error && error.name === "AbortError") {
            console.error(`Gemini API request timed out after ${timeoutMs}ms`);
            throw new GeminiApiError(
                "AI service timed out. Please try again.",
                "TIMEOUT",
                504
            );
        }

        console.error("Unexpected Gemini API error:", error);
        throw new GeminiApiError(
            "Unable to reach the AI service right now.",
            "UPSTREAM_ERROR",
            502
        );
    } finally {
        clearTimeout(timeoutId);
    }
}

export function extractJsonFromText(raw: string): string {
    const cleaned = raw
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    return cleaned;
}
