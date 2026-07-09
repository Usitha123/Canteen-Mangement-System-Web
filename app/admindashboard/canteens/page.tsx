"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Store, Plus, Search, CheckCircle, XCircle, X, Loader2,
  MapPin, FileText, Clock, Trash2, Pencil, AlertCircle, Power,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import ConfirmDialog from "@/components/ConfirmDialog";

// ── Types matching the `canteens` table exactly ──
interface Canteen {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  address: string | null;
  owner_id: string;
  is_active: boolean;
  opening_hours: { note?: string } | null;
  created_at: string;
  updated_at: string;
  owner?: { full_name: string | null } | null;
}

interface Profile {
  id: string;
  full_name: string | null;
}

type StatusFilter = "All" | "Available" | "Unavailable";

const supabase = createClient();

const emptyForm = {
  name: "",
  description: "",
  address: "",
  logo_url: "",
  owner_id: "",
  opening_hours_note: "",
  is_active: true,
};

export default function CanteensPage() {
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmStatusCanteen, setConfirmStatusCanteen] = useState<Canteen | null>(null);

  // Surfaces *why* edits/deletes might silently no-op due to RLS
  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const checkCurrentRole = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData?.user?.id ?? null;
    setCurrentUserId(uid);
    if (!uid) {
      setCurrentRole(null);
      return;
    }
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", uid)
      .single();
    if (!error && data) setCurrentRole(data.role as string);
  }, []);

  // ── Fetch canteens (joined with owner profile) ──
  const fetchCanteens = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("canteens")
      .select("*, owner:profiles(full_name)")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setCanteens((data as unknown as Canteen[]) ?? []);
    }
    setLoading(false);
  }, []);

  // ── Fetch profiles for the owner picker ──
  const fetchProfiles = useCallback(async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name")
      .order("full_name", { ascending: true });

    if (!error && data) setProfiles(data as Profile[]);
  }, []);

  useEffect(() => {
    fetchCanteens();
    fetchProfiles();
    checkCurrentRole();
  }, [fetchCanteens, fetchProfiles, checkCurrentRole]);

  const filtered = canteens.filter((c) => {
    const matchesSearch =
      search === "" ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.owner?.full_name ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Available" && c.is_active) ||
      (statusFilter === "Unavailable" && !c.is_active);
    return matchesSearch && matchesStatus;
  });

  // ── Toggle active/inactive ──
  const toggleStatus = async (c: Canteen) => {
    const { data, error } = await supabase
      .from("canteens")
      .update({ is_active: !c.is_active, updated_at: new Date().toISOString() })
      .eq("id", c.id)
      .select();

    if (error) {
      setError(error.message);
      return;
    }
    if (!data || data.length === 0) {
      setError(
        "Update blocked: only an admin or this canteen's own owner can update it (RLS policy 'canteens: owner/admin update')."
      );
      return;
    }
    setCanteens((prev) =>
      prev.map((x) => (x.id === c.id ? { ...x, is_active: !x.is_active } : x))
    );
  };

  // ── Open modal for create ──
  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  // ── Open modal for edit ──
  const openEditModal = (c: Canteen) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      description: c.description ?? "",
      address: c.address ?? "",
      logo_url: c.logo_url ?? "",
      owner_id: c.owner_id,
      opening_hours_note: c.opening_hours?.note ?? "",
      is_active: c.is_active,
    });
    setModalOpen(true);
  };

  // ── Create or update ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.owner_id) return;

    setSaving(true);
    setError(null);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      address: form.address.trim() || null,
      logo_url: form.logo_url.trim() || null,
      owner_id: form.owner_id,
      opening_hours: form.opening_hours_note.trim()
        ? { note: form.opening_hours_note.trim() }
        : null,
      is_active: form.is_active,
    };

    if (editingId) {
      const { data, error } = await supabase
        .from("canteens")
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq("id", editingId)
        .select();

      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      if (!data || data.length === 0) {
        setError(
          "Update blocked: only an admin or this canteen's own owner can update it (RLS policy 'canteens: owner/admin update')."
        );
        setSaving(false);
        return;
      }
    } else {
      const { data, error } = await supabase.from("canteens").insert(payload).select();

      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      if (!data || data.length === 0) {
        setError(
          "Insert blocked: creating a canteen requires the admin role, or the owner_id must match your own account (RLS policy 'canteens: owner/admin manage')."
        );
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    setModalOpen(false);
    setForm(emptyForm);
    setEditingId(null);
    fetchCanteens();
  };

  // ── Confirm status toggle ──
  const confirmStatusChange = () => {
    if (confirmStatusCanteen) {
      toggleStatus(confirmStatusCanteen);
      setConfirmStatusCanteen(null);
    }
  };

  // ── Confirm delete ──
  const confirmDelete = () => {
    if (confirmDeleteId) {
      handleDelete(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  // ── Delete ──
  const handleDelete = async (id: string) => {
    const { data, error } = await supabase.from("canteens").delete().eq("id", id).select();

    if (error) {
      // Foreign key constraints (e.g. menu items referencing this canteen) will show up here.
      setError(error.message);
      return;
    }
    if (!data || data.length === 0) {
      setError(
        "Delete blocked: only an admin can delete a canteen (RLS policy 'canteens: admin delete'). Canteen owners cannot delete their own canteen."
      );
      return;
    }
    setCanteens((prev) => prev.filter((c) => c.id !== id));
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
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-md shadow-green-500/20 transition-all cursor-pointer"
        >
          <Plus size={16} /> Register Canteen
        </button>
      </div>

      {/* ── Role/permissions banner ── */}
      {currentUserId && currentRole && currentRole !== "admin" && (
        <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl text-sm text-amber-700 dark:text-amber-400">
          <AlertCircle size={16} className="shrink-0" />
          <span>
            You're signed in as <strong>{currentRole}</strong>. Per this table's RLS policies, deleting a canteen
            requires the <strong>admin</strong> role, and editing requires either <strong>admin</strong> or being
            that canteen's owner — edits/deletes on canteens you don't own will silently be blocked.
          </span>
        </div>
      )}
      {currentUserId === null && (
        <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl text-sm text-amber-700 dark:text-amber-400">
          <AlertCircle size={16} className="shrink-0" />
          <span>No authenticated session was found — every write will be blocked by RLS until you're signed in.</span>
        </div>
      )}

      {/* ── Error banner ── */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={16} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="cursor-pointer">
            <X size={16} />
          </button>
        </div>
      )}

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
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl outline-none cursor-pointer"
        >
          <option value="All">All Outlets</option>
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
      </div>

      {/* ── Loading ── */}
      {loading ? (
        <div className="py-14 flex flex-col items-center gap-2 text-slate-400 dark:text-zinc-600">
          <Loader2 size={28} className="animate-spin" />
          <p className="text-sm">Loading canteens…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-14 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/60 dark:border-zinc-800">
          <Store size={38} className="mx-auto mb-3 text-slate-300 dark:text-zinc-700" />
          <p className="font-semibold text-slate-600 dark:text-zinc-400">No canteens found</p>
          <p className="text-sm text-slate-400 dark:text-zinc-500 mt-1">Try a different search or register a new outlet.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-800/40 border-b border-slate-200/60 dark:border-zinc-800">
                  <th className="text-left font-bold text-xs text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-5 py-3">Canteen</th>
                  <th className="text-left font-bold text-xs text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-5 py-3">Owner</th>
                  <th className="text-left font-bold text-xs text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-5 py-3">Address</th>
                  <th className="text-left font-bold text-xs text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-5 py-3">Opening Hours</th>
                  <th className="text-left font-bold text-xs text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-5 py-3">Status</th>
                  <th className="text-right font-bold text-xs text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-zinc-800/20 transition-colors">
                    <td className="px-5 py-4 align-top">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 shrink-0 rounded-xl bg-slate-100 dark:bg-zinc-800 shadow-sm flex items-center justify-center overflow-hidden">
                          {c.logo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.logo_url} alt={c.name} className="w-full h-full object-cover" />
                          ) : (
                            <Store size={16} className="text-green-500" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 dark:text-zinc-100 leading-tight truncate">{c.name}</p>
                          {c.description && (
                            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 truncate max-w-[220px] flex items-center gap-1">
                              <FileText size={11} className="shrink-0 text-slate-400" />
                              {c.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 align-top text-slate-600 dark:text-zinc-300">
                      {c.owner?.full_name ?? <span className="text-slate-400 dark:text-zinc-600 italic">Unassigned</span>}
                    </td>
                    <td className="px-5 py-4 align-top text-slate-600 dark:text-zinc-300">
                      {c.address ? (
                        <span className="flex items-center gap-1.5">
                          <MapPin size={13} className="shrink-0 text-slate-400" /> {c.address}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-zinc-600 italic">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top text-slate-600 dark:text-zinc-300">
                      {c.opening_hours?.note ? (
                        <span className="flex items-center gap-1.5">
                          <Clock size={13} className="shrink-0 text-slate-400" /> {c.opening_hours.note}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-zinc-600 italic">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.is_active ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400" : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"}`}>
                        {c.is_active ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setConfirmStatusCanteen(c)}
                          className={`p-2 rounded-lg border transition-colors cursor-pointer ${c.is_active ? "border-green-200 dark:border-green-900/50 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/30" : "border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"}`}
                          title={c.is_active ? "Set Unavailable" : "Set Available"}
                        >
                          <Power size={14} />
                        </button>
                        <button
                          onClick={() => openEditModal(c)}
                          className="p-2 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(c.id)}
                          className="p-2 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                <Store size={18} className="text-green-500" /> {editingId ? "Edit Outlet" : "Register Outlet"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-colors cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Canteen Name</span>
                <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Faculty West Cafeteria"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Owner</span>
                <select required value={form.owner_id} onChange={(e) => setForm((f) => ({ ...f, owner_id: e.target.value }))}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors cursor-pointer">
                  <option value="" disabled>Select an owner…</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>{p.full_name ?? p.id}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Description</span>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Short description of the outlet" rows={2}
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors resize-none" />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Address</span>
                <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} placeholder="e.g. Faculty of Engineering, Block C"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Logo URL</span>
                <input value={form.logo_url} onChange={(e) => setForm((f) => ({ ...f, logo_url: e.target.value }))} placeholder="https://…"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Opening Hours</span>
                <input value={form.opening_hours_note} onChange={(e) => setForm((f) => ({ ...f, opening_hours_note: e.target.value }))} placeholder="e.g. Mon–Fri 8am–6pm"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>

              <div>
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Status</span>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setForm((f) => ({ ...f, is_active: true }))}
                    className={`py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${form.is_active ? "bg-green-500 text-white border-green-500" : "border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}>
                    <CheckCircle size={15} /> Available
                  </button>
                  <button type="button" onClick={() => setForm((f) => ({ ...f, is_active: false }))}
                    className={`py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${!form.is_active ? "bg-red-500 text-white border-red-500" : "border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}>
                    <XCircle size={15} /> Unavailable
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button type="button" onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold shadow-md shadow-green-500/20 active:scale-95 cursor-pointer transition-all disabled:opacity-60 flex items-center gap-2">
                  {saving && <Loader2 size={15} className="animate-spin" />}
                  {editingId ? "Save Changes" : "Confirm Registration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Canteen"
        confirmLabel="Yes, Delete"
        message={(() => {
          const canteen = confirmDeleteId ? canteens.find((c) => c.id === confirmDeleteId) : null;
          return canteen ? `Remove "${canteen.name}"? This cannot be undone.` : "";
        })()}
      />
      <ConfirmDialog
        open={confirmStatusCanteen !== null}
        onClose={() => setConfirmStatusCanteen(null)}
        onConfirm={confirmStatusChange}
        title="Change Status"
        confirmLabel="Yes, Change"
        cancelLabel="No"
        variant="warning"
        message={(() => {
          const c = confirmStatusCanteen;
          if (!c) return "";
          const next = c.is_active ? "Unavailable" : "Available";
          return `Set "${c.name}" to "${next}"?`;
        })()}
      />
    </div>
  );
}
