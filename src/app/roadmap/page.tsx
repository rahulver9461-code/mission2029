"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Compass,
  ExternalLink,
  PlaySquare,
  Plus,
  Trash2,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { Modal, PageHeader, ProgressBar, SubjectBadge } from "@/components/ui";
import {
  CURRICULUM_WEEKS,
  FOUNDATION_END_DATE,
  FOUNDATION_START_DATE,
  MONTH_SEQUENCE,
} from "@/data/curriculum";
import type { MilestoneStatus, SubjectId } from "@/lib/types";
import { SUBJECT_META, cn, formatDateShort } from "@/lib/utils";

const STATUS_OPTIONS: { value: MilestoneStatus; label: string; color: string }[] = [
  { value: "pending", label: "Pending", color: "text-[#a19e96] border-white/15 bg-white/[0.04]" },
  { value: "in_progress", label: "In Progress", color: "text-[#f3d97e] border-[#d4af37]/40 bg-[#d4af37]/15" },
  { value: "completed", label: "Completed", color: "text-[#80dfaf] border-[#45c486]/40 bg-[#45c486]/15" },
];

function RoadmapContent() {
  const searchParams = useSearchParams();
  const initialMonth = Number(searchParams.get("month"));
  const {
    store,
    setMilestoneStatus,
    addMilestone,
    deleteMilestone,
    toggleCurriculumTask,
  } = useMission();

  const [selectedMonth, setSelectedMonth] = useState<number | "all">(
    initialMonth >= 1 && initialMonth <= 6 ? initialMonth : "all"
  );
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({ 1: true });
  const [openAdd, setOpenAdd] = useState(false);

  const [month, setMonth] = useState(1);
  const [weekLabel, setWeekLabel] = useState("Week 1");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState<SubjectId | "general">("history");
  const [dueDate, setDueDate] = useState(FOUNDATION_START_DATE);
  const [formError, setFormError] = useState("");

  const completedTaskMap = store.curriculumCompletedTaskIds ?? {};

  const stats = useMemo(() => {
    const total = store.roadmap.length;
    const completed = store.roadmap.filter((m) => m.status === "completed").length;
    const inProgress = store.roadmap.filter((m) => m.status === "in_progress").length;

    const totalTasks = CURRICULUM_WEEKS.reduce(
      (s, w) => s + w.days.reduce((sd, d) => sd + d.tasks.length, 0),
      0
    );
    const doneTasks = CURRICULUM_WEEKS.reduce(
      (s, w) =>
        s + w.days.reduce((sd, d) => sd + d.tasks.filter((t) => completedTaskMap[t.id]).length, 0),
      0
    );
    return {
      total,
      completed,
      inProgress,
      pct: total > 0 ? Math.round((completed / total) * 100) : 0,
      totalTasks,
      doneTasks,
      taskPct: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
    };
  }, [store.roadmap, completedTaskMap]);

  const monthsToShow = selectedMonth === "all" ? [1, 2, 3, 4, 5, 6] : [selectedMonth];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please enter a milestone title.");
      return;
    }
    setFormError("");
    addMilestone({
      month,
      weekLabel: weekLabel.trim() || `Week ${month * 4}`,
      title: title.trim(),
      description: description.trim() || "Custom target milestone.",
      subjectId,
      status: "pending",
      dueDate,
    });
    setTitle("");
    setDescription("");
    setOpenAdd(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`180 Days · 26 Weeks · ${formatDateShort(FOUNDATION_START_DATE)} – ${formatDateShort(FOUNDATION_END_DATE)}`}
        title="Six-Month Study Plan (180 Days)"
        subtitle="Complete date-wise 120-minute daily plan: History → Geography → Polity → Economy → Environment, Science & Art → Revision, CSAT, PYQs & Mocks. Every day includes reading, free lecture, notes, MCQs & revision."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/planner"
              className="gold-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              <Clock className="h-4 w-4" />
              Open Full Timer
            </Link>
            <button
              type="button"
              onClick={() => setOpenAdd(true)}
              className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
            >
              <Plus className="h-4 w-4" />
              Add Milestone
            </button>
          </div>
        }
      />

      {/* Overall Summary */}
      <div className="gold-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#f3d97e]">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#a19e96]">
                Foundation Progress (Manual Check-offs)
              </p>
              <p className="tabular-nums font-display text-2xl font-semibold text-[#f4f1ea]">
                {stats.completed}/{stats.total} Weeks ·{" "}
                <span className="gold-text">{stats.doneTasks}/{stats.totalTasks} Daily Tasks</span> ({stats.taskPct}%)
              </p>
            </div>
          </div>
          <div className="flex gap-4 text-xs">
            <div className="rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.06] px-4 py-2.5 text-center">
              <p className="tabular-nums text-lg font-bold text-[#f3d97e]">{stats.inProgress}</p>
              <p className="text-[#a19e96]">In Progress</p>
            </div>
            <div className="rounded-xl border border-[#45c486]/25 bg-[#45c486]/[0.06] px-4 py-2.5 text-center">
              <p className="tabular-nums text-lg font-bold text-[#80dfaf]">{stats.completed}</p>
              <p className="text-[#a19e96]">Completed</p>
            </div>
          </div>
        </div>
        <ProgressBar value={stats.doneTasks} max={Math.max(1, stats.totalTasks)} className="mt-4" height="h-2.5" />

        {/* Month Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedMonth("all")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
              selectedMonth === "all"
                ? "border-[#d4af37]/50 bg-[#d4af37]/20 text-[#f3d97e]"
                : "border-white/10 text-[#a19e96] hover:border-[#d4af37]/30 hover:text-[#f4f1ea]"
            )}
          >
            All 6 Months (180 Days)
          </button>
          {[1, 2, 3, 4, 5, 6].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMonth(m)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                selectedMonth === m
                  ? "border-[#d4af37]/50 bg-[#d4af37]/20 text-[#f3d97e]"
                  : "border-white/10 text-[#a19e96] hover:border-[#d4af37]/30 hover:text-[#f4f1ea]"
              )}
            >
              M{m}: {MONTH_SEQUENCE[m].shortTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Month Sections with Full 24-Week Day-Wise Curriculum */}
      <div className="space-y-6">
        {monthsToShow.map((m) => {
          const meta = MONTH_SEQUENCE[m];
          const monthWeeks = CURRICULUM_WEEKS.filter((w) => w.month === m);
          const monthCustom = store.roadmap.filter((r) => r.month === m && r.isCustom);
          const monthMilestones = store.roadmap.filter((r) => r.month === m);
          const doneWeeks = monthMilestones.filter((r) => r.status === "completed").length;

          return (
            <section key={m} className="gold-card p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                    Month 0{m} · Days {meta.dayRange[0]}–{meta.dayRange[1]}
                  </span>
                  <h2 className="font-display mt-0.5 text-2xl font-semibold text-[#f4f1ea]">
                    {meta.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#a19e96]">{meta.focus}</p>
                </div>
                <div className="w-44 text-right">
                  <p className="tabular-nums mb-1 text-xs font-semibold text-[#f3d97e]">
                    {doneWeeks}/{monthMilestones.length} milestones done
                  </p>
                  <ProgressBar value={doneWeeks} max={Math.max(1, monthMilestones.length)} height="h-1.5" />
                </div>
              </div>

              <div className="space-y-4">
                {monthWeeks.map((week) => {
                  const milestone = store.roadmap.find(
                    (r) => r.id === `rm_w${String(week.weekNumber).padStart(2, "0")}`
                  );
                  const isOpen = Boolean(expandedWeeks[week.weekNumber]);
                  const weekTotalTasks = week.days.reduce((s, d) => s + d.tasks.length, 0);
                  const weekDoneTasks = week.days.reduce(
                    (s, d) => s + d.tasks.filter((t) => completedTaskMap[t.id]).length,
                    0
                  );

                  return (
                    <div
                      key={week.weekNumber}
                      className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e14]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 p-4">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedWeeks((prev) => ({
                              ...prev,
                              [week.weekNumber]: !prev[week.weekNumber],
                            }))
                          }
                          className="flex flex-1 items-start gap-3 text-left"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 font-mono text-xs font-bold text-[#f3d97e]">
                            W{String(week.weekNumber).padStart(2, "0")}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold text-[#f4f1ea]">{week.theme}</h3>
                              <SubjectBadge subjectId={week.primarySubject} />
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#9b988f]">
                                <Clock className="h-3 w-3" />
                                {formatDateShort(week.startDate)} – {formatDateShort(week.endDate)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#a19e96]">{week.summary}</p>
                            <p className="tabular-nums mt-1.5 text-[11px] text-[#d4af37]">
                              {weekDoneTasks}/{weekTotalTasks} daily tasks checked · {week.days.length} days × 120m = {week.days.length * 120}m
                            </p>
                          </div>
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          {milestone ? (
                            <div className="flex flex-wrap gap-1">
                              {STATUS_OPTIONS.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setMilestoneStatus(milestone.id, opt.value)}
                                  className={cn(
                                    "rounded-md border px-2 py-1 text-[10px] font-medium transition",
                                    milestone.status === opt.value
                                      ? opt.color
                                      : "border-white/[0.06] text-[#7c7971] hover:border-white/15 hover:text-[#cfccc4]"
                                  )}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          ) : null}
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedWeeks((prev) => ({
                                ...prev,
                                [week.weekNumber]: !prev[week.weekNumber],
                              }))
                            }
                            aria-label={isOpen ? "Collapse week" : "Expand week"}
                            className="rounded-lg border border-white/10 p-1.5 text-[#a19e96] hover:border-[#d4af37]/35 hover:text-[#f3d97e]"
                          >
                            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {isOpen ? (
                        <div className="space-y-3 border-t border-[#d4af37]/12 bg-black/30 p-4">
                          {week.days.map((day) => {
                            const dDone = day.tasks.filter((t) => completedTaskMap[t.id]).length;
                            return (
                              <div
                                key={day.dayNumber}
                                className="rounded-xl border border-white/[0.07] bg-[#121218] p-3.5"
                              >
                                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.05] pb-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-md border border-[#d4af37]/30 bg-[#d4af37]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#f3d97e]">
                                      Day {day.dayNumber}
                                    </span>
                                    <span className="text-xs font-semibold text-[#f4f1ea]">
                                      {day.focusTitle}
                                    </span>
                                    <span className="text-[11px] text-[#9c988f]">
                                      {formatDateShort(day.date)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-3 text-[11px]">
                                    <span className="tabular-nums text-[#a19e96]">
                                      {dDone}/{day.tasks.length} · <strong className="text-[#f3d97e]">{day.totalMinutes}m</strong>
                                    </span>
                                    <Link
                                      href={`/planner?date=${day.date}`}
                                      className="inline-flex items-center gap-1 font-medium text-[#f3d97e] hover:underline"
                                    >
                                      Planner <ArrowRight className="h-3 w-3" />
                                    </Link>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  {day.tasks.map((task) => {
                                    const checked = Boolean(completedTaskMap[task.id]);
                                    return (
                                      <div
                                        key={task.id}
                                        className={cn(
                                          "rounded-lg border px-3 py-2 text-xs transition",
                                          checked
                                            ? "border-[#45c486]/30 bg-[#45c486]/[0.06]"
                                            : "border-white/[0.05] bg-black/25"
                                        )}
                                      >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                          <button
                                            type="button"
                                            onClick={() => toggleCurriculumTask(task.id)}
                                            className="flex flex-1 items-start gap-2 text-left"
                                          >
                                            {checked ? (
                                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#45c486]" />
                                            ) : (
                                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#6e6c65]" />
                                            )}
                                            <span
                                              className={cn(
                                                "font-medium",
                                                checked ? "text-[#b6dec9] line-through" : "text-[#e9e6de]"
                                              )}
                                            >
                                              {task.title}
                                            </span>
                                          </button>
                                          <div className="flex items-center gap-2 text-[10px]">
                                            <span className="rounded border border-white/10 px-1.5 py-0.5 uppercase tracking-wider text-[#a19e96]">
                                              {task.taskType}
                                            </span>
                                            <span className="tabular-nums font-mono text-[#d4af37]">
                                              {task.minutes}m
                                            </span>
                                          </div>
                                        </div>

                                        {task.notesGuide ? (
                                          <p className="mt-1.5 pl-6 text-[11px] text-[#dfd9c5]">
                                            <span className="font-semibold text-[#f3d97e]">Notes: </span>
                                            {task.notesGuide}
                                          </p>
                                        ) : null}

                                        {task.ncertRefs && task.ncertRefs.length > 0 ? (
                                          <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
                                            {task.ncertRefs.map((ref) => (
                                              <a
                                                key={`${task.id}_${ref.bookId}_${ref.chapterNumber}`}
                                                href={ref.officialPdfUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 rounded border border-[#d4af37]/25 bg-[#d4af37]/[0.05] px-2 py-0.5 text-[10px] text-[#f3d97e] hover:border-[#d4af37]/55"
                                              >
                                                <BookOpen className="h-2.5 w-2.5" />
                                                Class {ref.ncertClass} · {ref.ncertBookTitle} · Ch.{ref.chapterNumber}: {ref.chapterTitle}
                                                <ExternalLink className="h-2.5 w-2.5" />
                                              </a>
                                            ))}
                                          </div>
                                        ) : null}

                                        {task.lectureRef ? (
                                          <div className="mt-1.5 pl-6">
                                            <a
                                              href={task.lectureRef.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 text-[10px] text-[#80dfaf] hover:underline"
                                            >
                                              <PlaySquare className="h-2.5 w-2.5" />
                                              {task.lectureRef.title} ({task.lectureRef.channelName})
                                              <ExternalLink className="h-2.5 w-2.5" />
                                            </a>
                                          </div>
                                        ) : null}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })}

                {/* Custom user milestones for this month */}
                {monthCustom.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#d4af37]/25 bg-[#d4af37]/[0.04] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#d4af37]">{item.weekLabel} · Custom</span>
                          <SubjectBadge subjectId={item.subjectId} />
                          <span className="text-[#9b988f]">{formatDateShort(item.dueDate)}</span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-semibold text-[#f4f1ea]">{item.title}</h4>
                        <p className="mt-1 text-xs text-[#a19e96]">{item.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteMilestone(item.id)}
                        aria-label="Delete custom milestone"
                        className="rounded-lg p-1.5 text-[#8c8981] hover:text-[#e26464]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setMilestoneStatus(item.id, opt.value)}
                          className={cn(
                            "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition",
                            item.status === opt.value ? opt.color : "border-white/10 text-[#7c7971]"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <Modal open={openAdd} title="Add Custom Roadmap Milestone" onClose={() => setOpenAdd(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          {formError ? (
            <p className="rounded-lg border border-[#e26464]/40 bg-[#e26464]/10 px-3 py-2 text-xs text-[#ffbdbd]">
              {formError}
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-[#b7b4ac]">
              Month (1–6)
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              >
                {[1, 2, 3, 4, 5, 6].map((m) => (
                  <option key={m} value={m}>Month {m}: {MONTH_SEQUENCE[m].shortTitle}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-[#b7b4ac]">
              Week Label
              <input
                value={weekLabel}
                onChange={(e) => setWeekLabel(e.target.value)}
                placeholder="e.g. Week 5"
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              />
            </label>
          </div>
          <label className="block text-xs text-[#b7b4ac]">
            Milestone Title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Complete Spectrum Modern India Ch. 1–10"
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Deliverables, target notes, or MCQ count..."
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
              Due Date
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="gold-btn-ghost rounded-xl px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="gold-btn rounded-xl px-4 py-2 text-sm">
              Save Milestone
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#a19e96]">Loading 24-week curriculum...</div>}>
      <RoadmapContent />
    </Suspense>
  );
}
