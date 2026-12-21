"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { BarChart3, BookOpen, Clock, Repeat, Target } from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { PageHeader, ProgressBar, StatCard } from "@/components/ui";
import { useSystemToday } from "@/lib/useSystemToday";
import type { SubjectId } from "@/lib/types";
import { SUBJECT_META, addDays, formatMinutes } from "@/lib/utils";

export default function AnalyticsPage() {
  const { store } = useMission();
  const today = useSystemToday();

  const last14Days = useMemo(() => {
    const arr: { date: string; label: string; minutes: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const date = addDays(today, -i);
      const parts = date.split("-").map(Number);
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      arr.push({
        date,
        label: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        minutes: store.studyLogs[date]?.minutesStudied ?? 0,
      });
    }
    return arr;
  }, [store.studyLogs, today]);

  const maxMinutes = Math.max(
    store.settings.dailyGoalMinutes,
    ...last14Days.map((d) => d.minutes),
    60
  );

  const totals = useMemo(() => {
    const allLogs = Object.values(store.studyLogs);
    const totalMinutes = allLogs.reduce((s, l) => s + l.minutesStudied, 0);
    const totalBlocks = allLogs.reduce((s, l) => s + l.blocksCompleted, 0);
    const totalRevs = allLogs.reduce((s, l) => s + l.revisionsCompleted, 0);
    const totalMcqAtt = store.mcqAttempts.reduce((s, a) => s + a.attempted, 0);
    const totalMcqCorrect = store.mcqAttempts.reduce((s, a) => s + a.correct, 0);
    const avgLast14 = Math.round(last14Days.reduce((s, d) => s + d.minutes, 0) / 14);
    const accuracy = totalMcqAtt > 0 ? Math.round((totalMcqCorrect / totalMcqAtt) * 100) : 0;
    return { totalMinutes, totalBlocks, totalRevs, totalMcqAtt, avgLast14, accuracy };
  }, [store.studyLogs, store.mcqAttempts, last14Days]);

  // Subject accuracy from MCQ attempt records
  const subjectAccuracy = useMemo(() => {
    const map: Record<SubjectId, { correct: number; attempted: number }> = {
      polity: { correct: 0, attempted: 0 },
      history: { correct: 0, attempted: 0 },
      geography: { correct: 0, attempted: 0 },
      economy: { correct: 0, attempted: 0 },
      environment: { correct: 0, attempted: 0 },
      scitech: { correct: 0, attempted: 0 },
    };
    const qLookup: Record<string, { subjectId: SubjectId; correctIndex: number }> = {};
    for (const q of store.mcqBank) qLookup[q.id] = q;

    for (const att of store.mcqAttempts) {
      for (const qid of att.questionIds) {
        const picked = att.answers[qid];
        const q = qLookup[qid];
        if (!q || picked === undefined || picked === null) continue;
        map[q.subjectId].attempted += 1;
        if (picked === q.correctIndex) map[q.subjectId].correct += 1;
      }
    }
    return map;
  }, [store.mcqAttempts, store.mcqBank]);

  const ncertBySubject = useMemo(() => {
    const list: SubjectId[] = ["polity", "history", "geography", "economy", "environment", "scitech"];
    return list.map((sid) => {
      const books = store.ncertBooks.filter((b) => b.subjectId === sid);
      const total = books.reduce((s, b) => s + b.chapters.length, 0);
      const done = books.reduce(
        (s, b) => s + b.chapters.filter((c) => c.status === "completed" || c.status === "revised").length,
        0
      );
      const gs = store.subjects.find((s) => s.id === sid);
      const gsTotal = gs?.topics.length ?? 0;
      const gsDone = gs?.topics.filter((t) => t.completed).length ?? 0;
      return {
        sid,
        ncertPct: total > 0 ? Math.round((done / total) * 100) : 0,
        ncertDone: done,
        ncertTotal: total,
        gsPct: gsTotal > 0 ? Math.round((gsDone / gsTotal) * 100) : 0,
        gsDone,
        gsTotal,
      };
    });
  }, [store.ncertBooks, store.subjects]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Performance Intelligence"
        title="Preparation Progress"
        subtitle="Simple summary of your daily study time, syllabus progress, and test accuracy."
        action={
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/streaks" className="gold-btn-ghost rounded-lg px-3 py-1.5 font-medium">Streaks</Link>
            <Link href="/calendar" className="gold-btn-ghost rounded-lg px-3 py-1.5 font-medium">Calendar</Link>
            <Link href="/revision" className="gold-btn-ghost rounded-lg px-3 py-1.5 font-medium">Revision List</Link>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Logged Study"
          value={formatMinutes(totals.totalMinutes)}
          hint={`${totals.totalBlocks} study blocks completed`}
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="14-Day Daily Avg"
          value={`${totals.avgLast14}m`}
          hint={`Target: ${store.settings.dailyGoalMinutes}m/day`}
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <StatCard
          label="MCQ Accuracy"
          value={totals.totalMcqAtt > 0 ? `${totals.accuracy}%` : "—"}
          hint={`${totals.totalMcqAtt} questions answered`}
          icon={<Target className="h-5 w-5" />}
        />
        <StatCard
          label="Revisions Completed"
          value={totals.totalRevs}
          hint={`${store.revisions.length} active cards in queue`}
          icon={<Repeat className="h-5 w-5" />}
        />
      </section>

      {/* 14-Day Study Minutes SVG Bar Chart */}
      <section className="gold-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">Last 14 Days — Daily Study Volume</h2>
            <p className="text-xs text-[#a19e96]">Dashed line marks your daily {store.settings.dailyGoalMinutes}-minute goal.</p>
          </div>
          <span className="text-xs text-[#f3d97e]">Peak: {Math.max(...last14Days.map((d) => d.minutes), 0)} mins</span>
        </div>

        <div className="overflow-x-auto">
          <svg viewBox="0 0 840 240" className="h-60 w-full min-w-[640px]" role="img" aria-label="14 day study minutes bar chart">
            {/* Goal line */}
            {(() => {
              const goalY = 190 - (store.settings.dailyGoalMinutes / maxMinutes) * 155;
              return (
                <g>
                  <line
                    x1={32}
                    x2={820}
                    y1={goalY}
                    y2={goalY}
                    stroke="#d4af37"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    opacity={0.65}
                  />
                  <text x={36} y={Math.max(16, goalY - 6)} fill="#f3d97e" fontSize={10}>
                    Goal {store.settings.dailyGoalMinutes}m
                  </text>
                </g>
              );
            })()}
            {/* Base axis */}
            <line x1={32} x2={820} y1={190} y2={190} stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
            <defs>
              <linearGradient id="barGoldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f3d97e" />
                <stop offset="100%" stopColor="#9f7d1c" />
              </linearGradient>
            </defs>

            {last14Days.map((d, i) => {
              const slotW = (820 - 44) / 14;
              const barW = 32;
              const x = 44 + i * slotW + (slotW - barW) / 2;
              const h = Math.max(d.minutes > 0 ? 6 : 2, (d.minutes / maxMinutes) * 155);
              const y = 190 - h;
              const metGoal = d.minutes >= store.settings.dailyGoalMinutes;
              return (
                <g key={d.date}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={6}
                    fill={d.minutes === 0 ? "rgba(255,255,255,0.06)" : metGoal ? "url(#barGoldGrad)" : "#d4af37"}
                    opacity={d.minutes === 0 ? 1 : metGoal ? 1 : 0.65}
                  >
                    <title>{`${d.label}: ${d.minutes} mins`}</title>
                  </rect>
                  {d.minutes > 0 ? (
                    <text x={x + barW / 2} y={y - 6} textAnchor="middle" fill="#e8cf78" fontSize={10}>
                      {d.minutes}
                    </text>
                  ) : null}
                  <text x={x + barW / 2} y={210} textAnchor="middle" fill="#8f8c84" fontSize={10}>
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* GS vs NCERT & Subject MCQ Accuracy */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="gold-card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#f3d97e]" />
            <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">GS Syllabus vs NCERT Balance</h2>
          </div>
          <div className="space-y-4">
            {ncertBySubject.map((row) => (
              <div key={row.sid} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#f4f1ea]">{SUBJECT_META[row.sid].label}</span>
                  <span className="tabular-nums text-[#a19e96]">
                    GS {row.gsPct}% ({row.gsDone}/{row.gsTotal}) · NCERT {row.ncertPct}% ({row.ncertDone}/{row.ncertTotal})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <ProgressBar value={row.gsDone} max={Math.max(1, row.gsTotal)} color={SUBJECT_META[row.sid].color} height="h-2" />
                  <ProgressBar value={row.ncertDone} max={Math.max(1, row.ncertTotal)} color="#f3d97e" height="h-2" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="gold-card p-6 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-[#f3d97e]" />
            <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">MCQ Accuracy by Subject</h2>
          </div>
          <div className="space-y-3.5">
            {(["polity", "history", "geography", "economy", "environment", "scitech"] as SubjectId[]).map((sid) => {
              const stat = subjectAccuracy[sid];
              const acc = stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : 0;
              return (
                <div key={sid}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-[#dedbd3]">{SUBJECT_META[sid].short}</span>
                    <span className="tabular-nums text-[#a19e96]">
                      {stat.attempted > 0 ? `${acc}% (${stat.correct}/${stat.attempted})` : "Not attempted"}
                    </span>
                  </div>
                  <ProgressBar value={acc} max={100} color={SUBJECT_META[sid].color} height="h-1.5" />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
