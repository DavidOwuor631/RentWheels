"use client";

import { useEffect } from "react";
import {
    MapContainer,
    TileLayer,
    Circle,
    CircleMarker,
    Popup,
    Tooltip,
    useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { KENYA_CENTER } from "@/lib/kenya-hubs";
import type {
    FleetMapVehicle,
    PlacementZoneRecommendation,
} from "@/lib/ai-service";

interface MapControllerProps {
    focusTarget: { lat: number; lng: number; zoom?: number } | null;
}

function MapFlyController({ focusTarget }: MapControllerProps) {
    const map = useMap();

    useEffect(() => {
        if (focusTarget) {
            map.flyTo([focusTarget.lat, focusTarget.lng], focusTarget.zoom ?? 10, {
                duration: 0.9,
            });
        }
    }, [focusTarget, map]);

    return null;
}

export interface KenyaPlacementMapProps {
    fleet: FleetMapVehicle[];
    recommendations: PlacementZoneRecommendation[];
    selectedZoneId: string | null;
    onSelectZone: (zone: PlacementZoneRecommendation) => void;
    showFleet: boolean;
    showRecommendations: boolean;
    focusTarget: { lat: number; lng: number; zoom?: number } | null;
}

function getPriorityColor(priority: "HIGH" | "MEDIUM" | "LOW"): string {
    if (priority === "HIGH") return "#dc2626"; // crimson red
    if (priority === "MEDIUM") return "#d97706"; // amber
    return "#2563eb"; // blue
}

export default function KenyaPlacementMapInner({
    fleet,
    recommendations,
    selectedZoneId,
    onSelectZone,
    showFleet,
    showRecommendations,
    focusTarget,
}: KenyaPlacementMapProps) {
    return (
        <div className="h-[520px] w-full rounded-xl overflow-hidden border border-border relative z-0 shadow-sm">
            <MapContainer
                center={KENYA_CENTER}
                zoom={6}
                minZoom={5}
                maxZoom={15}
                scrollWheelZoom={true}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapFlyController focusTarget={focusTarget} />

                {/* AI Recommended Placement Zones (Demand Hotspots across Kenya) */}
                {showRecommendations &&
                    recommendations.map((zone) => {
                        const color = getPriorityColor(zone.priority);
                        const isSelected = selectedZoneId === zone.id;
                        const radiusMeters = 14000 + zone.demandScore * 240;

                        return (
                            <Circle
                                key={zone.id}
                                center={[zone.latitude, zone.longitude]}
                                radius={radiusMeters}
                                pathOptions={{
                                    color,
                                    fillColor: color,
                                    fillOpacity: isSelected ? 0.35 : 0.18,
                                    weight: isSelected ? 3 : 2,
                                    dashArray: isSelected ? undefined : "6 4",
                                }}
                                eventHandlers={{
                                    click: () => onSelectZone(zone),
                                }}
                            >
                                <Tooltip direction="top" sticky>
                                    <div className="text-xs">
                                        <strong>{zone.name}</strong> ({zone.county}) • Demand{" "}
                                        <strong>{zone.demandScore}/100</strong>
                                    </div>
                                </Tooltip>
                                <Popup>
                                    <div className="space-y-1.5 min-w-[210px] text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                            <strong className="text-sm">{zone.name}</strong>
                                            <span
                                                className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white"
                                                style={{ backgroundColor: color }}
                                            >
                                                {zone.priority}
                                            </span>
                                        </div>
                                        <p className="text-slate-600">{zone.county} County</p>
                                        <div className="grid grid-cols-2 gap-1 pt-1 border-t">
                                            <div>
                                                <span className="text-slate-500">Demand:</span>{" "}
                                                <strong>{zone.demandScore}/100</strong>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Target Rate:</span>{" "}
                                                <strong>
                                                    KES {zone.expectedDailyRateKes.toLocaleString()}
                                                </strong>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Current:</span>{" "}
                                                <strong>{zone.currentFleetCount} cars</strong>
                                            </div>
                                            <div>
                                                <span className="text-slate-500">Suggested:</span>{" "}
                                                <strong>{zone.suggestedVehicleCount} cars</strong>
                                            </div>
                                        </div>
                                        <p className="text-slate-700 pt-1">
                                            <strong>Best Categories:</strong>{" "}
                                            {zone.recommendedCategories.join(", ")}
                                        </p>
                                        <p className="text-slate-600 leading-snug">
                                            {zone.reasoning}
                                        </p>
                                    </div>
                                </Popup>
                            </Circle>
                        );
                    })}

                {/* Current Fleet Vehicles Plotted Across Kenya */}
                {showFleet &&
                    fleet.map((car) => {
                        const markerColor = car.availability ? "#16a34a" : "#f59e0b";

                        return (
                            <CircleMarker
                                key={car.id}
                                center={[car.latitude, car.longitude]}
                                radius={7}
                                pathOptions={{
                                    color: "#ffffff",
                                    weight: 2,
                                    fillColor: markerColor,
                                    fillOpacity: 0.95,
                                }}
                            >
                                <Tooltip direction="top">
                                    <span className="text-xs font-medium">
                                        {car.year} {car.make} {car.model} — KES{" "}
                                        {car.pricePerDay.toLocaleString()}/day
                                    </span>
                                </Tooltip>
                                <Popup>
                                    <div className="space-y-1.5 min-w-[190px] text-xs">
                                        <div className="font-bold text-sm">
                                            {car.year} {car.make} {car.model}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                                                {car.category}
                                            </span>
                                            <span
                                                className={`px-1.5 py-0.5 rounded font-medium ${
                                                    car.availability
                                                        ? "bg-emerald-100 text-emerald-800"
                                                        : "bg-amber-100 text-amber-800"
                                                }`}
                                            >
                                                {car.availability ? "Available" : "Unavailable"}
                                            </span>
                                        </div>
                                        <p className="text-slate-600">{car.address}</p>
                                        <div className="pt-1 border-t space-y-0.5">
                                            <div>
                                                Rate:{" "}
                                                <strong>
                                                    KES {car.pricePerDay.toLocaleString()}/day
                                                </strong>
                                            </div>
                                            <div>
                                                Rentals: <strong>{car.rentalCount}</strong> •
                                                Revenue:{" "}
                                                <strong>
                                                    KES {car.totalRevenue.toLocaleString()}
                                                </strong>
                                            </div>
                                            {car.coordinatesInferred && (
                                                <div className="text-[10px] text-amber-700">
                                                    Estimated hub pin (edit vehicle to set exact GPS)
                                                </div>
                                            )}
                                        </div>
                                        <div className="pt-1">
                                            <Link
                                                href={`/admin/cars/${car.id}/edit`}
                                                className="text-blue-600 underline font-medium"
                                            >
                                                Edit Vehicle Location →
                                            </Link>
                                        </div>
                                    </div>
                                </Popup>
                            </CircleMarker>
                        );
                    })}
            </MapContainer>
        </div>
    );
}
