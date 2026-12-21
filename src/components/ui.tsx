"use client";

import React from "react";
import { SUBJECT_META, cn } from "@/lib/utils";
import type { SubjectId } from "@/lib/types";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#d4af37]/15 pb-5">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d4af37]">
          {eyebrow}
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#f4f1ea]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#a19e96]">{subtitle}</p>
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2.5">{action}</div> : null}
    </div>
  );
}

export function SubjectBadge({ subjectId }: { subjectId: SubjectId | "general" }) {
  const meta = SUBJECT_META[subjectId];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        meta.badgeClass
      )}
    >
      {meta.short}
    </span>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = "#d4af37",
  height = "h-2",
  className,
}: {
  value: number;
  max?: number;
  color?: string;
  height?: string;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cn("w-full overflow-hidden rounded-full bg-white/[0.06]", height, className)}>
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

export function ProgressRing({
  percent,
  size = 92,
  stroke = 7,
  label,
  sublabel,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  label: string;
  sublabel?: string;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#goldRingGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
        <defs>
          <linearGradient id="goldRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3d97e" />
            <stop offset="100%" stopColor="#b59023" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="tabular-nums text-base font-bold text-[#f4f1ea]">{label}</span>
        {sublabel ? <span className="text-[10px] text-[#a19e96]">{sublabel}</span> : null}
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="gold-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#9e9b93]">{label}</p>
          <p className="tabular-nums mt-2 font-display text-3xl font-semibold text-[#f4f1ea]">{value}</p>
          {hint ? <p className="mt-1 text-xs text-[#a19e96]">{hint}</p> : null}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/25 bg-[#d4af37]/10 text-[#f3d97e]">
          {icon}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="gold-card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#d4af37]/25 bg-[#d4af37]/10 text-[#f3d97e]">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#f4f1ea]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#a19e96]">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  maxWidth = "max-w-xl",
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn("gold-card max-h-[90vh] w-full overflow-y-auto border-[#d4af37]/30 p-6", maxWidth)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#d4af37]/15 pb-3">
          <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm text-[#a19e96] transition hover:bg-white/5 hover:text-[#f4f1ea]"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
