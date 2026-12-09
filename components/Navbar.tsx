"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";

export function Navbar() {
    const pathname = usePathname();
    const { data: session } = useSession();

    if (pathname?.startsWith("/dashboard") && !pathname.startsWith("/company") && !pathname.startsWith("/admin")) {
        // Hide standard navbar on user dashboard? Actually usually we keep it or have a sidebar. 
        // original code hid it on /dashboard, let's respect that but ensure company/admin have nav or sidebar
        return null;
    }

    const navLinks = [
        { href: "/", label: "Home" },
        { href: "/cars", label: "Browse" },
        { href: "/assistant", label: "AI Assistant" },
    ];

    return (
        <nav className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="text-2xl font-bold tracking-tighter">
                    RentWheels.
                </Link>

                <div className="hidden md:flex items-center gap-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-primary",
                                pathname === link.href ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}

                    {session?.user && (session.user as any).role === 'COMPANY_ADMIN' && (
                        <Link
                            href="/company/dashboard"
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-primary",
                                pathname?.startsWith("/company") ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            Company Dashboard
                        </Link>
                    )}

                    {session?.user && (session.user as any).role === 'ADMIN' && (
                        <Link
                            href="/admin/analytics"
                            className={cn(
                                "text-sm font-medium transition-colors hover:text-primary",
                                pathname?.startsWith("/admin") ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            Admin Portal
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {session ? (
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground hidden md:inline-block">
                                {session.user?.name}
                            </span>
                            <Link
                                href="/api/auth/signout"
                                className="text-sm font-medium text-red-500 hover:text-red-600"
                            >
                                Sign Out
                            </Link>
                            <Link
                                href="/dashboard"
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90"
                            >
                                My Rentals
                            </Link>
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/signup"
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
