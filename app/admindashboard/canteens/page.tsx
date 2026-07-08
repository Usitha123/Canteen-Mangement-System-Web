"use client";

import React, { useState } from "react";
import { Store, Plus, Search, Star, Coffee, DollarSign, CheckCircle, XCircle, X } from "lucide-react";

type CanteenStatus = "Open" | "Closed";

interface Canteen {
  id: string;
  name: string;
  owner: string;
  items: number;
  rating: number;
  sales: string;
  status: CanteenStatus;
  gradient: string;
}

const INITIAL_CANTEENS: Canteen[] = [
  { id: "1", name: "Main Cafeteria",            owner: "Kamal Perera",   items: 24, rating: 4.8, sales: "45,000", status: "Open",   gradient: "from-green-500/20 to-emerald-400/10" },
  { id: "2", name: "Engineering Faculty Canteen", owner: "Ruwan Silva",  items: 15, rating: 4.5, sales: "28,500", status: "Open",   gradient: "from-blue-500/20 to-indigo-400/10"   },
  { id: "3", name: "Science Cafeteria",          owner: "Suneth Gamage", items: 18, rating: 4.2, sales: "12,200", status: "Closed", gradient: "from-amber-500/20 to-orange-400/10"  },
  { id: "4", name: "Staff Club Lounge",          owner: "Priyani Alwis", items: 10, rating: 4.9, sales: "18,900", status: "Open",   gradient: "from-purple-500/20 to-pink-400/10"   },
];

const COLOR_POOL = [
  "from-rose-500/20 to-red-400/10",
  "from-teal-500/20 to-cyan-400/10",
  "from-violet-500/20 to-fuchsia-400/10",
  "from-lime-500/20 to-green-400/10",
];

export default function CanteensPage() {
  const [canteens, setCanteens] = useState<Canteen[]>(INITIAL_CANTEENS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | CanteenStatus>("All");
  const [modalOpen, setModalOpen] = useState(false);

  // form
  const [newName, setNewName]     = useState("");
  const [newOwner, setNewOwner]   = useState("");
  const [newStatus, setNewStatus] = useState<CanteenStatus>("Open");

  const filtered = canteens.filter((c) =>
    (search === "" || c.name.toLowerCase().includes(search.toLowerCase()) || c.owner.toLowerCase().includes(search.toLowerCase())) &&
    (statusFilter === "All" || c.status === statusFilter)
  );

  const toggleStatus = (id: string) =>
    setCanteens((prev) => prev.map((c) => c.id === id ? { ...c, status: c.status === "Open" ? "Closed" : "Open" } : c));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newOwner) return;
    const newCanteen: Canteen = {
      id: Date.now().toString(), name: newName, owner: newOwner,
      items: 0, rating: 5.0, sales: "0",
      status: newStatus,
      gradient: COLOR_POOL[Math.floor(Math.random() * COLOR_POOL.length)],
    };
    setCanteens((prev) => [newCanteen, ...prev]);
    setNewName(""); setNewOwner(""); setNewStatus("Open");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-zinc-50 tracking-tight">Canteens</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Register and manage food outlets across campus.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-md shadow-green-500/20 transition-all cursor-pointer"
        >
          <Plus size={16} /> Register Canteen
        </button>
      </div>

      {/* ── Filter Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/60 dark:border-zinc-800 shadow-sm">
        <div className="flex flex-1 items-center gap-2 bg-slate-100 dark:bg-zinc-800 rounded-xl px-3 py-2">
          <Search size={16} className="shrink-0 text-slate-400 dark:text-zinc-500" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search canteen name or owner…"
            className="w-full bg-transparent text-sm text-slate-800 dark:text-zinc-200 outline-none placeholder-slate-400 dark:placeholder-zinc-500"
          />
        </div>
        <select
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl outline-none cursor-pointer"
        >
          <option value="All">All Outlets</option>
          <option value="Open">Open / Active</option>
          <option value="Closed">Closed / Inactive</option>
        </select>
      </div>

      {/* ── Cards Grid ── */}
      {filtered.length === 0 ? (
        <div className="py-14 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/60 dark:border-zinc-800">
          <Store size={38} className="mx-auto mb-3 text-slate-300 dark:text-zinc-700" />
          <p className="font-semibold text-slate-600 dark:text-zinc-400">No canteens found</p>
          <p className="text-sm text-slate-400 dark:text-zinc-500 mt-1">Try a different search or register a new outlet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((c) => (
            <div key={c.id} className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md dark:hover:shadow-none hover:-translate-y-0.5 transition-all duration-200">

              {/* Card top band */}
              <div className={`bg-gradient-to-r ${c.gradient} p-5 flex items-start justify-between gap-3`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-white dark:bg-zinc-800 shadow flex items-center justify-center">
                    <Store size={20} className="text-green-500" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-800 dark:text-zinc-100 leading-tight truncate">{c.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">Owner: {c.owner}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleStatus(c.id)}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${c.status === "Open" ? "bg-green-500 text-white hover:bg-green-600" : "bg-red-500 text-white hover:bg-red-600"}`}
                >
                  {c.status}
                </button>
              </div>

              {/* Card stats row */}
              <div className="grid grid-cols-3 divide-x divide-slate-100 dark:divide-zinc-800 border-t border-slate-100 dark:border-zinc-800">
                {/* sales */}
                <div className="px-5 py-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Sales Today</p>
                  <p className="mt-1 font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-0.5">
                    <DollarSign size={13} className="text-slate-400" /> {c.sales}
                  </p>
                </div>
                {/* items */}
                <div className="px-5 py-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Menu Items</p>
                  <p className="mt-1 font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-1">
                    <Coffee size={13} className="text-slate-400" /> {c.items}
                  </p>
                </div>
                {/* rating */}
                <div className="px-5 py-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Rating</p>
                  <p className="mt-1 font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-1">
                    <Star size={13} className="fill-amber-400 text-amber-400" /> {c.rating}
                  </p>
                </div>
              </div>

              {/* Card footer */}
              <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-zinc-800/20 border-t border-slate-100 dark:border-zinc-800 flex gap-3">
                <button className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
                  View Stats
                </button>
                <button className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer">
                  Edit Menu
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                <Store size={18} className="text-green-500" /> Register Outlet
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-colors cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Canteen Name</span>
                <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Faculty West Cafeteria"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Owner / Vendor Name</span>
                <input required value={newOwner} onChange={(e) => setNewOwner(e.target.value)} placeholder="e.g. Kasun Fernando"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>
              <div>
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Operational Status</span>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setNewStatus("Open")}
                    className={`py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${newStatus === "Open" ? "bg-green-500 text-white border-green-500" : "border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}>
                    <CheckCircle size={15} /> Open
                  </button>
                  <button type="button" onClick={() => setNewStatus("Closed")}
                    className={`py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${newStatus === "Closed" ? "bg-red-500 text-white border-red-500" : "border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}>
                    <XCircle size={15} /> Closed
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button type="button" onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                  Cancel
                </button>
                <button type="submit"
                  className="px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold shadow-md shadow-green-500/20 active:scale-95 cursor-pointer transition-all">
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
