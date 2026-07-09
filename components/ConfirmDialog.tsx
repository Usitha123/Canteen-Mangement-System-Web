"use client";

import React from "react";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";

type ConfirmVariant = "danger" | "warning";

interface ConfirmDialogProps {
  /** Whether the dialog is visible */
  open: boolean;
  /** Called when the user cancels / clicks outside / presses No */
  onClose: () => void;
  /** Called when the user confirms the action */
  onConfirm: () => void;
  /** Dialog title */
  title: string;
  /** Message body – can be a plain string or JSX */
  message: string | React.ReactNode;
  /** Label for the confirm button (default "Yes") */
  confirmLabel?: string;
  /** Label for the cancel button (default "No") */
  cancelLabel?: string;
  /** Show a spinner and disable buttons while an async operation runs */
  loading?: boolean;
  /**
   * Visual variant:
   * - "danger"  → red Trash2 icon, red confirm button (delete, logout)
   * - "warning" → amber AlertTriangle icon, amber confirm button (toggle)
   */
  variant?: ConfirmVariant;
  /** Override the default variant icon entirely */
  icon?: React.ReactNode;
}

const VARIANT_CONFIG: Record<
  ConfirmVariant,
  {
    icon: React.ReactNode;
    bgClass: string;
    iconClass: string;
    btnClass: string;
  }
> = {
  danger: {
    icon: <Trash2 size={20} />,
    bgClass: "bg-red-100 dark:bg-red-950/30",
    iconClass: "text-red-600 dark:text-red-400",
    btnClass: "bg-red-500 hover:bg-red-600",
  },
  warning: {
    icon: <AlertTriangle size={20} />,
    bgClass: "bg-amber-100 dark:bg-amber-950/30",
    iconClass: "text-amber-600 dark:text-amber-400",
    btnClass: "bg-amber-500 hover:bg-amber-600",
  },
};

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Yes",
  cancelLabel = "No",
  loading = false,
  variant = "danger",
  icon: customIcon,
}: ConfirmDialogProps) {
  if (!open) return null;

  const config = VARIANT_CONFIG[variant];
  const iconElement = customIcon ?? config.icon;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={loading ? undefined : onClose}
      />

      {/* Dialog */}
      <div className="relative z-10 w-full max-w-sm bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`w-10 h-10 shrink-0 rounded-full ${config.bgClass} flex items-center justify-center`}
          >
            <div className={config.iconClass}>{iconElement}</div>
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-zinc-100">
              {title}
            </h3>
            <div className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
              {message}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2.5 rounded-xl ${config.btnClass} text-white text-sm font-semibold shadow-md cursor-pointer transition-all active:scale-95 disabled:opacity-60 flex items-center gap-1.5`}
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
