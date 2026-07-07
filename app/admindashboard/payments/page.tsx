"use client";

import { useState } from "react";
import { PlusCircle, Calendar, CreditCard, CheckCircle2 } from "lucide-react";

type Payment = {
    id: string;
    parentName: string;
    invoiceNo: string;
    amount: number;
    method: string;
    date: string;
    status: "Completed" | "Pending" | "Failed";
};

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([
        {
            id: "1",
            parentName: "James Smith",
            invoiceNo: "INV-2026-002",
            amount: 850,
            method: "Bank Transfer",
            date: "2026-07-02",
            status: "Completed",
        },
        {
            id: "2",
            parentName: "Sarah Johnson",
            invoiceNo: "INV-2026-001",
            amount: 850,
            method: "Credit Card",
            date: "2026-07-05",
            status: "Pending",
        },
        {
            id: "3",
            parentName: "Emily Williams",
            invoiceNo: "INV-2026-003",
            amount: 850,
            method: "Cash",
            date: "2026-07-04",
            status: "Failed",
        },
    ]);

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        parentName: "",
        invoiceNo: "",
        amount: "",
        method: "",
        date: "",
    });

    const totalReceived = payments
        .filter((p) => p.status === "Completed")
        .reduce((sum, p) => sum + p.amount, 0);

    const handleAdd = () => {
        if (!form.parentName || !form.amount) return;

        setPayments((prev) => [
            {
                id: Date.now().toString(),
                parentName: form.parentName,
                invoiceNo: form.invoiceNo,
                amount: Number(form.amount),
                method: form.method,
                date: form.date,
                status: "Pending",
            },
            ...prev,
        ]);

        setForm({ parentName: "", invoiceNo: "", amount: "", method: "", date: "" });
        setShowForm(false);
    };

    const statusColor = (status: Payment["status"]) => {
        if (status === "Completed") return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30";
        if (status === "Pending") return "text-amber-600 bg-amber-50 dark:bg-amber-950/30";
        return "text-red-600 bg-red-50 dark:bg-red-950/30";
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Payments</h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                >
                    <PlusCircle className="h-4 w-4" />
                    Record Payment
                </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl">
                <p className="text-sm text-zinc-500">Total received</p>
                <p className="text-2xl font-bold text-emerald-600">${totalReceived.toFixed(2)}</p>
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
                        placeholder="Invoice number"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.invoiceNo}
                        onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })}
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
                            placeholder="Method"
                            className="p-2 rounded-lg border dark:bg-zinc-800"
                            value={form.method}
                            onChange={(e) => setForm({ ...form, method: e.target.value })}
                        />
                    </div>
                    <input
                        type="date"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.date}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                    />
                    <button
                        onClick={handleAdd}
                        className="w-full bg-emerald-600 text-white py-2 rounded-xl hover:bg-emerald-700"
                    >
                        Save Payment
                    </button>
                </div>
            )}

            <div className="space-y-3">
                {payments.map((p) => (
                    <div
                        key={p.id}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl">
                                <CreditCard className="h-5 w-5 text-emerald-500" />
                            </div>
                            <div>
                                <p className="font-semibold">{p.parentName}</p>
                                <p className="text-sm text-zinc-500">{p.invoiceNo} · {p.method}</p>
                            </div>
                        </div>

                        <div className="text-right">
                            <p className="font-bold">${p.amount.toFixed(2)}</p>
                            <p className="text-xs text-zinc-500 flex items-center gap-1 justify-end mt-1">
                                <Calendar className="h-3 w-3" />
                                {p.date}
                            </p>
                        </div>

                        <span className={`text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 ${statusColor(p.status)}`}>
                            {p.status === "Completed" && <CheckCircle2 className="h-3 w-3" />}
                            {p.status}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
