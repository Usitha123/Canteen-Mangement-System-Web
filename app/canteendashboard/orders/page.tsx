"use client";

import React, { useState } from "react";
import { ShoppingCart, Search, Clock, CheckCircle2, XCircle, AlertCircle, Utensils } from "lucide-react";

type OrderStatus = "Pending" | "Preparing" | "Ready" | "Delivered" | "Cancelled";

interface OrderItem { name: string; qty: number; price: number; }
interface Order {
  id: string;
  customer: string;
  canteen: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  time: string;
}

const INITIAL_ORDERS: Order[] = [
  {
    id: "ORD-8492", customer: "Kasun Perera", canteen: "Main Cafeteria",
    items: [{ name: "Chicken Biryani", qty: 1, price: 350 }, { name: "Coca Cola 250ml", qty: 1, price: 100 }],
    total: 450, status: "Pending", time: "10:35 AM",
  },
  {
    id: "ORD-8491", customer: "Imesha Dilani", canteen: "Engineering Faculty Canteen",
    items: [{ name: "Fried Rice (Vegetable)", qty: 2, price: 300 }, { name: "Ice Milo", qty: 2, price: 150 }],
    total: 900, status: "Preparing", time: "10:12 AM",
  },
  {
    id: "ORD-8490", customer: "Nihal Perera", canteen: "Science Cafeteria",
    items: [{ name: "Egg Hopper", qty: 4, price: 40 }, { name: "Plain Tea", qty: 2, price: 30 }],
    total: 220, status: "Ready", time: "09:58 AM",
  },
  {
    id: "ORD-8489", customer: "Dinuka Perera", canteen: "Main Cafeteria",
    items: [{ name: "Kottu Roti (Cheese Chicken)", qty: 1, price: 550 }],
    total: 550, status: "Delivered", time: "09:15 AM",
  },
  {
    id: "ORD-8488", customer: "Tharindu Silva", canteen: "Staff Club Lounge",
    items: [{ name: "Club Sandwich", qty: 1, price: 450 }, { name: "Fresh Juice (Papaya)", qty: 1, price: 200 }],
    total: 650, status: "Cancelled", time: "08:45 AM",
  },
];

const STATUS_META: Record<OrderStatus, { icon: React.ReactNode; badge: string }> = {
  Pending:   { icon: <Clock size={14} className="text-amber-500" />,         badge: "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400" },
  Preparing: { icon: <Utensils size={14} className="text-blue-500" />,       badge: "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400"   },
  Ready:     { icon: <AlertCircle size={14} className="text-green-500" />,   badge: "bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400" },
  Delivered: { icon: <CheckCircle2 size={14} className="text-slate-400" />,  badge: "bg-slate-50 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400"     },
  Cancelled: { icon: <XCircle size={14} className="text-red-500" />,         badge: "bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400"        },
};

const TABS: Array<"All" | OrderStatus> = ["All", "Pending", "Preparing", "Ready", "Delivered", "Cancelled"];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"All" | OrderStatus>("All");

  const advance = (id: string) =>
    setOrders((prev) => prev.map((o) => {
      if (o.id !== id) return o;
      const next: Record<OrderStatus, OrderStatus> = { Pending: "Preparing", Preparing: "Ready", Ready: "Delivered", Delivered: "Delivered", Cancelled: "Cancelled" };
      return { ...o, status: next[o.status] };
    }));

  const cancel = (id: string) =>
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: "Cancelled" } : o));

  const filtered = orders.filter((o) => {
    const matchSearch = [o.id, o.customer, o.canteen].some((v) => v.toLowerCase().includes(search.toLowerCase()));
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

      {/* ── Tab bar ── */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
        {/* tabs */}
        <div className="flex overflow-x-auto border-b border-slate-100 dark:border-zinc-800">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`relative flex-shrink-0 px-4 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${tab === t ? "text-green-600 dark:text-emerald-400" : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"}`}
            >
              {t}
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
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order ID, customer, or canteen…"
            className="w-full bg-transparent text-sm text-slate-800 dark:text-zinc-200 outline-none placeholder-slate-400 dark:placeholder-zinc-500" />
        </div>

        {/* ── Order Cards ── */}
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
                      <span className="font-bold text-slate-800 dark:text-zinc-100 text-sm">{o.id}</span>
                      <span className="text-xs text-slate-400 dark:text-zinc-500">at {o.time}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_META[o.status].badge}`}>
                        {STATUS_META[o.status].icon} {o.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      <span className="font-semibold text-slate-700 dark:text-zinc-300">{o.customer}</span> · {o.canteen}
                    </p>
                  </div>
                </div>

                {/* Items list */}
                <div className="md:w-52 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 dark:border-zinc-800 pt-3 md:pt-0 md:pl-5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">Items</p>
                  {o.items.map((item, i) => (
                    <p key={i} className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                      <span className="font-bold text-slate-800 dark:text-zinc-200">{item.qty}×</span> {item.name}
                    </p>
                  ))}
                </div>

                {/* Total + actions */}
                <div className="flex items-center md:items-end gap-4 md:flex-col border-t md:border-t-0 border-slate-100 dark:border-zinc-800 pt-3 md:pt-0 md:min-w-[140px]">
                  <div className="flex-1 md:flex-none md:text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Total</p>
                    <p className="text-base font-bold text-slate-800 dark:text-zinc-50">Rs. {o.total.toLocaleString()}</p>
                  </div>
                  {o.status !== "Delivered" && o.status !== "Cancelled" && (
                    <div className="flex gap-2">
                      <button onClick={() => advance(o.id)}
                        className="px-3.5 py-1.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer transition-all">
                        {o.status === "Pending" ? "Prepare" : o.status === "Preparing" ? "Mark Ready" : "Complete"}
                      </button>
                      <button onClick={() => cancel(o.id)}
                        className="px-3 py-1.5 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold rounded-xl cursor-pointer transition-colors">
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
