import assert from "node:assert/strict";
import test from "node:test";
import {
  addDays,
  calculateMcqScore,
  calculateStreaks,
  nextRevisionDate,
  parseYouTubeUrl,
} from "../src/lib/utils.ts";
import {
  STORAGE_KEY,
  loadStoreFromStorage,
  parseBackupJson,
  saveStoreToStorage,
  serializeBackup,
} from "../src/lib/storage.ts";
import { createDailyPlanFromCurriculum, createDefaultStore } from "../src/data/seed.ts";
import {
  CURRICULUM_DAYS,
  CURRICULUM_WEEKS,
  DAILY_TARGET_MINUTES,
  FOUNDATION_END_DATE,
  FOUNDATION_START_DATE,
  MONTH_SEQUENCE,
  TOTAL_CURRICULUM_DAYS,
  getMissedCurriculumDays,
} from "../src/data/curriculum.ts";
import type { DailyStudyLog } from "../src/lib/types.ts";

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

test("calculateStreaks computes current, longest, and grace-day streaks accurately", () => {
  const ref = "2026-12-21";
  const logs: Record<string, DailyStudyLog> = {
    [addDays(ref, -4)]: { date: addDays(ref, -4), minutesStudied: 120, blocksCompleted: 3, subjectsTouched: ["polity"], mcqsAttempted: 5, revisionsCompleted: 1 },
    [addDays(ref, -3)]: { date: addDays(ref, -3), minutesStudied: 60, blocksCompleted: 1, subjectsTouched: ["history"], mcqsAttempted: 0, revisionsCompleted: 0 },
    // -2 skipped
    [addDays(ref, -1)]: { date: addDays(ref, -1), minutesStudied: 130, blocksCompleted: 3, subjectsTouched: ["economy"], mcqsAttempted: 10, revisionsCompleted: 2 },
    [ref]: { date: ref, minutesStudied: 45, blocksCompleted: 1, subjectsTouched: ["geography"], mcqsAttempted: 0, revisionsCompleted: 0 },
  };

  const strict = calculateStreaks(logs, 120, ref, 0);
  assert.equal(strict.currentStreak, 2);
  assert.equal(strict.longestStreak, 2);
  assert.equal(strict.goalMetDays, 2);
  assert.equal(strict.totalActiveDays, 4);

  const graceful = calculateStreaks(logs, 120, ref, 1);
  assert.equal(graceful.currentStreak, 4);
  assert.equal(graceful.longestStreak, 4);
});

test("calculateMcqScore enforces UPSC +2 / -0.66 negative marking", () => {
  const bank = {
    q1: { correctIndex: 1 },
    q2: { correctIndex: 0 },
    q3: { correctIndex: 3 },
    q4: { correctIndex: 2 },
  };
  const result = calculateMcqScore(
    ["q1", "q2", "q3", "q4"],
    { q1: 1, q2: 0, q3: 1, q4: null },
    bank
  );
  assert.equal(result.correct, 2);
  assert.equal(result.incorrect, 1);
  assert.equal(result.unanswered, 1);
  assert.equal(result.attempted, 3);
  assert.equal(result.score, 3.33);
  assert.equal(result.maxScore, 8);
  assert.equal(result.accuracy, 67);
});

test("nextRevisionDate advances through spaced-repetition intervals", () => {
  assert.equal(nextRevisionDate("2026-12-01", 0), "2026-12-02");
  assert.equal(nextRevisionDate("2026-12-01", 1), "2026-12-04");
  assert.equal(nextRevisionDate("2026-12-01", 2), "2026-12-08");
  assert.equal(nextRevisionDate("2026-12-01", 3), "2026-12-22");
  assert.equal(nextRevisionDate("2026-12-01", 4), "2027-01-15");
  assert.equal(nextRevisionDate("2026-12-01", 99), "2027-01-15");
});

test("parseYouTubeUrl validates video, playlist, channel, and rejects invalid URLs", () => {
  const vid = parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  assert.equal(vid.valid, true);
  assert.equal(vid.kind, "video");
  assert.equal(vid.embedUrl, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");

  const short = parseYouTubeUrl("https://youtu.be/abc123XYZ09");
  assert.equal(short.valid, true);
  assert.equal(short.kind, "video");

  const pl = parseYouTubeUrl("https://www.youtube.com/playlist?list=PL1234567890abcdef");
  assert.equal(pl.valid, true);
  assert.equal(pl.kind, "playlist");
  assert.ok(pl.embedUrl?.includes("videoseries?list="));

  const ch = parseYouTubeUrl("https://www.youtube.com/@SansadTV");
  assert.equal(ch.valid, true);
  assert.equal(ch.kind, "channel");
  assert.equal(ch.embedUrl, null);

  const bad = parseYouTubeUrl("https://evil.example.com/watch?v=12345678");
  assert.equal(bad.valid, false);
});

test("LocalStorage save, load, corrupt-JSON recovery, and backup roundtrip work cleanly", () => {
  const mem = new MemoryStorage();
  const seed = createDefaultStore("2026-12-21");
  seed.settings.aspirantName = "Rahul";
  const saveRes = saveStoreToStorage(seed, mem);
  assert.equal(saveRes.ok, true);

  const loaded = loadStoreFromStorage(mem);
  assert.equal(loaded.error, null);
  assert.equal(loaded.store.settings.aspirantName, "Rahul");

  // Roundtrip JSON backup export -> parse
  const json = serializeBackup(loaded.store);
  const parsed = parseBackupJson(json);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.store?.settings.aspirantName, "Rahul");

  // Invalid backup rejection
  const badBackup = parseBackupJson("{ not valid json");
  assert.equal(badBackup.valid, false);

  const badSchema = parseBackupJson(JSON.stringify({ schemaVersion: 1, settings: {} }));
  assert.equal(badSchema.valid, false);

  // Corrupt storage recovery
  mem.setItem(STORAGE_KEY, "{{corrupt");
  const recovered = loadStoreFromStorage(mem);
  assert.equal(recovered.recoveredFromSeed, true);
  assert.equal(recovered.error?.type, "read_corrupt");
});

test("verified seed datasets satisfy official URL and schema invariants", () => {
  const seed = createDefaultStore("2026-12-21");

  // All NCERT books must point to official ncert.nic.in domain and have chapters
  assert.ok(seed.ncertBooks.length >= 20);
  for (const book of seed.ncertBooks) {
    assert.ok(book.officialUrl.startsWith("https://ncert.nic.in/"), `Bad NCERT URL: ${book.officialUrl}`);
    assert.ok(book.portalUrl === "https://ncert.nic.in/textbook.php");
    assert.ok(book.chapters.length > 0, `Empty chapters for ${book.id}`);
  }

  // All pre-seeded lectures must be valid YouTube URLs
  assert.ok(seed.lectures.length >= 10);
  for (const lec of seed.lectures) {
    const parsed = parseYouTubeUrl(lec.url);
    assert.equal(parsed.valid, true, `Invalid lecture URL: ${lec.url}`);
  }

  // Exactly 6 GS subject modules
  assert.equal(seed.subjects.length, 6);
  for (const sub of seed.subjects) {
    assert.ok(sub.topics.length >= 8, `Too few topics in ${sub.id}`);
  }

  // All MCQs well-formed
  assert.ok(seed.mcqBank.length >= 30);
  for (const q of seed.mcqBank) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.ok(q.explanation.length > 20);
  }

  // All official bookmarks use https://
  assert.ok(seed.bookmarks.length >= 6);
  for (const bm of seed.bookmarks) {
    assert.ok(bm.url.startsWith("https://"), `Bookmark should use https: ${bm.url}`);
  }
});

test("180-day daily study guide starts 2026-12-22 with Class 6 History Ch. 1, enforces 120m/day & verified links", () => {
  assert.equal(FOUNDATION_START_DATE, "2026-12-22");
  assert.equal(FOUNDATION_END_DATE, "2027-06-19");
  assert.equal(TOTAL_CURRICULUM_DAYS, 180);
  assert.equal(DAILY_TARGET_MINUTES, 120);
  assert.equal(CURRICULUM_DAYS.length, 180);
  assert.equal(CURRICULUM_WEEKS.length, 26);

  // Verify exact Day 1 first task requested by user
  const day1 = CURRICULUM_DAYS[0];
  assert.equal(day1.date, "2026-12-22");
  assert.equal(day1.tasks[0].title, "Class 6 History · Our Pasts – I · Chapter 1: What, Where, How and When?");
  assert.equal(day1.tasks[0].ncertRefs?.[0]?.officialPdfUrl, "https://ncert.nic.in/textbook/pdf/fess101.pdf");

  // Verify exact 6-month sequence (30 days each)
  assert.equal(MONTH_SEQUENCE[1].title, "History");
  assert.equal(MONTH_SEQUENCE[2].title, "Geography");
  assert.equal(MONTH_SEQUENCE[3].title, "Polity");
  assert.equal(MONTH_SEQUENCE[4].title, "Economy");
  assert.equal(MONTH_SEQUENCE[5].title, "Environment, Science and Art & Culture");
  assert.equal(MONTH_SEQUENCE[6].title, "Revision, CSAT, PYQs and Mock Tests");

  // Every single day (all 180) must be consecutive, 4 sessions, exactly 120m, notesGuide, verified lecture, MCQ & revision
  for (let i = 0; i < CURRICULUM_DAYS.length; i++) {
    const day = CURRICULUM_DAYS[i];
    assert.equal(day.dayNumber, i + 1);
    assert.equal(day.date, addDays("2026-12-22", i));
    assert.equal(day.tasks.length, 4, `Day ${day.dayNumber} must have 4 manageable sessions`);
    const sum = day.tasks.reduce((s, t) => s + t.minutes, 0);
    assert.equal(sum, 120, `Day ${day.dayNumber} sums to ${sum} instead of 120`);

    // Must have verified lecture link on Session 1, notes guide on Session 2, practice/mock/pyq/csat on Session 3, revision on Session 4
    assert.equal(parseYouTubeUrl(day.tasks[0].lectureRef?.url ?? "").valid, true, `Bad lecture URL on day ${day.dayNumber}`);
    assert.ok((day.tasks[1].notesGuide ?? "").length > 10, `Missing notes guide on day ${day.dayNumber}`);
    assert.ok(["practice", "mock", "csat", "pyq"].includes(day.tasks[2].taskType), `Bad session 3 type on day ${day.dayNumber}`);
    assert.equal(day.tasks[3].taskType, "revision", `Session 4 must be revision on day ${day.dayNumber}`);

    for (const task of day.tasks) {
      if (task.ncertRefs) {
        for (const ref of task.ncertRefs) {
          assert.ok(ref.ncertClass >= 6 && ref.ncertClass <= 12);
          assert.ok(ref.ncertBookTitle.length > 3);
          assert.ok(ref.chapterTitle.length > 2);
          assert.ok(
            ref.officialPdfUrl.startsWith("https://ncert.nic.in/"),
            `Bad NCERT PDF URL on day ${day.dayNumber}: ${ref.officialPdfUrl}`
          );
        }
      }
    }
  }

  // Dynamic daily block generation across all 6 months
  const m1Plan = createDailyPlanFromCurriculum("2026-12-22");
  const m2Plan = createDailyPlanFromCurriculum("2027-01-21");
  const m3Plan = createDailyPlanFromCurriculum("2027-02-20");
  const m4Plan = createDailyPlanFromCurriculum("2027-03-22");
  const m5Plan = createDailyPlanFromCurriculum("2027-04-21");
  const m6Plan = createDailyPlanFromCurriculum("2027-05-21");

  assert.equal(m1Plan.blocks[0].subjectId, "history");
  assert.equal(m2Plan.blocks[0].subjectId, "geography");
  assert.equal(m3Plan.blocks[0].subjectId, "polity");
  assert.equal(m4Plan.blocks[0].subjectId, "economy");
  assert.equal(m5Plan.blocks[0].ncertRefs?.[0]?.ncertCode, "kefa1");
  assert.equal(m6Plan.blocks[0].subjectId, "history"); // Day 151 rapid revision Ancient India + CSAT RC

  for (const p of [m1Plan, m2Plan, m3Plan, m4Plan, m5Plan, m6Plan]) {
    assert.equal(p.targetMinutes, 120);
    assert.equal(p.blocks.length, 4);
    assert.equal(p.blocks.reduce((s, b) => s + b.plannedMinutes, 0), 120);
    assert.ok(p.blocks.every((b) => b.completed === false), "Generated blocks must never auto-complete");
  }

  // Missed-day catch-up detection (never skips unfinished days)
  const completedMap: Record<string, boolean> = {};
  for (const t of CURRICULUM_DAYS[0].tasks) completedMap[t.id] = true; // Day 1 finished
  const missed = getMissedCurriculumDays("2026-12-25", "2026-12-22", completedMap, {});
  assert.equal(missed.length, 2); // Day 2 & Day 3 unfinished; Day 1 skipped because complete; Day 4 is today
  assert.equal(missed[0].dayNumber, 2);
  assert.equal(missed[1].dayNumber, 3);

  // Fresh store must have zero auto-completed milestones/tasks/chapters/topics
  const fresh = createDefaultStore("2026-12-21");
  assert.equal(fresh.schemaVersion, 3);
  assert.equal(fresh.settings.roadmapStartDate, "2026-12-22");
  assert.equal(fresh.settings.dailyGoalMinutes, 120);
  assert.ok(fresh.roadmap.every((m) => m.status === "pending"));
  assert.equal(Object.keys(fresh.curriculumCompletedTaskIds ?? {}).length, 0);
  assert.ok(fresh.ncertBooks.every((b) => b.chapters.every((c) => c.status === "not_started")));
  assert.ok(fresh.subjects.every((s) => s.topics.every((t) => t.completed === false)));
  assert.equal(fresh.ncertBooks.find((b) => b.id === "ncert_eco_12_macro")?.ncertCode, "leec1");
});

test("non-destructive v1 -> v3 LocalStorage migration preserves all existing user records", () => {
  const mem = new MemoryStorage();
  const v1 = createDefaultStore("2026-12-21");
  v1.schemaVersion = 1;
  v1.settings.roadmapStartDate = "2026-12-21";
  v1.settings.dailyGoalMinutes = 90;
  v1.settings.aspirantName = "Rahul";
  v1.studyLogs["2026-12-21"] = {
    date: "2026-12-21",
    minutesStudied: 45,
    blocksCompleted: 1,
    subjectsTouched: ["polity"],
    mcqsAttempted: 5,
    revisionsCompleted: 1,
  };
  v1.ncertBooks[0].chapters[0].status = "completed";
  v1.subjects[0].topics[0].completed = true;
  v1.roadmap = [
    {
      id: "rm_custom_1",
      month: 2,
      weekLabel: "Week 7",
      title: "My Custom Atlas Drill",
      description: "Keep me!",
      subjectId: "geography",
      status: "in_progress",
      dueDate: "2027-02-01",
      isCustom: true,
    },
  ];
  const macro = v1.ncertBooks.find((b) => b.id === "ncert_eco_12_macro");
  if (macro) macro.ncertCode = "leec2";

  mem.setItem(STORAGE_KEY, JSON.stringify(v1));

  const loaded = loadStoreFromStorage(mem);
  assert.equal(loaded.error, null);
  assert.equal(loaded.migratedFromV1, true);
  assert.equal(loaded.store.schemaVersion, 3);
  assert.equal(loaded.store.settings.aspirantName, "Rahul");
  assert.equal(loaded.store.settings.roadmapStartDate, "2026-12-22");
  assert.equal(loaded.store.settings.dailyGoalMinutes, 120);
  assert.equal(loaded.store.studyLogs["2026-12-21"]?.minutesStudied, 45);
  assert.equal(loaded.store.ncertBooks[0].chapters[0].status, "completed");
  assert.equal(loaded.store.ncertBooks[0].chapters[1].status, "not_started");
  assert.equal(loaded.store.subjects[0].topics[0].completed, true);
  assert.equal(loaded.store.subjects[0].topics[1].completed, false);
  assert.ok(loaded.store.roadmap.some((m) => m.id === "rm_custom_1" && m.status === "in_progress"));
  assert.equal(loaded.store.roadmap.filter((m) => !m.isCustom).length, 26);
  assert.ok(loaded.store.roadmap.filter((m) => !m.isCustom).every((m) => m.status === "pending"));
  assert.equal(loaded.store.ncertBooks.find((b) => b.id === "ncert_eco_12_macro")?.ncertCode, "leec1");
});
