"use client";

import { useEffect, useState } from "react";
import { PlusCircle, Calendar, DollarSign, Tag } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

const EXPENSE_CATEGORIES = [
    "supplies",
    "food",
    "maintenance",
    "utilities",
    "rent",
    "salaries",
    "other",
] as const;

type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

type Expense = {
    id: string;
    category: ExpenseCategory;
    description: string | null;
    amount: number;
    expense_date: string;
    created_by: string | null;
    created_at: string;
};

export default function ExpensesPage() {
    const supabase = createClient();

    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        description: "",
        category: "supplies" as ExpenseCategory,
        amount: "",
        expense_date: new Date().toISOString().slice(0, 10),
    });

    const fetchExpenses = async () => {
        setError("");
        const { data, error: fetchError } = await supabase
            .from("expenses")
            .select("*")
            .order("expense_date", { ascending: false });

        if (fetchError) {
            setError(fetchError.message);
            return;
        }

        setExpenses(
            (data ?? []).map((row) => ({
                ...row,
                amount: Number(row.amount),
            }))
        );
    };

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            await fetchExpenses();
            setLoading(false);
        };
        load();
    }, []);

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const handleAdd = async () => {
        if (!form.description || !form.amount) return;

        setSaving(true);
        setError("");

        const {
            data: { user },
        } = await supabase.auth.getUser();

        const { error: insertError } = await supabase.from("expenses").insert({
            category: form.category,
            description: form.description,
            amount: Number(form.amount),
            expense_date: form.expense_date,
            created_by: user?.id ?? null,
        });

        setSaving(false);

        if (insertError) {
            setError(insertError.message);
            return;
        }

        setForm({
            description: "",
            category: "supplies",
            amount: "",
            expense_date: new Date().toISOString().slice(0, 10),
        });
        setShowForm(false);
        await fetchExpenses();
    };

    const formatCategory = (category: string) =>
        category.charAt(0).toUpperCase() + category.slice(1);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Expenses</h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                >
                    <PlusCircle className="h-4 w-4" />
                    Add Expense
                </button>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 p-3 rounded-xl text-sm">
                    {error}
                </div>
            )}

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl">
                <p className="text-sm text-zinc-500">Total expenses</p>
                <p className="text-2xl font-bold text-red-600">${total.toFixed(2)}</p>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl space-y-3">
                    <input
                        placeholder="Description"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <select
                            className="p-2 rounded-lg border dark:bg-zinc-800"
                            value={form.category}
                            onChange={(e) =>
                                setForm({ ...form, category: e.target.value as ExpenseCategory })
                            }
                        >
                            {EXPENSE_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {formatCategory(cat)}
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="Amount"
                            className="p-2 rounded-lg border dark:bg-zinc-800"
                            value={form.amount}
                            onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        />
                    </div>
                    <input
                        type="date"
                        className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                        value={form.expense_date}
                        onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
                    />
                    <button
                        onClick={handleAdd}
                        disabled={saving}
                        className="w-full bg-emerald-600 text-white py-2 rounded-xl hover:bg-emerald-700 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save Expense"}
                    </button>
                </div>
            )}

            {loading ? (
                <p className="text-sm text-zinc-500">Loading expenses...</p>
            ) : expenses.length === 0 ? (
                <p className="text-sm text-zinc-500">No expenses recorded yet.</p>
            ) : (
                <div className="space-y-3">
                    {expenses.map((e) => (
                        <div
                            key={e.id}
                            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4"
                        >
                            <div>
                                <h2 className="font-semibold">{e.description ?? "—"}</h2>
                                <div className="text-sm text-zinc-500 flex items-center gap-2 mt-1">
                                    <Tag className="h-4 w-4" />
                                    {formatCategory(e.category)}
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-red-600 flex items-center gap-1 justify-end">
                                    <DollarSign className="h-4 w-4" />
                                    {e.amount.toFixed(2)}
                                </p>
                                <p className="text-xs text-zinc-500 flex items-center gap-1 justify-end mt-1">
                                    <Calendar className="h-3 w-3" />
                                    {e.expense_date}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
