import type { DailyStudyLog, SubjectId } from "./types";

export const SUBJECT_META: Record<
  SubjectId | "general",
  { label: string; short: string; color: string; badgeClass: string }
> = {
  polity: {
    label: "Indian Polity & Governance",
    short: "Polity",
    color: "#d4af37",
    badgeClass: "bg-[#d4af37]/15 text-[#f3d97e] border-[#d4af37]/35",
  },
  history: {
    label: "History, Art & Culture",
    short: "History",
    color: "#e29d5e",
    badgeClass: "bg-[#e29d5e]/15 text-[#f2be8c] border-[#e29d5e]/35",
  },
  geography: {
    label: "Geography",
    short: "Geography",
    color: "#64a5e2",
    badgeClass: "bg-[#64a5e2]/15 text-[#9bc6f0] border-[#64a5e2]/35",
  },
  economy: {
    label: "Indian Economy",
    short: "Economy",
    color: "#45c486",
    badgeClass: "bg-[#45c486]/15 text-[#80dfaf] border-[#45c486]/35",
  },
  environment: {
    label: "Environment & Ecology",
    short: "Environment",
    color: "#7dd36f",
    badgeClass: "bg-[#7dd36f]/15 text-[#a9e69f] border-[#7dd36f]/35",
  },
  scitech: {
    label: "Science, Tech & Security",
    short: "Sci & Tech",
    color: "#b48ee8",
    badgeClass: "bg-[#b48ee8]/15 text-[#d1b9f4] border-[#b48ee8]/35",
  },
  general: {
    label: "General / Strategy",
    short: "General",
    color: "#a19e96",
    badgeClass: "bg-white/5 text-[#d6d3cb] border-white/15",
  },
};

export const REVISION_INTERVALS_DAYS = [1, 3, 7, 21, 45];

export function todayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(dateStr: string, days: number): string {
  const parts = dateStr.split("-").map(Number);
  const d = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  d.setDate(d.getDate() + days);
  return todayKey(d);
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  const a = fromDateStr.split("-").map(Number);
  const b = toDateStr.split("-").map(Number);
  const da = new Date(a[0], (a[1] || 1) - 1, a[2] || 1).getTime();
  const db = new Date(b[0], (b[1] || 1) - 1, b[2] || 1).getTime();
  return Math.round((db - da) / (1000 * 60 * 60 * 24));
}

export function formatDateShort(dateStr: string): string {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatMinutes(totalMinutes: number): string {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function uid(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function nextRevisionDate(fromDate: string, stage: number): string {
  const idx = clamp(stage, 0, REVISION_INTERVALS_DAYS.length - 1);
  return addDays(fromDate, REVISION_INTERVALS_DAYS[idx]);
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  goalMetDays: number;
  last30DaysActive: number;
}

export function calculateStreaks(
  logs: Record<string, DailyStudyLog>,
  dailyGoalMinutes = 120,
  referenceDate = todayKey(),
  graceDays = 0
): StreakSummary {
  const minThreshold = 15; // at least 15 minutes counts as an active streak day
  const activeDates = Object.keys(logs)
    .filter((d) => (logs[d]?.minutesStudied ?? 0) >= minThreshold && d <= referenceDate)
    .sort();

  const totalActiveDays = activeDates.length;
  const goalMetDays = activeDates.filter((d) => (logs[d]?.minutesStudied ?? 0) >= dailyGoalMinutes).length;

  const thirtyAgo = addDays(referenceDate, -29);
  const last30DaysActive = activeDates.filter((d) => d >= thirtyAgo && d <= referenceDate).length;

  // Longest streak with optional grace gap tolerance
  let longestStreak = 0;
  let running = 0;
  for (let i = 0; i < activeDates.length; i++) {
    if (i === 0) {
      running = 1;
    } else {
      const gap = diffDays(activeDates[i - 1], activeDates[i]);
      if (gap === 1 || (graceDays > 0 && gap === 2)) {
        running += 1;
      } else {
        running = 1;
      }
    }
    if (running > longestStreak) longestStreak = running;
  }

  // Current streak walking backward from referenceDate (or yesterday if today not yet logged)
  const activeSet = new Set(activeDates);
  let cursor = referenceDate;
  if (!activeSet.has(cursor)) {
    const yesterday = addDays(referenceDate, -1);
    if (activeSet.has(yesterday)) {
      cursor = yesterday;
    } else if (graceDays > 0 && activeSet.has(addDays(referenceDate, -2))) {
      cursor = addDays(referenceDate, -2);
    } else {
      return { currentStreak: 0, longestStreak, totalActiveDays, goalMetDays, last30DaysActive };
    }
  }

  let currentStreak = 0;
  let graceLeft = graceDays;
  while (true) {
    if (activeSet.has(cursor)) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    } else if (graceLeft > 0 && activeSet.has(addDays(cursor, -1))) {
      graceLeft -= 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return { currentStreak, longestStreak, totalActiveDays, goalMetDays, last30DaysActive };
}

export function calculateMcqScore(
  questionIds: string[],
  answers: Record<string, number | null>,
  bankMap: Record<string, { correctIndex: number }>
): {
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  maxScore: number;
  accuracy: number;
} {
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;

  for (const id of questionIds) {
    const q = bankMap[id];
    const picked = answers[id];
    if (!q || picked === undefined || picked === null) {
      unanswered += 1;
    } else if (picked === q.correctIndex) {
      correct += 1;
    } else {
      incorrect += 1;
    }
  }

  const attempted = correct + incorrect;
  const rawScore = correct * 2 - incorrect * (2 / 3);
  const score = Math.round(rawScore * 100) / 100;
  const maxScore = questionIds.length * 2;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  return {
    totalQuestions: questionIds.length,
    attempted,
    correct,
    incorrect,
    unanswered,
    score,
    maxScore,
    accuracy,
  };
}

export function parseYouTubeUrl(rawUrl: string): {
  valid: boolean;
  kind: "video" | "playlist" | "channel" | "invalid";
  embedUrl: string | null;
  videoId: string | null;
  playlistId: string | null;
  sanitizedUrl: string | null;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, kind: "invalid", embedUrl: null, videoId: null, playlistId: null, sanitizedUrl: null };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, kind: "invalid", embedUrl: null, videoId: null, playlistId: null, sanitizedUrl: null };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, kind: "invalid", embedUrl: null, videoId: null, playlistId: null, sanitizedUrl: null };
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  const isYoutube = host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com";
  if (!isYoutube) {
    return { valid: false, kind: "invalid", embedUrl: null, videoId: null, playlistId: null, sanitizedUrl: null };
  }

  if (host === "youtu.be") {
    const videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    if (videoId && /^[a-zA-Z0-9_-]{6,15}$/.test(videoId)) {
      return {
        valid: true,
        kind: "video",
        videoId,
        playlistId: null,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        sanitizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
      };
    }
    return { valid: false, kind: "invalid", embedUrl: null, videoId: null, playlistId: null, sanitizedUrl: null };
  }

  const v = parsed.searchParams.get("v");
  const list = parsed.searchParams.get("list");

  if (parsed.pathname.startsWith("/shorts/")) {
    const videoId = parsed.pathname.split("/")[2] ?? null;
    if (videoId && /^[a-zA-Z0-9_-]{6,15}$/.test(videoId)) {
      return {
        valid: true,
        kind: "video",
        videoId,
        playlistId: null,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        sanitizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
      };
    }
  }

  if (v && /^[a-zA-Z0-9_-]{6,15}$/.test(v)) {
    const embed = list && /^[a-zA-Z0-9_-]{10,48}$/.test(list)
      ? `https://www.youtube-nocookie.com/embed/${v}?list=${list}`
      : `https://www.youtube-nocookie.com/embed/${v}`;
    return {
      valid: true,
      kind: "video",
      videoId: v,
      playlistId: list,
      embedUrl: embed,
      sanitizedUrl: parsed.toString(),
    };
  }

  if (parsed.pathname === "/playlist" && list && /^[a-zA-Z0-9_-]{10,48}$/.test(list)) {
    return {
      valid: true,
      kind: "playlist",
      videoId: null,
      playlistId: list,
      embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`,
      sanitizedUrl: `https://www.youtube.com/playlist?list=${list}`,
    };
  }

  if (
    parsed.pathname.startsWith("/@") ||
    parsed.pathname.startsWith("/channel/") ||
    parsed.pathname.startsWith("/c/") ||
    parsed.pathname.startsWith("/user/")
  ) {
    return {
      valid: true,
      kind: "channel",
      videoId: null,
      playlistId: null,
      embedUrl: null,
      sanitizedUrl: parsed.toString(),
    };
  }

  return { valid: false, kind: "invalid", embedUrl: null, videoId: null, playlistId: null, sanitizedUrl: null };
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
