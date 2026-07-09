"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShoppingCart, Search, Clock, CheckCircle2, XCircle, AlertCircle,
  Utensils, BadgeCheck, Loader2, Trash2, X, Plus,
} from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { createClient } from "@/utils/supabase/client";

// ── Matches the `order_status` enum exactly ──
type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";

interface OrderItemRow {
  id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  menu_item: { name: string } | null;
}

interface OrderRow {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_status: string;
  payment_method: string | null;
  total_amount: number;
  notes: string | null;
  created_at: string;
  customer: { full_name: string | null } | null;
  canteen: { name: string } | null;
  order_items: OrderItemRow[];
}

interface CanteenOption {
  id: string;
  name: string;
}

interface CustomerOption {
  id: string;
  full_name: string | null;
}

const supabase = createClient();

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};

const PAYMENT_LABEL: Record<string, string> = {
  paid: "Paid",
  unpaid: "Unpaid",
  refunded: "Refunded",
};

const PAYMENT_STYLES: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400",
  unpaid: "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400",
  refunded: "bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400",
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  online: "Online",
};

const STATUS_META: Record<OrderStatus, { icon: React.ReactNode; badge: string }> = {
  pending: { icon: <Clock size={14} className="text-amber-500" />, badge: "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400" },
  confirmed: { icon: <BadgeCheck size={14} className="text-indigo-500" />, badge: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400" },
  preparing: { icon: <Utensils size={14} className="text-blue-500" />, badge: "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400" },
  ready: { icon: <AlertCircle size={14} className="text-green-500" />, badge: "bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400" },
  completed: { icon: <CheckCircle2 size={14} className="text-slate-400" />, badge: "bg-slate-50 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400" },
  cancelled: { icon: <XCircle size={14} className="text-red-500" />, badge: "bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400" },
};

const DROPDOWN_STATUSES: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "completed"];

const TABS: Array<"All" | OrderStatus> = ["All", "pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

// ── Sample orders for when the database is empty ──
const FALLBACK_ORDERS: OrderRow[] = [
  {
    id: "sample-1", order_number: "ORD-001", status: "pending", payment_status: "unpaid", payment_method: null,
    total_amount: 1050, notes: null,
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Kasun Perera" },
    canteen: { name: "Main Cafeteria" },
    order_items: [
      { id: "si-1", quantity: 2, unit_price: 450, subtotal: 900, menu_item: { name: "Chicken Fried Rice" } },
      { id: "si-2", quantity: 1, unit_price: 150, subtotal: 150, menu_item: { name: "Iced Milo" } },
    ],
  },
  {
    id: "sample-2", order_number: "ORD-002", status: "confirmed", payment_status: "unpaid", payment_method: null,
    total_amount: 550, notes: null,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Amal Silva" },
    canteen: { name: "Engineering Faculty Canteen" },
    order_items: [
      { id: "si-3", quantity: 1, unit_price: 550, subtotal: 550, menu_item: { name: "Chicken Kottu" } },
    ],
  },
  {
    id: "sample-3", order_number: "ORD-003", status: "preparing", payment_status: "paid", payment_method: "cash",
    total_amount: 240, notes: null,
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Priyantha Kumara" },
    canteen: { name: "Main Cafeteria" },
    order_items: [
      { id: "si-4", quantity: 3, unit_price: 80, subtotal: 240, menu_item: { name: "Fish Bun" } },
    ],
  },
  {
    id: "sample-4", order_number: "ORD-004", status: "ready", payment_status: "paid", payment_method: "card",
    total_amount: 480, notes: null,
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Nimal Fernando" },
    canteen: { name: "Science Cafeteria" },
    order_items: [
      { id: "si-5", quantity: 4, unit_price: 120, subtotal: 480, menu_item: { name: "Egg Hoppers" } },
    ],
  },
  {
    id: "sample-5", order_number: "ORD-005", status: "completed", payment_status: "paid", payment_method: "card",
    total_amount: 610, notes: "Extra spicy please",
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Sanduni Jayasekara" },
    canteen: { name: "Main Cafeteria" },
    order_items: [
      { id: "si-6", quantity: 1, unit_price: 450, subtotal: 450, menu_item: { name: "Chicken Fried Rice" } },
      { id: "si-7", quantity: 2, unit_price: 80, subtotal: 160, menu_item: { name: "Fish Bun" } },
    ],
  },
  {
    id: "sample-6", order_number: "ORD-006", status: "cancelled", payment_status: "unpaid", payment_method: null,
    total_amount: 1100, notes: null,
    created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Ruwan Silva" },
    canteen: { name: "Engineering Faculty Canteen" },
    order_items: [
      { id: "si-8", quantity: 2, unit_price: 550, subtotal: 1100, menu_item: { name: "Chicken Kottu" } },
    ],
  },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>(FALLBACK_ORDERS);
  const [canteensList, setCanteensList] = useState<CanteenOption[]>([]);
  const [customersList, setCustomersList] = useState<CustomerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"All" | OrderStatus>("All");
  const [canteenFilter, setCanteenFilter] = useState<string>("All");

  const canteenNames = Array.from(new Set(orders.map((o) => o.canteen?.name).filter(Boolean))) as string[];

  // ── Create modal state ──
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createCanteenId, setCreateCanteenId] = useState("");
  const [createUserId, setCreateUserId] = useState("");
  const [createNotes, setCreateNotes] = useState("");
  const [createPaymentMethod, setCreatePaymentMethod] = useState("");
  const [createSaving, setCreateSaving] = useState(false);

  // ── Confirmation states ──
  const [confirmTarget, setConfirmTarget] = useState<OrderRow | null>(null);
  const [itemsModalTarget, setItemsModalTarget] = useState<OrderRow | null>(null);
  const [statusChangeTarget, setStatusChangeTarget] = useState<{ order: OrderRow; status: OrderStatus } | null>(null);

  // ── Data fetching ──
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("orders")
      .select(
        `id, order_number, status, payment_status, payment_method, total_amount, notes, created_at,
         customer:profiles!orders_user_id_fkey(full_name),
         canteen:canteens(name),
         order_items(id, quantity, unit_price, subtotal, menu_item:menu_items(name))`
      )
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setOrders((data as unknown as OrderRow[])?.length ? (data as unknown as OrderRow[]) : FALLBACK_ORDERS);
    }
    setLoading(false);
  }, []);

  const fetchReferenceData = useCallback(async () => {
    // Fetch canteens
    const { data: canteens } = await supabase
      .from("canteens")
      .select("id, name")
      .order("name", { ascending: true });
    if (canteens) setCanteensList(canteens as CanteenOption[]);

    // Fetch customer profiles
    const { data: customers } = await supabase
      .from("profiles")
      .select("id, full_name")
      .order("full_name", { ascending: true });
    if (customers) setCustomersList(customers as CustomerOption[]);
  }, []);

  useEffect(() => {
    fetchOrders();
    fetchReferenceData();
  }, [fetchOrders, fetchReferenceData]);

  // ── CREATE ──
  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createCanteenId || !createUserId) return;

    setCreateSaving(true);
    setError(null);

    const payload: Record<string, any> = {
      user_id: createUserId,
      canteen_id: createCanteenId,
      status: "pending",
      payment_status: "unpaid",
      total_amount: 0,
    };
    if (createNotes.trim()) payload.notes = createNotes.trim();
    if (createPaymentMethod) payload.payment_method = createPaymentMethod;

    const { data, error } = await supabase.from("orders").insert(payload).select();

    if (error) {
      setError(error.message);
      setCreateSaving(false);
      return;
    }

    setCreateSaving(false);
    setCreateModalOpen(false);
    setCreateCanteenId("");
    setCreateUserId("");
    setCreateNotes("");
    setCreatePaymentMethod("");

    fetchOrders();
  };

  // ── UPDATE (Status) ──
  const updateStatus = async (order: OrderRow, newStatus: OrderStatus) => {
    setUpdatingId(order.id);

    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", order.id);

    if (error) {
      setError(error.message);
      setUpdatingId(null);
      return;
    }

    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o)));
    setUpdatingId(null);
  };

  const confirmStatusChange = () => {
    if (statusChangeTarget) {
      updateStatus(statusChangeTarget.order, statusChangeTarget.status);
      setStatusChangeTarget(null);
    }
  };

  // ── DELETE ──
  const confirmDelete = async () => {
    if (!confirmTarget) return;
    const order = confirmTarget;
    setDeletingId(order.id);

    const { data, error } = await supabase.from("orders").delete().eq("id", order.id).select();

    if (error) {
      setError(error.message);
      setDeletingId(null);
      setConfirmTarget(null);
      return;
    }

    if (!data || data.length === 0) {
      setError("Delete blocked: only admins can delete orders (RLS policy).");
      setDeletingId(null);
      setConfirmTarget(null);
      return;
    }

    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    setDeletingId(null);
    setConfirmTarget(null);
  };

  const cancelDelete = () => setConfirmTarget(null);

  // ── Filtering ──
  const filtered = orders.filter((o) => {
    const haystack = [o.order_number, o.customer?.full_name ?? "", o.canteen?.name ?? ""].join(" ").toLowerCase();
    const matchSearch = search === "" || haystack.includes(search.toLowerCase());
    const matchTab = tab === "All" || o.status === tab;
    const matchCanteen = canteenFilter === "All" || o.canteen?.name === canteenFilter;
    return matchSearch && matchTab && matchCanteen;
  });

  const count = (t: typeof tab) => orders.filter((o) => t === "All" || o.status === t).length;

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-zinc-50 tracking-tight">Orders</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Track and dispatch food orders across campus in real-time.</p>
        </div>
        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <button
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-md shadow-green-500/20 transition-all cursor-pointer"
          >
            <Plus size={16} /> Create Order
          </button>
          <div className="flex items-center gap-2 bg-green-50 dark:bg-emerald-950/20 border border-green-100 dark:border-emerald-900/30 px-3 py-1.5 rounded-full shadow-sm">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
            <span className="text-xs font-bold text-green-700 dark:text-emerald-400">Live</span>
          </div>
        </div>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={16} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="cursor-pointer">
            <XCircle size={16} />
          </button>
        </div>
      )}

      {/* ── Tab bar ── */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
        {/* tabs */}
        <div className="flex overflow-x-auto border-b border-slate-100 dark:border-zinc-800">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`relative flex-shrink-0 px-4 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${tab === t ? "text-green-600 dark:text-emerald-400" : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"}`}
            >
              {t === "All" ? "All" : STATUS_LABEL[t]}
              <span className={`ml-1.5 text-xs font-bold px-1.5 py-0.5 rounded-full ${tab === t ? "bg-green-100 text-green-700 dark:bg-emerald-950 dark:text-emerald-400" : "bg-slate-100 dark:bg-zinc-800 text-slate-500"}`}>
                {count(t)}
              </span>
              {tab === t && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-green-500 dark:bg-emerald-400 rounded-full" />}
            </button>
          ))}
        </div>
        {/* search + canteen filter */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-0">
          <div className="flex flex-1 items-center gap-2 px-4 py-3 border-b sm:border-b-0 border-slate-100 dark:border-zinc-800">
            <Search size={16} className="shrink-0 text-slate-400 dark:text-zinc-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order number, customer, or canteen…"
              className="w-full bg-transparent text-sm text-slate-800 dark:text-zinc-200 outline-none placeholder-slate-400 dark:placeholder-zinc-500" />
            {search && (
              <button onClick={() => setSearch("")} title="Clear search"
                className="shrink-0 p-1 rounded-lg text-slate-400 dark:text-zinc-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 px-4 py-3 border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-zinc-800">
            <select value={canteenFilter} onChange={(e) => setCanteenFilter(e.target.value)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 outline-none cursor-pointer hover:border-slate-300 dark:hover:border-zinc-600 transition-colors"
            >
              <option value="All">All Canteens</option>
              {canteenNames.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Order Cards ── */}
        {loading ? (
          <div className="py-14 flex flex-col items-center gap-2 text-slate-400 dark:text-zinc-600">
            <Loader2 size={28} className="animate-spin" />
            <p className="text-sm">Loading orders…</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {filtered.length === 0 ? (
              <div className="py-12 text-center text-slate-400 dark:text-zinc-500">
                <ShoppingCart size={32} className="mx-auto mb-2 text-slate-300 dark:text-zinc-700" />
                No orders match the current criteria.
              </div>
            ) : filtered.map((o) => (
              <div key={o.id} className="p-5 hover:bg-slate-50/60 dark:hover:bg-zinc-800/30 transition-colors">
                <div className="flex flex-col md:flex-row md:items-start gap-4">

                  {/* Icon + meta */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-50 dark:bg-zinc-800 flex items-center justify-center mt-0.5">
                      <ShoppingCart size={18} className="text-green-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-slate-800 dark:text-zinc-100 text-sm">{o.order_number}</span>
                        <span className="text-xs text-slate-400 dark:text-zinc-500">
                          {new Date(o.created_at).toLocaleDateString([], { month: "short", day: "numeric" })} · {new Date(o.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_META[o.status].badge}`}>
                          {STATUS_META[o.status].icon} {STATUS_LABEL[o.status]}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${PAYMENT_STYLES[o.payment_status] ?? "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400"}`}>
                          {PAYMENT_LABEL[o.payment_status] ?? o.payment_status}
                        </span>
                        {o.payment_method && (
                          <span className="text-xs text-slate-400 dark:text-zinc-500 px-1.5 py-0.5 rounded-full border border-slate-200 dark:border-zinc-700">
                            {PAYMENT_METHOD_LABEL[o.payment_method] ?? o.payment_method}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        <span className="font-semibold text-slate-700 dark:text-zinc-300">{o.customer?.full_name ?? "Unknown customer"}</span> · {o.canteen?.name ?? "Unknown canteen"}
                      </p>
                      {o.notes && (
                        <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5 italic line-clamp-1 max-w-md">
                          Note: {o.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Items button */}
                  <div className="md:w-28 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 dark:border-zinc-800 pt-3 md:pt-0 md:pl-5 flex items-start">
                    <button onClick={() => setItemsModalTarget(o)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <ShoppingCart size={13} />
                      View Items ({o.order_items.length})
                    </button>
                  </div>

                  {/* Total + actions */}
                  <div className="flex items-center md:items-end gap-4 md:flex-col border-t md:border-t-0 border-slate-100 dark:border-zinc-800 pt-3 md:pt-0 md:min-w-[160px]">
                    <div className="flex-1 md:flex-none md:text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Total</p>
                      <p className="text-base font-bold text-slate-800 dark:text-zinc-50">Rs. {Number(o.total_amount).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {o.status === "cancelled" ? (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_META.cancelled.badge}`}>
                          {STATUS_META.cancelled.icon} {STATUS_LABEL.cancelled}
                        </span>
                      ) : (
                        <>
                          <select value={o.status}
                            onChange={(e) => setStatusChangeTarget({ order: o, status: e.target.value as OrderStatus })}
                            disabled={updatingId === o.id} title="Change status"
                            className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 outline-none cursor-pointer hover:border-slate-300 dark:hover:border-zinc-600 transition-colors disabled:opacity-60"
                          >
                            {DROPDOWN_STATUSES.map((s) => (
                              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                            ))}
                          </select>
                          <button onClick={() => setConfirmTarget(o)} disabled={deletingId === o.id} title="Delete order"
                            className="p-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:scale-110 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Create Order Modal ── */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setCreateModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                <ShoppingCart size={18} className="text-green-500" /> Create Order
              </h2>
              <button onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-colors cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              {/* Canteen */}
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Canteen</span>
                <select required value={createCanteenId} onChange={(e) => setCreateCanteenId(e.target.value)}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors cursor-pointer"
                >
                  <option value="" disabled>Select a canteen…</option>
                  {canteensList.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>

              {/* Customer */}
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Customer</span>
                <select required value={createUserId} onChange={(e) => setCreateUserId(e.target.value)}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors cursor-pointer"
                >
                  <option value="" disabled>Select a customer…</option>
                  {customersList.map((p) => (
                    <option key={p.id} value={p.id}>{p.full_name ?? p.id}</option>
                  ))}
                </select>
              </label>

              {/* Payment method */}
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Payment Method</span>
                <select value={createPaymentMethod} onChange={(e) => setCreatePaymentMethod(e.target.value)}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors cursor-pointer"
                >
                  <option value="">Not selected</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="online">Online</option>
                </select>
              </label>

              {/* Notes */}
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Notes</span>
                <textarea value={createNotes} onChange={(e) => setCreateNotes(e.target.value)} placeholder="Optional notes…" rows={2}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors resize-none"
                />
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button type="button" onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={createSaving}
                  className="px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold shadow-md shadow-green-500/20 active:scale-95 cursor-pointer transition-all disabled:opacity-60 flex items-center gap-2">
                  {createSaving && <Loader2 size={15} className="animate-spin" />}
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Items Modal ── */}
      {itemsModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setItemsModalTarget(null)} />
          <div className="relative z-10 w-full max-w-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-zinc-800">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                  <ShoppingCart size={16} className="text-green-500" />
                  {itemsModalTarget.order_number}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                  {itemsModalTarget.customer?.full_name ?? "Unknown"} · {itemsModalTarget.canteen?.name ?? "Unknown"}
                  {itemsModalTarget.notes && <span className="ml-2 italic">Note: {itemsModalTarget.notes}</span>}
                </p>
              </div>
              <button onClick={() => setItemsModalTarget(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-colors cursor-pointer">
                <XCircle size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {itemsModalTarget.order_items.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-zinc-600 italic text-center py-8">No items in this order.</p>
              ) : (
                itemsModalTarget.order_items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-zinc-800/60 last:border-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 shrink-0 rounded-lg bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-zinc-400">
                        {item.quantity}×
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200 truncate">{item.menu_item?.name ?? "Unknown item"}</p>
                        <p className="text-xs text-slate-400 dark:text-zinc-500">Rs. {Number(item.unit_price).toLocaleString()} each</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-800 dark:text-zinc-100 shrink-0 ml-4">Rs. {Number(item.subtotal).toLocaleString()}</span>
                  </div>
                ))
              )}
            </div>
            <div className="px-6 py-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-800/20 rounded-b-2xl">
              <span className="text-sm font-bold text-slate-600 dark:text-zinc-400">Total</span>
              <span className="text-lg font-bold text-slate-800 dark:text-zinc-50">Rs. {Number(itemsModalTarget.total_amount).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Order"
        confirmLabel="Yes, Delete"
        loading={confirmTarget ? deletingId === confirmTarget.id : false}
        message={confirmTarget ? (
          <>Remove order <span className="font-semibold text-slate-700 dark:text-zinc-300">{confirmTarget.order_number}</span>? This cannot be undone.</>
        ) : ""}
      />

      <ConfirmDialog
        open={statusChangeTarget !== null}
        onClose={() => setStatusChangeTarget(null)}
        onConfirm={confirmStatusChange}
        title="Change Status"
        confirmLabel="Yes, Change"
        cancelLabel="No"
        variant="warning"
        message={statusChangeTarget ? `Change "${statusChangeTarget.order.order_number}" status to "${STATUS_LABEL[statusChangeTarget.status]}"?` : ""}
      />
    </div>
  );
}
