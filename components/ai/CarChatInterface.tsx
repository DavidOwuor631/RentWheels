"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    Bot,
    Send,
    Sparkles,
    Trash2,
    User,
    AlertCircle,
    RefreshCw,
    Car as CarIcon,
    MapPin,
    Fuel,
    Users,
    ArrowUpRight,
    Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PublicCarSummary } from "@/lib/ai-service";

interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    matchedCars?: PublicCarSummary[];
    source?: "gemini" | "fallback";
    notice?: string;
    timestamp: string;
}

const SUGGESTED_QUESTIONS = [
    "Which SUV is best for a Maasai Mara safari trip?",
    "Show me affordable automatic cars under KES 6,000/day",
    "What 7-seater vehicles are currently available?",
    "Compare Toyota Land Cruiser Prado vs Subaru Forester",
    "Which fuel-efficient car do you recommend for Nairobi city driving?",
];

const INITIAL_MESSAGE: ChatMessage = {
    id: "welcome",
    role: "assistant",
    content:
        "Hello! I'm **RentWheels AI**, your Kenya car rental assistant.\n\nAsk me anything about our live fleet — pricing in KES, availability, vehicle specs, safari/upcountry recommendations, or general car rental advice.",
    timestamp: "",
};

function renderFormattedText(text: string) {
    const lines = text.split("\n");
    return lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) {
            return <div key={lineIdx} className="h-2" />;
        }

        const isBullet = /^([•\-*]|\d+\.)\s+/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^([•\-*]|\d+\.)\s+/, "") : line;

        const parts = content.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
            if (part.startsWith("**") && part.endsWith("**")) {
                return (
                    <strong key={i} className="font-semibold">
                        {part.slice(2, -2)}
                    </strong>
                );
            }
            if (part.startsWith("*") && part.endsWith("*")) {
                return (
                    <em key={i} className="italic">
                        {part.slice(1, -1)}
                    </em>
                );
            }
            return <span key={i}>{part}</span>;
        });

        if (isBullet) {
            return (
                <div key={lineIdx} className="flex gap-2 items-start pl-1">
                    <span className="text-primary font-bold leading-relaxed">•</span>
                    <span className="leading-relaxed">{parts}</span>
                </div>
            );
        }

        return (
            <p key={lineIdx} className="leading-relaxed">
                {parts}
            </p>
        );
    });
}

interface CarChatInterfaceProps {
    mode?: "page" | "widget";
    onCloseWidget?: () => void;
}

export function CarChatInterface({ mode = "page" }: CarChatInterfaceProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastFailedInput, setLastFailedInput] = useState<string | null>(null);
    const bottomRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    const sendMessage = async (textOverride?: string) => {
        const text = (textOverride ?? input).trim();
        if (!text || loading) return;

        setError(null);
        setLastFailedInput(null);

        const userMsg: ChatMessage = {
            id: `user-${Date.now()}`,
            role: "user",
            content: text,
            timestamp: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
        };

        const historyPayload = messages
            .filter((m) => m.id !== "welcome")
            .slice(-10)
            .map((m) => ({ role: m.role, content: m.content }));

        setMessages((prev) => [...prev, userMsg]);
        if (!textOverride) setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/ai/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: text,
                    history: historyPayload,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.error || "Failed to get a response from AI.");
            }

            const aiMsg: ChatMessage = {
                id: `ai-${Date.now()}`,
                role: "assistant",
                content: data.reply || "Sorry, I couldn't generate a response.",
                matchedCars: Array.isArray(data.matchedCars) ? data.matchedCars : [],
                source: data.source,
                notice: data.notice,
                timestamp: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            };

            setMessages((prev) => [...prev, aiMsg]);
        } catch (err: unknown) {
            const msg =
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again.";
            setError(msg);
            setLastFailedInput(text);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setMessages([INITIAL_MESSAGE]);
        setError(null);
        setLastFailedInput(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void sendMessage();
        }
    };

    const isWidget = mode === "widget";

    return (
        <div
            className={cn(
                "flex flex-col bg-background border border-border overflow-hidden",
                isWidget
                    ? "h-[540px] w-full rounded-2xl shadow-2xl"
                    : "h-[680px] w-full rounded-2xl shadow-sm"
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b bg-primary text-primary-foreground">
                <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center">
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-sm leading-tight">
                            RentWheels AI Concierge
                        </h2>
                        <p className="text-xs text-primary-foreground/75">
                            Live fleet inventory & Kenya rental advisor
                        </p>
                    </div>
                </div>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10 h-8 px-2"
                    title="Clear conversation"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/15">
                {messages.map((msg) => {
                    const isUser = msg.role === "user";
                    return (
                        <div
                            key={msg.id}
                            className={cn(
                                "flex gap-2.5",
                                isUser ? "justify-end" : "justify-start"
                            )}
                        >
                            {!isUser && (
                                <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5">
                                    <Bot className="h-4 w-4" />
                                </div>
                            )}

                            <div
                                className={cn(
                                    "max-w-[85%] space-y-2",
                                    isUser ? "items-end" : "items-start"
                                )}
                            >
                                <div
                                    className={cn(
                                        "rounded-2xl px-4 py-2.5 text-sm shadow-xs",
                                        isUser
                                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                                            : "bg-card border border-border text-foreground rounded-tl-sm"
                                    )}
                                >
                                    <div className="space-y-1">
                                        {renderFormattedText(msg.content)}
                                    </div>
                                </div>

                                {msg.notice && (
                                    <div className="flex items-start gap-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                                        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                        <span>{msg.notice}</span>
                                    </div>
                                )}

                                {/* Matched Fleet Cards */}
                                {msg.matchedCars && msg.matchedCars.length > 0 && (
                                    <div className="grid grid-cols-1 gap-2 pt-1">
                                        {msg.matchedCars.map((car) => (
                                            <Link
                                                key={car.id}
                                                href={`/cars/${car.id}`}
                                                className="group flex items-center gap-3 p-2.5 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-sm transition-all"
                                            >
                                                <div className="h-16 w-24 rounded-lg bg-muted overflow-hidden shrink-0">
                                                    {car.image ? (
                                                        <img
                                                            src={car.image}
                                                            alt={`${car.make} ${car.model}`}
                                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                                                        />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                                                            <CarIcon className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="font-semibold text-sm truncate group-hover:text-primary">
                                                            {car.year} {car.make} {car.model}
                                                        </p>
                                                        <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                                        <span className="font-semibold text-foreground">
                                                            KES {car.pricePerDay.toLocaleString()}/day
                                                        </span>
                                                        <span className="inline-flex items-center gap-0.5">
                                                            <Users className="h-3 w-3" /> {car.seats}
                                                        </span>
                                                        <span className="inline-flex items-center gap-0.5">
                                                            <Fuel className="h-3 w-3" /> {car.fuelType}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2 mt-1">
                                                        <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1 truncate">
                                                            <MapPin className="h-3 w-3 shrink-0" />
                                                            {car.address || "Nairobi, Kenya"}
                                                        </span>
                                                        <Badge
                                                            variant={
                                                                car.availability
                                                                    ? "secondary"
                                                                    : "outline"
                                                            }
                                                            className={cn(
                                                                "text-[10px] px-1.5 py-0",
                                                                car.availability
                                                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                    : "text-muted-foreground"
                                                            )}
                                                        >
                                                            {car.availability
                                                                ? "Available"
                                                                : "Booked"}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                )}

                                {msg.timestamp && (
                                    <p
                                        className={cn(
                                            "text-[10px] text-muted-foreground px-1",
                                            isUser ? "text-right" : "text-left"
                                        )}
                                    >
                                        {msg.timestamp}
                                        {!isUser && msg.source === "gemini" && " • Gemini AI"}
                                    </p>
                                )}
                            </div>

                            {isUser && (
                                <div className="h-7 w-7 rounded-full bg-muted border flex items-center justify-center shrink-0 mt-0.5">
                                    <User className="h-4 w-4 text-muted-foreground" />
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Suggested quick prompts on fresh conversation */}
                {messages.length === 1 && !loading && (
                    <div className="pt-2 space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">
                            Try asking:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {SUGGESTED_QUESTIONS.slice(0, isWidget ? 3 : 5).map((q) => (
                                <button
                                    key={q}
                                    type="button"
                                    onClick={() => void sendMessage(q)}
                                    className="text-xs text-left px-3 py-1.5 rounded-full bg-card border border-border hover:border-primary hover:bg-muted/50 transition-colors"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {loading && (
                    <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                            <Bot className="h-4 w-4" />
                        </div>
                        <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.3s]" />
                            <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.15s]" />
                            <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce" />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                        <div className="flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                        {lastFailedInput && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs border-red-300 text-red-700 hover:bg-red-100 shrink-0"
                                onClick={() => void sendMessage(lastFailedInput)}
                            >
                                <RefreshCw className="h-3 w-3 mr-1" />
                                Retry
                            </Button>
                        )}
                    </div>
                )}

                <div ref={bottomRef} />
            </div>

            {/* Composer */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    void sendMessage();
                }}
                className="p-3 border-t bg-background space-y-1.5"
            >
                <div className="flex items-end gap-2">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value.slice(0, 1000))}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask about available cars, prices in KES, safari SUVs..."
                        rows={1}
                        disabled={loading}
                        className="flex-1 resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring max-h-28"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={loading || !input.trim()}
                        className="h-10 w-10 rounded-xl shrink-0"
                        aria-label="Send message"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground px-1">
                    <span>Press Enter to send • Shift+Enter for new line</span>
                    <span>{input.length}/1000</span>
                </div>
            </form>
        </div>
    );
}
