import type {
  BookmarkItem,
  DailyPlan,
  MissionStore,
  RevisionItem,
  RoadmapMilestone,
  StudyNote,
} from "@/lib/types";
import { addDays, todayKey } from "@/lib/utils";
import {
  CURRICULUM_WEEKS,
  DAILY_TARGET_MINUTES,
  FOUNDATION_START_DATE,
  resolveActiveCurriculumDay,
} from "./curriculum";
import { INITIAL_LECTURES } from "./lectures";
import { INITIAL_NCERT_BOOKS } from "./ncert";
import { INITIAL_SUBJECTS } from "./subjects";
import { INITIAL_MCQ_BANK } from "./mcqs";

export const SCHEMA_VERSION = 3;

/**
 * Dynamically generates exactly 120 minutes (4 manageable sessions) of study blocks from the active
 * day in the 180-day foundation curriculum. Never marks blocks completed automatically.
 */
export function createDailyPlanFromCurriculum(
  dateStr: string,
  startDate: string = FOUNDATION_START_DATE
): DailyPlan {
  const { day } = resolveActiveCurriculumDay(dateStr, startDate);
  return {
    date: dateStr,
    preset: "syllabus-120",
    targetMinutes: DAILY_TARGET_MINUTES,
    syncedCurriculumDay: day.dayNumber,
    reflection: "",
    blocks: day.tasks.map((task, idx) => ({
      id: `blk_${dateStr}_${idx + 1}`,
      title: task.title,
      subjectId: task.subjectId,
      plannedMinutes: task.minutes,
      completedMinutes: 0,
      completed: false,
      notes: "",
      curriculumDayNumber: day.dayNumber,
      curriculumTaskId: task.id,
      taskType: task.taskType,
      notesGuide: task.notesGuide,
      ncertRefs: task.ncertRefs,
      lectureRef: task.lectureRef,
    })),
  };
}

export function createDefaultDailyPlan(
  dateStr: string,
  startDate: string = FOUNDATION_START_DATE
): DailyPlan {
  return createDailyPlanFromCurriculum(dateStr, startDate);
}

/**
 * Corrected 24-week (6-month) foundation roadmap starting 22 December 2026:
 * Month 1: History
 * Month 2: Geography
 * Month 3: Polity
 * Month 4: Economy
 * Month 5: Environment, Science and Art & Culture
 * Month 6: Revision, CSAT, PYQs and Mock Tests
 *
 * Every milestone starts strictly as "pending" — never marked complete automatically.
 */
export function buildDefaultRoadmap(): RoadmapMilestone[] {
  return CURRICULUM_WEEKS.map((week) => ({
    id: `rm_w${String(week.weekNumber).padStart(2, "0")}`,
    month: week.month,
    weekLabel: `Week ${week.weekNumber}`,
    title: week.theme,
    description: week.summary,
    subjectId: week.primarySubject,
    status: "pending",
    dueDate: week.endDate,
  }));
}

const INITIAL_BOOKMARKS: BookmarkItem[] = [
  {
    id: "bm_upsc",
    title: "UPSC Official Portal",
    url: "https://www.upsc.gov.in",
    category: "Official Portal",
    subjectId: "general",
    description: "Official CSE notifications, syllabus, previous year question papers (PYQs), and annual reports.",
    tags: ["Official", "Syllabus", "PYQs"],
    isOfficial: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  },
  {
    id: "bm_ncert",
    title: "NCERT Official Textbooks (I–XII)",
    url: "https://ncert.nic.in/textbook.php",
    category: "NCERT & Books",
    subjectId: "general",
    description: "Direct official PDF downloads for rationalized NCERT textbooks across all subjects.",
    tags: ["NCERT", "PDF", "Official"],
    isOfficial: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  },
  {
    id: "bm_epathshala",
    title: "ePathshala Digital Textbooks",
    url: "https://epathshala.nic.in/",
    category: "NCERT & Books",
    subjectId: "general",
    description: "Joint NCERT & CIET portal offering e-books and chapter-wise audio/visual resources.",
    tags: ["NCERT", "eBooks", "Official"],
    isOfficial: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  },
  {
    id: "bm_pib",
    title: "Press Information Bureau (PIB)",
    url: "https://www.pib.gov.in",
    category: "Current Affairs",
    subjectId: "general",
    description: "Primary official source for Government of India schemes, Cabinet approvals, and ministry releases.",
    tags: ["Schemes", "Current Affairs", "Official"],
    isOfficial: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  },
  {
    id: "bm_prs",
    title: "PRS Legislative Research",
    url: "https://www.prsindia.org",
    category: "Parliament & Law",
    subjectId: "polity",
    description: "Crisp bill summaries, parliamentary committee reports, and monthly policy reviews.",
    tags: ["Polity", "Bills", "GS-2"],
    isOfficial: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  },
  {
    id: "bm_budget",
    title: "Union Budget & Economic Survey Portal",
    url: "https://www.indiabudget.gov.in",
    category: "Economy",
    subjectId: "economy",
    description: "Official Annual Financial Statement, budget highlights, and Economic Survey chapters.",
    tags: ["Economy", "Budget", "GS-3"],
    isOfficial: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  },
  {
    id: "bm_legislative",
    title: "Legislative Department (Constitution & Bare Acts)",
    url: "https://legislative.gov.in",
    category: "Parliament & Law",
    subjectId: "polity",
    description: "Official updated text of the Constitution of India and Central Acts.",
    tags: ["Constitution", "Law", "Official"],
    isOfficial: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  },
];

function buildInitialRevisions(startDate: string): RevisionItem[] {
  return [
    {
      id: "rev_1",
      title: "Harappan Sites Matrix (Dholavira, Lothal, Kalibangan)",
      subjectId: "history",
      sourceType: "ncert",
      sourceId: "ncert_hist_12_1_ch1",
      stage: 0,
      nextDueDate: addDays(startDate, 2),
      lastRevisedDate: null,
      revisionCount: 0,
      notes: "Remember tripartite division & water reservoirs of Dholavira (Month 1 History).",
    },
    {
      id: "rev_2",
      title: "Fundamental Rights vs DPSPs — Key Articles & Exceptions",
      subjectId: "polity",
      sourceType: "gs_topic",
      sourceId: "pol_3",
      stage: 0,
      nextDueDate: addDays(startDate, 57),
      lastRevisedDate: null,
      revisionCount: 0,
      notes: "Focus on Articles 15, 16, 19, 29, 30 (citizen-only) and Kesavananda Bharati balance.",
    },
    {
      id: "rev_3",
      title: "Money Supply (M0–M3) & Repo/Reverse Repo Mechanics",
      subjectId: "economy",
      sourceType: "gs_topic",
      sourceId: "eco_2",
      stage: 0,
      nextDueDate: addDays(startDate, 101),
      lastRevisedDate: null,
      revisionCount: 0,
      notes: "Revise liquidity impact of CRR, SLR, and OMO.",
    },
  ];
}

const INITIAL_NOTES: StudyNote[] = [
  {
    id: "note_strategy",
    title: "UPSC Mission 2029 — 2-Hour Daily Protocol",
    subjectId: "general",
    pinned: true,
    tags: ["Strategy", "Routine", "Mission-2029"],
    createdAt: "2026-12-21T00:00:00.000Z",
    updatedAt: "2026-12-21T00:00:00.000Z",
    content: `# Foundation Sequence (Starts 22 Dec 2026)\n\n- **Month 1 (Weeks 1–4):** History\n- **Month 2 (Weeks 5–8):** Geography\n- **Month 3 (Weeks 9–12):** Polity\n- **Month 4 (Weeks 13–16):** Economy\n- **Month 5 (Weeks 17–20):** Environment, Science & Art & Culture\n- **Month 6 (Weeks 21–24):** Revision, CSAT, PYQs & Mock Tests\n\n> Daily target: **exactly 120 focused minutes** (dynamically synced from your active week's curriculum). Mark topics complete only after finishing them yourself.`,
  },
];

export function createDefaultStore(referenceDate: string = todayKey()): MissionStore {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    settings: {
      aspirantName: "Aspirant",
      targetYear: 2029,
      targetPrelimsDate: "2029-05-27",
      dailyGoalMinutes: DAILY_TARGET_MINUTES,
      streakGraceDays: 0,
      roadmapStartDate: FOUNDATION_START_DATE,
      backupReminderAt: addDays(referenceDate, 7),
      lastExportedAt: null,
    },
    roadmap: buildDefaultRoadmap(),
    curriculumCompletedTaskIds: {},
    dailyPlans: {
      [FOUNDATION_START_DATE]: createDailyPlanFromCurriculum(FOUNDATION_START_DATE, FOUNDATION_START_DATE),
    },
    studyLogs: {},
    ncertBooks: INITIAL_NCERT_BOOKS,
    lectures: INITIAL_LECTURES,
    subjects: INITIAL_SUBJECTS,
    mcqBank: INITIAL_MCQ_BANK,
    mcqAttempts: [],
    revisions: buildInitialRevisions(FOUNDATION_START_DATE),
    notes: INITIAL_NOTES,
    bookmarks: INITIAL_BOOKMARKS,
  };
}
