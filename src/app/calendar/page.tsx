"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronLeft, ChevronRight, Clock, Compass, ExternalLink, Repeat, Target } from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { PageHeader, SubjectBadge } from "@/components/ui";
import { FOUNDATION_START_DATE, getCurriculumDayByDate } from "@/data/curriculum";
import { useSystemToday } from "@/lib/useSystemToday";
import { cn, formatDateShort, todayKey } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
  const { store } = useMission();
  const today = useSystemToday();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0–11
  const [selectedDate, setSelectedDate] = useState(today);
  const startDate = store.settings.roadmapStartDate || FOUNDATION_START_DATE;

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const result: ({ dateStr: string; day: number } | null)[] = [];
    for (let i = 0; i < firstDay; i++) result.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      result.push({ dateStr, day: d });
    }
    return result;
  }, [viewYear, viewMonth]);

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else setViewMonth((m) => m - 1);
  };

  const goNext = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else setViewMonth((m) => m + 1);
  };

  const selectedLog = store.studyLogs[selectedDate];
  const selectedCurriculum = getCurriculumDayByDate(selectedDate, startDate);
  const selectedRevisions = store.revisions.filter((r) => r.nextDueDate === selectedDate);
  const selectedMilestones = store.roadmap.filter((m) => m.dueDate === selectedDate);
  const selectedMcqs = store.mcqAttempts.filter((a) => a.date.slice(0, 10) === selectedDate);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Temporal View"
        title="Preparation Calendar"
        subtitle="See every logged 2-hour study day, scheduled spaced revision, roadmap deadline, and MCQ test across the month."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="gold-card p-6 xl:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#f4f1ea]">{monthLabel}</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="rounded-lg border border-white/10 p-2 text-[#cfccc4] hover:border-[#d4af37]/35"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  setViewYear(d.getFullYear());
                  setViewMonth(d.getMonth());
                  setSelectedDate(todayKey(d));
                }}
                className="gold-btn-ghost rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goNext}
                className="rounded-lg border border-white/10 p-2 text-[#cfccc4] hover:border-[#d4af37]/35"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#8d8a82]">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">{w}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {cells.map((cell, i) => {
              if (!cell) return <div key={`empty_${i}`} className="h-20 rounded-xl bg-white/[0.01]" />;
              const log = store.studyLogs[cell.dateStr];
              const revs = store.revisions.filter((r) => r.nextDueDate === cell.dateStr).length;
              const miles = store.roadmap.filter((m) => m.dueDate === cell.dateStr).length;
              const tests = store.mcqAttempts.filter((a) => a.date.slice(0, 10) === cell.dateStr).length;
              const isSelected = selectedDate === cell.dateStr;
              const isToday = today === cell.dateStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={cn(
                    "flex h-20 flex-col justify-between rounded-xl border p-2 text-left transition",
                    isSelected
                      ? "border-[#f3d97e] bg-[#d4af37]/15"
                      : isToday
                      ? "border-[#d4af37]/45 bg-[#d4af37]/[0.06]"
                      : "border-white/[0.06] bg-white/[0.02] hover:border-[#d4af37]/30"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className={cn("tabular-nums text-xs font-semibold", isToday ? "text-[#f3d97e]" : "text-[#e4e1d9]")}>
                      {cell.day}
                    </span>
                    {log && log.minutesStudied > 0 ? (
                      <span className="tabular-nums text-[10px] font-medium text-[#80dfaf]">
                        {log.minutesStudied}m
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {revs > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-[#d4af37]" title={`${revs} revisions`} /> : null}
                    {miles > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-[#64a5e2]" title={`${miles} milestones`} /> : null}
                    {tests > 0 ? <span className="h-1.5 w-1.5 rounded-full bg-[#b48ee8]" title={`${tests} MCQ tests`} /> : null}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-4 border-t border-white/[0.06] pt-3 text-[11px] text-[#9c988f]">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#80dfaf]" /> Logged Minutes</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#d4af37]" /> Revision Due</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#64a5e2]" /> Roadmap Milestone</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#b48ee8]" /> MCQ Test</span>
          </div>
        </section>

        {/* Day Detail Drawer */}
        <aside className="gold-card space-y-5 p-6 xl:col-span-4">
          <div className="border-b border-white/[0.06] pb-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
              Selected Day
            </p>
            <h3 className="font-display mt-1 text-xl font-semibold text-[#f4f1ea]">
              {formatDateShort(selectedDate)}
            </h3>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f3d97e]">
              <Clock className="h-4 w-4" /> Study Activity
            </div>
            <p className="tabular-nums mt-2 text-2xl font-bold text-[#f4f1ea]">
              {selectedLog?.minutesStudied ?? 0} mins
            </p>
            <p className="text-xs text-[#a19e96]">
              {selectedLog?.blocksCompleted ?? 0} blocks · {selectedLog?.mcqsAttempted ?? 0} MCQs ·{" "}
              {selectedLog?.revisionsCompleted ?? 0} revisions done
            </p>
            <Link href={`/planner?date=${selectedDate}`} className="mt-2 inline-block text-xs text-[#f3d97e] hover:underline">
              Open in 2-Hour Planner →
            </Link>
          </div>

          {selectedCurriculum ? (
            <div className="rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.05] p-3.5 text-xs">
              <p className="font-semibold text-[#f3d97e]">
                {selectedCurriculum.phaseLabel} · Week {selectedCurriculum.weekNumber} · Day {selectedCurriculum.dayNumber}
              </p>
              <p className="mt-1 font-medium text-[#f4f1ea]">{selectedCurriculum.focusTitle}</p>
              <ul className="mt-2 space-y-1.5 text-[11px] text-[#cfccc4]">
                {selectedCurriculum.tasks.map((t) => (
                  <li key={t.id}>
                    <span>• {t.title} ({t.minutes}m)</span>
                    {t.ncertRefs && t.ncertRefs.length > 0 ? (
                      <div className="mt-1 flex flex-wrap gap-1 pl-2">
                        {t.ncertRefs.map((ref) => (
                          <a
                            key={`${t.id}_${ref.bookId}_${ref.chapterNumber}`}
                            href={ref.officialPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] text-[#f3d97e] hover:underline"
                          >
                            <BookOpen className="h-2.5 w-2.5" />
                            C{ref.ncertClass} Ch.{ref.chapterNumber}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#d4af37]">
              <Repeat className="h-3.5 w-3.5" /> Revisions ({selectedRevisions.length})
            </p>
            {selectedRevisions.length === 0 ? (
              <p className="text-xs text-[#7c7971]">No revisions scheduled for this date.</p>
            ) : (
              <div className="space-y-2">
                {selectedRevisions.map((r) => (
                  <div key={r.id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-2.5 text-xs">
                    <p className="font-medium text-[#f4f1ea]">{r.title}</p>
                    <div className="mt-1"><SubjectBadge subjectId={r.subjectId} /></div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64a5e2]">
              <Compass className="h-3.5 w-3.5" /> Milestones ({selectedMilestones.length})
            </p>
            {selectedMilestones.length === 0 ? (
              <p className="text-xs text-[#7c7971]">No roadmap deadlines on this date.</p>
            ) : (
              <div className="space-y-2">
                {selectedMilestones.map((m) => (
                  <div key={m.id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-2.5 text-xs">
                    <p className="font-medium text-[#f4f1ea]">{m.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#9c988f]">Month {m.month} · {m.weekLabel}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b48ee8]">
              <Target className="h-3.5 w-3.5" /> MCQ Tests ({selectedMcqs.length})
            </p>
            {selectedMcqs.length === 0 ? (
              <p className="text-xs text-[#7c7971]">No tests attempted on this date.</p>
            ) : (
              <div className="space-y-2">
                {selectedMcqs.map((a) => (
                  <div key={a.id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-2.5 text-xs">
                    <p className="tabular-nums font-medium text-[#f4f1ea]">
                      Score {a.score}/{a.maxScore} ({a.correct}✓ {a.incorrect}✗)
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
