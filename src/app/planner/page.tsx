"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  Pause,
  Play,
  PlaySquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { PageHeader, ProgressBar, ProgressRing, SubjectBadge } from "@/components/ui";
import {
  FOUNDATION_START_DATE,
  MONTH_SEQUENCE,
  resolveActiveCurriculumDay,
} from "@/data/curriculum";
import { useSystemToday } from "@/lib/useSystemToday";
import type { DailyPlan, SubjectId } from "@/lib/types";
import {
  SUBJECT_META,
  cn,
  formatDateShort,
  formatTimer,
} from "@/lib/utils";

function PlannerContent() {
  const searchParams = useSearchParams();
  const dateParam = searchParams.get("date");
  const systemToday = useSystemToday();

  const {
    store,
    ensureDailyPlan,
    updateDailyPlan,
    syncDailyPlanFromCurriculum,
    applyPlannerPreset,
    logStudyMinutes,
    toggleBlockComplete,
    addStudyBlock,
    deleteStudyBlock,
    updateStudyBlock,
    notify,
  } = useMission();

  const [selectedDate, setSelectedDate] = useState(
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : systemToday
  );

  const startDate = store.settings.roadmapStartDate || FOUNDATION_START_DATE;
  const curriculumContext = useMemo(
    () => resolveActiveCurriculumDay(selectedDate, startDate),
    [selectedDate, startDate]
  );
  const { day: activeDay, mode: curriculumMode, daysUntilStart } = curriculumContext;
  const plan = useMemo(() => ensureDailyPlan(selectedDate), [ensureDailyPlan, selectedDate]);
  const loggedMinutes = store.studyLogs[selectedDate]?.minutesStudied ?? 0;

  // Timer state
  const [activeBlockId, setActiveBlockId] = useState<string | null>(plan.blocks[0]?.id ?? null);
  const [secondsLeft, setSecondsLeft] = useState((plan.blocks[0]?.plannedMinutes ?? 60) * 60);
  const [running, setRunning] = useState(false);

  // Add block form
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState<SubjectId | "general">("history");
  const [newMinutes, setNewMinutes] = useState(30);
  const [manualMinutes, setManualMinutes] = useState(15);
  const [manualSubject, setManualSubject] = useState<SubjectId | "general">("history");

  const activeBlock = useMemo(
    () => plan.blocks.find((b) => b.id === activeBlockId) ?? plan.blocks[0] ?? null,
    [plan.blocks, activeBlockId]
  );

  useEffect(() => {
    setRunning(false);
    const first = plan.blocks[0];
    setActiveBlockId(first?.id ?? null);
    setSecondsLeft((first?.plannedMinutes ?? 60) * 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  // Never auto-mark any block/topic completed when timer reaches 0 — prompt user to confirm manually.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (activeBlock) {
            logStudyMinutes(selectedDate, activeBlock.subjectId, activeBlock.plannedMinutes, 0);
            updateStudyBlock(selectedDate, activeBlock.id, {
              completedMinutes: activeBlock.completedMinutes + activeBlock.plannedMinutes,
            });
            notify(
              `Timer complete (${activeBlock.plannedMinutes}m logged). Click the circle to mark this topic done.`,
              "info"
            );
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, activeBlock, logStudyMinutes, selectedDate, updateStudyBlock, notify]);

  const selectBlockForTimer = (blockId: string, minutes: number) => {
    setRunning(false);
    setActiveBlockId(blockId);
    setSecondsLeft(Math.max(1, minutes) * 60);
  };

  const handleLogElapsed = () => {
    if (!activeBlock) return;
    const totalSeconds = activeBlock.plannedMinutes * 60;
    const elapsedMinutes = Math.max(1, Math.round((totalSeconds - secondsLeft) / 60));
    logStudyMinutes(selectedDate, activeBlock.subjectId, elapsedMinutes, 0);
    updateStudyBlock(selectedDate, activeBlock.id, {
      completedMinutes: activeBlock.completedMinutes + elapsedMinutes,
    });
    setRunning(false);
    setSecondsLeft(totalSeconds);
    notify(`Logged ${elapsedMinutes} minutes to ${SUBJECT_META[activeBlock.subjectId].short}.`);
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addStudyBlock(selectedDate, {
      title: newTitle.trim(),
      subjectId: newSubject,
      plannedMinutes: Math.min(180, Math.max(5, Number(newMinutes) || 30)),
      notes: "",
    });
    setNewTitle("");
  };

  const handleQuickLog = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.min(300, Math.max(1, Number(manualMinutes) || 15));
    logStudyMinutes(selectedDate, manualSubject, mins, 0);
    notify(`Manually logged +${mins} mins (${SUBJECT_META[manualSubject].short}).`);
  };

  const plannedTotal = plan.blocks.reduce((s, b) => s + b.plannedMinutes, 0);
  const completedBlocks = plan.blocks.filter((b) => b.completed).length;
  const pct = Math.min(100, Math.round((loggedMinutes / Math.max(1, store.settings.dailyGoalMinutes)) * 100));

  const presets: { id: DailyPlan["preset"]; label: string; desc: string }[] = [
    { id: "syllabus-120", label: "Active Syllabus (120m)", desc: "Pull exact blocks from active week's curriculum" },
    { id: "45-45-30", label: "45+45+30", desc: "Balanced NCERT, GS & MCQ" },
    { id: "60-60", label: "60+60", desc: "Two deep work sprints" },
    { id: "30-30-30-30", label: "30×4", desc: "High-variety revision day" },
  ];

  const recentLogs = Object.values(store.studyLogs)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Daily Execution · 120 Min Exact Target"
        title="Two-Hour Daily Planner"
        subtitle="Blocks are dynamically generated from your active week's curriculum. Check off topics only after completing them."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || systemToday)}
              className="gold-input px-3 py-2 text-sm"
              aria-label="Select study date"
            />
            {selectedDate !== systemToday ? (
              <button
                type="button"
                onClick={() => setSelectedDate(systemToday)}
                className="gold-btn-ghost rounded-xl px-3 py-2 text-xs font-medium"
              >
                Today
              </button>
            ) : null}
            {selectedDate !== startDate ? (
              <button
                type="button"
                onClick={() => setSelectedDate(startDate)}
                className="rounded-xl border border-white/10 px-3 py-2 text-xs text-[#cfccc4] hover:border-[#d4af37]/35"
              >
                Day 1 ({formatDateShort(startDate)})
              </button>
            ) : null}
          </div>
        }
      />

      {/* Active Curriculum Banner */}
      <div className="gold-card flex flex-wrap items-center justify-between gap-4 border-[#d4af37]/25 px-5 py-3.5 text-xs">
        <div>
          <p className="font-semibold text-[#f3d97e]">
            {curriculumMode === "pre_foundation"
              ? `Pre-Foundation Preview (${daysUntilStart}d before ${formatDateShort(startDate)}) · Week ${activeDay.weekNumber} Day ${activeDay.dayNumber}/180`
              : `Month ${activeDay.month}: ${MONTH_SEQUENCE[activeDay.month].title} · Week ${activeDay.weekNumber} · Day ${activeDay.dayNumber}/180`}
          </p>
          <p className="mt-0.5 text-[#bdb9b0]">
            Active syllabus focus: <strong className="text-[#f4f1ea]">{activeDay.focusTitle}</strong> · Exact target: {activeDay.totalMinutes} minutes
          </p>
        </div>
        <button
          type="button"
          onClick={() => syncDailyPlanFromCurriculum(selectedDate)}
          className="gold-btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync Active Week Blocks
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live Focus Timer */}
        <section className="gold-card obsidian-grid flex flex-col items-center justify-between border-[#d4af37]/25 p-6 text-center xl:col-span-5">
          <div className="w-full">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
              Focus Stopwatch · {formatDateShort(selectedDate)}
            </p>
            <h2 className="font-display mt-1 text-xl font-semibold text-[#f4f1ea]">
              {activeBlock ? activeBlock.title : "Select a study block"}
            </h2>
            {activeBlock ? (
              <div className="mt-2 flex items-center justify-center gap-2">
                <SubjectBadge subjectId={activeBlock.subjectId} />
                <span className="text-xs text-[#a19e96]">{activeBlock.plannedMinutes} min target</span>
              </div>
            ) : null}
          </div>

          <div className="my-8 flex flex-col items-center">
            <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-[#d4af37]/30 bg-black/60 shadow-[0_0_50px_rgba(212,175,55,0.12)]">
              <div className="text-center">
                <p className="font-mono tabular-nums text-5xl font-bold tracking-wider text-[#f3d97e]">
                  {formatTimer(secondsLeft)}
                </p>
                <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-[#a19e96]">
                  {running ? "Focus Active" : "Paused / Ready"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={!activeBlock}
              onClick={() => setRunning((r) => !r)}
              className="gold-btn inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs sm:text-sm"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? "Pause" : "Start Timer"}
            </button>
            <button
              type="button"
              disabled={!activeBlock}
              onClick={() => {
                setRunning(false);
                setSecondsLeft((activeBlock?.plannedMinutes ?? 60) * 60);
              }}
              className="gold-btn-ghost inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button
              type="button"
              disabled={!activeBlock || secondsLeft >= (activeBlock?.plannedMinutes ?? 0) * 60}
              onClick={handleLogElapsed}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#45c486]/35 bg-[#45c486]/15 px-3 py-2.5 text-xs font-medium text-[#80dfaf] disabled:opacity-40 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              Log Elapsed
            </button>
          </div>

          {/* Daily Goal Meter */}
          <div className="mt-7 w-full border-t border-white/[0.07] pt-5">
            <div className="flex items-center justify-between gap-4">
              <div className="text-left">
                <p className="text-xs text-[#a19e96]">Logged on {formatDateShort(selectedDate)}</p>
                <p className="tabular-nums text-2xl font-bold text-[#f4f1ea]">
                  {loggedMinutes} <span className="text-sm font-normal text-[#a19e96]">/ {store.settings.dailyGoalMinutes} min</span>
                </p>
                <p className="mt-0.5 text-xs text-[#d4af37]">
                  {completedBlocks}/{plan.blocks.length} blocks complete · {plannedTotal}m planned
                </p>
              </div>
              <ProgressRing percent={pct} size={74} stroke={6} label={`${pct}%`} />
            </div>
          </div>
        </section>

        {/* Blocks & Presets */}
        <section className="space-y-5 xl:col-span-7">
          <div className="gold-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#f4f1ea]">Daily Blocks ({plannedTotal}m)</h2>
                <p className="text-xs text-[#a19e96]">Pulled from active syllabus or pick an alternate 120-minute split.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPlannerPreset(selectedDate, p.id)}
                    title={p.desc}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition",
                      plan.preset === p.id
                        ? "border-[#d4af37]/50 bg-[#d4af37]/20 text-[#f3d97e]"
                        : "border-white/10 text-[#b7b4ac] hover:border-[#d4af37]/30"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {plan.blocks.map((block) => {
                const isSelected = activeBlock?.id === block.id;
                return (
                  <div
                    key={block.id}
                    className={cn(
                      "rounded-xl border p-4 transition",
                      isSelected ? "border-[#d4af37]/45 bg-[#d4af37]/[0.06]" : "border-white/[0.08] bg-white/[0.02]",
                      block.completed && "border-[#45c486]/30 bg-[#45c486]/[0.05]"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-1 items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleBlockComplete(selectedDate, block.id)}
                          aria-label={block.completed ? "Mark incomplete" : "Mark complete"}
                          className="mt-0.5 shrink-0"
                        >
                          {block.completed ? (
                            <CheckCircle2 className="h-5 w-5 text-[#45c486]" />
                          ) : (
                            <Circle className="h-5 w-5 text-[#6e6c65] hover:text-[#d4af37]" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <input
                            value={block.title}
                            onChange={(e) => updateStudyBlock(selectedDate, block.id, { title: e.target.value })}
                            className="w-full bg-transparent text-sm font-semibold text-[#f4f1ea] outline-none"
                          />
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <select
                              value={block.subjectId}
                              onChange={(e) =>
                                updateStudyBlock(selectedDate, block.id, {
                                  subjectId: e.target.value as SubjectId | "general",
                                })
                              }
                              className="gold-input px-2 py-1 text-xs"
                            >
                              {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
                                <option key={sid} value={sid}>{SUBJECT_META[sid].short}</option>
                              ))}
                            </select>
                            {block.taskType ? (
                              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#b7b4ac]">
                                {block.taskType}
                              </span>
                            ) : null}
                            <span className="tabular-nums text-xs text-[#a19e96]">
                              {block.completedMinutes}/{block.plannedMinutes} min logged
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => selectBlockForTimer(block.id, block.plannedMinutes)}
                          className="gold-btn-ghost rounded-lg px-2.5 py-1 text-xs font-medium"
                        >
                          Load Timer
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteStudyBlock(selectedDate, block.id)}
                          aria-label="Remove block"
                          className="rounded-lg p-1.5 text-[#7f7c75] hover:bg-[#e26464]/15 hover:text-[#e26464]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Notes to Prepare Guide */}
                    {block.notesGuide ? (
                      <div className="mt-3 rounded-lg border border-[#d4af37]/15 bg-[#d4af37]/[0.05] px-3 py-2 text-xs text-[#e3dcC6]">
                        <strong className="text-[#f3d97e]">Notes to prepare: </strong>
                        {block.notesGuide}
                      </div>
                    ) : null}

                    {/* Official NCERT References for Reading Task */}
                    {block.ncertRefs && block.ncertRefs.length > 0 ? (
                      <div className="mt-3 space-y-1.5 rounded-lg border border-[#d4af37]/15 bg-black/35 p-2.5">
                        <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#d4af37]">
                          <BookOpen className="h-3 w-3" /> Official NCERT Reading Links
                        </p>
                        {block.ncertRefs.map((ref) => (
                          <div
                            key={`${ref.bookId}_${ref.chapterNumber}`}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <span className="text-[#d8d4ca]">
                              Class {ref.ncertClass} · {ref.ncertBookTitle} ·{" "}
                              <strong className="text-[#f4f1ea]">
                                Ch.{ref.chapterNumber}: {ref.chapterTitle}
                              </strong>
                            </span>
                            <a
                              href={ref.officialPdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 rounded border border-[#d4af37]/30 px-2 py-0.5 text-[10px] font-medium text-[#f3d97e] hover:bg-[#d4af37]/15"
                            >
                              Official PDF
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {/* Verified Lecture Link */}
                    {block.lectureRef ? (
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#45c486]/20 bg-[#45c486]/[0.05] px-2.5 py-2 text-xs">
                        <span className="flex items-center gap-1.5 text-[#bfe5d1]">
                          <PlaySquare className="h-3.5 w-3.5 text-[#45c486]" />
                          {block.lectureRef.title}
                        </span>
                        <a
                          href={block.lectureRef.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#80dfaf] hover:underline"
                        >
                          Open Channel
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    ) : null}

                    <input
                      value={block.notes}
                      onChange={(e) => updateStudyBlock(selectedDate, block.id, { notes: e.target.value })}
                      placeholder="Session micro-goal or pages covered..."
                      className="mt-3 w-full rounded-lg border border-white/[0.06] bg-black/30 px-3 py-1.5 text-xs text-[#d6d3cb] placeholder-[#6b6860] outline-none focus:border-[#d4af37]/40"
                    />
                  </div>
                );
              })}
            </div>

            {/* Add Block */}
            <form onSubmit={handleAddBlock} className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Add custom block title..."
                className="gold-input min-w-[200px] flex-1 px-3 py-2 text-sm"
              />
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value as SubjectId | "general")}
                className="gold-input px-3 py-2 text-sm"
              >
                {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
                  <option key={sid} value={sid}>{SUBJECT_META[sid].short}</option>
                ))}
              </select>
              <input
                type="number"
                min={5}
                max={180}
                value={newMinutes}
                onChange={(e) => setNewMinutes(Number(e.target.value))}
                className="gold-input w-20 px-3 py-2 text-sm"
                aria-label="Planned minutes"
              />
              <button type="submit" className="gold-btn-ghost inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-medium">
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>
          </div>

          {/* Quick Manual Log + Reflection */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <form onSubmit={handleQuickLog} className="gold-card p-5">
              <h3 className="text-sm font-semibold text-[#f4f1ea]">Quick Manual Log</h3>
              <p className="mt-0.5 text-xs text-[#a19e96]">Studied offline? Credit those minutes here.</p>
              <div className="mt-3 flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={manualMinutes}
                  onChange={(e) => setManualMinutes(Number(e.target.value))}
                  className="gold-input w-24 px-3 py-2 text-sm"
                />
                <select
                  value={manualSubject}
                  onChange={(e) => setManualSubject(e.target.value as SubjectId | "general")}
                  className="gold-input flex-1 px-3 py-2 text-sm"
                >
                  {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
                    <option key={sid} value={sid}>{SUBJECT_META[sid].short}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="gold-btn mt-3 w-full rounded-xl py-2 text-sm">
                Log Offline Minutes
              </button>
            </form>

            <div className="gold-card p-5">
              <h3 className="text-sm font-semibold text-[#f4f1ea]">End-of-Session Reflection</h3>
              <p className="mt-0.5 text-xs text-[#a19e96]">Key takeaway or blocker for tomorrow.</p>
              <textarea
                value={plan.reflection}
                onChange={(e) =>
                  updateDailyPlan(selectedDate, (p) => ({ ...p, reflection: e.target.value }))
                }
                rows={3}
                placeholder="What clicked today? What needs revision?"
                className="gold-input mt-3 w-full px-3 py-2 text-xs leading-relaxed"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Recent Logs */}
      <section className="gold-card p-6">
        <h2 className="font-display mb-4 text-lg font-semibold text-[#f4f1ea]">Recent Logged Days</h2>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-[#a19e96]">Complete a study block or log offline minutes to begin building your history.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentLogs.map((log) => (
              <div key={log.date} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#f3d97e]">{formatDateShort(log.date)}</span>
                  <span className="tabular-nums text-[#a19e96]">{log.minutesStudied}m</span>
                </div>
                <ProgressBar
                  value={log.minutesStudied}
                  max={store.settings.dailyGoalMinutes}
                  height="h-1.5"
                  className="mt-2"
                />
                <p className="mt-2 text-[11px] text-[#8d8a82]">
                  {log.blocksCompleted} blocks · {log.mcqsAttempted} MCQs · {log.revisionsCompleted} rev
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function PlannerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#a19e96]">Loading 2-Hour Planner...</div>}>
      <PlannerContent />
    </Suspense>
  );
}
