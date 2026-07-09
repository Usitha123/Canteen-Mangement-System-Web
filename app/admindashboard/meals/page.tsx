"use client";

import React, { useState } from "react";
import { UtensilsCrossed, Plus, Search, Trash2, X, Pencil, ImageOff, RefreshCw } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";

interface Category {
  id: string;
  name: string;
}

interface MenuItem {
  id: string;
  canteenId: string;
  categoryId: string | null;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  stockQuantity: number | null;
  createdAt: string;
}

// lib/menu-items-api.ts
//
// Supabase CRUD helpers for the `menu_items` table.
// Wire these into page.tsx in place of the local useState logic
// (e.g. call `listMenuItems` in a useEffect, and call the mutators
// inside handleSubmit / deleteItem / toggleAvailability).

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface MenuItemRow {
  id: string;
  canteen_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  stock_quantity: number | null;
  created_at: string;
  updated_at: string;
}

export type MenuItemInsert = Omit<MenuItemRow, "id" | "created_at" | "updated_at">;
export type MenuItemUpdate = Partial<MenuItemInsert>;

// ── READ: list, optionally scoped to a canteen ──
export async function listMenuItems(canteenId?: string) {
  let query = supabase
    .from("menu_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (canteenId) query = query.eq("canteen_id", canteenId);

  const { data, error } = await query;
  if (error) throw error;
  return data as MenuItemRow[];
}

// ── READ: single item ──
export async function getMenuItem(id: string) {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as MenuItemRow;
}

// ── CREATE ──
export async function createMenuItem(item: MenuItemInsert) {
  const { data, error } = await supabase
    .from("menu_items")
    .insert(item)
    .select()
    .single();

  if (error) throw error;
  return data as MenuItemRow;
}

// ── UPDATE ──
export async function updateMenuItem(id: string, updates: MenuItemUpdate) {
  const { data, error } = await supabase
    .from("menu_items")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as MenuItemRow;
}

// ── DELETE ──
export async function deleteMenuItem(id: string) {
  const { error } = await supabase.from("menu_items").delete().eq("id", id);
  if (error) throw error;
}

// ── Convenience: quick availability toggle ──
export async function setMenuItemAvailability(id: string, isAvailable: boolean) {
  return updateMenuItem(id, { is_available: isAvailable });
}

// Replace with real canteen data (e.g. from the logged-in owner's session)
const CANTEENS = [
  { id: "canteen-1", name: "Main Cafeteria" },
  { id: "canteen-2", name: "Engineering Faculty Canteen" },
  { id: "canteen-3", name: "Science Cafeteria" },
];

const canteenName = (id: string) =>
  CANTEENS.find((c) => c.id === id)?.name ?? id;

// Replace with real category data (fetched from `categories` table)
const CATEGORIES: Category[] = [
  { id: "cat-breakfast", name: "Breakfast" },
  { id: "cat-lunch", name: "Lunch" },
  { id: "cat-dinner", name: "Dinner" },
];

const categoryName = (id: string | null) =>
  CATEGORIES.find((c) => c.id === id)?.name ?? "Uncategorized";

const INITIAL_ITEMS: MenuItem[] = [
  {
    id: "1",
    canteenId: "canteen-1",
    categoryId: "cat-lunch",
    name: "Chicken Fried Rice",
    description: "Wok-fried rice with chicken, egg and vegetables.",
    price: 450,
    imageUrl: "",
    isAvailable: true,
    stockQuantity: 24,
    createdAt: "Jul 05, 2026",
  },
  {
    id: "2",
    canteenId: "canteen-1",
    categoryId: "cat-breakfast",
    name: "Fish Bun",
    description: "Soft bun filled with spiced fish curry.",
    price: 80,
    imageUrl: "",
    isAvailable: true,
    stockQuantity: 40,
    createdAt: "Jul 05, 2026",
  },
  {
    id: "3",
    canteenId: "canteen-1",
    categoryId: "cat-dinner",
    name: "Iced Milo",
    description: "Chilled chocolate malt drink.",
    price: 150,
    imageUrl: "",
    isAvailable: false,
    stockQuantity: 0,
    createdAt: "Jul 03, 2026",
  },
  {
    id: "4",
    canteenId: "canteen-2",
    categoryId: "cat-lunch",
    name: "Chicken Kottu",
    description: "Chopped roti stir-fried with chicken and vegetables.",
    price: 550,
    imageUrl: "",
    isAvailable: true,
    stockQuantity: 18,
    createdAt: "Jul 06, 2026",
  },
  {
    id: "5",
    canteenId: "canteen-3",
    categoryId: "cat-breakfast",
    name: "Egg Hoppers",
    description: "Crispy bowl-shaped pancakes with egg.",
    price: 120,
    imageUrl: "",
    isAvailable: true,
    stockQuantity: 30,
    createdAt: "Jul 04, 2026",
  },
];

type FormState = {
  id: string | null;
  name: string;
  description: string;
  categoryId: string;
  price: string;
  stockQuantity: string;
  imageUrl: string;
  isAvailable: boolean;
};

const EMPTY_FORM: FormState = {
  id: null,
  name: "",
  description: "",
  categoryId: CATEGORIES[0]?.id ?? "",
  price: "",
  stockQuantity: "",
  imageUrl: "",
  isAvailable: true,
};

export default function ManageMealsPage() {
  const [items, setItems] = useState<MenuItem[]>(INITIAL_ITEMS);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | string>("All");
  const [canteenFilter, setCanteenFilter] = useState<"All" | string>("All");
  const [availFilter, setAvailFilter] = useState<"All" | "Available" | "Unavailable">("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [confirmTargetId, setConfirmTargetId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const isEditing = form.id !== null;

  const filtered = items.filter((item) => {
    const canteen = canteenName(item.canteenId).toLowerCase();
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      canteen.includes(search.toLowerCase());
    const matchCanteen = canteenFilter === "All" || item.canteenId === canteenFilter;
    const matchCategory = categoryFilter === "All" || item.categoryId === categoryFilter;
    const matchAvail =
      availFilter === "All" ||
      (availFilter === "Available" && item.isAvailable) ||
      (availFilter === "Unavailable" && !item.isAvailable);
    return matchSearch && matchCanteen && matchCategory && matchAvail;
  });

  // ── CRUD: Create / Update ──
  const openCreateModal = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setForm({
      id: item.id,
      name: item.name,
      description: item.description,
      categoryId: item.categoryId ?? "",
      price: String(item.price),
      stockQuantity: item.stockQuantity === null ? "" : String(item.stockQuantity),
      imageUrl: item.imageUrl,
      isAvailable: item.isAvailable,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || form.price === "") return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId || null,
      price: Number(form.price),
      imageUrl: form.imageUrl.trim(),
      isAvailable: form.isAvailable,
      stockQuantity: form.stockQuantity === "" ? null : Number(form.stockQuantity),
    };

    if (isEditing) {
      // ── Update ──
      setItems((prev) =>
        prev.map((it) => (it.id === form.id ? { ...it, ...payload } : it))
      );
    } else {
      // ── Create ──
      const newItem: MenuItem = {
        id: Date.now().toString(),
        canteenId: CANTEENS[0]?.id ?? "canteen-1",
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        ...payload,
      };
      setItems((prev) => [newItem, ...prev]);
    }

    setForm(EMPTY_FORM);
    setModalOpen(false);
  };

  // ── Delete ──
  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  // ── Toggle availability (quick update) ──
  const toggleAvailability = (id: string) =>
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, isAvailable: !it.isAvailable } : it))
    );

  // ── Confirm status change ──
  const confirmStatusChange = () => {
    if (confirmTargetId) {
      toggleAvailability(confirmTargetId);
      setConfirmTargetId(null);
    }
  };

  // ── Confirm delete ──
  const confirmDelete = () => {
    if (deleteTargetId) {
      deleteItem(deleteTargetId);
      setDeleteTargetId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-zinc-50 tracking-tight">
            Manage Meals
          </h1>
          <p className="text-sm text-slate-400 dark:text-zinc-500 mt-1">
            {items.length} item{items.length !== 1 ? "s" : ""} on the menu
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-md shadow-green-500/20 transition-all cursor-pointer"
        >
          <Plus size={16} /> Add Meal
        </button>
      </div>

      {/* ── Filter Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/60 dark:border-zinc-800 shadow-sm">
        <div className="flex flex-1 items-center gap-2 bg-slate-100 dark:bg-zinc-800 rounded-xl px-3 py-2">
          <Search size={16} className="shrink-0 text-slate-400 dark:text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search meal name or description…"
            className="w-full bg-transparent text-sm text-slate-800 dark:text-zinc-200 outline-none placeholder-slate-400 dark:placeholder-zinc-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl outline-none cursor-pointer"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={canteenFilter}
          onChange={(e) => setCanteenFilter(e.target.value)}
          className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl outline-none cursor-pointer"
        >
          <option value="All">All Canteens</option>
          {CANTEENS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={availFilter}
          onChange={(e) => setAvailFilter(e.target.value as any)}
          className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl outline-none cursor-pointer"
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
      </div>

      {/* ── Table ── */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/60 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">            <table className="w-full min-w-[880px] text-sm">
            <thead className="bg-slate-50 dark:bg-zinc-800/40 border-b border-slate-100 dark:border-zinc-800">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                <th className="py-3.5 px-5 text-left">Meal</th>
                <th className="py-3.5 px-5 text-left">Canteen</th>
                <th className="py-3.5 px-5 text-left">Category</th>
                <th className="py-3.5 px-5 text-left">Price</th>
                <th className="py-3.5 px-5 text-left">Stock</th>
                <th className="py-3.5 px-5 text-left">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 dark:text-zinc-500">
                    <UtensilsCrossed size={32} className="mx-auto mb-2 text-slate-300 dark:text-zinc-700" />
                    No meals match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="group hover:bg-slate-50/60 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    {/* meal cell */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 text-white flex items-center justify-center overflow-hidden">
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <ImageOff size={16} />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-zinc-200 group-hover:text-green-600 dark:group-hover:text-emerald-400 transition-colors leading-tight">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5 line-clamp-1 max-w-xs">
                            {item.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* canteen */}
                    <td className="py-3.5 px-5 text-slate-500 dark:text-zinc-400">
                      {canteenName(item.canteenId)}
                    </td>

                    {/* category */}
                    <td className="py-3.5 px-5 text-slate-500 dark:text-zinc-400">
                      {categoryName(item.categoryId)}
                    </td>

                    {/* price */}
                    <td className="py-3.5 px-5 font-medium text-slate-700 dark:text-zinc-300">
                      Rs. {item.price.toFixed(2)}
                    </td>

                    {/* stock */}
                    <td className="py-3.5 px-5 text-slate-500 dark:text-zinc-400">
                      {item.stockQuantity === null ? "—" : item.stockQuantity}
                    </td>

                    {/* status (click to toggle) */}
                    <td className="py-3.5 px-5">
                      <button
                        onClick={() => setConfirmTargetId(item.id)}
                        title="Toggle availability"
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${item.isAvailable
                            ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                            : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                          }`}
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </button>
                    </td>

                    {/* actions */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setConfirmTargetId(item.id)}
                          title="Change meal status"
                          className={`p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 hover:scale-110 active:scale-95 transition-all cursor-pointer ${item.isAvailable
                            ? "text-green-500 hover:bg-green-50 dark:hover:bg-green-950/30"
                            : "text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                          }`}
                        >
                          <RefreshCw size={15} />
                        </button>
                        <button
                          onClick={() => openEditModal(item)}
                          title="Edit"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(item.id)}
                          title="Delete"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Create / Edit Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                <UtensilsCrossed size={18} className="text-green-500" />
                {isEditing ? "Edit Meal" : "Add Meal"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                  Meal Name
                </span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Chicken Kottu"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                  Description
                </span>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Short description shown to customers"
                  rows={2}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors resize-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                    Price (Rs.)
                  </span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="0.00"
                    className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                    Stock Qty
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={form.stockQuantity}
                    onChange={(e) => setForm((f) => ({ ...f, stockQuantity: e.target.value }))}
                    placeholder="Leave blank = unlimited"
                    className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                  Category
                </span>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-slate-700 dark:text-zinc-300 outline-none focus:border-green-500 cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                  Image URL
                </span>
                <input
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://…"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors"
                />
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
                  className="w-4 h-4 rounded accent-green-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-600 dark:text-zinc-400">
                  Available for order
                </span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold shadow-md shadow-green-500/20 active:scale-95 cursor-pointer transition-all"
                >
                  {isEditing ? "Save Changes" : "Create Meal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={confirmDelete}
        title="Delete Meal"
        confirmLabel="Yes, Delete"
        message={(() => {
          const meal = deleteTargetId ? items.find((i) => i.id === deleteTargetId) : null;
          return meal ? `Remove "${meal.name}" from the menu? This cannot be undone.` : "";
        })()}
      />

      <ConfirmDialog
        open={confirmTargetId !== null}
        onClose={() => setConfirmTargetId(null)}
        onConfirm={confirmStatusChange}
        title="Change Meal Status"
        confirmLabel="Yes, Change"
        variant="warning"
        message={(() => {
          const meal = confirmTargetId ? items.find((i) => i.id === confirmTargetId) : null;
          if (!meal) return "";
          return meal.isAvailable
            ? `Mark "${meal.name}" as unavailable?`
            : `Mark "${meal.name}" as available?`;
        })()}
      />
    </div>
  );
}
