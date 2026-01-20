"use client";

import { useEffect, useState } from "react";
import { RevenueChart } from "@/components/admin/DashboardCharts";
import { RentalTable } from "@/components/admin/RentalTable";

export default function AdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/admin/stats")
            .then(res => res.json())
            .then(data => {
                setStats(data);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="p-8">Loading Dashboard...</div>;
    if (!stats) return <div className="p-8">Error loading stats.</div>;

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage your fleet and rentals.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium">Total Revenue</div>
                    <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div className="text-sm font-medium">Active Rentals</div>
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
                    {/* Placeholder for Recent Activity or Notifications */}
                    <div className="h-full rounded-xl border bg-card p-6">
                        <h3 className="font-semibold mb-4">Implementation Notes</h3>
                        <ul className="text-sm text-muted-foreground space-y-2 list-disc pl-4">
                            <li>User Auth is mocked for Admin role in backend.</li>
                            <li>Charts use mocked monthly data.</li>
                            <li>Real-time rental status updates enabled.</li>
                        </ul>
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
