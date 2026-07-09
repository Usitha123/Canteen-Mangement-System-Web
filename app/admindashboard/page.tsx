"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Users as UsersIcon,
  Store,
  ShoppingCart,
  DollarSign,
  Plus,
  Clock,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import StatCard from "./components/StatCard";
import RecentTable from "./components/RecentTable";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

interface Stats {
  totalUsers: number;
  totalUsersChange: number | null;
  activeCanteens: number;
  activeCanteensChange: number | null;
  ordersToday: number;
  ordersTodayChange: number | null;
  revenueToday: number;
  revenueTodayChange: number | null;
}

interface TrendDay {
  label: string;
  orders: number;
  revenue: number;
}

interface Activity {
  time: string;
  timestamp: number;
  text: string;
  type: "update" | "user" | "order";
}

// ── Day-boundary helpers (local time) ──
function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null; // undefined % change from zero baseline
  return ((current - previous) / previous) * 100;
}
function formatChange(change: number | null): { text: string; type: "positive" | "negative" } {
  if (change === null) return { text: "—", type: "positive" };
  const sign = change >= 0 ? "+" : "";
  return { text: `${sign}${change.toFixed(1)}%`, type: change >= 0 ? "positive" : "negative" };
}
function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [trend, setTrend] = useState<TrendDay[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const now = new Date();
      const todayStart = startOfDay(now);
      const todayEnd = addDays(todayStart, 1);
      const yesterdayStart = addDays(todayStart, -1);
      const sevenDaysAgoStart = addDays(todayStart, -6); // 7-day window including today

      // ── Total users (current vs. 7-days-ago baseline) ──
      const [{ count: totalUsersNow }, { count: totalUsersPrev }] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "user"),
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "user")
          .lt("created_at", sevenDaysAgoStart.toISOString()),
      ]);

      // ── Active canteens (current vs. 7-days-ago baseline) ──
      const [{ count: activeCanteensNow }, { count: activeCanteensPrev }] = await Promise.all([
        supabase.from("canteens").select("*", { count: "exact", head: true }).eq("is_active", true),
        supabase
          .from("canteens")
          .select("*", { count: "exact", head: true })
          .eq("is_active", true)
          .lt("created_at", sevenDaysAgoStart.toISOString()),
      ]);

      // ── Orders in the last 7 days (reused for trend + today/yesterday stats) ──
      const { data: recentOrders, error: ordersErr } = await supabase
        .from("orders")
        .select("id, order_number, status, total_amount, created_at")
        .gte("created_at", sevenDaysAgoStart.toISOString())
        .lt("created_at", todayEnd.toISOString());

      if (ordersErr) throw ordersErr;

      const orders = recentOrders ?? [];

      const ordersTodayList = orders.filter(
        (o) => new Date(o.created_at) >= todayStart && new Date(o.created_at) < todayEnd
      );
      const ordersYesterdayList = orders.filter(
        (o) => new Date(o.created_at) >= yesterdayStart && new Date(o.created_at) < todayStart
      );

      const revenueOf = (list: typeof orders) =>
        list.filter((o) => o.status === "completed").reduce((sum, o) => sum + Number(o.total_amount), 0);

      const revenueToday = revenueOf(ordersTodayList);
      const revenueYesterday = revenueOf(ordersYesterdayList);

      // ── Build 7-day trend (oldest → newest) ──
      const trendDays: TrendDay[] = [];
      for (let i = 6; i >= 0; i--) {
        const dayStart = addDays(todayStart, -i);
        const dayEnd = addDays(dayStart, 1);
        const dayOrders = orders.filter(
          (o) => new Date(o.created_at) >= dayStart && new Date(o.created_at) < dayEnd
        );
        trendDays.push({
          label: dayStart.toLocaleDateString(undefined, { weekday: "short" }),
          orders: dayOrders.length,
          revenue: revenueOf(dayOrders),
        });
      }

      setStats({
        totalUsers: totalUsersNow ?? 0,
        totalUsersChange: pctChange(totalUsersNow ?? 0, totalUsersPrev ?? 0),
        activeCanteens: activeCanteensNow ?? 0,
        activeCanteensChange: pctChange(activeCanteensNow ?? 0, activeCanteensPrev ?? 0),
        ordersToday: ordersTodayList.length,
        ordersTodayChange: pctChange(ordersTodayList.length, ordersYesterdayList.length),
        revenueToday,
        revenueTodayChange: pctChange(revenueToday, revenueYesterday),
      });
      setTrend(trendDays);

      // ── Derived activity feed (no audit_log table exists yet) ──
      const [{ data: completedOrders }, { data: newCanteens }, { data: newOwners }] = await Promise.all([
        supabase
          .from("orders")
          .select("order_number, updated_at, canteen:canteens(name)")
          .eq("status", "completed")
          .order("updated_at", { ascending: false })
          .limit(3),
        supabase
          .from("canteens")
          .select("name, created_at")
          .order("created_at", { ascending: false })
          .limit(2),
        supabase
          .from("profiles")
          .select("full_name, created_at")
          .eq("role", "canteen_owner")
          .order("created_at", { ascending: false })
          .limit(2),
      ]);

      const feed: Activity[] = [
        ...((completedOrders ?? []) as any[]).map((o) => ({
          time: timeAgo(o.updated_at),
          timestamp: new Date(o.updated_at).getTime(),
          text: `Order ${o.order_number} completed at ${o.canteen?.name ?? "a canteen"}`,
          type: "order" as const,
        })),
        ...((newCanteens ?? []) as any[]).map((c) => ({
          time: timeAgo(c.created_at),
          timestamp: new Date(c.created_at).getTime(),
          text: `New canteen '${c.name}' registered`,
          type: "update" as const,
        })),
        ...((newOwners ?? []) as any[]).map((p) => ({
          time: timeAgo(p.created_at),
          timestamp: new Date(p.created_at).getTime(),
          text: `New canteen owner account '${p.full_name ?? "Unnamed"}' created`,
          type: "user" as const,
        })),
      ].sort((a, b) => b.timestamp - a.timestamp).slice(0, 4);

      setActivities(feed);
    } catch (err: any) {
      setError(err.message ?? "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const maxTrendValue = Math.max(1, ...trend.map((d) => d.revenue));

  const activityIcon = (type: Activity["type"]) => {
    if (type === "order") return <ShoppingCart size={14} />;
    if (type === "user") return <UserPlus size={14} />;
    return <CheckCircle2 size={14} />;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-800 dark:text-zinc-50">
            Overview Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Real-time analytics and general metrics for MealMate operations.
          </p>
        </div>


      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl text-sm text-red-700 dark:text-red-400">
          <AlertCircle size={16} className="shrink-0" />
          <span className="flex-1">{error}</span>
        </div>
      )}

      {loading || !stats ? (
        <div className="py-14 flex flex-col items-center gap-2 text-slate-400 dark:text-zinc-600">
          <Loader2 size={28} className="animate-spin" />
          <p className="text-sm">Loading dashboard…</p>
        </div>
      ) : (
        <>
          {/* Grid of StatCards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              title="Total Users"
              value={stats.totalUsers.toLocaleString()}
              change={formatChange(stats.totalUsersChange).text}
              changeType={formatChange(stats.totalUsersChange).type}
              icon={<UsersIcon size={20} className="text-green-500" />}
            />
            <StatCard
              title="Active Canteens"
              value={stats.activeCanteens.toLocaleString()}
              change={formatChange(stats.activeCanteensChange).text}
              changeType={formatChange(stats.activeCanteensChange).type}
              icon={<Store size={20} className="text-green-500" />}
            />
            <StatCard
              title="Orders Today"
              value={stats.ordersToday.toLocaleString()}
              change={formatChange(stats.ordersTodayChange).text}
              changeType={formatChange(stats.ordersTodayChange).type}
              icon={<ShoppingCart size={20} className="text-green-500" />}
            />
            <StatCard
              title="Revenue Today"
              value={`Rs. ${stats.revenueToday.toLocaleString()}`}
              change={formatChange(stats.revenueTodayChange).text}
              changeType={formatChange(stats.revenueTodayChange).type}
              icon={<DollarSign size={20} className="text-green-500" />}
            />
          </div>

          {/* Charts & Analytics / Status Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Analytics Chart Block */}
            <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl p-5 lg:col-span-2 shadow-sm flex flex-col justify-between transition-colors duration-200">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-zinc-100">
                    Revenue & Orders Trend
                  </h3>
                  <span className="text-xs font-semibold bg-slate-100 dark:bg-zinc-850 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-zinc-300">
                    Last 7 Days
                  </span>
                </div>
                <p className="text-xs text-slate-400 dark:text-zinc-500 mb-6">
                  Daily earnings and orders summary across all canteens
                </p>
              </div>

              {/* SVG Column Chart */}
              <div className="h-64 flex items-end justify-between px-2 pt-4 relative">
                <div className="absolute inset-x-0 bottom-8 h-px bg-slate-100 dark:bg-zinc-800/80" />
                <div className="absolute inset-x-0 bottom-24 h-px bg-slate-100 dark:bg-zinc-800/50" />
                <div className="absolute inset-x-0 bottom-40 h-px bg-slate-100 dark:bg-zinc-800/50" />

                {trend.map((day, idx) => {
                  const heightPct = (day.revenue / maxTrendValue) * 100;
                  return (
                    <div key={idx} className="flex flex-col items-center flex-1 group z-10">
                      <div className="absolute bottom-full mb-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 bg-slate-900 dark:bg-zinc-800 text-white text-[10px] rounded-lg p-2 shadow-lg text-center z-20">
                        <p className="font-bold">Rs. {day.revenue.toLocaleString()}</p>
                        <p className="text-slate-400 font-medium">{day.orders} Orders</p>
                      </div>

                      <div
                        className="w-8 sm:w-10 rounded-t-lg bg-green-100 dark:bg-zinc-800/80 group-hover:bg-gradient-to-t group-hover:from-green-500 group-hover:to-emerald-400 group-hover:shadow-lg group-hover:shadow-green-500/20 transition-all duration-300 relative cursor-pointer"
                        style={{ height: `calc(${Math.max(heightPct, 3)}% * 1.8)` }}
                      >
                        <div className="absolute inset-x-0 top-0 h-1 bg-green-500/20 dark:bg-emerald-400/40 rounded-t-lg opacity-0 group-hover:opacity-100" />
                      </div>

                      <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 mt-2">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Activity Log */}
            <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl p-5 shadow-sm transition-colors duration-200 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-zinc-100 mb-5">
                  Activity Logs
                </h3>

                {activities.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-zinc-600 italic">No recent activity yet.</p>
                ) : (
                  <div className="space-y-4">
                    {activities.map((act, index) => (
                      <div key={index} className="flex gap-3">
                        <div className="relative">
                          <div className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-zinc-800 flex items-center justify-center text-green-500">
                            {activityIcon(act.type)}
                          </div>
                          {index !== activities.length - 1 && (
                            <span className="absolute top-8 left-4 bottom-[-16px] w-0.5 bg-slate-100 dark:bg-zinc-800" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500">
                            {act.time}
                          </p>
                          <p className="text-xs text-slate-700 dark:text-zinc-300 mt-0.5 leading-relaxed">
                            {act.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button className="w-full mt-6 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850 rounded-xl text-xs font-semibold text-slate-600 dark:text-zinc-400 transition-colors">
                View All Audit Logs
              </button>
            </div>
          </div>
        </>
      )}

      {/* Recent Table Grid */}
      <RecentTable />
    </div>
  );
}
