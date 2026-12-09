"use client";

import { useMemo, useState } from "react";
import {
    Sparkles,
    MapPin,
    Car,
    TrendingUp,
    RefreshCw,
    AlertCircle,
    Info,
    ArrowRight,
    CheckCircle2,
    Layers,
    Compass,
    Navigation,
} from "lucide-react";
import { KenyaPlacementMap } from "@/components/admin/KenyaPlacementMap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { KENYA_CENTER } from "@/lib/kenya-hubs";
import type {
    PlacementAnalysisResult,
    PlacementZoneRecommendation,
} from "@/lib/ai-service";

interface PlacementDashboardProps {
    initialData: PlacementAnalysisResult;
}

const REGION_OPTIONS = [
    "All Kenya",
    "Nairobi",
    "Coastal Kenya",
    "Rift Valley",
    "Western Kenya",
    "Laikipia",
];

const SEASON_OPTIONS = [
    "Current Year-Round Operations",
    "Peak Safari Season (July - October)",
    "Festive & Coastal Holiday (December - January)",
    "Corporate & Conference Quarter",
    "Rainy Season (4x4 Focus)",
];

export function PlacementDashboard({ initialData }: PlacementDashboardProps) {
    const [data, setData] = useState<PlacementAnalysisResult>(initialData);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Strategy form inputs
    const [regionFocus, setRegionFocus] = useState("All Kenya");
    const [season, setSeason] = useState("Current Year-Round Operations");
    const [customGoal, setCustomGoal] = useState("");

    // Map controls
    const [showFleet, setShowFleet] = useState(true);
    const [showRecommendations, setShowRecommendations] = useState(true);
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [selectedZoneId, setSelectedZoneId] = useState<string | null>(
        initialData.recommendations[0]?.id ?? null
    );
    const [focusTarget, setFocusTarget] = useState<{
        lat: number;
        lng: number;
        zoom?: number;
    } | null>(null);

    // Quick vehicle relocation state
    const [relocatingZoneId, setRelocatingZoneId] = useState<string | null>(null);
    const [selectedCarIdByZone, setSelectedCarIdByZone] = useState<
        Record<string, string>
    >({});
    const [relocateStatus, setRelocateStatus] = useState<string | null>(null);

    const categories = useMemo(() => {
        const set = new Set(data.fleet.map((c) => c.category));
        return ["ALL", ...Array.from(set).sort()];
    }, [data.fleet]);

    const filteredFleet = useMemo(() => {
        if (categoryFilter === "ALL") return data.fleet;
        return data.fleet.filter((c) => c.category === categoryFilter);
    }, [data.fleet, categoryFilter]);

    const handleRunAnalysis = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError(null);
        setRelocateStatus(null);

        try {
            const res = await fetch("/api/admin/ai/placement", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    regionFocus,
                    season,
                    customGoal: customGoal.trim() || undefined,
                }),
            });

            const json = await res.json();
            if (!res.ok) {
                throw new Error(json?.error || "Failed to generate placement analysis.");
            }

            setData(json);
            if (json.recommendations?.[0]) {
                setSelectedZoneId(json.recommendations[0].id);
            }
        } catch (err: unknown) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to refresh AI placement recommendations."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSelectZone = (zone: PlacementZoneRecommendation) => {
        setSelectedZoneId(zone.id);
        setFocusTarget({
            lat: zone.latitude,
            lng: zone.longitude,
            zoom: 10,
        });
    };

    const handleResetKenyaView = () => {
        setFocusTarget({
            lat: KENYA_CENTER[0],
            lng: KENYA_CENTER[1],
            zoom: 6,
        });
    };

    const handleRelocateCar = async (zone: PlacementZoneRecommendation) => {
        const carId = selectedCarIdByZone[zone.id];
        if (!carId) return;

        setRelocatingZoneId(zone.id);
        setError(null);
        setRelocateStatus(null);

        try {
            const res = await fetch("/api/admin/ai/placement", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    carId,
                    address: `${zone.name}, ${zone.county}, Kenya`,
                    latitude: zone.latitude,
                    longitude: zone.longitude,
                }),
            });

            const json = await res.json();
            if (!res.ok) {
                throw new Error(json?.error || "Failed to relocate vehicle.");
            }

            // Update local fleet coordinates immediately
            setData((prev) => ({
                ...prev,
                fleet: prev.fleet.map((car) =>
                    car.id === carId
                        ? {
                              ...car,
                              address: json.car.address,
                              latitude: json.car.latitude,
                              longitude: json.car.longitude,
                              coordinatesInferred: false,
                          }
                        : car
                ),
            }));

            setRelocateStatus(
                `Relocated ${json.car.make} ${json.car.model} to ${zone.name} (${zone.county}).`
            );
            handleSelectZone(zone);
        } catch (err: unknown) {
            setError(
                err instanceof Error ? err.message : "Failed to relocate vehicle."
            );
        } finally {
            setRelocatingZoneId(null);
        }
    };

    const priorityBadgeStyle = (priority: "HIGH" | "MEDIUM" | "LOW") => {
        if (priority === "HIGH")
            return "bg-red-100 text-red-800 border-red-200";
        if (priority === "MEDIUM")
            return "bg-amber-100 text-amber-800 border-amber-200";
        return "bg-blue-100 text-blue-800 border-blue-200";
    };

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="gap-1">
                            <Sparkles className="h-3 w-3" />
                            {data.source === "gemini"
                                ? "Live Gemini AI"
                                : "Data-Driven Fallback"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                            Updated {new Date(data.generatedAt).toLocaleTimeString()}
                        </span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Kenya Fleet Map & AI Placement Recommendations
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Visualize where your vehicles are stationed across Kenya and discover
                        high-demand rental zones recommended by AI.
                    </p>
                </div>

                <Button
                    type="button"
                    onClick={() => void handleRunAnalysis()}
                    disabled={loading}
                    className="gap-2 shrink-0"
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                    {loading ? "Analyzing Kenya Demand..." : "Refresh AI Analysis"}
                </Button>
            </div>

            {/* Notices / Alerts */}
            {data.notice && (
                <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{data.notice}</span>
                </div>
            )}

            {error && (
                <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                </div>
            )}

            {relocateStatus && (
                <div className="flex items-start gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{relocateStatus}</span>
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Mapped Kenya Fleet
                        </CardTitle>
                        <Car className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.stats.totalFleet}</div>
                        <p className="text-xs text-muted-foreground">
                            {data.stats.availableFleet} available across{" "}
                            {data.stats.activeCounties} county hub(s)
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Top AI Opportunity
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-lg font-bold truncate">
                            {data.recommendations[0]?.name ?? "Nairobi JKIA"}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Demand Score: {data.recommendations[0]?.demandScore ?? 95}/100 (
                            {data.recommendations[0]?.county ?? "Nairobi"})
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Recorded Rentals
                        </CardTitle>
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.stats.totalRentals}</div>
                        <p className="text-xs text-muted-foreground">
                            Top active hub: {data.stats.topHubName}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Fleet Rental Revenue
                        </CardTitle>
                        <Compass className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            KES {data.stats.totalRevenueKes.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {data.recommendations.length} priority zones analyzed
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* AI Strategy Filter Bar */}
            <Card>
                <CardContent className="pt-6">
                    <form
                        onSubmit={(e) => void handleRunAnalysis(e)}
                        className="grid gap-4 md:grid-cols-12 items-end"
                    >
                        <div className="md:col-span-3 space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                                Kenyan Region Focus
                            </label>
                            <select
                                value={regionFocus}
                                onChange={(e) => setRegionFocus(e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                {REGION_OPTIONS.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-3 space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                                Seasonal Demand Context
                            </label>
                            <select
                                value={season}
                                onChange={(e) => setSeason(e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                {SEASON_OPTIONS.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-4 space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                                Custom Strategy Goal (Optional)
                            </label>
                            <Input
                                value={customGoal}
                                onChange={(e) => setCustomGoal(e.target.value)}
                                placeholder="e.g. Maximize 4x4 SUV bookings for safari tourists"
                                maxLength={300}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <Button type="submit" disabled={loading} className="w-full gap-1.5">
                                <Sparkles className="h-4 w-4" />
                                Analyze
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Map + Executive Summary Grid */}
            <div className="grid lg:grid-cols-12 gap-6 items-start">
                {/* Interactive Kenya Map */}
                <div className="lg:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-card border rounded-xl px-4 py-3">
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                            <span className="font-semibold flex items-center gap-1.5">
                                <Layers className="h-3.5 w-3.5" />
                                Map Layers:
                            </span>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={showFleet}
                                    onChange={(e) => setShowFleet(e.target.checked)}
                                />
                                <span>Fleet Cars ({filteredFleet.length})</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={showRecommendations}
                                    onChange={(e) =>
                                        setShowRecommendations(e.target.checked)
                                    }
                                />
                                <span>
                                    AI Placement Zones ({data.recommendations.length})
                                </span>
                            </label>
                        </div>

                        <div className="flex items-center gap-2">
                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
                                aria-label="Filter vehicles by category"
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat === "ALL" ? "All Categories" : cat}
                                    </option>
                                ))}
                            </select>

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 text-xs gap-1"
                                onClick={handleResetKenyaView}
                            >
                                <Navigation className="h-3 w-3" />
                                Full Kenya
                            </Button>
                        </div>
                    </div>

                    <KenyaPlacementMap
                        fleet={filteredFleet}
                        recommendations={data.recommendations}
                        selectedZoneId={selectedZoneId}
                        onSelectZone={handleSelectZone}
                        showFleet={showFleet}
                        showRecommendations={showRecommendations}
                        focusTarget={focusTarget}
                    />

                    {/* Map Legend */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground px-1">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 inline-block" />
                            Available Car
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block" />
                            Rented / Unavailable Car
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-full bg-red-500/30 border border-red-600 inline-block" />
                            High-Demand AI Zone
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-full bg-amber-500/30 border border-amber-600 inline-block" />
                            Medium-Demand AI Zone
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-full bg-blue-500/30 border border-blue-600 inline-block" />
                            Emerging AI Zone
                        </span>
                    </div>
                </div>

                {/* Executive Summary & Rebalance Moves */}
                <div className="lg:col-span-4 space-y-4">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-primary" />
                                AI Strategy Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <p className="text-muted-foreground leading-relaxed">
                                {data.summary}
                            </p>
                            {data.keyInsights.length > 0 && (
                                <div className="space-y-2 pt-2 border-t">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Key Insights
                                    </p>
                                    <ul className="space-y-1.5 text-xs text-foreground">
                                        {data.keyInsights.map((insight, idx) => (
                                            <li key={idx} className="flex gap-2 items-start">
                                                <span className="text-primary font-bold">•</span>
                                                <span>{insight}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {data.rebalanceSuggestions.length > 0 && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">
                                    Suggested Fleet Rebalancing
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {data.rebalanceSuggestions.map((move, idx) => (
                                    <div
                                        key={idx}
                                        className="p-3 rounded-lg bg-muted/40 border text-xs space-y-1.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge variant="outline">
                                                {move.vehicleCategory}
                                            </Badge>
                                            <span className="font-semibold text-emerald-700">
                                                {move.estimatedRevenueLift}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <span className="truncate">{move.fromLocation}</span>
                                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                            <span className="truncate text-primary">
                                                {move.toLocation}
                                            </span>
                                        </div>
                                        <p className="text-muted-foreground leading-snug">
                                            {move.reason}
                                        </p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* Ranked Placement Zone Cards */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold tracking-tight">
                        Recommended Placement Zones in Kenya
                    </h2>
                    <span className="text-xs text-muted-foreground">
                        Click any zone to focus on the map
                    </span>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {data.recommendations.map((zone) => {
                        const isSelected = selectedZoneId === zone.id;

                        return (
                            <div
                                key={zone.id}
                                onClick={() => handleSelectZone(zone)}
                                className={`cursor-pointer rounded-xl border bg-card p-5 space-y-4 transition-all hover:shadow-md ${
                                    isSelected
                                        ? "ring-2 ring-primary border-primary"
                                        : "border-border"
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <h3 className="font-bold text-base leading-snug">
                                            {zone.name}
                                        </h3>
                                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                            <MapPin className="h-3 w-3" />
                                            {zone.county} County ({zone.latitude.toFixed(2)},{" "}
                                            {zone.longitude.toFixed(2)})
                                        </p>
                                    </div>
                                    <span
                                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${priorityBadgeStyle(
                                            zone.priority
                                        )}`}
                                    >
                                        {zone.priority}
                                    </span>
                                </div>

                                {/* Demand Score Bar */}
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">
                                            Rental Demand Score
                                        </span>
                                        <span className="font-bold">
                                            {zone.demandScore}/100
                                        </span>
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${
                                                zone.priority === "HIGH"
                                                    ? "bg-red-600"
                                                    : zone.priority === "MEDIUM"
                                                    ? "bg-amber-500"
                                                    : "bg-blue-600"
                                            }`}
                                            style={{ width: `${zone.demandScore}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Key Metrics */}
                                <div className="grid grid-cols-3 gap-2 text-center bg-muted/40 rounded-lg p-2.5 text-xs">
                                    <div>
                                        <div className="text-muted-foreground text-[10px]">
                                            Current
                                        </div>
                                        <div className="font-bold">
                                            {zone.currentFleetCount}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-muted-foreground text-[10px]">
                                            Suggested
                                        </div>
                                        <div className="font-bold text-primary">
                                            {zone.suggestedVehicleCount}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-muted-foreground text-[10px]">
                                            Est. Rate
                                        </div>
                                        <div className="font-bold">
                                            KES {(zone.expectedDailyRateKes / 1000).toFixed(1)}k
                                        </div>
                                    </div>
                                </div>

                                {/* Categories */}
                                <div className="flex flex-wrap gap-1.5">
                                    {zone.recommendedCategories.map((cat) => (
                                        <Badge
                                            key={cat}
                                            variant="secondary"
                                            className="text-[11px]"
                                        >
                                            {cat}
                                        </Badge>
                                    ))}
                                </div>

                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    {zone.reasoning}
                                </p>

                                {zone.actionItems.length > 0 && (
                                    <ul className="space-y-1 text-xs border-t pt-2.5">
                                        {zone.actionItems.map((action, i) => (
                                            <li
                                                key={i}
                                                className="flex items-start gap-1.5 text-foreground"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                                <span>{action}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {/* Quick Relocate Action */}
                                {data.fleet.length > 0 && (
                                    <div
                                        className="border-t pt-3 space-y-2"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <label className="text-[11px] font-medium text-muted-foreground block">
                                            Assign / Relocate a Fleet Car Here
                                        </label>
                                        <div className="flex gap-2">
                                            <select
                                                value={selectedCarIdByZone[zone.id] || ""}
                                                onChange={(e) =>
                                                    setSelectedCarIdByZone((prev) => ({
                                                        ...prev,
                                                        [zone.id]: e.target.value,
                                                    }))
                                                }
                                                className="flex-1 h-8 rounded-md border border-input bg-background px-2 text-xs min-w-0"
                                            >
                                                <option value="">Select vehicle...</option>
                                                {data.fleet.map((car) => (
                                                    <option key={car.id} value={car.id}>
                                                        {car.make} {car.model} ({car.category})
                                                    </option>
                                                ))}
                                            </select>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="h-8 text-xs shrink-0"
                                                disabled={
                                                    !selectedCarIdByZone[zone.id] ||
                                                    relocatingZoneId === zone.id
                                                }
                                                onClick={() => void handleRelocateCar(zone)}
                                            >
                                                {relocatingZoneId === zone.id
                                                    ? "Moving..."
                                                    : "Move"}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
