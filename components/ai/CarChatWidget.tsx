"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare, X, Sparkles } from "lucide-react";
import { CarChatInterface } from "@/components/ai/CarChatInterface";
import { Button } from "@/components/ui/button";

export function CarChatWidget() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    // Hide floating widget on the dedicated /assistant page to avoid duplicate UIs
    if (pathname === "/assistant") {
        return null;
    }

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
            {open && (
                <div className="w-[calc(100vw-2.5rem)] sm:w-[400px] animate-in fade-in slide-in-from-bottom-4 duration-200">
                    <CarChatInterface
                        mode="widget"
                        onCloseWidget={() => setOpen(false)}
                    />
                </div>
            )}

            <Button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="h-13 rounded-full shadow-lg px-5 gap-2 text-sm font-semibold"
                aria-label={open ? "Close AI Car Assistant" : "Open AI Car Assistant"}
            >
                {open ? (
                    <>
                        <X className="h-4 w-4" />
                        Close Chat
                    </>
                ) : (
                    <>
                        <Sparkles className="h-4 w-4" />
                        <MessageSquare className="h-4 w-4" />
                        Ask Car AI
                    </>
                )}
            </Button>
        </div>
    );
}
