export type SubjectId =
  | "polity"
  | "history"
  | "geography"
  | "economy"
  | "environment"
  | "scitech";

export type ChapterStatus = "not_started" | "reading" | "completed" | "revised";

export type MilestoneStatus = "pending" | "in_progress" | "completed";

export type TopicConfidence = "low" | "medium" | "high";

export interface RoadmapMilestone {
  id: string;
  month: number; // 1 to 6
  weekLabel: string;
  title: string;
  description: string;
  subjectId: SubjectId | "general";
  status: MilestoneStatus;
  dueDate: string; // YYYY-MM-DD
  isCustom?: boolean;
}

export type BlockTaskType = "reading" | "lecture" | "notes" | "practice" | "revision" | "csat" | "pyq" | "mock";

export interface CurriculumNcertRef {
  bookId: string;
  ncertClass: 6 | 7 | 8 | 9 | 10 | 11 | 12;
  ncertBookTitle: string;
  ncertCode: string;
  chapterNumber?: number;
  chapterTitle: string;
  officialPdfUrl: string;
  portalUrl: string;
}

export interface CurriculumLectureRef {
  title: string;
  channelName: string;
  url: string;
  kind: "verified_channel" | "playlist";
  verifiedNote: string;
}

export interface CurriculumTask {
  id: string;
  title: string;
  subjectId: SubjectId | "general";
  minutes: number;
  taskType: BlockTaskType;
  ncertRefs?: CurriculumNcertRef[];
  lectureRef?: CurriculumLectureRef;
  notesGuide?: string;
  description?: string;
}

export interface CurriculumDay {
  dayNumber: number; // 1 to 180
  weekNumber: number; // 1 to 26 (25 full weeks + 5 capstone days)
  month: number; // 1 to 6 (exactly 30 days each)
  dayOfWeek: number; // 1 to 7
  date: string; // YYYY-MM-DD anchored from 2026-12-22 to 2027-06-19
  phaseLabel: string;
  focusTitle: string;
  primarySubject: SubjectId | "general";
  notesPrompt: string;
  totalMinutes: number; // always exactly 120
  tasks: CurriculumTask[];
}

export interface CurriculumWeek {
  weekNumber: number; // 1 to 26
  month: number; // 1 to 6
  startDate: string;
  endDate: string;
  theme: string;
  subjectLabel: string;
  primarySubject: SubjectId | "general";
  summary: string;
  days: CurriculumDay[];
}

export interface StudyBlock {
  id: string;
  title: string;
  subjectId: SubjectId | "general";
  plannedMinutes: number;
  completedMinutes: number;
  completed: boolean;
  notes: string;
  curriculumDayNumber?: number;
  curriculumTaskId?: string;
  taskType?: BlockTaskType;
  notesGuide?: string;
  ncertRefs?: CurriculumNcertRef[];
  lectureRef?: CurriculumLectureRef;
}

export interface DailyPlan {
  date: string; // YYYY-MM-DD
  preset: "60-60" | "45-45-30" | "30-30-30-30" | "syllabus-120" | "custom";
  targetMinutes: number; // default 120
  blocks: StudyBlock[];
  reflection: string;
  syncedCurriculumDay?: number;
}

export interface DailyStudyLog {
  date: string; // YYYY-MM-DD
  minutesStudied: number;
  blocksCompleted: number;
  subjectsTouched: (SubjectId | "general")[];
  mcqsAttempted: number;
  revisionsCompleted: number;
}

export interface NcertChapter {
  id: string;
  number: number;
  title: string;
  status: ChapterStatus;
  revisions: number;
  lastRevised: string | null;
  notes: string;
  isCustom?: boolean;
}

export interface NcertBook {
  id: string;
  title: string;
  classLevel: 6 | 7 | 8 | 9 | 10 | 11 | 12;
  subjectId: SubjectId;
  ncertCode: string;
  officialUrl: string;
  portalUrl: string;
  priority: "core" | "foundation" | "selective";
  editionNote?: string;
  chapters: NcertChapter[];
}

export type LectureKind = "verified_channel" | "playlist" | "video";

export interface LectureResource {
  id: string;
  title: string;
  channelName: string;
  channelHandle: string;
  subjectId: SubjectId | "general";
  kind: LectureKind;
  url: string;
  channelUrl: string;
  verifiedSource: string;
  tags: string[];
  watched: boolean;
  progressPercent: number;
  personalNotes: string;
  timestamps: string;
  isCustom?: boolean;
  addedAt: string;
}

export interface GsTopic {
  id: string;
  title: string;
  examTag: "Prelims" | "Mains" | "Both";
  priority: "High" | "Medium" | "Low";
  completed: boolean;
  confidence: TopicConfidence;
  sourceRef: string;
  notes: string;
  isCustom?: boolean;
}

export interface GsSubjectModule {
  id: SubjectId;
  code: string;
  name: string;
  shortName: string;
  paperMapping: string;
  description: string;
  coreBooks: string[];
  topics: GsTopic[];
}

export interface McqQuestion {
  id: string;
  subjectId: SubjectId;
  topic: string;
  difficulty: "Easy" | "Moderate" | "UPSC Standard";
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  source: string;
  isCustom?: boolean;
}

export interface McqAttempt {
  id: string;
  date: string; // ISO string
  mode: "practice" | "timed";
  subjectFilter: SubjectId | "all";
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number; // +2 correct, -0.66 incorrect
  maxScore: number;
  durationSeconds: number;
  answers: Record<string, number | null>;
  questionIds: string[];
}

export interface RevisionItem {
  id: string;
  title: string;
  subjectId: SubjectId | "general";
  sourceType: "ncert" | "gs_topic" | "note" | "mcq" | "custom";
  sourceId?: string;
  stage: number; // 0->1d, 1->3d, 2->7d, 3->21d, 4->45d
  nextDueDate: string; // YYYY-MM-DD
  lastRevisedDate: string | null;
  revisionCount: number;
  notes: string;
  completed?: boolean;
}

export interface StudyNote {
  id: string;
  title: string;
  subjectId: SubjectId | "general";
  content: string;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  category: "Official Portal" | "Current Affairs" | "Parliament & Law" | "Economy" | "NCERT & Books" | "Personal";
  subjectId: SubjectId | "general";
  description: string;
  tags: string[];
  isOfficial?: boolean;
  createdAt: string;
}

export interface AppSettings {
  aspirantName: string;
  targetYear: number;
  targetPrelimsDate: string; // YYYY-MM-DD
  dailyGoalMinutes: number; // default 120
  streakGraceDays: number; // 0 or 1
  roadmapStartDate: string; // YYYY-MM-DD
  backupReminderAt: string | null;
  lastExportedAt: string | null;
}

export interface MissionStore {
  schemaVersion: number;
  updatedAt: string;
  settings: AppSettings;
  roadmap: RoadmapMilestone[];
  curriculumCompletedTaskIds?: Record<string, boolean>;
  dailyPlans: Record<string, DailyPlan>;
  studyLogs: Record<string, DailyStudyLog>;
  ncertBooks: NcertBook[];
  lectures: LectureResource[];
  subjects: GsSubjectModule[];
  mcqBank: McqQuestion[];
  mcqAttempts: McqAttempt[];
  revisions: RevisionItem[];
  notes: StudyNote[];
  bookmarks: BookmarkItem[];
}

export interface StorageErrorInfo {
  type: "read_corrupt" | "quota_exceeded" | "write_failed" | "unavailable" | "import_invalid";
  message: string;
  timestamp: string;
}
