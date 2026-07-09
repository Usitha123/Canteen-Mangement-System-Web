"use client";

import React, { useState } from "react";
import { Users, Plus, Search, Trash2, X, Pencil } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";

type Role = "Student" | "Owner" | "Cashier" | "Admin";
type Status = "Active" | "Inactive";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  regDate: string;
}

const INITIAL_USERS: UserItem[] = [
  { id: "1", name: "Kasun Perera", email: "kasun@mealmate.com", role: "Student", status: "Active", regDate: "Jul 05, 2026" },
  { id: "2", name: "Amal Silva", email: "amal.owner@mealmate.com", role: "Owner", status: "Active", regDate: "Jul 04, 2026" },
  { id: "3", name: "Nimal Fernando", email: "nimal.cash@mealmate.com", role: "Cashier", status: "Active", regDate: "Jul 02, 2026" },
  { id: "4", name: "Priyantha Kumara", email: "priyantha@mealmate.com", role: "Student", status: "Inactive", regDate: "Jun 28, 2026" },
  { id: "5", name: "Sanduni Jayasekara", email: "sanduni.admin@mealmate.com", role: "Admin", status: "Active", regDate: "May 15, 2026" },
];

const ROLE_STYLES: Record<Role, string> = {
  Admin: "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30",
  Owner: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30",
  Cashier: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30",
  Student: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700/60",
};

const STATUS_STYLES: Record<Status, string> = {
  Active: "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400",
  Inactive: "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
};

export default function UsersPage() {
  const [users, setUsers] = useState<UserItem[]>(INITIAL_USERS);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"All" | Role>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | Status>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmStatusId, setConfirmStatusId] = useState<string | null>(null);
  const [confirmNewStatus, setConfirmNewStatus] = useState<Status>("Active");

  // new-user form fields
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<Role>("Student");
  const [newStatus, setNewStatus] = useState<Status>("Active");

  const openEditModal = (u: UserItem) => {
    setEditingId(u.id);
    setNewName(u.name);
    setNewEmail(u.email);
    setNewRole(u.role);
    setNewStatus(u.status);
    setModalOpen(true);
  };

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "All" || u.role === roleFilter;
    const matchStatus = statusFilter === "All" || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const updateStatus = (id: string, status: Status) =>
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status } : u));

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  // ── Confirm delete ──
  const confirmDelete = () => {
    if (confirmDeleteId) {
      deleteUser(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  // ── Confirm status change ──
  const confirmStatusChange = () => {
    if (confirmStatusId) {
      updateStatus(confirmStatusId, confirmNewStatus);
      setConfirmStatusId(null);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setNewName("");
    setNewEmail("");
    setNewRole("Student");
    setNewStatus("Active");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    if (editingId) {
      // ── Update ──
      setUsers((prev) =>
        prev.map((u) => u.id === editingId ? { ...u, name: newName, email: newEmail, role: newRole, status: newStatus } : u)
      );
    } else {
      // ── Create ──
      setUsers((prev) => [{
        id: Date.now().toString(), name: newName, email: newEmail,
        role: newRole, status: newStatus,
        regDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      }, ...prev]);
    }

    setNewName(""); setNewEmail(""); setNewRole("Student"); setNewStatus("Active");
    setEditingId(null);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-zinc-50 tracking-tight">
            User Accounts
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Manage students, cashiers, canteen owners, and admins.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-md shadow-green-500/20 transition-all cursor-pointer"
        >
          <Plus size={16} /> Add User
        </button>
      </div>

      {/* ── Filter Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/60 dark:border-zinc-800 shadow-sm">
        {/* search */}
        <div className="flex flex-1 items-center gap-2 bg-slate-100 dark:bg-zinc-800 rounded-xl px-3 py-2">
          <Search size={16} className="shrink-0 text-slate-400 dark:text-zinc-500" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
            className="w-full bg-transparent text-sm text-slate-800 dark:text-zinc-200 outline-none placeholder-slate-400 dark:placeholder-zinc-500"
          />
        </div>
        {/* role */}
        <select
          value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as any)}
          className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl outline-none cursor-pointer"
        >
          <option value="All">All Roles</option>
          {(["Student", "Owner", "Cashier", "Admin"] as Role[]).map((r) => <option key={r}>{r}</option>)}
        </select>
        {/* status */}
        <select
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-xl outline-none cursor-pointer"
        >
          <option value="All">All Statuses</option>
          {(["Active", "Inactive"] as Status[]).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* ── Table ── */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/60 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-slate-50 dark:bg-zinc-800/40 border-b border-slate-100 dark:border-zinc-800">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                <th className="py-3.5 px-5 text-left">User</th>
                <th className="py-3.5 px-5 text-left">Role</th>
                <th className="py-3.5 px-5 text-left">Registered</th>
                <th className="py-3.5 px-5 text-left">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 dark:text-zinc-500">
                    <Users size={32} className="mx-auto mb-2 text-slate-300 dark:text-zinc-700" />
                    No users match the current filters.
                  </td>
                </tr>
              ) : filtered.map((u) => (
                <tr key={u.id} className="group hover:bg-slate-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  {/* user cell */}
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 text-white flex items-center justify-center font-bold text-sm">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-zinc-200 group-hover:text-green-600 dark:group-hover:text-emerald-400 transition-colors leading-tight">{u.name}</p>
                        <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  {/* role */}
                  <td className="py-3.5 px-5">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${ROLE_STYLES[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  {/* reg date */}
                  <td className="py-3.5 px-5 text-slate-500 dark:text-zinc-400">{u.regDate}</td>
                  {/* status */}
                  <td className="py-3.5 px-5">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[u.status]}`}>
                      {u.status}
                    </span>
                  </td>
                  {/* actions */}
                  <td className="py-3.5 px-5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(u)}
                        title="Edit"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                      >
                        <Pencil size={15} />
                      </button>
                      <select
                        value={u.status}
                        onChange={(e) => { setConfirmStatusId(u.id); setConfirmNewStatus(e.target.value as Status); }}
                        title="Change status"
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 outline-none cursor-pointer hover:border-slate-300 dark:hover:border-zinc-600 transition-colors"
                      >
                        {(["Active", "Inactive"] as Status[]).map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => setConfirmDeleteId(u.id)}
                        title="Delete"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Create Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
                <Users size={18} className="text-green-500" /> {editingId ? "Edit Account" : "Create Account"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition-colors cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Full Name</span>
                <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Ruwan Silva"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Email Address</span>
                <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="e.g. ruwan@example.com"
                  className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-zinc-100 outline-none focus:border-green-500 transition-colors" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Role</span>
                  <select value={newRole} onChange={(e) => setNewRole(e.target.value as Role)}
                    className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-slate-700 dark:text-zinc-300 outline-none focus:border-green-500 cursor-pointer">
                    {(["Student", "Owner", "Cashier", "Admin"] as Role[]).map((r) => <option key={r}>{r}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Status</span>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as Status)}
                    className="mt-1.5 w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-slate-700 dark:text-zinc-300 outline-none focus:border-green-500 cursor-pointer">
                    {(["Active", "Inactive"] as Status[]).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <button type="button" onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                  Cancel
                </button>
                <button type="submit"
                  className="px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold shadow-md shadow-green-500/20 active:scale-95 cursor-pointer transition-all">
                  {editingId ? "Save Changes" : "Create User"}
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
        title="Delete User"
        confirmLabel="Yes, Delete"
        message={(() => {
          const user = confirmDeleteId ? users.find((u) => u.id === confirmDeleteId) : null;
          return user ? `Remove "${user.name}"? This cannot be undone.` : "";
        })()}
      />

      <ConfirmDialog
        open={confirmStatusId !== null}
        onClose={() => setConfirmStatusId(null)}
        onConfirm={confirmStatusChange}
        title="Change Status"
        confirmLabel="Yes, Change"
        cancelLabel="No"
        variant="warning"
        message={(() => {
          const user = confirmStatusId ? users.find((u) => u.id === confirmStatusId) : null;
          return user ? `Change "${user.name}" status to "${confirmNewStatus}"?` : "";
        })()}
      />
    </div>
  );
}
