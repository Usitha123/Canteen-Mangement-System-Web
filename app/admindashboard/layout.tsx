"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
    { name: "Dashboard", href: "/admindashboard" },
    { name: "Activities", href: "/admindashboard/activities" },
    { name: "Attendance", href: "/admindashboard/attendance" },
    { name: "Children", href: "/admindashboard/children" },
    { name: "Classes", href: "/admindashboard/classes" },
    { name: "Expenses", href: "/admindashboard/expenses" },
    { name: "Invoices", href: "/admindashboard/invoices" },
    { name: "Payments", href: "/admindashboard/payments" },
];

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen flex bg-slate-50 dark:bg-zinc-950 font-sans">

            {/* Sidebar (MATCH YOUR STYLE) */}
            <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 p-5 relative overflow-hidden">

                {/* glow background like your dashboard */}
                <div className="absolute top-[-20%] left-[-20%] w-[200px] h-[200px] rounded-full bg-indigo-100/40 dark:bg-indigo-950/10 blur-3xl -z-10" />

                <h1 className="text-xl font-bold mb-6 text-zinc-900 dark:text-zinc-50">
                    Admin Panel
                </h1>

                <nav className="flex flex-col gap-2 text-sm">
                    {navItems.map((item) => {
                        const active = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`px-3 py-2 rounded-lg transition cursor-pointer
                  ${active
                                        ? "bg-indigo-600 text-white"
                                        : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                                    }
                `}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main content */}
            <main className="flex-1 p-6 relative overflow-hidden">

                {/* background blobs like your dashboard */}
                <div className="absolute top-[-20%] right-[-20%] w-[300px] h-[300px] rounded-full bg-pink-100/40 dark:bg-pink-950/10 blur-3xl -z-10" />

                {children}
            </main>
        </div>
    );
}