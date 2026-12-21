"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  NotebookPen,
  Play,
  PlaySquare,
  RotateCcw,
  Target,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { SimpleTimerModal } from "@/components/SimpleTimerModal";
import { ProgressBar, SubjectBadge } from "@/components/ui";
import {
  FOUNDATION_START_DATE,
  MONTH_SEQUENCE,
  TOTAL_CURRICULUM_DAYS,
  getCurriculumDayByNumber,
  getMissedCurriculumDays,
  resolveActiveCurriculumDay,
} from "@/data/curriculum";
import { createDailyPlanFromCurriculum } from "@/data/seed";
import { useSystemToday } from "@/lib/useSystemToday";
import type { StudyBlock } from "@/lib/types";
import { addDays, cn, formatDateShort } from "@/lib/utils";

const QUICK_CARDS = [
  { href: "/ncert", title: "NCERT Books", subtitle: "Class 6–12 official PDFs", icon: BookOpen },
  { href: "/roadmap", title: "Study Plan", subtitle: "All 180 days schedule", icon: CalendarCheck },
  { href: "/mcq", title: "Daily Tests", subtitle: "Practice MCQs", icon: Target },
  { href: "/notes", title: "My Notes", subtitle: "Save short points", icon: NotebookPen },
];

const SESSION_LABELS: Record<string, string> = {
  reading: "Reading + Lecture",
  lecture: "Lecture",
  notes: "Notes to Prepare",
  practice: "Daily MCQs",
  revision: "Daily Revision",
  csat: "CSAT Practice",
  pyq: "PYQ Analysis",
  mock: "Mock Test",
};

export default function HomePage() {
  const { store, toggleBlockComplete, logStudyMinutes, updateStudyBlock, notify } = useMission();
  const systemToday = useSystemToday();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [timerBlockId, setTimerBlockId] = useState<string | null>(null);

  const startDate = store.settings.roadmapStartDate || FOUNDATION_START_DATE;
  const viewDate = selectedDate ?? systemToday;

  const {
    activeDay,
    mode,
    viewPlan,
    viewMinutes,
    blocks,
    allComplete,
    tomorrowDay,
    missedDays,
  } = useMemo(() => {
    const info = resolveActiveCurriculumDay(viewDate, startDate);
    const plan = store.dailyPlans[viewDate] ?? createDailyPlanFromCurriculum(viewDate, startDate);
    const shownBlocks = plan.blocks;
    const doneAll = shownBlocks.length > 0 && shownBlocks.every((b) => b.completed);
    const mins = store.studyLogs[viewDate]?.minutesStudied ?? 0;

    // Next calendar day's plan
    const nextDate = addDays(viewDate, 1);
    const nextDay =
      info.mode === "pre_foundation"
        ? getCurriculumDayByNumber(2)
        : resolveActiveCurriculumDay(nextDate, startDate).day;

    const missed = getMissedCurriculumDays(
      systemToday,
      startDate,
      store.curriculumCompletedTaskIds ?? {},
      store.dailyPlans
    );

    return {
      activeDay: info.day,
      mode: info.mode,
      viewPlan: plan,
      viewMinutes: mins,
      blocks: shownBlocks,
      allComplete: doneAll,
      tomorrowDay: nextDay,
      missedDays: missed,
    };
  }, [store, viewDate, systemToday, startDate]);

  const targetMinutes = store.settings.dailyGoalMinutes || 120;
  const pct = Math.min(100, Math.round((viewMinutes / Math.max(1, targetMinutes)) * 100));

  const timerBlock: StudyBlock | null = timerBlockId
    ? viewPlan.blocks.find((b) => b.id === timerBlockId) ?? null
    : null;

  const handleSaveTimerMinutes = (block: StudyBlock, minutes: number) => {
    logStudyMinutes(viewDate, block.subjectId, minutes, 0);
    updateStudyBlock(viewDate, block.id, {
      completedMinutes: block.completedMinutes + minutes,
    });
    notify(`${minutes} min saved! Progress updated.`);
  };

  const isViewingToday = viewDate === systemToday;
  const earliestMissed = missedDays[0] ?? null;

  const dayBadgeLabel =
    mode === "pre_foundation" && isViewingToday
      ? `Day 1 Preview · Starts ${formatDateShort(startDate)}`
      : `Day ${activeDay.dayNumber} of ${TOTAL_CURRICULUM_DAYS}`;

  const endDate = addDays(startDate, TOTAL_CURRICULUM_DAYS - 1);

  const goPrevDay = () => {
    const prev = addDays(viewDate, -1);
    if (prev >= startDate) setSelectedDate(prev);
  };

  const goNextDay = () => {
    const next = addDays(viewDate, 1);
    if (next <= endDate) setSelectedDate(next);
  };

  return (
    <div className="space-y-7">
      {/* 1. Friendly Welcome + Clear Today Button & Day Switcher */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3.5 py-1 font-medium text-[#f3d97e]">
              {dayBadgeLabel}
            </span>
            <span className="text-[#b8b5ad]">{MONTH_SEQUENCE[activeDay.month].title}</span>
            <span className="text-[#8e8b83]">· {formatDateShort(viewDate)}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#f4f1ea] sm:text-4xl">
            Namaste, <span className="gold-text">{store.settings.aspirantName}</span>
          </h1>
          <p className="mt-2 text-base text-[#b5b2a9]">
            Aaj sirf 2 ghante: <strong className="text-[#f4f1ea]">{activeDay.focusTitle}</strong>
          </p>
        </div>

        {/* Clear Today Button & Calendar Prev/Next */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevDay}
            disabled={viewDate <= startDate}
            aria-label="Previous day"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-[#d6d3cb] transition hover:border-[#d4af37]/40 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
              isViewingToday
                ? "gold-btn"
                : "border border-[#d4af37]/45 bg-[#d4af37]/15 text-[#f3d97e] hover:bg-[#d4af37]/25"
            )}
          >
            Today
          </button>
          <button
            type="button"
            onClick={goNextDay}
            disabled={viewDate >= endDate}
            aria-label="Next day"
            className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-[#d6d3cb] transition hover:border-[#d4af37]/40 disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Missed Day Catch-Up Banner — never skips unfinished topics */}
      {earliestMissed && viewDate !== earliestMissed.date ? (
        <section className="gold-card flex flex-wrap items-center justify-between gap-4 border-[#e6a947]/40 bg-[#e6a947]/[0.07] px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#f7cc7f]">
              Pending from earlier ({missedDays.length} {missedDays.length === 1 ? "day" : "days"} unfinished)
            </p>
            <p className="mt-1 text-sm text-[#f4f1ea]">
              Day {earliestMissed.dayNumber} ({formatDateShort(earliestMissed.date)}):{" "}
              <strong>{earliestMissed.focusTitle}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(earliestMissed.date)}
            className="gold-btn-ghost inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Resume Day {earliestMissed.dayNumber}
          </button>
        </section>
      ) : null}

      {/* 2. Today's 2-Hour Study Target & Simple Progress Bar */}
      <section className="gold-card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#a8a59c]">
              {isViewingToday ? "Today's target: 2 hours" : `Target for ${formatDateShort(viewDate)}: 2 hours`}
            </p>
            <p className="tabular-nums mt-1 font-display text-3xl font-semibold text-[#f4f1ea]">
              {viewMinutes} <span className="text-lg font-normal text-[#9e9b93]">/ {targetMinutes} minutes</span>
            </p>
          </div>
          <span className="tabular-nums text-lg font-semibold text-[#f3d97e]">{pct}%</span>
        </div>
        <ProgressBar value={viewMinutes} max={targetMinutes} height="h-3" className="mt-4" />
      </section>

      {/* 3. Today's Manageable Study Sessions (Always Total 120 min) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#f4f1ea]">
            {isViewingToday ? "Aaj kya padhna hai?" : `Day ${activeDay.dayNumber} Study Guide`}
          </h2>
          <span className="tabular-nums text-sm text-[#a19e96]">
            {blocks.filter((b) => b.completed).length} / {blocks.length} done
          </span>
        </div>

        <div className="space-y-4">
          {blocks.map((block, idx) => (
            <div
              key={block.id}
              className={cn(
                "gold-card p-5 transition sm:p-6",
                block.completed && "border-[#45c486]/35 bg-[#45c486]/[0.05]"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#d4af37]">
                      Session {idx + 1}
                    </span>
                    <SubjectBadge subjectId={block.subjectId} />
                    {block.taskType ? (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#d6d3cb]">
                        {SESSION_LABELS[block.taskType] ?? block.taskType}
                      </span>
                    ) : null}
                    <span className="tabular-nums text-sm text-[#a8a59c]">
                      {block.plannedMinutes} min
                    </span>
                  </div>

                  <h3
                    className={cn(
                      "mt-2.5 text-lg font-semibold leading-snug",
                      block.completed ? "text-[#b6dec9] line-through" : "text-[#f4f1ea]"
                    )}
                  >
                    {block.title}
                  </h3>

                  {/* Exact Notes to Prepare Guidance */}
                  {block.notesGuide ? (
                    <p className="mt-2 rounded-lg border border-[#d4af37]/15 bg-black/30 px-3 py-2 text-sm leading-relaxed text-[#dfd9c5]">
                      <span className="font-semibold text-[#f3d97e]">Notes: </span>
                      {block.notesGuide}
                    </p>
                  ) : null}

                  {/* Official NCERT PDF & Verified Free Lecture Links */}
                  {(block.ncertRefs && block.ncertRefs.length > 0) || block.lectureRef ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {block.ncertRefs?.map((ref) => (
                        <a
                          key={`${ref.bookId}_${ref.chapterNumber}`}
                          href={ref.officialPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/25 bg-[#d4af37]/[0.06] px-2.5 py-1 text-xs text-[#f3d97e] hover:border-[#d4af37]/50"
                        >
                          <BookOpen className="h-3 w-3" />
                          Class {ref.ncertClass} · {ref.ncertBookTitle} · Ch.{ref.chapterNumber}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                      {block.lectureRef ? (
                        <a
                          href={block.lectureRef.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#45c486]/30 bg-[#45c486]/[0.07] px-2.5 py-1 text-xs text-[#9de3be] hover:border-[#45c486]/55"
                        >
                          <PlaySquare className="h-3 w-3" />
                          Free Lecture: {block.lectureRef.channelName}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                      {block.taskType === "practice" || block.taskType === "mock" ? (
                        <Link
                          href="/mcq"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-[#e6e3dc] hover:border-[#d4af37]/40 hover:text-[#f3d97e]"
                        >
                          Open Daily Tests →
                        </Link>
                      ) : null}
                    </div>
                  ) : block.taskType === "practice" || block.taskType === "mock" ? (
                    <div className="mt-3">
                      <Link
                        href="/mcq"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d4af37]/30 bg-[#d4af37]/[0.07] px-3 py-1 text-xs font-medium text-[#f3d97e] hover:bg-[#d4af37]/15"
                      >
                        <Target className="h-3.5 w-3.5" />
                        Open Daily Tests
                      </Link>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTimerBlockId(block.id)}
                    className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
                  >
                    <Play className="h-4 w-4" />
                    Start
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBlockComplete(viewDate, block.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
                      block.completed
                        ? "border-[#45c486]/45 bg-[#45c486]/20 text-[#9de3be]"
                        : "border-white/15 bg-white/[0.03] text-[#e8e5dd] hover:border-[#d4af37]/40 hover:text-[#f3d97e]"
                    )}
                  >
                    {block.completed ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Completed
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        Mark Complete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tomorrow's Tasks — shown ONLY after all of today's tasks are complete */}
      {allComplete && tomorrowDay && tomorrowDay.dayNumber !== activeDay.dayNumber ? (
        <section className="gold-card border-[#45c486]/35 bg-[#45c486]/[0.05] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#9de3be]">
                Shabaash! Day {activeDay.dayNumber} poora ho gaya.
              </p>
              <h2 className="font-display mt-1 text-xl font-semibold text-[#f4f1ea]">
                Kal ka plan · Day {tomorrowDay.dayNumber} ({formatDateShort(tomorrowDay.date)})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate(tomorrowDay.date)}
              className="gold-btn-ghost rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Preview Day {tomorrowDay.dayNumber} →
            </button>
          </div>
          <div className="mt-4 space-y-2">
            {tomorrowDay.tasks.map((task, idx) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-black/30 px-4 py-3 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs text-[#d4af37]">{idx + 1}.</span>
                  <span className="text-[#f4f1ea]">{task.title}</span>
                  <SubjectBadge subjectId={task.subjectId} />
                </div>
                <span className="tabular-nums text-xs text-[#a8a59c]">{task.minutes} min</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 4. Four Simple Navigation Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="gold-card-interactive group flex flex-col justify-between p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d4af37]/25 bg-[#d4af37]/10 text-[#f3d97e]">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-[#7c7971] transition group-hover:translate-x-0.5 group-hover:text-[#f3d97e]" />
              </div>
              <div className="mt-4">
                <h3 className="text-base font-semibold text-[#f4f1ea]">{card.title}</h3>
                <p className="mt-0.5 text-sm text-[#a19e96]">{card.subtitle}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Simple Study Timer Modal */}
      <SimpleTimerModal
        open={Boolean(timerBlock)}
        block={timerBlock}
        onClose={() => setTimerBlockId(null)}
        onSaveMinutes={(mins) => {
          if (timerBlock) handleSaveTimerMinutes(timerBlock, mins);
        }}
        onToggleComplete={() => {
          if (timerBlock) toggleBlockComplete(viewDate, timerBlock.id);
        }}
      />
    </div>
  );
}
