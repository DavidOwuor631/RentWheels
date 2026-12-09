"use client";

import dynamic from "next/dynamic";
import type { KenyaPlacementMapProps } from "@/components/admin/KenyaPlacementMapInner";

const KenyaPlacementMapInner = dynamic(
    () => import("@/components/admin/KenyaPlacementMapInner"),
    {
        ssr: false,
        loading: () => (
            <div className="h-[520px] w-full rounded-xl border bg-muted/40 animate-pulse flex items-center justify-center text-sm text-muted-foreground">
                Loading interactive Kenya fleet map...
            </div>
        ),
    }
);

export function KenyaPlacementMap(props: KenyaPlacementMapProps) {
    return <KenyaPlacementMapInner {...props} />;
}
