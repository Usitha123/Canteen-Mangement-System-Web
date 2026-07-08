"use client";

import React from "react";
import {
  Users as UsersIcon,
  Store,
  ShoppingCart,
  DollarSign,
  Plus,
  Clock,
  TrendingUp
} from "lucide-react";
import StatCard from "./components/StatCard";
import RecentTable from "./components/RecentTable";

export default function AdminDashboard() {
  // Activity Feed Data
  const activities = [
    {
      time: "10 mins ago",
      text: "Main Cafeteria changed item 'Chicken Biryani' price to Rs. 350",
      type: "update",
    },
    {
      time: "25 mins ago",
      text: "New canteen owner account 'Amal Silva' approved",
      type: "user",
    },
    {
      time: "1 hour ago",
      text: "Order #4521 completed at Engineering Canteen",
      type: "order",
    },
    {
      time: "2 hours ago",
      text: "Server configuration backup completed successfully",
      type: "system",
    },
  ];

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

        <button className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-green-500/10 cursor-pointer">
          <Plus size={16} />
          Register New Outlet
        </button>
      </div>

      {/* Grid of StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Users"
          value="2,450"
          change="+12.5%"
          changeType="positive"
          icon={<UsersIcon size={20} className="text-green-500" />}
        />
        <StatCard
          title="Active Canteens"
          value="18"
          change="+5.0%"
          changeType="positive"
          icon={<Store size={20} className="text-green-500" />}
        />
        <StatCard
          title="Orders Today"
          value="320"
          change="-2.1%"
          changeType="negative"
          icon={<ShoppingCart size={20} className="text-green-500" />}
        />
        <StatCard
          title="Revenue Today"
          value="Rs. 125,000"
          change="+18.2%"
          changeType="positive"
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
              <select className="text-xs font-semibold bg-slate-100 dark:bg-zinc-850 border-none outline-none rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-zinc-300">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>This Year</option>
              </select>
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

            {[
              { label: "Mon", height: "45%", orders: "210", rev: "Rs. 75K" },
              { label: "Tue", height: "65%", orders: "285", rev: "Rs. 95K" },
              { label: "Wed", height: "55%", orders: "240", rev: "Rs. 82K" },
              { label: "Thu", height: "80%", orders: "310", rev: "Rs. 115K" },
              { label: "Fri", height: "95%", orders: "390", rev: "Rs. 140K" },
              { label: "Sat", height: "30%", orders: "150", rev: "Rs. 45K" },
              { label: "Sun", height: "40%", orders: "190", rev: "Rs. 60K" },
            ].map((day, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center flex-1 group z-10"
              >
                <div className="absolute bottom-full mb-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 bg-slate-900 dark:bg-zinc-800 text-white text-[10px] rounded-lg p-2 shadow-lg text-center z-20">
                  <p className="font-bold">{day.rev}</p>
                  <p className="text-slate-400 font-medium">{day.orders} Orders</p>
                </div>
                
                <div
                  className="w-8 sm:w-10 rounded-t-lg bg-green-100 dark:bg-zinc-800/80 group-hover:bg-gradient-to-t group-hover:from-green-500 group-hover:to-emerald-400 group-hover:shadow-lg group-hover:shadow-green-500/20 transition-all duration-300 relative cursor-pointer"
                  style={{ height: `calc(${day.height} * 1.8)` }}
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-green-500/20 dark:bg-emerald-400/40 rounded-t-lg opacity-0 group-hover:opacity-100" />
                </div>
                
                <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 mt-2">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Canteen Activity Log */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl p-5 shadow-sm transition-colors duration-200 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-zinc-100 mb-5">
              Activity Logs
            </h3>

            <div className="space-y-4">
              {activities.map((act, index) => (
                <div key={index} className="flex gap-3">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-zinc-800 flex items-center justify-center text-green-500">
                      <Clock size={14} />
                    </div>
                    {index !== activities.length - 1 && (
                      <span className="absolute top-8 left-4 bottom-[-16px] w-0.5 bg-slate-100 dark:bg-zinc-800" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500">
                      {act.time}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-zinc-300 mt-0.5 leading-relaxed truncate-2-lines">
                      {act.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full mt-6 py-2 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-850 rounded-xl text-xs font-semibold text-slate-600 dark:text-zinc-400 transition-colors">
            View All Audit Logs
          </button>
        </div>
      </div>

      {/* Recent Table Grid */}
      <RecentTable />
    </div>
  );
}