"use client";

import { useState } from "react";
import { PlusCircle, Calendar, FileText, User } from "lucide-react";

type Invoice = {
    id: string;
    invoiceNo: string;
    parentName: string;
    childName: string;
    amount: number;
    dueDate: string;
    status: "Draft" | "Sent" | "Paid" | "Overdue";
};

export default function InvoicesPage() {
    const [invoices, setInvoices] = useState<Invoice[]>([
        {
            id: "1",
            invoiceNo: "INV-2026-001",
            parentName: "Sarah Johnson",
            childName: "Liam Johnson",
            amount: 850,
            dueDate: "2026-07-15",
            status: "Sent",
        },
        {
            id: "2",
            invoiceNo: "INV-2026-002",
            parentName: "James Smith",
            childName: "Olivia Smith",
            amount: 850,
            dueDate: "2026-07-15",
            status: "Paid",
        },
        {
            id: "3",
            invoiceNo: "INV-2026-003",
            parentName: "Emily Williams",
            childName: "Noah Williams",
            amount: 850,
            dueDate: "2026-06-30",
            status: "Overdue",
        },
    ]);

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        parentName: "",
        childName: "",
        amount: "",
        dueDate: "",
    });

    const handleAdd = () => {
        if (!form.parentName || !form.amount) return;

        const nextNo = `INV-2026-${String(invoices.length + 1).padStart(3, "0")}`;

        setInvoices((prev) => [
            {
                id: Date.now().toString(),
                invoiceNo: nextNo,
                parentName: form.parentName,
                childName: form.childName,
                amount: Number(form.amount),
                dueDate: form.dueDate,
                status: "Draft",
            },
            ...prev,
        ]);

        setForm({ parentName: "", childName: "", amount: "", dueDate: "" });
        setShowForm(false);
    };

    const statusColor = (status: Invoice["status"]) => {
        if (status === "Paid") return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30";
        if (status === "Sent") return "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30";
        if (status === "Overdue") return "text-red-600 bg-red-50 dark:bg-red-950/30";
        return "text-zinc-600 bg-zinc-100 dark:bg-zinc-800";
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Invoices</h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                >
                    <PlusCircle className="h-4 w-4" />
                    Create Invoice
                </button>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-3">
                    <input
                        placeholder="Parent name"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.parentName}
                        onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    />
                    <input
                        placeholder="Child name"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.childName}
                        onChange={(e) => setForm({ ...form, childName: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="number"
                            placeholder="Amount"
                            className="p-2 rounded-lg border dark:bg-zinc-800"
                            value={form.amount}
                            onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        />
                        <input
                            type="date"
                            className="p-2 rounded-lg border dark:bg-zinc-800"
                            value={form.dueDate}
                            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                        />
                    </div>
                    <button
                        onClick={handleAdd}
                        className="w-full bg-emerald-600 text-white py-2 rounded-xl hover:bg-emerald-700"
                    >
                        Save Invoice
                    </button>
                </div>
            )}

            <div className="space-y-3">
                {invoices.map((inv) => (
                    <div
                        key={inv.id}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/30 rounded-xl">
                                <FileText className="h-5 w-5 text-indigo-500" />
                            </div>
                            <div>
                                <p className="font-semibold">{inv.invoiceNo}</p>
                                <div className="text-sm text-zinc-500 flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    {inv.parentName} · {inv.childName}
                                </div>
                            </div>
                        </div>

                        <div className="text-right">
                            <p className="font-bold">${inv.amount.toFixed(2)}</p>
                            <p className="text-xs text-zinc-500 flex items-center gap-1 justify-end mt-1">
                                <Calendar className="h-3 w-3" />
                                Due {inv.dueDate}
                            </p>
                        </div>

                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColor(inv.status)}`}>
                            {inv.status}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
