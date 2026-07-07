"use client";

import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Users,
  CreditCard,
  Building2,
  Settings,
  LogOut,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">

      {/* HEADER */}
      <header className="flex justify-between items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">

        <div className="flex items-center gap-4">
          <button className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
            <LogOut className="h-5 w-5" />
          </button>

          <div>
            <p className="text-sm text-zinc-500">Welcome back</p>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
              Admin
            </h1>
          </div>
        </div>

        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full">
          <Sparkles className="h-4 w-4" />
          Language
        </button>
      </header>

      {/* OVERVIEW */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">

        <Card icon={<Users />} label="Children" value="142" color="indigo" />
        <Card icon={<Building2 />} label="Classes" value="8" color="emerald" />
        <Card icon={<BookOpen />} label="Staff" value="24" color="amber" />
        <Card icon={<ShieldCheck />} label="Compliance" value="100%" color="pink" />

      </section>

      {/* QUICK ACTIONS */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">

        <Action icon={<CreditCard />} label="Subscriptions" />
        <Action icon={<PlusCircle />} label="Add Class" />
        <Action icon={<Users />} label="Users" />
        <Action icon={<Settings />} label="Settings" />

      </section>

      {/* ALERTS */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-4">

        <div className="flex gap-3">
          <CheckCircle2 className="text-emerald-500" />
          <div>
            <p className="font-semibold">Backup completed</p>
            <p className="text-xs text-zinc-500">Today 3:00 AM</p>
          </div>
        </div>

        <div className="flex gap-3">
          <AlertCircle className="text-amber-500" />
          <div>
            <p className="font-semibold">Low student ratio alert</p>
            <p className="text-xs text-zinc-500">Yesterday 4:32 PM</p>
          </div>
        </div>

      </section>
    </div>
  );
}

/* COMPONENTS */

function Card({ icon, label, value, color }: any) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl">
      <div className="mb-2 text-indigo-500">{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}

function Action({ icon, label }: any) {
  return (
    <button className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl flex flex-col items-center">
      <div className="text-indigo-500 mb-2">{icon}</div>
      <span className="text-sm font-semibold">{label}</span>
    </button>
  );
}