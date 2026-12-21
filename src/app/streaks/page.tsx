"use client";

import React, { useMemo } from "react";
import { Award, CalendarCheck, Flame, Shield, Target } from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { PageHeader, ProgressBar, StatCard } from "@/components/ui";
import { useSystemToday } from "@/lib/useSystemToday";
import { addDays, calculateStreaks, cn, formatDateShort } from "@/lib/utils";

const BADGES = [
  { id: "b1", label: "First Spark", req: 1, desc: "Log your first active study day (≥15 min)." },
  { id: "b2", label: "7-Day Cadence", req: 7, desc: "Maintain a 7-day consistency streak." },
  { id: "b3", label: "21-Day Habit", req: 21, desc: "Build the 21-day civil services anchor." },
  { id: "b4", label: "50-Day Discipline", req: 50, desc: "Fifty days of relentless compounding." },
  { id: "b5", label: "Century Officer", req: 100, desc: "100-day UPSC Mission 2029 streak." },
];

export default function StreaksPage() {
  const { store, updateSettings } = useMission();
  const today = useSystemToday();

  const streaks = useMemo(
    () =>
      calculateStreaks(
        store.studyLogs,
        store.settings.dailyGoalMinutes,
        today,
        store.settings.streakGraceDays
      ),
    [store.studyLogs, store.settings.dailyGoalMinutes, today, store.settings.streakGraceDays]
  );

  // Build 90-day heatmap oldest -> newest
  const heatmapDays = useMemo(() => {
    const arr: { date: string; minutes: number; level: 0 | 1 | 2 | 3 | 4 }[] = [];
    const goal = Math.max(30, store.settings.dailyGoalMinutes);
    for (let i = 89; i >= 0; i--) {
      const date = addDays(today, -i);
      const mins = store.studyLogs[date]?.minutesStudied ?? 0;
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (mins >= goal) level = 4;
      else if (mins >= goal * 0.75) level = 3;
      else if (mins >= goal * 0.4) level = 2;
      else if (mins >= 15) level = 1;
      arr.push({ date, minutes: mins, level });
    }
    return arr;
  }, [store.studyLogs, store.settings.dailyGoalMinutes, today]);

  const consistencyPct = Math.round((streaks.last30DaysActive / 30) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Consistency Engine"
        title="Study Streaks & Habit Heatmap"
        subtitle="Any day with ≥15 logged study minutes protects your streak; hitting 120 minutes unlocks full gold intensity."
        action={
          <div className="flex items-center gap-2 rounded-xl border border-[#d4af37]/25 bg-[#121218] px-3 py-2 text-xs">
            <Shield className="h-4 w-4 text-[#f3d97e]" />
            <span className="text-[#c8c5bd]">Grace Day (1 missed day):</span>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  streakGraceDays: store.settings.streakGraceDays > 0 ? 0 : 1,
                })
              }
              className={cn(
                "rounded-md border px-2 py-0.5 font-semibold transition",
                store.settings.streakGraceDays > 0
                  ? "border-[#45c486]/40 bg-[#45c486]/20 text-[#80dfaf]"
                  : "border-white/15 bg-white/[0.04] text-[#9e9b93]"
              )}
            >
              {store.settings.streakGraceDays > 0 ? "ON" : "OFF"}
            </button>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current Streak"
          value={`${streaks.currentStreak}d`}
          hint={streaks.currentStreak > 0 ? "Momentum active" : "Log today to start"}
          icon={<Flame className="h-5 w-5" />}
        />
        <StatCard
          label="Longest Streak"
          value={`${streaks.longestStreak}d`}
          hint="Personal best"
          icon={<Award className="h-5 w-5" />}
        />
        <StatCard
          label="Goal Days (2h+)"
          value={streaks.goalMetDays}
          hint={`of ${streaks.totalActiveDays} active study days`}
          icon={<Target className="h-5 w-5" />}
        />
        <StatCard
          label="30-Day Adherence"
          value={`${consistencyPct}%`}
          hint={`${streaks.last30DaysActive} of last 30 days`}
          icon={<CalendarCheck className="h-5 w-5" />}
        />
      </section>

      {/* 90-day Gold Heatmap */}
      <section className="gold-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">90-Day Consistency Heatmap</h2>
            <p className="text-xs text-[#a19e96]">Hover any tile to inspect exact date and logged minutes.</p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#9c988f]">
            <span>0m</span>
            <span className="h-3 w-3 rounded bg-white/[0.05]" />
            <span className="h-3 w-3 rounded bg-[#d4af37]/25" />
            <span className="h-3 w-3 rounded bg-[#d4af37]/50" />
            <span className="h-3 w-3 rounded bg-[#d4af37]/80" />
            <span className="h-3 w-3 rounded bg-[#f3d97e]" />
            <span>{store.settings.dailyGoalMinutes}m+</span>
          </div>
        </div>

        <div className="grid grid-cols-15 gap-1.5 sm:grid-cols-[repeat(18,minmax(0,1fr))] lg:grid-cols-[repeat(30,minmax(0,1fr))]">
          {heatmapDays.map((day) => (
            <div
              key={day.date}
              title={`${formatDateShort(day.date)}: ${day.minutes} mins`}
              className={cn(
                "aspect-square rounded-[4px] border border-white/[0.04] transition hover:scale-110",
                day.level === 0 && "bg-white/[0.04]",
                day.level === 1 && "bg-[#d4af37]/25",
                day.level === 2 && "bg-[#d4af37]/48",
                day.level === 3 && "bg-[#d4af37]/78",
                day.level === 4 && "bg-[#f3d97e] shadow-[0_0_8px_rgba(243,217,126,0.4)]"
              )}
            />
          ))}
        </div>
      </section>

      {/* Milestone Badges */}
      <section className="gold-card p-6">
        <h2 className="font-display mb-4 text-xl font-semibold text-[#f4f1ea]">Discipline Badges</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {BADGES.map((b) => {
            const unlocked = streaks.longestStreak >= b.req;
            const progress = Math.min(b.req, streaks.longestStreak);
            return (
              <div
                key={b.id}
                className={cn(
                  "rounded-xl border p-4",
                  unlocked
                    ? "border-[#d4af37]/45 bg-gradient-to-br from-[#d4af37]/15 to-transparent"
                    : "border-white/[0.07] bg-white/[0.02] opacity-75"
                )}
              >
                <div className="flex items-center justify-between">
                  <Award className={cn("h-5 w-5", unlocked ? "text-[#f3d97e]" : "text-[#6e6c65]")} />
                  <span
                    className={cn(
                      "text-[10px] font-semibold uppercase tracking-wider",
                      unlocked ? "text-[#80dfaf]" : "text-[#8d8a82]"
                    )}
                  >
                    {unlocked ? "Unlocked" : `${b.req}d`}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-[#f4f1ea]">{b.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#9e9b93]">{b.desc}</p>
                <ProgressBar value={progress} max={b.req} height="h-1" className="mt-3" />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
