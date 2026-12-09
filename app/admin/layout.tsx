import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession(authOptions);

    // 1. Check Authentication
    if (!session) {
        redirect("/login?callbackUrl=/admin");
    }

    // 2. Check Authorization (Admin Role)
    if ((session.user as any).role !== "ADMIN") {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                <h1 className="text-4xl font-bold text-red-600">Access Denied</h1>
                <p className="text-muted-foreground text-lg">You do not have permission to view this page.</p>
                <Link href="/">
                    <Button>Return to Home</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/10">
            <header className="bg-card border-b sticky top-0 z-10">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <Link href="/admin" className="text-xl font-bold">
                            RentWheels <span className="text-primary text-sm px-2 py-0.5 bg-primary/10 rounded-full">Admin</span>
                        </Link>
                        <nav className="hidden md:flex gap-4 text-sm font-medium">
                            <Link href="/admin" className="hover:text-primary">Fleet</Link>
                            <Link href="/admin/placements" className="hover:text-primary">AI Placement Map</Link>
                            <Link href="/admin/analytics" className="hover:text-primary">Analytics</Link>
                            <Link href="/admin/cars/new" className="hover:text-primary">Add Vehicle</Link>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">Admin: {session.user?.name}</span>
                        <Link href="/">
                            <Button variant="outline" size="sm">Exit Admin</Button>
                        </Link>
                    </div>
                </div>
            </header>
            <main className="container mx-auto px-4 py-8">
                {children}
            </main>
        </div>
    );
}
