"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createDailyPlanFromCurriculum, createDefaultStore } from "@/data/seed";
import { DAILY_TARGET_MINUTES, FOUNDATION_START_DATE } from "@/data/curriculum";
import {
  getStorageSizeBytes,
  loadStoreFromStorage,
  saveStoreToStorage,
} from "@/lib/storage";
import type {
  AppSettings,
  BookmarkItem,
  ChapterStatus,
  DailyPlan,
  DailyStudyLog,
  LectureResource,
  McqAttempt,
  McqQuestion,
  MilestoneStatus,
  MissionStore,
  RevisionItem,
  RoadmapMilestone,
  StorageErrorInfo,
  StudyBlock,
  StudyNote,
  SubjectId,
  TopicConfidence,
} from "@/lib/types";
import { nextRevisionDate, todayKey, uid } from "@/lib/utils";

interface ToastMessage {
  id: string;
  tone: "success" | "warning" | "error" | "info";
  text: string;
}

interface MissionContextValue {
  store: MissionStore;
  hydrated: boolean;
  storageError: StorageErrorInfo | null;
  storageBytes: number;
  toasts: ToastMessage[];
  dismissError: () => void;
  dismissToast: (id: string) => void;
  notify: (text: string, tone?: ToastMessage["tone"]) => void;

  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;

  // Roadmap & 24-Week Curriculum
  setMilestoneStatus: (id: string, status: MilestoneStatus) => void;
  addMilestone: (milestone: Omit<RoadmapMilestone, "id" | "isCustom">) => void;
  deleteMilestone: (id: string) => void;
  toggleCurriculumTask: (taskId: string) => void;

  // Daily Planner & Study Logs
  ensureDailyPlan: (dateStr: string) => DailyPlan;
  updateDailyPlan: (dateStr: string, updater: (plan: DailyPlan) => DailyPlan) => void;
  syncDailyPlanFromCurriculum: (dateStr: string) => void;
  applyPlannerPreset: (dateStr: string, preset: DailyPlan["preset"]) => void;
  logStudyMinutes: (dateStr: string, subjectId: SubjectId | "general", deltaMinutes: number, blockCompletedDelta?: number) => void;
  toggleBlockComplete: (dateStr: string, blockId: string) => void;
  addStudyBlock: (dateStr: string, block: Omit<StudyBlock, "id" | "completedMinutes" | "completed">) => void;
  deleteStudyBlock: (dateStr: string, blockId: string) => void;
  updateStudyBlock: (dateStr: string, blockId: string, patch: Partial<StudyBlock>) => void;

  // NCERT Tracker
  setChapterStatus: (bookId: string, chapterId: string, status: ChapterStatus) => void;
  updateChapterNotes: (bookId: string, chapterId: string, notes: string) => void;
  addCustomChapter: (bookId: string, title: string) => void;
  deleteCustomChapter: (bookId: string, chapterId: string) => void;

  // Lectures
  addLecture: (lecture: Omit<LectureResource, "id" | "addedAt" | "watched" | "progressPercent">) => void;
  updateLecture: (id: string, patch: Partial<LectureResource>) => void;
  deleteLecture: (id: string) => void;

  // GS Subjects
  toggleTopicComplete: (subjectId: SubjectId, topicId: string) => void;
  setTopicConfidence: (subjectId: SubjectId, topicId: string, confidence: TopicConfidence) => void;
  updateTopicNotes: (subjectId: SubjectId, topicId: string, notes: string) => void;
  addCustomTopic: (subjectId: SubjectId, title: string, examTag: "Prelims" | "Mains" | "Both", priority: "High" | "Medium" | "Low", sourceRef: string) => void;
  deleteCustomTopic: (subjectId: SubjectId, topicId: string) => void;

  // MCQs
  addCustomMcq: (question: Omit<McqQuestion, "id" | "isCustom">) => void;
  deleteCustomMcq: (id: string) => void;
  recordMcqAttempt: (attempt: Omit<McqAttempt, "id">) => void;

  // Revision Scheduler
  addRevision: (item: Omit<RevisionItem, "id" | "stage" | "lastRevisedDate" | "revisionCount">) => void;
  markRevisionDone: (id: string) => void;
  rescheduleRevision: (id: string, nextDate: string) => void;
  deleteRevision: (id: string) => void;

  // Notes
  addNote: (note: Omit<StudyNote, "id" | "createdAt" | "updatedAt">) => string;
  updateNote: (id: string, patch: Partial<Omit<StudyNote, "id" | "createdAt">>) => void;
  deleteNote: (id: string) => void;

  // Bookmarks
  addBookmark: (bm: Omit<BookmarkItem, "id" | "createdAt">) => void;
  updateBookmark: (id: string, patch: Partial<BookmarkItem>) => void;
  deleteBookmark: (id: string) => void;

  // Backup / Restore / Reset
  replaceStore: (nextStore: MissionStore) => void;
  markExportedNow: () => void;
  resetStoreToDefaults: () => void;
}

const MissionContext = createContext<MissionContextValue | null>(null);

function emptyLog(date: string): DailyStudyLog {
  return {
    date,
    minutesStudied: 0,
    blocksCompleted: 0,
    subjectsTouched: [],
    mcqsAttempted: 0,
    revisionsCompleted: 0,
  };
}

export function MissionProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<MissionStore>(() => createDefaultStore());
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<StorageErrorInfo | null>(null);
  const [storageBytes, setStorageBytes] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const skipNextSave = useRef(true);

  const notify = useCallback((text: string, tone: ToastMessage["tone"] = "success") => {
    const id = uid("toast");
    setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissError = useCallback(() => setStorageError(null), []);

  useEffect(() => {
    const result = loadStoreFromStorage();
    skipNextSave.current = true;
    setStore(result.store);
    if (result.error) {
      setStorageError(result.error);
    } else if (result.migratedFromV1) {
      notify("Updated to complete 180-day daily study guide (starts 22 Dec 2026) — all existing records preserved.", "info");
    }
    setStorageBytes(getStorageSizeBytes());
    setHydrated(true);
  }, [notify]);

  useEffect(() => {
    if (!hydrated) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    const res = saveStoreToStorage(store);
    if (!res.ok && res.error) {
      setStorageError(res.error);
    } else {
      setStorageBytes(getStorageSizeBytes());
    }
  }, [store, hydrated]);

  const mutate = useCallback((updater: (prev: MissionStore) => MissionStore) => {
    setStore((prev) => {
      const next = updater(prev);
      return { ...next, updatedAt: new Date().toISOString() };
    });
  }, []);

  // Settings
  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      mutate((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [mutate]
  );

  // Roadmap
  const setMilestoneStatus = useCallback(
    (id: string, status: MilestoneStatus) => {
      mutate((prev) => ({
        ...prev,
        roadmap: prev.roadmap.map((m) => (m.id === id ? { ...m, status } : m)),
      }));
    },
    [mutate]
  );

  const addMilestone = useCallback(
    (milestone: Omit<RoadmapMilestone, "id" | "isCustom">) => {
      mutate((prev) => ({
        ...prev,
        roadmap: [...prev.roadmap, { ...milestone, id: uid("rm"), isCustom: true }],
      }));
      notify("Milestone added to roadmap.");
    },
    [mutate, notify]
  );

  const deleteMilestone = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        roadmap: prev.roadmap.filter((m) => m.id !== id),
      }));
      notify("Milestone removed.", "info");
    },
    [mutate, notify]
  );

  // Manual curriculum day-wise task toggle (never auto-marks linked NCERT or GS topics)
  const toggleCurriculumTask = useCallback(
    (taskId: string) => {
      mutate((prev) => {
        const current = prev.curriculumCompletedTaskIds ?? {};
        const nextVal = !current[taskId];
        return {
          ...prev,
          curriculumCompletedTaskIds: {
            ...current,
            [taskId]: nextVal,
          },
        };
      });
    },
    [mutate]
  );

  // Daily Planner — dynamically pulls active week/day syllabus when date not yet customized
  const ensureDailyPlan = useCallback(
    (dateStr: string): DailyPlan => {
      return (
        store.dailyPlans[dateStr] ??
        createDailyPlanFromCurriculum(dateStr, store.settings.roadmapStartDate || FOUNDATION_START_DATE)
      );
    },
    [store.dailyPlans, store.settings.roadmapStartDate]
  );

  const updateDailyPlan = useCallback(
    (dateStr: string, updater: (plan: DailyPlan) => DailyPlan) => {
      mutate((prev) => {
        const existing =
          prev.dailyPlans[dateStr] ??
          createDailyPlanFromCurriculum(dateStr, prev.settings.roadmapStartDate || FOUNDATION_START_DATE);
        return {
          ...prev,
          dailyPlans: {
            ...prev.dailyPlans,
            [dateStr]: updater(existing),
          },
        };
      });
    },
    [mutate]
  );

  // Sync blocks from curriculum while preserving any already-completed blocks' status & minutes
  const syncDailyPlanFromCurriculum = useCallback(
    (dateStr: string) => {
      mutate((prev) => {
        const startDate = prev.settings.roadmapStartDate || FOUNDATION_START_DATE;
        const fresh = createDailyPlanFromCurriculum(dateStr, startDate);
        const existing = prev.dailyPlans[dateStr];
        if (!existing) {
          return {
            ...prev,
            dailyPlans: { ...prev.dailyPlans, [dateStr]: fresh },
          };
        }
        const mergedBlocks = fresh.blocks.map((block) => {
          const match = existing.blocks.find(
            (b) => b.curriculumTaskId && b.curriculumTaskId === block.curriculumTaskId
          );
          if (!match) return block;
          return {
            ...block,
            completed: match.completed,
            completedMinutes: match.completedMinutes,
            notes: match.notes,
          };
        });
        return {
          ...prev,
          dailyPlans: {
            ...prev.dailyPlans,
            [dateStr]: {
              ...fresh,
              reflection: existing.reflection,
              blocks: mergedBlocks,
            },
          },
        };
      });
      notify("Daily blocks synced from active week's syllabus (120 mins).");
    },
    [mutate, notify]
  );

  const applyPlannerPreset = useCallback(
    (dateStr: string, preset: DailyPlan["preset"]) => {
      if (preset === "syllabus-120") {
        syncDailyPlanFromCurriculum(dateStr);
        return;
      }
      updateDailyPlan(dateStr, (plan) => {
        if (preset === "60-60") {
          return {
            ...plan,
            preset,
            targetMinutes: DAILY_TARGET_MINUTES,
            blocks: [
              { id: uid("blk"), title: "Deep Concept Block (NCERT / Core GS)", subjectId: "history", plannedMinutes: 60, completedMinutes: 0, completed: false, notes: "" },
              { id: uid("blk"), title: "Synthesis, MCQs & Revision Block", subjectId: "general", plannedMinutes: 60, completedMinutes: 0, completed: false, notes: "" },
            ],
          };
        }
        if (preset === "30-30-30-30") {
          return {
            ...plan,
            preset,
            targetMinutes: DAILY_TARGET_MINUTES,
            blocks: [
              { id: uid("blk"), title: "NCERT Reading", subjectId: "history", plannedMinutes: 30, completedMinutes: 0, completed: false, notes: "" },
              { id: uid("blk"), title: "GS Core Module", subjectId: "geography", plannedMinutes: 30, completedMinutes: 0, completed: false, notes: "" },
              { id: uid("blk"), title: "PIB / Current Affairs Notes", subjectId: "general", plannedMinutes: 30, completedMinutes: 0, completed: false, notes: "" },
              { id: uid("blk"), title: "MCQs & Active Revision", subjectId: "polity", plannedMinutes: 30, completedMinutes: 0, completed: false, notes: "" },
            ],
          };
        }
        return {
          ...plan,
          preset: "45-45-30",
          targetMinutes: DAILY_TARGET_MINUTES,
          blocks: [
            { id: uid("blk"), title: "Core NCERT Reading & Concept Extraction", subjectId: "history", plannedMinutes: 45, completedMinutes: 0, completed: false, notes: "" },
            { id: uid("blk"), title: "GS Standard Module & Active Note-Making", subjectId: "geography", plannedMinutes: 45, completedMinutes: 0, completed: false, notes: "" },
            { id: uid("blk"), title: "MCQ Drill + Spaced Revision Check", subjectId: "general", plannedMinutes: 30, completedMinutes: 0, completed: false, notes: "" },
          ],
        };
      });
      notify(`Applied ${preset} daily split (120 mins).`);
    },
    [updateDailyPlan, syncDailyPlanFromCurriculum, notify]
  );

  const logStudyMinutes = useCallback(
    (dateStr: string, subjectId: SubjectId | "general", deltaMinutes: number, blockCompletedDelta = 0) => {
      mutate((prev) => {
        const current = prev.studyLogs[dateStr] ?? emptyLog(dateStr);
        const touched = current.subjectsTouched.includes(subjectId)
          ? current.subjectsTouched
          : [...current.subjectsTouched, subjectId];
        return {
          ...prev,
          studyLogs: {
            ...prev.studyLogs,
            [dateStr]: {
              ...current,
              minutesStudied: Math.max(0, current.minutesStudied + deltaMinutes),
              blocksCompleted: Math.max(0, current.blocksCompleted + blockCompletedDelta),
              subjectsTouched: touched,
            },
          },
        };
      });
    },
    [mutate]
  );

  // Toggles strictly the clicked block & its study log — never auto-completes NCERT or GS topics
  const toggleBlockComplete = useCallback(
    (dateStr: string, blockId: string) => {
      mutate((prev) => {
        const plan =
          prev.dailyPlans[dateStr] ??
          createDailyPlanFromCurriculum(dateStr, prev.settings.roadmapStartDate || FOUNDATION_START_DATE);
        const block = plan.blocks.find((b) => b.id === blockId);
        if (!block) return prev;
        const willComplete = !block.completed;
        const minutesDelta = willComplete
          ? Math.max(0, block.plannedMinutes - block.completedMinutes)
          : -block.completedMinutes;
        const updatedBlocks = plan.blocks.map((b) =>
          b.id === blockId
            ? {
                ...b,
                completed: willComplete,
                completedMinutes: willComplete ? Math.max(b.completedMinutes, b.plannedMinutes) : 0,
              }
            : b
        );
        const existingLog = prev.studyLogs[dateStr] ?? emptyLog(dateStr);
        const subjectsTouched =
          willComplete && !existingLog.subjectsTouched.includes(block.subjectId)
            ? [...existingLog.subjectsTouched, block.subjectId]
            : existingLog.subjectsTouched;
        const nextCompletedIds = { ...(prev.curriculumCompletedTaskIds ?? {}) };
        if (block.curriculumTaskId) {
          nextCompletedIds[block.curriculumTaskId] = willComplete;
        }
        return {
          ...prev,
          curriculumCompletedTaskIds: nextCompletedIds,
          dailyPlans: {
            ...prev.dailyPlans,
            [dateStr]: { ...plan, blocks: updatedBlocks },
          },
          studyLogs: {
            ...prev.studyLogs,
            [dateStr]: {
              ...existingLog,
              minutesStudied: Math.max(0, existingLog.minutesStudied + minutesDelta),
              blocksCompleted: Math.max(0, existingLog.blocksCompleted + (willComplete ? 1 : -1)),
              subjectsTouched,
            },
          },
        };
      });
    },
    [mutate]
  );

  const addStudyBlock = useCallback(
    (dateStr: string, block: Omit<StudyBlock, "id" | "completedMinutes" | "completed">) => {
      updateDailyPlan(dateStr, (plan) => ({
        ...plan,
        preset: "custom",
        blocks: [
          ...plan.blocks,
          { ...block, id: uid("blk"), completedMinutes: 0, completed: false },
        ],
      }));
      notify("Study block added.");
    },
    [updateDailyPlan, notify]
  );

  const deleteStudyBlock = useCallback(
    (dateStr: string, blockId: string) => {
      updateDailyPlan(dateStr, (plan) => ({
        ...plan,
        preset: "custom",
        blocks: plan.blocks.filter((b) => b.id !== blockId),
      }));
    },
    [updateDailyPlan]
  );

  const updateStudyBlock = useCallback(
    (dateStr: string, blockId: string, patch: Partial<StudyBlock>) => {
      updateDailyPlan(dateStr, (plan) => ({
        ...plan,
        blocks: plan.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
      }));
    },
    [updateDailyPlan]
  );

  // NCERT Tracker
  const setChapterStatus = useCallback(
    (bookId: string, chapterId: string, status: ChapterStatus) => {
      mutate((prev) => ({
        ...prev,
        ncertBooks: prev.ncertBooks.map((book) =>
          book.id !== bookId
            ? book
            : {
                ...book,
                chapters: book.chapters.map((ch) =>
                  ch.id !== chapterId
                    ? ch
                    : {
                        ...ch,
                        status,
                        revisions: status === "revised" ? ch.revisions + 1 : ch.revisions,
                        lastRevised: status === "revised" ? todayKey() : ch.lastRevised,
                      }
                ),
              }
        ),
      }));
    },
    [mutate]
  );

  const updateChapterNotes = useCallback(
    (bookId: string, chapterId: string, notes: string) => {
      mutate((prev) => ({
        ...prev,
        ncertBooks: prev.ncertBooks.map((book) =>
          book.id !== bookId
            ? book
            : {
                ...book,
                chapters: book.chapters.map((ch) => (ch.id !== chapterId ? ch : { ...ch, notes })),
              }
        ),
      }));
    },
    [mutate]
  );

  const addCustomChapter = useCallback(
    (bookId: string, title: string) => {
      mutate((prev) => ({
        ...prev,
        ncertBooks: prev.ncertBooks.map((book) => {
          if (book.id !== bookId) return book;
          const nextNum = book.chapters.length + 1;
          return {
            ...book,
            chapters: [
              ...book.chapters,
              {
                id: uid("ch"),
                number: nextNum,
                title,
                status: "not_started",
                revisions: 0,
                lastRevised: null,
                notes: "",
                isCustom: true,
              },
            ],
          };
        }),
      }));
      notify("Custom chapter added.");
    },
    [mutate, notify]
  );

  const deleteCustomChapter = useCallback(
    (bookId: string, chapterId: string) => {
      mutate((prev) => ({
        ...prev,
        ncertBooks: prev.ncertBooks.map((book) =>
          book.id !== bookId
            ? book
            : { ...book, chapters: book.chapters.filter((ch) => ch.id !== chapterId) }
        ),
      }));
    },
    [mutate]
  );

  // Lectures
  const addLecture = useCallback(
    (lecture: Omit<LectureResource, "id" | "addedAt" | "watched" | "progressPercent">) => {
      mutate((prev) => ({
        ...prev,
        lectures: [
          {
            ...lecture,
            id: uid("lec"),
            watched: false,
            progressPercent: 0,
            addedAt: new Date().toISOString(),
            isCustom: true,
          },
          ...prev.lectures,
        ],
      }));
      notify("Lecture saved to library.");
    },
    [mutate, notify]
  );

  const updateLecture = useCallback(
    (id: string, patch: Partial<LectureResource>) => {
      mutate((prev) => ({
        ...prev,
        lectures: prev.lectures.map((lec) => (lec.id === id ? { ...lec, ...patch } : lec)),
      }));
    },
    [mutate]
  );

  const deleteLecture = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        lectures: prev.lectures.filter((lec) => lec.id !== id),
      }));
      notify("Lecture removed.", "info");
    },
    [mutate, notify]
  );

  // GS Subjects — purely manual completion toggle, never changes confidence or anything else automatically
  const toggleTopicComplete = useCallback(
    (subjectId: SubjectId, topicId: string) => {
      mutate((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: sub.topics.map((t) =>
                  t.id !== topicId ? t : { ...t, completed: !t.completed }
                ),
              }
        ),
      }));
    },
    [mutate]
  );

  const setTopicConfidence = useCallback(
    (subjectId: SubjectId, topicId: string, confidence: TopicConfidence) => {
      mutate((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: sub.topics.map((t) => (t.id !== topicId ? t : { ...t, confidence })),
              }
        ),
      }));
    },
    [mutate]
  );

  const updateTopicNotes = useCallback(
    (subjectId: SubjectId, topicId: string, notes: string) => {
      mutate((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: sub.topics.map((t) => (t.id !== topicId ? t : { ...t, notes })),
              }
        ),
      }));
    },
    [mutate]
  );

  const addCustomTopic = useCallback(
    (
      subjectId: SubjectId,
      title: string,
      examTag: "Prelims" | "Mains" | "Both",
      priority: "High" | "Medium" | "Low",
      sourceRef: string
    ) => {
      mutate((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : {
                ...sub,
                topics: [
                  ...sub.topics,
                  {
                    id: uid("top"),
                    title,
                    examTag,
                    priority,
                    completed: false,
                    confidence: "low",
                    sourceRef,
                    notes: "",
                    isCustom: true,
                  },
                ],
              }
        ),
      }));
      notify("Topic added to GS module.");
    },
    [mutate, notify]
  );

  const deleteCustomTopic = useCallback(
    (subjectId: SubjectId, topicId: string) => {
      mutate((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id !== subjectId
            ? sub
            : { ...sub, topics: sub.topics.filter((t) => t.id !== topicId) }
        ),
      }));
    },
    [mutate]
  );

  // MCQs
  const addCustomMcq = useCallback(
    (question: Omit<McqQuestion, "id" | "isCustom">) => {
      mutate((prev) => ({
        ...prev,
        mcqBank: [{ ...question, id: uid("mcq"), isCustom: true }, ...prev.mcqBank],
      }));
      notify("Custom MCQ added to bank.");
    },
    [mutate, notify]
  );

  const deleteCustomMcq = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        mcqBank: prev.mcqBank.filter((q) => q.id !== id),
      }));
      notify("MCQ deleted.", "info");
    },
    [mutate, notify]
  );

  const recordMcqAttempt = useCallback(
    (attempt: Omit<McqAttempt, "id">) => {
      const dateStr = todayKey();
      mutate((prev) => {
        const log = prev.studyLogs[dateStr] ?? emptyLog(dateStr);
        const minsFromTest = Math.max(1, Math.round(attempt.durationSeconds / 60));
        return {
          ...prev,
          mcqAttempts: [{ ...attempt, id: uid("att") }, ...prev.mcqAttempts],
          studyLogs: {
            ...prev.studyLogs,
            [dateStr]: {
              ...log,
              mcqsAttempted: log.mcqsAttempted + attempt.attempted,
              minutesStudied: log.minutesStudied + minsFromTest,
            },
          },
        };
      });
      notify("Test attempt recorded & analytics updated.");
    },
    [mutate, notify]
  );

  // Revisions
  const addRevision = useCallback(
    (item: Omit<RevisionItem, "id" | "stage" | "lastRevisedDate" | "revisionCount">) => {
      mutate((prev) => ({
        ...prev,
        revisions: [
          {
            ...item,
            id: uid("rev"),
            stage: 0,
            lastRevisedDate: null,
            revisionCount: 0,
          },
          ...prev.revisions,
        ],
      }));
      notify("Scheduled in Revision Queue.");
    },
    [mutate, notify]
  );

  const markRevisionDone = useCallback(
    (id: string) => {
      const today = todayKey();
      mutate((prev) => {
        const log = prev.studyLogs[today] ?? emptyLog(today);
        const nextRevisions = prev.revisions.map((r) => {
          if (r.id !== id) return r;
          const nextStage = Math.min(4, r.stage + 1);
          return {
            ...r,
            stage: nextStage,
            lastRevisedDate: today,
            nextDueDate: nextRevisionDate(today, nextStage),
            revisionCount: r.revisionCount + 1,
          };
        });
        return {
          ...prev,
          revisions: nextRevisions,
          studyLogs: {
            ...prev.studyLogs,
            [today]: {
              ...log,
              revisionsCompleted: log.revisionsCompleted + 1,
            },
          },
        };
      });
      notify("Revision complete — next interval scheduled.");
    },
    [mutate, notify]
  );

  const rescheduleRevision = useCallback(
    (id: string, nextDate: string) => {
      mutate((prev) => ({
        ...prev,
        revisions: prev.revisions.map((r) => (r.id === id ? { ...r, nextDueDate: nextDate } : r)),
      }));
      notify("Revision rescheduled.");
    },
    [mutate, notify]
  );

  const deleteRevision = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        revisions: prev.revisions.filter((r) => r.id !== id),
      }));
      notify("Revision item removed.", "info");
    },
    [mutate, notify]
  );

  // Notes
  const addNote = useCallback(
    (note: Omit<StudyNote, "id" | "createdAt" | "updatedAt">) => {
      const id = uid("note");
      const now = new Date().toISOString();
      mutate((prev) => ({
        ...prev,
        notes: [{ ...note, id, createdAt: now, updatedAt: now }, ...prev.notes],
      }));
      notify("Note created.");
      return id;
    },
    [mutate, notify]
  );

  const updateNote = useCallback(
    (id: string, patch: Partial<Omit<StudyNote, "id" | "createdAt">>) => {
      const now = new Date().toISOString();
      mutate((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: now } : n)),
      }));
    },
    [mutate]
  );

  const deleteNote = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));
      notify("Note deleted.", "info");
    },
    [mutate, notify]
  );

  // Bookmarks
  const addBookmark = useCallback(
    (bm: Omit<BookmarkItem, "id" | "createdAt">) => {
      mutate((prev) => ({
        ...prev,
        bookmarks: [{ ...bm, id: uid("bm"), createdAt: new Date().toISOString() }, ...prev.bookmarks],
      }));
      notify("Bookmark saved.");
    },
    [mutate, notify]
  );

  const updateBookmark = useCallback(
    (id: string, patch: Partial<BookmarkItem>) => {
      mutate((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      }));
    },
    [mutate]
  );

  const deleteBookmark = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.filter((b) => b.id !== id),
      }));
      notify("Bookmark removed.", "info");
    },
    [mutate, notify]
  );

  // Backup & Restore
  const replaceStore = useCallback(
    (nextStore: MissionStore) => {
      setStore({ ...nextStore, updatedAt: new Date().toISOString() });
      notify("Backup restored successfully!");
    },
    [notify]
  );

  const markExportedNow = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        lastExportedAt: new Date().toISOString(),
      },
    }));
  }, [mutate]);

  const resetStoreToDefaults = useCallback(() => {
    const fresh = createDefaultStore();
    setStore(fresh);
    notify("Workspace reset to 24-week default seed (starts 22 Dec 2026).", "info");
  }, [notify]);

  return (
    <MissionContext.Provider
      value={{
        store,
        hydrated,
        storageError,
        storageBytes,
        toasts,
        dismissError,
        dismissToast,
        notify,
        updateSettings,
        setMilestoneStatus,
        addMilestone,
        deleteMilestone,
        toggleCurriculumTask,
        ensureDailyPlan,
        updateDailyPlan,
        syncDailyPlanFromCurriculum,
        applyPlannerPreset,
        logStudyMinutes,
        toggleBlockComplete,
        addStudyBlock,
        deleteStudyBlock,
        updateStudyBlock,
        setChapterStatus,
        updateChapterNotes,
        addCustomChapter,
        deleteCustomChapter,
        addLecture,
        updateLecture,
        deleteLecture,
        toggleTopicComplete,
        setTopicConfidence,
        updateTopicNotes,
        addCustomTopic,
        deleteCustomTopic,
        addCustomMcq,
        deleteCustomMcq,
        recordMcqAttempt,
        addRevision,
        markRevisionDone,
        rescheduleRevision,
        deleteRevision,
        addNote,
        updateNote,
        deleteNote,
        addBookmark,
        updateBookmark,
        deleteBookmark,
        replaceStore,
        markExportedNow,
        resetStoreToDefaults,
      }}
    >
      {children}
    </MissionContext.Provider>
  );
}

export function useMission() {
  const ctx = useContext(MissionContext);
  if (!ctx) throw new Error("useMission must be used inside MissionProvider");
  return ctx;
}
