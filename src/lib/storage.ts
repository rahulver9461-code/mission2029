import {
  SCHEMA_VERSION,
  buildDefaultRoadmap,
  createDefaultStore,
} from "@/data/seed";
import { DAILY_TARGET_MINUTES, FOUNDATION_START_DATE } from "@/data/curriculum";
import type { MissionStore, StorageErrorInfo } from "./types";

export const STORAGE_KEY = "upsc_mission_2029_v1";
export const BACKUP_SNAPSHOT_KEY = "upsc_mission_2029_recovery_raw";

export interface LoadResult {
  store: MissionStore;
  error: StorageErrorInfo | null;
  recoveredFromSeed: boolean;
  migratedFromV1: boolean;
}

export interface SaveResult {
  ok: boolean;
  error: StorageErrorInfo | null;
}

export interface ValidateImportResult {
  valid: boolean;
  errors: string[];
  store: MissionStore | null;
  summary: {
    ncertChaptersCompleted: number;
    lecturesCount: number;
    notesCount: number;
    bookmarksCount: number;
    revisionsCount: number;
    mcqAttemptsCount: number;
    studyDaysLogged: number;
    customMcqsCount: number;
  } | null;
}

function isObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

/**
 * Non-destructive migration to v2:
 * - Preserves ALL existing user LocalStorage records: studyLogs, dailyPlans, notes,
 *   bookmarks, revisions, mcqAttempts, custom MCQs, lectures, GS topic states & NCERT chapter states.
 * - Sets foundation start date to 2026-12-22 and daily target to 120 minutes.
 * - Replaces only non-custom v1 roadmap milestones with the corrected 6-month / 24-week sequence
 *   (all kept strictly pending unless user manually marks them).
 * - Fixes verified official code for Class XII Introductory Macroeconomics (leec2 -> leec1).
 * - Never auto-marks any chapter, topic, or task as completed.
 */
export function migrateStoreToV2(input: MissionStore): MissionStore {
  const customMilestones = input.roadmap.filter((m) => m.isCustom);
  const existingWeeklyMap = new Map(
    input.roadmap.filter((m) => m.id.startsWith("rm_w")).map((m) => [m.id, m.status])
  );

  const nextRoadmap = buildDefaultRoadmap().map((m) => {
    const prevStatus = existingWeeklyMap.get(m.id);
    return prevStatus ? { ...m, status: prevStatus } : m;
  });

  // Correct Macroeconomics official NCERT code (leec2 -> leec1) while keeping all user progress & notes
  const nextNcertBooks = input.ncertBooks.map((book) => {
    if (book.id === "ncert_eco_12_macro" && book.ncertCode === "leec2") {
      return {
        ...book,
        ncertCode: "leec1",
        officialUrl: "https://ncert.nic.in/textbook.php?leec1=0-6",
        editionNote:
          "Highest-yield Economics NCERT (verified official code leec1 on ncert.nic.in/textbook/pdf/leec101.pdf).",
      };
    }
    return book;
  });

  // Refresh only unstarted default daily plans whose blocks had 0 completed minutes/flags
  // so existing user-completed plans stay 100% preserved!
  const preservedPlans: MissionStore["dailyPlans"] = { ...input.dailyPlans };
  for (const [dateKey, plan] of Object.entries(preservedPlans)) {
    const anyProgress = plan.blocks.some((b) => b.completed || b.completedMinutes > 0 || b.notes.trim().length > 0);
    if (!anyProgress && plan.preset === "syllabus-120" && !plan.reflection.trim()) {
      delete preservedPlans[dateKey];
    }
  }

  return {
    ...input,
    schemaVersion: SCHEMA_VERSION,
    settings: {
      ...input.settings,
      roadmapStartDate: FOUNDATION_START_DATE,
      dailyGoalMinutes: DAILY_TARGET_MINUTES,
    },
    roadmap: [...nextRoadmap, ...customMilestones],
    dailyPlans: preservedPlans,
    curriculumCompletedTaskIds: isObject(input.curriculumCompletedTaskIds)
      ? { ...input.curriculumCompletedTaskIds }
      : {},
    ncertBooks: nextNcertBooks,
    updatedAt: new Date().toISOString(),
  };
}

export function validateStorePayload(raw: unknown): ValidateImportResult {
  const errors: string[] = [];

  if (!isObject(raw)) {
    return {
      valid: false,
      errors: ["Root payload must be a JSON object."],
      store: null,
      summary: null,
    };
  }

  const requiredArrays = [
    "roadmap",
    "ncertBooks",
    "lectures",
    "subjects",
    "mcqBank",
    "mcqAttempts",
    "revisions",
    "notes",
    "bookmarks",
  ] as const;

  for (const key of requiredArrays) {
    if (!Array.isArray(raw[key])) {
      errors.push(`Missing or invalid array field: "${key}".`);
    }
  }

  const requiredObjects = ["settings", "dailyPlans", "studyLogs"] as const;
  for (const key of requiredObjects) {
    if (!isObject(raw[key])) {
      errors.push(`Missing or invalid object field: "${key}".`);
    }
  }

  if (typeof raw.schemaVersion !== "number" || raw.schemaVersion < 1) {
    errors.push(`Invalid or missing "schemaVersion" (expected number >= 1).`);
  }

  if (isObject(raw.settings)) {
    if (typeof raw.settings.targetYear !== "number") {
      errors.push(`settings.targetYear must be a number.`);
    }
    if (typeof raw.settings.dailyGoalMinutes !== "number" || raw.settings.dailyGoalMinutes < 15) {
      errors.push(`settings.dailyGoalMinutes must be a number >= 15.`);
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, store: null, summary: null };
  }

  const typed = raw as unknown as MissionStore;
  const migrated =
    typed.schemaVersion < SCHEMA_VERSION
      ? migrateStoreToV2(typed)
      : {
          ...typed,
          schemaVersion: SCHEMA_VERSION,
          curriculumCompletedTaskIds: isObject(typed.curriculumCompletedTaskIds)
            ? typed.curriculumCompletedTaskIds
            : {},
          updatedAt: typeof typed.updatedAt === "string" ? typed.updatedAt : new Date().toISOString(),
        };

  const ncertChaptersCompleted = migrated.ncertBooks.reduce(
    (sum, book) =>
      sum +
      (Array.isArray(book.chapters)
        ? book.chapters.filter((ch) => ch.status === "completed" || ch.status === "revised").length
        : 0),
    0
  );

  return {
    valid: true,
    errors: [],
    store: migrated,
    summary: {
      ncertChaptersCompleted,
      lecturesCount: migrated.lectures.length,
      notesCount: migrated.notes.length,
      bookmarksCount: migrated.bookmarks.length,
      revisionsCount: migrated.revisions.length,
      mcqAttemptsCount: migrated.mcqAttempts.length,
      studyDaysLogged: Object.keys(migrated.studyLogs).length,
      customMcqsCount: migrated.mcqBank.filter((q) => q.isCustom).length,
    },
  };
}

export function loadStoreFromStorage(storage?: Storage): LoadResult {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return {
      store: createDefaultStore(),
      error: null,
      recoveredFromSeed: false,
      migratedFromV1: false,
    };
  }

  let rawText: string | null = null;
  try {
    rawText = target.getItem(STORAGE_KEY);
  } catch (err) {
    return {
      store: createDefaultStore(),
      error: {
        type: "unavailable",
        message: `LocalStorage is inaccessible: ${err instanceof Error ? err.message : "unknown error"}. Running in memory for this session.`,
        timestamp: new Date().toISOString(),
      },
      recoveredFromSeed: true,
      migratedFromV1: false,
    };
  }

  if (!rawText) {
    const fresh = createDefaultStore();
    saveStoreToStorage(fresh, target);
    return { store: fresh, error: null, recoveredFromSeed: false, migratedFromV1: false };
  }

  try {
    const parsed = JSON.parse(rawText);
    const wasV1 = isObject(parsed) && typeof parsed.schemaVersion === "number" && parsed.schemaVersion < SCHEMA_VERSION;
    const validated = validateStorePayload(parsed);
    if (!validated.valid || !validated.store) {
      try {
        target.setItem(BACKUP_SNAPSHOT_KEY, rawText);
      } catch {
        // ignore backup failure
      }
      return {
        store: createDefaultStore(),
        error: {
          type: "read_corrupt",
          message: `Saved LocalStorage data failed validation (${validated.errors[0] ?? "schema mismatch"}). A recovery copy was preserved under "${BACKUP_SNAPSHOT_KEY}".`,
          timestamp: new Date().toISOString(),
        },
        recoveredFromSeed: true,
        migratedFromV1: false,
      };
    }

    if (wasV1) {
      saveStoreToStorage(validated.store, target);
    }

    return {
      store: validated.store,
      error: null,
      recoveredFromSeed: false,
      migratedFromV1: wasV1,
    };
  } catch (err) {
    try {
      target.setItem(BACKUP_SNAPSHOT_KEY, rawText);
    } catch {
      // ignore backup failure
    }
    return {
      store: createDefaultStore(),
      error: {
        type: "read_corrupt",
        message: `Could not parse saved LocalStorage JSON (${err instanceof Error ? err.message : "parse error"}). Default workspace loaded safely.`,
        timestamp: new Date().toISOString(),
      },
      recoveredFromSeed: true,
      migratedFromV1: false,
    };
  }
}

export function saveStoreToStorage(store: MissionStore, storage?: Storage): SaveResult {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) {
    return { ok: true, error: null };
  }

  try {
    const payload = JSON.stringify({
      ...store,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    });
    target.setItem(STORAGE_KEY, payload);
    return { ok: true, error: null };
  } catch (err) {
    const isQuota =
      err instanceof Error &&
      (err.name === "QuotaExceededError" ||
        err.message.toLowerCase().includes("quota") ||
        err.message.toLowerCase().includes("storage"));
    return {
      ok: false,
      error: {
        type: isQuota ? "quota_exceeded" : "write_failed",
        message: isQuota
          ? "Browser LocalStorage quota exceeded. Please export a JSON backup and clear old notes or MCQ attempts."
          : `Failed to save changes locally: ${err instanceof Error ? err.message : "unknown error"}.`,
        timestamp: new Date().toISOString(),
      },
    };
  }
}

export function serializeBackup(store: MissionStore): string {
  const payload = {
    application: "UPSC MISSION 2029",
    exportedAt: new Date().toISOString(),
    ...store,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(rawText: string): ValidateImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      valid: false,
      errors: [`Invalid JSON file: ${err instanceof Error ? err.message : "unable to parse"}`],
      store: null,
      summary: null,
    };
  }
  return validateStorePayload(parsed);
}

export function getStorageSizeBytes(storage?: Storage): number {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) return 0;
  try {
    const val = target.getItem(STORAGE_KEY) ?? "";
    return new Blob([val]).size;
  } catch {
    return 0;
  }
}
