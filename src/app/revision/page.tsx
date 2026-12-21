"use client";

import React, { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Plus, Repeat, Trash2 } from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { EmptyState, Modal, PageHeader, SubjectBadge } from "@/components/ui";
import { useSystemToday } from "@/lib/useSystemToday";
import type { SubjectId } from "@/lib/types";
import {
  REVISION_INTERVALS_DAYS,
  SUBJECT_META,
  cn,
  formatDateShort,
} from "@/lib/utils";

type Tab = "due" | "overdue" | "upcoming" | "all";

export default function RevisionPage() {
  const { store, addRevision, markRevisionDone, rescheduleRevision, deleteRevision } = useMission();
  const today = useSystemToday();
  const [tab, setTab] = useState<Tab>("all");
  const [openAdd, setOpenAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState<SubjectId | "general">("polity");
  const [dueDate, setDueDate] = useState(today);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const counts = useMemo(() => {
    const overdue = store.revisions.filter((r) => r.nextDueDate < today).length;
    const due = store.revisions.filter((r) => r.nextDueDate === today).length;
    const upcoming = store.revisions.filter((r) => r.nextDueDate > today).length;
    return { overdue, due, upcoming, all: store.revisions.length };
  }, [store.revisions, today]);

  const items = useMemo(() => {
    const list = store.revisions.filter((r) => {
      if (tab === "overdue") return r.nextDueDate < today;
      if (tab === "due") return r.nextDueDate === today;
      if (tab === "upcoming") return r.nextDueDate > today;
      return true;
    });
    return [...list].sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
  }, [store.revisions, tab, today]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a revision topic title.");
      return;
    }
    setError("");
    addRevision({
      title: title.trim(),
      subjectId,
      sourceType: "custom",
      nextDueDate: dueDate || today,
      notes: notes.trim(),
    });
    setTitle("");
    setNotes("");
    setDueDate(today);
    setOpenAdd(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Active Recall Engine"
        title="Spaced Revision Scheduler"
        subtitle="Lock concepts into long-term memory using expanding UPSC revision intervals: Day 1 → 3 → 7 → 21 → 45."
        action={
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            Schedule Revision
          </button>
        }
      />

      {/* Interval Legend & Filter Tabs */}
      <div className="gold-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `All (${counts.all})` },
                { id: "overdue", label: `Overdue (${counts.overdue})` },
                { id: "due", label: `Due Today (${counts.due})` },
                { id: "upcoming", label: `Upcoming (${counts.upcoming})` },
              ] as { id: Tab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                  tab === t.id
                    ? "border-[#d4af37]/50 bg-[#d4af37]/20 text-[#f3d97e]"
                    : "border-white/10 text-[#a19e96] hover:border-[#d4af37]/30"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#9c988f]">
            <Repeat className="h-3.5 w-3.5 text-[#d4af37]" />
            Intervals:{" "}
            {REVISION_INTERVALS_DAYS.map((d, i) => (
              <span key={d} className="font-mono text-[#d4af37]">
                {d}d{i < REVISION_INTERVALS_DAYS.length - 1 ? " → " : ""}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4">
          {items.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-6 w-6" />}
              title="No revisions in this view"
              description="Push chapters from NCERT Tracker, topics from 6 GS Modules, or create a custom revision card."
            />
          ) : (
            <div className="space-y-3">
              {items.map((rev) => {
                const isOverdue = rev.nextDueDate < today;
                const isDue = rev.nextDueDate === today;
                const nextIntervalDays = REVISION_INTERVALS_DAYS[Math.min(4, rev.stage + 1)];
                return (
                  <div
                    key={rev.id}
                    className={cn(
                      "rounded-xl border p-4 transition",
                      isOverdue
                        ? "border-[#e26464]/35 bg-[#e26464]/[0.05]"
                        : isDue
                        ? "border-[#d4af37]/40 bg-[#d4af37]/[0.06]"
                        : "border-white/[0.08] bg-white/[0.02]"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <SubjectBadge subjectId={rev.subjectId} />
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                              isOverdue
                                ? "border-[#e26464]/40 bg-[#e26464]/15 text-[#f8adad]"
                                : isDue
                                ? "border-[#d4af37]/45 bg-[#d4af37]/15 text-[#f3d97e]"
                                : "border-white/10 text-[#9c988f]"
                            )}
                          >
                            {isOverdue ? "Overdue" : isDue ? "Due Today" : formatDateShort(rev.nextDueDate)}
                          </span>
                          <span className="font-mono text-[11px] text-[#a19e96]">
                            Stage {rev.stage + 1}/5 · {rev.revisionCount}× revised
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-semibold text-[#f4f1ea]">{rev.title}</h3>
                        {rev.notes ? (
                          <p className="mt-1 text-xs leading-relaxed text-[#b2aea6]">{rev.notes}</p>
                        ) : null}
                        {rev.lastRevisedDate ? (
                          <p className="mt-1 text-[11px] text-[#848179]">
                            Last revised: {formatDateShort(rev.lastRevisedDate)}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => markRevisionDone(rev.id)}
                          className="gold-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Revised (+{nextIntervalDays}d)
                        </button>
                        <label className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-[11px] text-[#a19e96]">
                          <Calendar className="h-3 w-3" />
                          <input
                            type="date"
                            value={rev.nextDueDate}
                            onChange={(e) => {
                              if (e.target.value) rescheduleRevision(rev.id, e.target.value);
                            }}
                            aria-label="Reschedule revision date"
                            className="bg-transparent text-xs text-[#e6e3dc] outline-none"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => deleteRevision(rev.id)}
                          aria-label="Delete revision"
                          className="rounded-lg p-1.5 text-[#7f7c75] hover:bg-[#e26464]/15 hover:text-[#e26464]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Modal open={openAdd} title="Schedule New Revision Item" onClose={() => setOpenAdd(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          {error ? (
            <p className="rounded-lg border border-[#e26464]/40 bg-[#e26464]/10 px-3 py-2 text-xs text-[#ffbdbd]">
              {error}
            </p>
          ) : null}
          <label className="block text-xs text-[#b7b4ac]">
            Topic / Chapter Title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Parliament Legislative Procedure & Joint Sitting"
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-[#b7b4ac]">
              Subject
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as SubjectId | "general")}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              >
                {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
                  <option key={sid} value={sid}>{SUBJECT_META[sid].label}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-[#b7b4ac]">
              First Due Date
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              />
            </label>
          </div>
          <label className="block text-xs text-[#b7b4ac]">
            Recall Prompt / Key Pointers
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Key facts, articles, exceptions, or diagrams to recall without peeking..."
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="gold-btn-ghost rounded-xl px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="gold-btn rounded-xl px-4 py-2 text-sm">
              Add to Queue
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
