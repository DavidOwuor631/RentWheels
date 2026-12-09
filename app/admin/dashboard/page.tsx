"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RevenueChart } from "@/components/admin/DashboardCharts";
import { RentalTable } from "@/components/admin/RentalTable";
import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch("/api/admin/stats")
            .then(async (res) => {
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data?.error || "Failed to load admin stats");
                }
                return data;
            })
            .then((data) => {
                setStats(data);
                setLoading(false);
            })
            .catch((err) => {
                setError(err instanceof Error ? err.message : "Error loading stats");
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="p-8">Loading Dashboard...</div>;
    if (error || !stats) return <div className="p-8 text-red-600">{error || "Error loading stats."}</div>;

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground">Manage your fleet, revenue, and AI placement strategy.</p>
                </div>
                <Link href="/admin/placements">
                    <Button>Open Kenya AI Placement Map</Button>
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium">Total Revenue</div>
                    <div className="text-2xl font-bold">KES {(stats.totalRevenue ?? 0).toLocaleString()}</div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium">Recent Rentals</div>
                    <div className="text-2xl font-bold">{stats.recentRentals.length}</div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium">Total Cars</div>
                    <div className="text-2xl font-bold">{stats.totalCars}</div>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-4">
                    <RevenueChart data={stats.chartData} />
                </div>
                <div className="col-span-3">
                    <div className="h-full rounded-xl border bg-card p-6 flex flex-col justify-between space-y-4">
                        <div>
                            <h3 className="font-semibold mb-2">AI Fleet Intelligence</h3>
                            <p className="text-sm text-muted-foreground">
                                Use Gemini AI geospatial recommendations to identify high-demand Kenyan cities, airports, and safari corridors for optimal vehicle placement.
                            </p>
                        </div>
                        <Link href="/admin/placements">
                            <Button variant="outline" className="w-full">
                                View Kenya Placement Recommendations
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-bold tracking-tight mb-4">Recent Rentals</h2>
                <RentalTable rentals={stats.recentRentals} />
            </div>
        </div>
    );
}
