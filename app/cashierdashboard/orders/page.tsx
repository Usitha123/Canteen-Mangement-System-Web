"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShoppingCart, Search, Clock, CheckCircle2, XCircle, AlertCircle,
  Utensils, BadgeCheck, Loader2, Trash2, X,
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
  total_amount: number;
  created_at: string;
  customer: { full_name: string | null } | null;
  canteen: { name: string } | null;
  order_items: OrderItemRow[];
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

const STATUS_META: Record<OrderStatus, { icon: React.ReactNode; badge: string }> = {
  pending: { icon: <Clock size={14} className="text-amber-500" />, badge: "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400" },
  confirmed: { icon: <BadgeCheck size={14} className="text-indigo-500" />, badge: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400" },
  preparing: { icon: <Utensils size={14} className="text-blue-500" />, badge: "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400" },
  ready: { icon: <AlertCircle size={14} className="text-green-500" />, badge: "bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400" },
  completed: { icon: <CheckCircle2 size={14} className="text-slate-400" />, badge: "bg-slate-50 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400" },
  cancelled: { icon: <XCircle size={14} className="text-red-500" />, badge: "bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400" },
};

const ALL_STATUSES: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

const TABS: Array<"All" | OrderStatus> = ["All", "pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

// ── Sample orders for when the database is empty ──
const FALLBACK_ORDERS: OrderRow[] = [
  {
    id: "sample-1", order_number: "ORD-001", status: "pending", payment_status: "unpaid", total_amount: 1050,
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Kasun Perera" },
    canteen: { name: "Main Cafeteria" },
    order_items: [
      { id: "si-1", quantity: 2, unit_price: 450, subtotal: 900, menu_item: { name: "Chicken Fried Rice" } },
      { id: "si-2", quantity: 1, unit_price: 150, subtotal: 150, menu_item: { name: "Iced Milo" } },
    ],
  },
  {
    id: "sample-2", order_number: "ORD-002", status: "confirmed", payment_status: "unpaid", total_amount: 550,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Amal Silva" },
    canteen: { name: "Engineering Faculty Canteen" },
    order_items: [
      { id: "si-3", quantity: 1, unit_price: 550, subtotal: 550, menu_item: { name: "Chicken Kottu" } },
    ],
  },
  {
    id: "sample-3", order_number: "ORD-003", status: "preparing", payment_status: "paid", total_amount: 240,
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Priyantha Kumara" },
    canteen: { name: "Main Cafeteria" },
    order_items: [
      { id: "si-4", quantity: 3, unit_price: 80, subtotal: 240, menu_item: { name: "Fish Bun" } },
    ],
  },
  {
    id: "sample-4", order_number: "ORD-004", status: "ready", payment_status: "paid", total_amount: 480,
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Nimal Fernando" },
    canteen: { name: "Science Cafeteria" },
    order_items: [
      { id: "si-5", quantity: 4, unit_price: 120, subtotal: 480, menu_item: { name: "Egg Hoppers" } },
    ],
  },
  {
    id: "sample-5", order_number: "ORD-005", status: "completed", payment_status: "paid", total_amount: 610,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    customer: { full_name: "Sanduni Jayasekara" },
    canteen: { name: "Main Cafeteria" },
    order_items: [
      { id: "si-6", quantity: 1, unit_price: 450, subtotal: 450, menu_item: { name: "Chicken Fried Rice" } },
      { id: "si-7", quantity: 2, unit_price: 80, subtotal: 160, menu_item: { name: "Fish Bun" } },
    ],
  },
  {
    id: "sample-6", order_number: "ORD-006", status: "cancelled", payment_status: "unpaid", total_amount: 1100,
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"All" | OrderStatus>("All");

  // order pending delete confirmation
  const [confirmTarget, setConfirmTarget] = useState<OrderRow | null>(null);
  const [itemsModalTarget, setItemsModalTarget] = useState<OrderRow | null>(null);
  const [statusChangeTarget, setStatusChangeTarget] = useState<{ order: OrderRow; status: OrderStatus } | null>(null);

  const confirmStatusChange = () => {
    if (statusChangeTarget) {
      updateStatus(statusChangeTarget.order, statusChangeTarget.status);
      setStatusChangeTarget(null);
    }
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("orders")
      .select(
        `id, order_number, status, payment_status, total_amount, created_at,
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

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (order: OrderRow, newStatus: OrderStatus) => {
    setUpdatingId(order.id);
    setError(null);

    const { data, error } = await supabase
      .from("orders")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", order.id)
      .select();

    if (error) {
      setError(error.message);
      setUpdatingId(null);
      return;
    }
    if (!data || data.length === 0) {
      setError(
        "Update blocked: only an admin or staff assigned to this order's canteen can change its status (RLS policy 'orders: staff/admin update status')."
      );
      setUpdatingId(null);
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o))
    );
    setUpdatingId(null);
  };

  const requestDelete = (order: OrderRow) => setConfirmTarget(order);
  const cancelDelete = () => setConfirmTarget(null);

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    const order = confirmTarget;
    setDeletingId(order.id);
    setError(null);

    const { error } = await supabase.from("orders").delete().eq("id", order.id);

    if (error) {
      setError(error.message);
      setDeletingId(null);
      setConfirmTarget(null);
      return;
    }

    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    setDeletingId(null);
    setConfirmTarget(null);
  };

  const filtered = orders.filter((o) => {
    const haystack = [o.order_number, o.customer?.full_name ?? "", o.canteen?.name ?? ""].join(" ").toLowerCase();
    const matchSearch = search === "" || haystack.includes(search.toLowerCase());
    const matchTab = tab === "All" || o.status === tab;
    return matchSearch && matchTab;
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
        <div className="flex items-center gap-2 self-start sm:self-auto bg-green-50 dark:bg-emerald-950/20 border border-green-100 dark:border-emerald-900/30 px-3 py-1.5 rounded-full shadow-sm">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
          <span className="text-xs font-bold text-green-700 dark:text-emerald-400">Live tracker active</span>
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
        {/* search */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 dark:border-zinc-800">
          <Search size={16} className="shrink-0 text-slate-400 dark:text-zinc-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order number, customer, or canteen…"
            className="w-full bg-transparent text-sm text-slate-800 dark:text-zinc-200 outline-none placeholder-slate-400 dark:placeholder-zinc-500" />
          {search && (
            <button
              onClick={() => setSearch("")}
              title="Clear search"
              className="shrink-0 p-1 rounded-lg text-slate-400 dark:text-zinc-500 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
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
                          at {new Date(o.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_META[o.status].badge}`}>
                          {STATUS_META[o.status].icon} {STATUS_LABEL[o.status]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        <span className="font-semibold text-slate-700 dark:text-zinc-300">{o.customer?.full_name ?? "Unknown customer"}</span> · {o.canteen?.name ?? "Unknown canteen"}
                      </p>
                    </div>
                  </div>

                  {/* Items button */}
                  <div className="md:w-28 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 dark:border-zinc-800 pt-3 md:pt-0 md:pl-5 flex items-start">
                    <button
                      onClick={() => setItemsModalTarget(o)}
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
                      <select
                        value={o.status}
                        onChange={(e) => setStatusChangeTarget({ order: o, status: e.target.value as OrderStatus })}
                        disabled={updatingId === o.id}
                        title="Change status"
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 outline-none cursor-pointer hover:border-slate-300 dark:hover:border-zinc-600 transition-colors disabled:opacity-60"
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => requestDelete(o)}
                        disabled={deletingId === o.id}
                        title="Delete order"
                        className="p-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:scale-110 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Items Modal ── */}
      {itemsModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setItemsModalTarget(null)} />
          <div className="relative z-10 w-full max-w-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl max-h-[85vh] flex flex-col">
            {/* header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-zinc-800">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                  <ShoppingCart size={16} className="text-green-500" />
                  {itemsModalTarget.order_number}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{itemsModalTarget.customer?.full_name ?? "Unknown"} · {itemsModalTarget.canteen?.name ?? "Unknown"}</p>
              </div>
              <button onClick={() => setItemsModalTarget(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-colors cursor-pointer">
                <XCircle size={18} />
              </button>
            </div>
            {/* items list */}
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
            {/* footer total */}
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
