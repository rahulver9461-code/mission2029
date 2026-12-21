"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Home,
  Menu,
  NotebookPen,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useMission } from "./MissionProvider";
import { useSystemToday } from "@/lib/useSystemToday";
import { cn, formatDateShort } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  matchPrefixes: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Home", matchPrefixes: ["/"], icon: Home },
  { href: "/roadmap", label: "Study Plan", matchPrefixes: ["/roadmap", "/planner"], icon: CalendarCheck },
  { href: "/ncert", label: "NCERT Books", matchPrefixes: ["/ncert", "/subjects", "/lectures", "/bookmarks"], icon: BookOpen },
  { href: "/mcq", label: "Tests", matchPrefixes: ["/mcq"], icon: CheckCircle2 },
  { href: "/notes", label: "Notes", matchPrefixes: ["/notes"], icon: NotebookPen },
  { href: "/analytics", label: "Progress", matchPrefixes: ["/analytics", "/streaks", "/calendar", "/revision"], icon: BarChart3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { store, hydrated, storageError, dismissError, toasts, dismissToast } = useMission();
  const [mobileOpen, setMobileOpen] = useState(false);

  const today = useSystemToday();
  const todayMinutes = store.studyLogs[today]?.minutesStudied ?? 0;

  return (
    <div className="flex min-h-screen bg-[#070709] text-[#f4f1ea]">
      {/* Mobile overlay */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/75 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      {/* Simple Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[236px] flex-col border-r border-[#d4af37]/15 bg-[#0b0b0f] transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand */}
        <div className="flex h-[68px] items-center justify-between border-b border-[#d4af37]/15 px-5">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/15">
              <ShieldCheck className="h-4 w-4 text-[#f3d97e]" />
            </div>
            <div>
              <p className="font-display text-[15px] font-semibold tracking-wide text-[#f4f1ea]">
                UPSC <span className="gold-text">2029</span>
              </p>
              <p className="text-[10px] text-[#9e9b93]">My Study Companion</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#a19e96] lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 6 Main Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {MAIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.matchPrefixes.some((p) => pathname.startsWith(p));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium transition",
                  active
                    ? "bg-[#d4af37]/15 text-[#f3d97e] ring-1 ring-[#d4af37]/30"
                    : "text-[#c4c1b8] hover:bg-white/[0.04] hover:text-[#f4f1ea]"
                )}
              >
                <Icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-[#f3d97e]" : "text-[#8e8b83]")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Small Settings & Backup Area */}
        <div className="border-t border-[#d4af37]/12 px-3 py-3">
          <Link
            href="/settings"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm transition",
              pathname.startsWith("/settings")
                ? "bg-[#d4af37]/12 text-[#f3d97e]"
                : "text-[#9c9990] hover:bg-white/[0.04] hover:text-[#f4f1ea]"
            )}
          >
            <Settings className="h-4 w-4" />
            <span>Settings & Backup</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal Header */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#d4af37]/12 bg-[#09090d]/90 px-5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[#d4af37]/20 p-2 text-[#f3d97e] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm text-[#b7b4ac]">{hydrated ? formatDateShort(today) : "\u2014"}</span>
          </div>

          <Link
            href="/planner"
            className="tabular-nums rounded-full border border-[#d4af37]/25 bg-[#d4af37]/[0.08] px-4 py-1.5 text-sm font-medium text-[#f3d97e] transition hover:bg-[#d4af37]/15"
          >
            Today: {hydrated ? todayMinutes : 0} / {store.settings.dailyGoalMinutes} min
          </Link>
        </header>

        {/* Storage Error Notice */}
        {storageError ? (
          <div className="mx-5 mt-4 flex items-start justify-between gap-3 rounded-xl border border-[#e26464]/40 bg-[#e26464]/10 px-4 py-3 text-sm text-[#f7b5b5] lg:mx-8">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#e26464]" />
              <p className="text-xs">{storageError.message}</p>
            </div>
            <button
              type="button"
              onClick={dismissError}
              className="rounded px-2 py-1 text-xs hover:bg-white/10"
            >
              Close
            </button>
          </div>
        ) : null}

        {/* Page Body */}
        <main className={cn("mx-auto w-full flex-1 px-5 py-7 lg:px-8 lg:py-9", pathname === "/" ? "max-w-[980px]" : "max-w-[1360px]")}>
          {!hydrated ? (
            <div className="flex min-h-[40vh] items-center justify-center">
              <p className="text-sm text-[#a19e96]">Loading your study plan...</p>
            </div>
          ) : (
            children
          )}
        </main>

        {/* Subtle Footer */}
        <footer className="border-t border-white/[0.06] px-5 py-4 text-center text-xs text-[#706e67] lg:px-8">
          UPSC MISSION 2029 · Your data stays safely in this browser.
        </footer>
      </div>

      {/* Toast Container */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl",
              t.tone === "success" && "border-[#d4af37]/40 bg-[#141418] text-[#f3d97e]",
              t.tone === "error" && "border-[#e26464]/45 bg-[#1b1012] text-[#ffbdbd]",
              t.tone === "warning" && "border-[#e6a947]/45 bg-[#1a150c] text-[#f8d08b]",
              t.tone === "info" && "border-white/15 bg-[#141418] text-[#e6e3dc]"
            )}
          >
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-xs opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
