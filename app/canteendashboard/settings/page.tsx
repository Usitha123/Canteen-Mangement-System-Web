"use client";

import React, { useState } from "react";
import { Settings, Bell, Lock, Globe, User, Save, Eye, EyeOff, CheckCircle } from "lucide-react";

type Tab = "general" | "security" | "notifications" | "system";

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("general");

  // General Settings
  const [siteName,   setSiteName]   = useState("Meal Mate Admin");
  const [siteEmail,  setSiteEmail]  = useState("admin@mealmate.lk");
  const [currency,   setCurrency]   = useState("LKR");
  const [timezone,   setTimezone]   = useState("Asia/Colombo");

  // Security
  const [currentPwd,  setCurrentPwd]  = useState("");
  const [newPwd,      setNewPwd]      = useState("");
  const [confirmPwd,  setConfirmPwd]  = useState("");
  const [showPwd,     setShowPwd]     = useState(false);
  const [twoFactor,   setTwoFactor]   = useState(false);

  // Notifications
  const [emailNotif,  setEmailNotif]  = useState(true);
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [newUserNotif,setNewUserNotif]= useState(false);
  const [reportDigest,setReportDigest]= useState(true);

  // System
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [debugMode,       setDebugMode]       = useState(false);
  const [autoBackup,      setAutoBackup]      = useState(true);

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "general",       label: "General",       icon: <Globe size={16} /> },
    { key: "security",      label: "Security",      icon: <Lock size={16} /> },
    { key: "notifications", label: "Notifications", icon: <Bell size={16} /> },
    { key: "system",        label: "System",        icon: <Settings size={16} /> },
  ];

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-zinc-50 tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">Configure system preferences, security, and notifications.</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-400 rounded-xl text-sm font-semibold self-start sm:self-auto shadow-sm">
            <CheckCircle size={16} /> Changes saved!
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-6">

        {/* ── Sidebar Tabs ── */}
        <aside className="md:w-52 shrink-0">
          <nav className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl p-2 shadow-sm space-y-1">
            {TABS.map(({ key, label, icon }) => (
              <button key={key} onClick={() => setTab(key)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer text-left ${tab === key ? "bg-green-500 text-white shadow-md shadow-green-500/20" : "text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}>
                {icon} {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* ── Panel ── */}
        <div className="flex-1 min-w-0 bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">

          {/* General */}
          {tab === "general" && (
            <div className="space-y-6">
              <SectionTitle icon={<Globe size={18} className="text-green-500" />} title="General Settings" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Platform Name">
                  <input value={siteName} onChange={(e) => setSiteName(e.target.value)}
                    className="field-input" />
                </Field>
                <Field label="Admin Email">
                  <input type="email" value={siteEmail} onChange={(e) => setSiteEmail(e.target.value)}
                    className="field-input" />
                </Field>
                <Field label="Default Currency">
                  <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="field-input cursor-pointer">
                    <option value="LKR">LKR – Sri Lankan Rupee</option>
                    <option value="USD">USD – US Dollar</option>
                    <option value="EUR">EUR – Euro</option>
                  </select>
                </Field>
                <Field label="Timezone">
                  <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="field-input cursor-pointer">
                    <option value="Asia/Colombo">Asia/Colombo (UTC+5:30)</option>
                    <option value="UTC">UTC (UTC+0:00)</option>
                    <option value="Asia/Kolkata">Asia/Kolkata (UTC+5:30)</option>
                    <option value="America/New_York">America/New_York (UTC-5:00)</option>
                  </select>
                </Field>
              </div>
            </div>
          )}

          {/* Security */}
          {tab === "security" && (
            <div className="space-y-6">
              <SectionTitle icon={<Lock size={18} className="text-green-500" />} title="Security" />
              <div className="space-y-4 max-w-md">
                <Field label="Current Password">
                  <div className="relative">
                    <input type={showPwd ? "text" : "password"} value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)}
                      placeholder="Enter current password"
                      className="field-input pr-10" />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </Field>
                <Field label="New Password">
                  <input type={showPwd ? "text" : "password"} value={newPwd} onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Enter new password" className="field-input" />
                </Field>
                <Field label="Confirm New Password">
                  <input type={showPwd ? "text" : "password"} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Re-enter new password" className="field-input" />
                </Field>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-zinc-800">
                <ToggleRow
                  label="Two-Factor Authentication"
                  description="Require TOTP code on every admin login."
                  checked={twoFactor}
                  onChange={setTwoFactor}
                />
              </div>
            </div>
          )}

          {/* Notifications */}
          {tab === "notifications" && (
            <div className="space-y-6">
              <SectionTitle icon={<Bell size={18} className="text-green-500" />} title="Notification Preferences" />
              <div className="space-y-4 divide-y divide-slate-100 dark:divide-zinc-800">
                <ToggleRow label="Email Notifications" description="Receive general platform activity emails." checked={emailNotif} onChange={setEmailNotif} />
                <div className="pt-4">
                  <ToggleRow label="Order Alerts" description="Get notified when new orders are placed or updated." checked={orderAlerts} onChange={setOrderAlerts} />
                </div>
                <div className="pt-4">
                  <ToggleRow label="New User Registrations" description="Alerts when new users sign up." checked={newUserNotif} onChange={setNewUserNotif} />
                </div>
                <div className="pt-4">
                  <ToggleRow label="Daily Digest Report" description="Receive a summary email every morning." checked={reportDigest} onChange={setReportDigest} />
                </div>
              </div>
            </div>
          )}

          {/* System */}
          {tab === "system" && (
            <div className="space-y-6">
              <SectionTitle icon={<Settings size={18} className="text-green-500" />} title="System Configuration" />
              <div className="space-y-4 divide-y divide-slate-100 dark:divide-zinc-800">
                <ToggleRow
                  label="Maintenance Mode"
                  description="Take the platform offline for maintenance. Users will see a maintenance page."
                  checked={maintenanceMode}
                  onChange={setMaintenanceMode}
                  danger
                />
                <div className="pt-4">
                  <ToggleRow label="Debug Mode" description="Enable verbose error logging in the application." checked={debugMode} onChange={setDebugMode} danger />
                </div>
                <div className="pt-4">
                  <ToggleRow label="Automatic Database Backups" description="Trigger daily snapshots of the database." checked={autoBackup} onChange={setAutoBackup} />
                </div>
              </div>

              {/* DB info card */}
              <div className="mt-6 p-4 bg-slate-50 dark:bg-zinc-800/50 rounded-xl border border-slate-200 dark:border-zinc-700/60 text-sm">
                <p className="font-semibold text-slate-700 dark:text-zinc-300 mb-3">Database Information</p>
                <div className="space-y-2 text-slate-500 dark:text-zinc-400">
                  {[
                    ["Connection", "PostgreSQL 15 (Primary)"],
                    ["Last Backup", "2026-07-08 at 02:00 AM"],
                    ["DB Size", "256 MB"],
                    ["Active Sessions", "12"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-xs font-medium text-slate-400 dark:text-zinc-500">{k}</span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Save Button ── */}
          <div className="mt-8 pt-5 border-t border-slate-100 dark:border-zinc-800 flex justify-end">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-md shadow-green-500/20 transition-all cursor-pointer"
            >
              <Save size={15} /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Small reusable components ── */

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-1">
      {icon}
      <h2 className="text-base font-bold text-slate-800 dark:text-zinc-100">{title}</h2>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5">{label}</span>
      {children}
    </label>
  );
}

function ToggleRow({
  label, description, checked, onChange, danger = false,
}: {
  label: string; description: string; checked: boolean; onChange: (v: boolean) => void; danger?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className={`text-sm font-semibold ${danger && checked ? "text-red-600 dark:text-red-400" : "text-slate-800 dark:text-zinc-200"}`}>{label}</p>
        <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
          checked
            ? danger ? "bg-red-500" : "bg-green-500"
            : "bg-slate-200 dark:bg-zinc-700"
        }`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );
}