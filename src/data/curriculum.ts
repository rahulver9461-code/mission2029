import { INITIAL_NCERT_BOOKS } from "./ncert";
import type {
  BlockTaskType,
  CurriculumDay,
  CurriculumLectureRef,
  CurriculumNcertRef,
  CurriculumTask,
  CurriculumWeek,
  SubjectId,
} from "@/lib/types";
import { addDays, diffDays } from "@/lib/utils";

export const FOUNDATION_START_DATE = "2026-12-22"; // Tuesday, 22 December 2026
export const TOTAL_CURRICULUM_DAYS = 180; // Exact 180-day 6-month foundation schedule
export const FOUNDATION_END_DATE = addDays(FOUNDATION_START_DATE, TOTAL_CURRICULUM_DAYS - 1); // 2027-06-19
export const TOTAL_CURRICULUM_WEEKS = Math.ceil(TOTAL_CURRICULUM_DAYS / 7); // 26 weeks
export const DAILY_TARGET_MINUTES = 120;

export const MONTH_SEQUENCE: Record<
  number,
  { month: number; title: string; shortTitle: string; subjectLabel: string; focus: string; dayRange: [number, number] }
> = {
  1: {
    month: 1,
    title: "History",
    shortTitle: "History",
    subjectLabel: "Ancient, Medieval & Modern Indian History",
    focus: "Class 6–8 Our Pasts I–III, Class 12 Themes in Indian History I–III, and Class 10 Nationalism in India.",
    dayRange: [1, 30],
  },
  2: {
    month: 2,
    title: "Geography",
    shortTitle: "Geography",
    subjectLabel: "Physical, Indian & Human Geography",
    focus: "Class 6–10 Foundation NCERTs, Class 11 Physical & Indian Geography, and Class 12 Human & People/Economy.",
    dayRange: [31, 60],
  },
  3: {
    month: 3,
    title: "Polity",
    shortTitle: "Polity",
    subjectLabel: "Indian Polity, Constitution & Governance",
    focus: "Class 9–10 Democratic Politics, Class 11 Indian Constitution at Work & Political Theory, plus key constitutional topics.",
    dayRange: [61, 90],
  },
  4: {
    month: 4,
    title: "Economy",
    shortTitle: "Economy",
    subjectLabel: "Macroeconomics, Indian Economy & Budget",
    focus: "Class 10 Understanding Economic Development, Class 11 Indian Economic Development, Class 12 Macroeconomics (leec1), and applied economy.",
    dayRange: [91, 120],
  },
  5: {
    month: 5,
    title: "Environment, Science and Art & Culture",
    shortTitle: "Env, Sci & Art",
    subjectLabel: "Environment, Science & Tech, and Art & Culture",
    focus: "Class 11 Indian Art (kefa1), Class 12 Biology Ecology Unit (lebo1), global treaties, Space/Biotech/AI, and Internal Security.",
    dayRange: [121, 150],
  },
  6: {
    month: 6,
    title: "Revision, CSAT, PYQs and Mock Tests",
    shortTitle: "Rev, CSAT & Mocks",
    subjectLabel: "Revision, CSAT, PYQs & Full-Length Mock Tests",
    focus: "Rapid revision across all 6 GS subjects, daily CSAT aptitude, official UPSC PYQ analysis, and timed mock tests.",
    dayRange: [151, 180],
  },
};

/**
 * Independently verified official YouTube channels mapped strictly by subject.
 * Zero fabricated video or playlist IDs.
 */
const CHANNELS: Record<string, CurriculumLectureRef> = {
  history: {
    title: "Unacademy UPSC — History Lectures",
    channelName: "Unacademy UPSC",
    url: "https://www.youtube.com/@UnacademyUPSC101",
    kind: "verified_channel",
    verifiedNote: "Verified official channel covering Ancient, Medieval & Modern History.",
  },
  history_alt: {
    title: "Drishti IAS — History & Concept Explainers",
    channelName: "Drishti IAS",
    url: "https://www.youtube.com/@DrishtiIASvideos",
    kind: "verified_channel",
    verifiedNote: "Verified official channel covering GS History & editorials.",
  },
  geography: {
    title: "Amit Sengupta — NCERT Geography",
    channelName: "Amit Sengupta",
    url: "https://www.youtube.com/@amitsengupta01",
    kind: "verified_channel",
    verifiedNote: "Verified official channel for Class 6–12 Geography & visual maps.",
  },
  polity: {
    title: "Sansad TV — Samvidhaan & Parliament",
    channelName: "Sansad TV",
    url: "https://www.youtube.com/@SansadTV",
    kind: "verified_channel",
    verifiedNote: "Official Parliamentary Broadcaster (Constitution & debates).",
  },
  polity_gs2: {
    title: "Atish Mathur Official — Indian Polity",
    channelName: "Atish Mathur Official",
    url: "https://www.youtube.com/@AtishMathurOfficial",
    kind: "verified_channel",
    verifiedNote: "Verified official educator channel for Polity & Governance.",
  },
  economy: {
    title: "Mrunal Patel — Indian Economy",
    channelName: "Mrunal Patel",
    url: "https://www.youtube.com/c/TheMrunalPatel",
    kind: "verified_channel",
    verifiedNote: "Verified official channel covering Banking, Budget, BoP & Fiscal Policy.",
  },
  economy_gov: {
    title: "PIB India — Policy & Budget Briefings",
    channelName: "PIB India",
    url: "https://www.youtube.com/@pibindia",
    kind: "verified_channel",
    verifiedNote: "Official Press Information Bureau, Government of India.",
  },
  environment: {
    title: "Sleepy Classes IAS — Environment & MCQs",
    channelName: "Sleepy Classes IAS",
    url: "https://www.youtube.com/@SleepyClassesIAS",
    kind: "verified_channel",
    verifiedNote: "Verified official channel for Environment, revision & MCQ practice.",
  },
  scitech: {
    title: "Clarity for UPSC by Dr. Shivin — Sci-Tech",
    channelName: "Clarity for UPSC by Dr. Shivin",
    url: "https://www.youtube.com/@ClarityforUPSCbyDr.Shivin",
    kind: "verified_channel",
    verifiedNote: "Verified official channel for Space, Biotech, AI & Environment.",
  },
  art: {
    title: "NCERT Official — Fine Arts & Textbooks",
    channelName: "NCERT Official",
    url: "https://www.youtube.com/@NCERTOFFICIAL",
    kind: "verified_channel",
    verifiedNote: "Official NCERT YouTube channel.",
  },
  isro: {
    title: "DD News — ISRO, Science & Defence",
    channelName: "DD News",
    url: "https://www.youtube.com/@DDnews",
    kind: "verified_channel",
    verifiedNote: "Official public broadcaster (Prasar Bharati).",
  },
  strategy: {
    title: "Vision IAS — Strategy, PYQs & Mock Guidance",
    channelName: "Vision IAS",
    url: "https://www.youtube.com/@VisionIASdelhi",
    kind: "verified_channel",
    verifiedNote: "Verified official channel for UPSC strategy, PYQs & answer writing.",
  },
  maps: {
    title: "StudyIQ IAS — Mapping & Current Affairs",
    channelName: "StudyIQ IAS",
    url: "https://www.youtube.com/@StudyIQEducationLtd",
    kind: "verified_channel",
    verifiedNote: "Verified official channel for maps & current affairs.",
  },
  ir: {
    title: "MEA India — Foreign Policy Briefings",
    channelName: "Ministry of External Affairs",
    url: "https://www.youtube.com/@MEAIndia",
    kind: "verified_channel",
    verifiedNote: "Official Ministry of External Affairs channel.",
  },
};

const BOOK_BY_ID = Object.fromEntries(INITIAL_NCERT_BOOKS.map((b) => [b.id, b]));

function chRef(bookId: string, chapterNumber: number, portalOnly = false): CurriculumNcertRef {
  const book = BOOK_BY_ID[bookId];
  if (!book) throw new Error(`Unknown NCERT book ID: ${bookId}`);
  const ch = book.chapters.find((c) => c.number === chapterNumber);
  if (!ch) throw new Error(`Unknown chapter ${chapterNumber} in ${bookId}`);
  const padded = String(chapterNumber).padStart(2, "0");
  // Class 12 Biology Ecology shifted chapter numbering post-rationalization; use verified book portal URL.
  const officialPdfUrl = portalOnly
    ? book.officialUrl
    : `https://ncert.nic.in/textbook/pdf/${book.ncertCode}${padded}.pdf`;
  return {
    bookId: book.id,
    ncertClass: book.classLevel,
    ncertBookTitle: book.title,
    ncertCode: book.ncertCode,
    chapterNumber,
    chapterTitle: ch.title,
    officialPdfUrl,
    portalUrl: book.officialUrl,
  };
}

interface RawDaySpec {
  subjectId: SubjectId | "general";
  focusTitle: string;
  readingTitle: string;
  ncertRefs?: CurriculumNcertRef[];
  lectureRef: CurriculumLectureRef;
  notesGuide: string;
  mcqPrompt: string;
  revisionPrompt: string;
  /** Default 4 manageable sessions = 50 + 30 + 20 + 20 = 120 min */
  splits?: [number, number, number, number];
  slot1Type?: BlockTaskType;
  slot3Type?: BlockTaskType;
}

function ncertDay(
  subjectId: SubjectId,
  bookId: string,
  chapters: number[],
  notesGuide: string,
  lectureRef: CurriculumLectureRef,
  opts?: {
    customFocus?: string;
    customTitle?: string;
    mcqPrompt?: string;
    revisionPrompt?: string;
    portalOnly?: boolean;
    splits?: [number, number, number, number];
  }
): RawDaySpec {
  const book = BOOK_BY_ID[bookId];
  const refs = chapters.map((n) => chRef(bookId, n, opts?.portalOnly));
  const chapterLabel =
    chapters.length === 1
      ? `Chapter ${chapters[0]}: ${refs[0].chapterTitle}`
      : `Ch. ${chapters.join(", ")}: ${refs.map((r) => r.chapterTitle).join(" & ")}`;
  const focusTitle = opts?.customFocus ?? (chapters.length === 1 ? refs[0].chapterTitle : `${book.title} (Ch. ${chapters[0]}–${chapters[chapters.length - 1]})`);
  const readingTitle =
    opts?.customTitle ??
    `Class ${book.classLevel} ${subjectLabelShort(subjectId)} · ${book.title} · ${chapterLabel}`;
  return {
    subjectId,
    focusTitle,
    readingTitle,
    ncertRefs: refs,
    lectureRef,
    notesGuide,
    mcqPrompt: opts?.mcqPrompt ?? `Practice 5–10 ${subjectLabelShort(subjectId)} MCQs on "${focusTitle}".`,
    revisionPrompt: opts?.revisionPrompt ?? `Recall key terms from yesterday's ${subjectLabelShort(subjectId)} notes (without peeking).`,
    splits: opts?.splits,
  };
}

function subjectLabelShort(id: SubjectId | "general"): string {
  switch (id) {
    case "history": return "History";
    case "geography": return "Geography";
    case "polity": return "Polity";
    case "economy": return "Economy";
    case "environment": return "Environment";
    case "scitech": return "Science & Tech";
    default: return "General Studies";
  }
}

function build180Specs(): RawDaySpec[] {
  const days: RawDaySpec[] = [];

  // =========================================================================
  // MONTH 1: HISTORY (Days 1–30 · 22 Dec 2026 – 20 Jan 2027)
  // =========================================================================
  // Days 1–11: Class 6 Our Pasts – I (all 11 chapters, 1 chapter per day)
  days.push(
    // DAY 1 — EXPLICITLY REQUIRED FIRST TASK
    ncertDay(
      "history",
      "ncert_hist_6",
      [1],
      "Write 1 page: archaeological vs literary sources (manuscripts, inscriptions), BC/BCE/AD/CE timeline, and key river valleys.",
      CHANNELS.history,
      {
        customTitle: "Class 6 History · Our Pasts – I · Chapter 1: What, Where, How and When?",
        mcqPrompt: "Solve 5 beginner History MCQs on manuscripts, inscriptions, and dating terms.",
        revisionPrompt: "Close the book and recall the difference between manuscripts and inscriptions in 3 bullets.",
      }
    ),
    ncertDay("history", "ncert_hist_6", [2], "Note Paleolithic, Mesolithic & Neolithic phases, Bhimbetka, Mehrgarh, and early farming crops.", CHANNELS.history),
    ncertDay("history", "ncert_hist_6", [3], "Draw a neat table of Harappan sites (Mohenjodaro, Lothal, Kalibangan, Dholavira), drains, seals & script.", CHANNELS.history),
    ncertDay("history", "ncert_hist_6", [4], "Summarize the 4 Vedas, megalithic burials, and social clues from Inamgaon.", CHANNELS.history),
    ncertDay("history", "ncert_hist_6", [5], "Compare monarchies (Magadha) vs ganas/sanghas (Vajji), varna system, and early taxation.", CHANNELS.history),
    ncertDay("history", "ncert_hist_6", [6], "Make a 2-column chart comparing Buddhism & Jainism (founder, core teachings, texts, language).", CHANNELS.history_alt),
    ncertDay("history", "ncert_hist_6", [7], "List Mauryan capital/administration, Kalinga War impact, Ashoka's Dhamma, and Major Rock Edicts.", CHANNELS.history),
    ncertDay("history", "ncert_hist_6", [8], "Note iron tools, irrigation, punch-marked coins, shrenis (guilds), and Arikamedu port.", CHANNELS.history),
    ncertDay("history", "ncert_hist_6", [9], "Note the Silk Route, Sangam chiefs (Cholas, Cheras, Pandyas), Kushanas, Faxian & Xuanzang.", CHANNELS.history_alt),
    ncertDay("history", "ncert_hist_6", [10], "Summarize Samudragupta's prashasti, Harshavardhana, Pallavas, Chalukyas, and assemblies (sabha/ur).", CHANNELS.history),
    ncertDay("history", "ncert_hist_6", [11], "List Iron Pillar, Sanchi Stupa, Ajanta paintings, epics (Silappadikaram/Manimekalai) & Aryabhata.", CHANNELS.art),

    // Days 12–16: Class 7 Our Pasts – II (all 10 chapters, 2/day)
    ncertDay("history", "ncert_hist_7", [1, 2], "Note cartography changes, Rajputs, Tripartite Struggle (Palas, Pratiharas, Rashtrakutas), and Chola sabha/ur.", CHANNELS.history),
    ncertDay("history", "ncert_hist_7", [3, 4], "Make two crisp tables: Delhi Sultanate dynasties + Iqta/Khalji market reforms, and Mughal Mansab/Jagir/Sulh-i-Kul.", CHANNELS.history),
    ncertDay("history", "ncert_hist_7", [5, 6], "Note trabeate vs arcuate arches, Pietra Dura, and Medieval port/craft towns (Hampi, Surat, Masulipatnam).", CHANNELS.art),
    ncertDay("history", "ncert_hist_7", [7, 8], "List Gonds/Ahoms + Bhakti-Sufi saints table (Ramanuja, Kabir, Nanak, Mirabai, Chishti/Suhrawardi).", CHANNELS.history),
    ncertDay("history", "ncert_hist_7", [9, 10], "Note classical dance roots, miniature styles, and 18th-century successor states (Awadh, Bengal, Marathas, Sikhs).", CHANNELS.history_alt),

    // Days 17–21: Class 8 Our Pasts – III (all 10 chapters, 2/day)
    ncertDay("history", "ncert_hist_8", [1, 2], "Note Battle of Plassey (1757), Buxar (1764), Subsidiary Alliance, and Doctrine of Lapse timeline.", CHANNELS.history),
    ncertDay("history", "ncert_hist_8", [3, 4], "Compare Permanent Settlement, Ryotwari & Mahalwari + note Santhal, Munda & Indigo revolts.", CHANNELS.history_alt),
    ncertDay("history", "ncert_hist_8", [5, 6], "Write causes, key centres/leaders & outcome of 1857 Revolt + colonial de-industrialisation of Indian textiles.", CHANNELS.history),
    ncertDay("history", "ncert_hist_8", [7, 8], "Note Macaulay's Minute, Wood's Despatch, and 19th-century reformers table (Raja Ram Mohan Roy, Phule, Ambedkar, Syed Ahmad).", CHANNELS.history_alt),
    ncertDay("history", "ncert_hist_8", [9, 10], "Build a 1885–1947 timeline (Partition of Bengal, NCM, CDM, Quit India) + 1947–1960s integration milestones.", CHANNELS.history),

    // Days 22–25: Class 12 Themes in Indian History Part I (all 4 chapters, 1/day)
    ncertDay("history", "ncert_hist_12_1", [1], "Add high-yield Mains/Prelims details on Harappan town planning, craft production, weights, seals & decline theories.", CHANNELS.history),
    ncertDay("history", "ncert_hist_12_1", [2], "Note Brahmi/Kharoshthi decipherment (Prinsep), 16 Mahajanapadas, Ashokan edicts, land grants & numismatics.", CHANNELS.history),
    ncertDay("history", "ncert_hist_12_1", [3], "Summarize Mahabharata textual traditions, kinship/gotra rules, varna-jati mobility & Stridhana.", CHANNELS.history_alt),
    ncertDay("history", "ncert_hist_12_1", [4], "Sketch Sanchi Stupa components, compare Hinayana vs Mahayana, Vaishnava/Shaiva motifs & cave temples.", CHANNELS.art),

    // Days 26–27: Class 12 Themes in Indian History Part II (all 4 chapters, 2/day)
    ncertDay("history", "ncert_hist_12_2", [1, 2], "Compare Al-Biruni, Ibn Battuta & Bernier accounts + deepen Bhakti-Sufi terms (khanqah, silsila, ziyarat, Alvars/Nayanars).", CHANNELS.history_alt),
    ncertDay("history", "ncert_hist_12_2", [3, 4], "Note Vijayanagara layout (Royal Centre, Mahanavami Dibba, Krishnadevaraya) & Mughal Ain-i-Akbari agrarian terms.", CHANNELS.history),

    // Days 28–29: Class 12 Themes in Indian History Part III (all 4 chapters, 2/day)
    ncertDay("history", "ncert_hist_12_3", [1, 2], "Summarize Fifth Report, Paharias vs Santhals, Deccan Riots (1875), and Azamgarh Proclamation / 1857 images.", CHANNELS.history_alt),
    ncertDay("history", "ncert_hist_12_3", [3, 4], "Detail Champaran–Kheda–Ahmedabad, Salt Satyagraha, Round Table Conferences & key Constituent Assembly debates.", CHANNELS.polity),

    // Day 30: Class 10 Nationalism in India + Month 1 Grand History Test
    ncertDay("history", "ncert_hist_10", [2], "Summarize 1919–1934 mass nationalism sheet + compile a 1-page Month 1 History Revision Master Sheet.", CHANNELS.history, {
      customFocus: "Month 1 History Wrap-Up & Assessment",
      mcqPrompt: "Take a 10–15 question timed History test in Tests (/mcq).",
      revisionPrompt: "Review Month 1 mistakes and add weak dates/terms to your Revision List.",
      splits: [45, 30, 25, 20],
    })
  );

  // =========================================================================
  // MONTH 2: GEOGRAPHY (Days 31–60 · 21 Jan 2027 – 19 Feb 2027)
  // =========================================================================
  // Days 31–32: Class 6 The Earth: Our Habitat (8 ch, 4/day)
  days.push(
    ncertDay("geography", "ncert_geo_6", [1, 2, 3, 4], "Draw Earth heat zones, latitudes/longitudes, IST (82.5°E), equinox/solstice dates & map symbols.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_6", [5, 6, 7, 8], "List 4 Earth domains, fold/block/volcanic mountains, and India's physical divisions & neighbours.", CHANNELS.geography),

    // Days 33–35: Class 7 Our Environment (9 ch, 3/day)
    ncertDay("geography", "ncert_geo_7", [1, 2, 3], "Sketch Earth's crust/mantle/core, rock cycle, endogenic vs exogenic forces, meanders & ox-bow lakes.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_7", [4, 5, 6], "Draw atmosphere layers, wind types (permanent/seasonal/local), tides & forest/grassland types.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_7", [7, 8, 9], "Compare tropical basins (Amazon vs Ganga-Brahmaputra) and hot/cold deserts (Sahara vs Ladakh).", CHANNELS.geography),

    // Days 36–37: Class 8 Resources & Development (6 ch, 3/day)
    ncertDay("geography", "ncert_geo_8", [1, 2, 3], "Note resource conservation terms, soil conservation methods (contour/terrace/shelter belt) & minerals.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_8", [4, 5, 6], "Note subsistence vs commercial farming, major crops, industrial location factors & population pyramid.", CHANNELS.geography),

    // Days 38–39: Class 9 Contemporary India – I (6 ch, 3/day)
    ncertDay("geography", "ncert_geo_9", [1, 2, 3], "List India's lat/long extent, Himalayan/Peninsular divisions & major Himalayan vs Peninsular rivers.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_9", [4, 5, 6], "Note monsoon controls, Western Disturbances, 5 natural vegetation zones & India's demographic basics.", CHANNELS.geography),

    // Days 40–42: Class 10 Contemporary India – II (7 ch)
    ncertDay("geography", "ncert_geo_10", [1, 2], "Note Rio 1992/Agenda 21, land degradation, soil types & community forest conservation (Chipko/JFM).", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_10", [3, 4], "List major multi-purpose dams/rivers, Kharif/Rabi/Zaid crops, tea/coffee/cotton/rice temperature-rain needs.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_10", [5, 6, 7], "Map coal/iron/mica/bauxite belts, steel/textile hubs, Golden Quadrilateral & major Indian ports.", CHANNELS.maps),

    // Days 43–50: Class 11 Fundamentals of Physical Geography (15 ch)
    ncertDay("geography", "ncert_geo_11_phys", [1, 2], "Summarize geography branches, Big Bang/nebular hypothesis, planetary differentiation & geological timeline.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_phys", [3, 4], "Draw P-wave vs S-wave shadow zones, Wegener's Drift evidences, sea-floor spreading & 3 plate boundaries.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_phys", [5, 6], "Classify igneous/sedimentary/metamorphic rocks, weathering types, mass movements & soil formation.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_phys", [7], "Make a 4-row landform matrix: fluvial, karst, glacial, coastal & aeolian (erosional vs depositional).", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_phys", [8, 9], "Draw Earth's Heat Budget (100 units incoming/outgoing), lapse rate, albedo & temperature inversion.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_phys", [10, 11], "Sketch ITCZ, tri-cellular circulation (Hadley/Ferrel/Polar), Coriolis, cyclones & cloud types.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_phys", [12, 13], "Summarize Koppen climate codes (A–E), ocean floor relief, thermocline/halocline & salinity factors.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_phys", [14, 15], "Map warm vs cold ocean currents (Atlantic/Pacific/Indian), spring/neap tides & biodiversity hotspot basics.", CHANNELS.geography),

    // Days 51–54: Class 11 India: Physical Environment (7 ch)
    ncertDay("geography", "ncert_geo_11_india", [1, 2], "Note standard meridian states, Tropic of Cancer states, passes (Zoji La/Nathu La/Palghat) & Western/Eastern Ghats.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_india", [3], "Sketch Indus, Ganga, Brahmaputra, Narmada, Tapi, Godavari, Krishna & Kaveri tributaries on a rough map.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_india", [4], "Explain SW Monsoon mechanism, Jet Streams, El Nino, La Nina, IOD, Mango Showers & Retreating Monsoon.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_11_india", [5, 6, 7], "Compare alluvial/black/red/laterite/arid soils + forest rainfall bands + floods/earthquakes/cyclones zones.", CHANNELS.geography),

    // Days 55–56: Class 12 Fundamentals of Human Geography (10 ch, 5/day — high-yield selective notes)
    ncertDay("geography", "ncert_geo_12_human", [1, 2, 3, 4, 5], "Note population density factors, Demographic Transition Model, 4 HDI pillars & plantation/Mediterranean agriculture.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_12_human", [6, 7, 8, 9, 10], "Define footloose industries, quaternary/quinary activities, trans-continental railways, canals (Suez/Panama) & WTO.", CHANNELS.geography),

    // Days 57–58: Class 12 India: People and Economy (11 ch, selective notes)
    ncertDay("geography", "ncert_geo_12_india", [1, 2, 3, 4, 5], "Note physiological vs agricultural density, migration push/pull factors, rural settlement types & land-use categories.", CHANNELS.geography),
    ncertDay("geography", "ncert_geo_12_india", [6, 7, 8, 9, 10, 11], "List rainwater harvesting traditions, solar/nuclear sites, National Waterways & major port hinterlands.", CHANNELS.maps),

    // Day 59: Dedicated India & World Mapping Day
    {
      subjectId: "geography",
      focusTitle: "India & World Atlas Mapping Drill",
      readingTitle: "Atlas Practice: Straits, Passes, Deserts, Currents & Seas in News",
      lectureRef: CHANNELS.maps,
      notesGuide: "Sketch 1 page listing: Strait of Hormuz, Malacca, Bab-el-Mandeb, Bosporus, Gibraltar, 8°/9°/10° Channels & key passes.",
      mcqPrompt: "Solve 5 Geography MCQs focusing on rivers, soils, seismic waves & ocean currents.",
      revisionPrompt: "Revise History Month 1 timeline briefly (10 min) + yesterday's Indian economic geography.",
    },

    // Day 60: Month 2 Grand Geography Assessment
    {
      subjectId: "geography",
      focusTitle: "Month 2 Geography Wrap-Up & Assessment",
      readingTitle: "Consolidate kegy2 & kegy1 Highlighted Diagrams and Maps",
      ncertRefs: [chRef("ncert_geo_11_phys", 10), chRef("ncert_geo_11_india", 4)],
      lectureRef: CHANNELS.geography,
      notesGuide: "Build a single 1-page Geography cheat sheet (Koppen codes, rivers, soil types, warm/cold currents).",
      mcqPrompt: "Take a timed Geography MCQ test in Tests (/mcq).",
      revisionPrompt: "Review wrong answers and add tricky rivers/winds to Revision List.",
      splits: [45, 30, 25, 20],
    }
  );

  // =========================================================================
  // MONTH 3: POLITY (Days 61–90 · 20 Feb 2027 – 21 Mar 2027)
  // =========================================================================
  // Days 61–63: Class 9 Democratic Politics – I (6 ch, 2/day)
  days.push(
    ncertDay("polity", "ncert_pol_9", [1, 2], "Define democracy, universal adult franchise, rule of law, and key arguments for/against democracy.", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_9", [3, 4], "Note South African transition, Constituent Assembly ideals, Preamble keywords, EVM & MCC basics.", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_9", [5, 6], "Outline Mandal Commission example (Executive/Legislature/Judiciary) + 6 Fundamental Rights overview.", CHANNELS.polity_gs2),

    // Days 64–66: Class 10 Democratic Politics – II (5 ch)
    ncertDay("polity", "ncert_pol_10", [1, 2], "Compare Belgium vs Sri Lanka power-sharing + coming-together vs holding-together federalism + 3 Lists.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_10", [3, 4], "Note women's representation, secularism in politics, national vs state party recognition rules & reforms.", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_10", [5], "List 5 measurable outcomes of democracy (accountability, dignity, conflict accommodation) for Mains intros.", CHANNELS.polity),

    // Days 67–76: Class 11 Indian Constitution at Work (ALL 10 chapters — 1 chapter/day!)
    ncertDay("polity", "ncert_pol_11_const", [1], "Note 5 functions of a constitution, Objective Resolution (Dec 1946), borrowed features & Constituent Assembly facts.", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_11_const", [2], "Memorize Articles 14–32, citizen-only articles (15, 16, 19, 29, 30), 5 writs & FR vs DPSP balance.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_const", [3], "Compare FPTP vs PR (RS/President elections), reservation of constituencies, Delimitation & ECI (Art. 324).", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_11_const", [4], "Note President election/veto/pardoning powers, PM–CoM collective responsibility, Governor & permanent executive.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_const", [5], "Diagram how a Bill becomes an Act; compare Ordinary vs Money (Art. 110) vs Financial Bills + Joint Sitting (Art. 108).", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_11_const", [6], "List SC Original, Appellate, Advisory (Art. 143) & Writ jurisdictions, collegium basics, PIL & Judicial Review.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_const", [7], "Note 7th Schedule lists, Art. 249/252/253, Inter-State Council (Art. 263), special provisions (Art. 371) & Art. 356.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_const", [8], "Compare 73rd (11th Schedule, 29 items) vs 74th Amendment (12th Schedule, 18 items), Gram Sabha & State Finance Commission.", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_11_const", [9], "Map 3 amendment routes under Art. 368 (simple, special, special + half states) + Kesavananda Bharati (1973).", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_const", [10], "Summarize 6 core constitutional philosophies (individual freedom, social justice, diversity, secularism, UAF, federalism).", CHANNELS.polity),

    // Days 77–84: Class 11 Political Theory (ALL 8 chapters — 1 chapter/day!)
    ncertDay("polity", "ncert_pol_11_theory", [1], "Write 5 crisp definitions differentiating politics, political theory & constitutional values for Mains GS-II.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_theory", [2], "Note J.S. Mill's Harm Principle, negative vs positive liberty & link to Art. 19 reasonable restrictions.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_theory", [3], "Compare equality of opportunity vs outcome, natural vs social inequalities, and affirmative action rationale.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_theory", [4], "Note Rawls' Veil of Ignorance, proportionate justice, and link to DPSP Articles 38, 39A & 41.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_theory", [5], "Classify natural, legal, human & moral rights + correlative duties for Essay/Ethics crossover.", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_11_theory", [6], "Summarize Citizenship Act 1955 acquisition/loss modes, Art. 5–11, and global citizenship debates.", CHANNELS.polity_gs2),
    ncertDay("polity", "ncert_pol_11_theory", [7], "Distinguish nation vs state, civic vs cultural nationalism & Tagore's perspective on cosmopolitanism.", CHANNELS.polity),
    ncertDay("polity", "ncert_pol_11_theory", [8], "Compare Western mutual-exclusion secularism vs Indian principled-distance model (Art. 25–28).", CHANNELS.polity_gs2),

    // Days 85–89: Applied Constitutional Synthesis
    {
      subjectId: "polity",
      focusTitle: "Constitutional Bodies Matrix",
      readingTitle: "Polity Core: ECI, CAG, UPSC, Finance Commission, AG & NCST/NCSC",
      lectureRef: CHANNELS.polity_gs2,
      notesGuide: "Build a 6-column table: Body | Article | Appointment | Tenure | Removal | Key Function.",
      mcqPrompt: "Solve 5 Polity MCQs on Constitutional Bodies (Art. 148, 280, 315, 324).",
      revisionPrompt: "Revise Fundamental Rights citizen-only articles & Writs.",
    },
    {
      subjectId: "polity",
      focusTitle: "Statutory & Quasi-Judicial Bodies",
      readingTitle: "Polity Core: NHRC, CVC, CIC, Lokpal, SEBI, RBI & NGT",
      lectureRef: CHANNELS.polity,
      notesGuide: "List Parent Act, year, composition, selection committee, and whether binding or recommendatory.",
      mcqPrompt: "Practice 5 MCQs distinguishing Constitutional vs Statutory vs Executive bodies.",
      revisionPrompt: "Recall yesterday's Constitutional Bodies Articles without peeking.",
    },
    {
      subjectId: "polity",
      focusTitle: "Emergency Provisions (Articles 352, 356, 360)",
      readingTitle: "Polity Core: National, President's Rule & Financial Emergency",
      lectureRef: CHANNELS.polity_gs2,
      notesGuide: "Compare grounds, approval majority, max duration, effect on FRs (Art. 20 & 21 never suspended) & 44th Amendment.",
      mcqPrompt: "Practice 5 MCQs on Emergency & 44th Constitutional Amendment safeguards.",
      revisionPrompt: "Recall Money Bill vs Financial Bill differences (Art. 109–111).",
    },
    {
      subjectId: "polity",
      focusTitle: "Anti-Defection Law & Parliamentary Committees",
      readingTitle: "Polity Core: 10th Schedule, PAC, Estimates & DRSCs (prsindia.org)",
      lectureRef: CHANNELS.polity,
      notesGuide: "Note grounds of disqualification, 91st Amendment (removed 1/3 split), Speaker's role & Kihoto Hollohan case.",
      mcqPrompt: "Practice 5 MCQs on Parliament procedure, committees & 10th Schedule.",
      revisionPrompt: "Recall 73rd vs 74th Amendment schedules & item counts (29 vs 18).",
    },
    {
      subjectId: "polity",
      focusTitle: "Major Amendments & Schedules 1–12",
      readingTitle: "Polity Core: 1st, 42nd, 44th, 52nd, 61st, 73rd, 74th, 86th, 101st–106th",
      lectureRef: CHANNELS.polity_gs2,
      notesGuide: "Write 1-line keyword memory hooks for all 12 Schedules + 15 landmark Constitutional Amendments.",
      mcqPrompt: "Practice 5 Polity MCQs on Amendments, Schedules & Basic Structure.",
      revisionPrompt: "Quick Geography/History spot recall (10 min) + Polity Articles.",
    },

    // Day 90: Month 3 Grand Polity Test
    {
      subjectId: "polity",
      focusTitle: "Month 3 Polity Wrap-Up & Assessment",
      readingTitle: "Final Revision: keps2 Highlights, Landmark Cases & Key Articles",
      ncertRefs: [chRef("ncert_pol_11_const", 2), chRef("ncert_pol_11_const", 5), chRef("ncert_pol_11_const", 9)],
      lectureRef: CHANNELS.polity,
      notesGuide: "Write a 1-page Master Article List (12–51A, 74, 108, 110, 112, 123, 143, 148, 226, 263, 280, 324, 352–360, 368).",
      mcqPrompt: "Take a timed Polity MCQ test in Tests (/mcq).",
      revisionPrompt: "Log weak articles/cases into Revision List for Month 6.",
      splits: [45, 30, 25, 20],
    }
  );

  // =========================================================================
  // MONTH 4: ECONOMY (Days 91–120 · 22 Mar 2027 – 20 Apr 2027)
  // =========================================================================
  // Days 91–95: Class 10 Understanding Economic Development (ALL 5 ch, 1/day!)
  days.push(
    ncertDay("economy", "ncert_eco_10", [1], "Note per capita income limits, Infant Mortality Rate, Literacy, Net Attendance & UNDP HDI criteria.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_10", [2], "Compare Primary/Secondary/Tertiary GDP vs job share, disguised unemployment, MGNREGA & organised sector.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_10", [3], "Note barter problem, demand deposits, terms of credit, collateral, formal vs informal lending & SHGs.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_10", [4], "Define MNCs, FDI, trade barriers, liberalisation (1991), WTO basics & SEZs.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_10", [5], "Note 3-tier consumer redressal commissions, COPRA, ISI/Agmark/Hallmark certifications.", CHANNELS.economy_gov),

    // Days 96–104: Class 11 Indian Economic Development (ALL 9 ch, 1/day!)
    ncertDay("economy", "ncert_eco_11_ied", [1], "Note colonial drain, zamindari stagnation, de-industrialisation, Suez Canal opening & 1921 Demographic Transition.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_11_ied", [2], "Summarize 4 Planning Goals (Growth, Modernisation, Self-reliance, Equity), Green Revolution & IPR 1956.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_11_ied", [3], "Note 1991 BoP crisis trigger, stabilisation vs structural reforms, disinvestment, GST intro & WTO appraisal.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_11_ied", [4], "Compare absolute vs relative poverty, calorie norms, Tendulkar/Rangarajan committees & MPI indicators.", CHANNELS.economy_gov),
    ncertDay("economy", "ncert_eco_11_ied", [5], "Distinguish physical vs human capital, brain drain, RTE, health expenditure & demographic dividend.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_11_ied", [6], "Note NABARD, SHGs, KCC, agricultural marketing reforms, MSP, diversification & organic farming.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_11_ied", [7], "Define LFPR, WPR, formal vs informal jobs, casualisation & jobless growth debate.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_11_ied", [8], "Note energy mix, transmission losses, commercial vs non-commercial energy & primary healthcare tiering.", CHANNELS.economy_gov),
    ncertDay("economy", "ncert_eco_11_ied", [9], "Define carrying capacity, absorptive capacity, Brundtland sustainability, solar/wind & traditional knowledge.", CHANNELS.environment),

    // Days 105–110: Class 12 Introductory Macroeconomics (leec1 — ALL 6 ch, 1/day!)
    ncertDay("economy", "ncert_eco_12_macro", [1], "Note micro vs macro, final vs intermediate goods, stocks vs flows & 4-sector economic agents.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_12_macro", [2], "Write formulas for GDP, GNP, NDP, NNP, GVA, Factor Cost vs Market Price, Nominal vs Real GDP & GDP Deflator.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_12_macro", [3], "Memorize M0, M1, M2, M3 (Broad Money), Money Multiplier, Repo, Reverse Repo, Bank Rate, CRR, SLR & OMO.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_12_macro", [4], "Note MPC, MPS, Investment Multiplier (1/(1−MPC)), Autonomous Demand & Paradox of Thrift.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_12_macro", [5], "Diagram Budget tree: Revenue vs Capital Receipts/Expenditure + Revenue/Fiscal/Primary Deficit formulas.", CHANNELS.economy),
    ncertDay("economy", "ncert_eco_12_macro", [6], "Note BoP Current vs Capital Account, FDI vs FPI, NEER/REER, appreciation/depreciation vs devaluation.", CHANNELS.economy),

    // Days 111–119: Applied Indian Economy
    {
      subjectId: "economy",
      focusTitle: "Inflation, CPI vs WPI & RBI MPC",
      readingTitle: "Applied Economy: Demand-Pull vs Cost-Push, Core Inflation & 4%±2% Target",
      lectureRef: CHANNELS.economy,
      notesGuide: "Compare CPI-Combined (NSO) vs WPI (DPIIT) weights (food/services/fuel) + 6-member MPC composition.",
      mcqPrompt: "Solve 5 Economy MCQs on inflation, real interest rate & RBI targeting.",
      revisionPrompt: "Recall M0–M3 & Primary Deficit formula.",
    },
    {
      subjectId: "economy",
      focusTitle: "Banking Structure, NPAs & Basel Norms",
      readingTitle: "Applied Economy: Scheduled, RRBs, Small Finance, Payments Banks & NBFCs",
      lectureRef: CHANNELS.economy,
      notesGuide: "Note CRAR/CAR, Basel III Tier-1 capital, GNPA vs NNPA, SARFAESI, IBC & Prompt Corrective Action.",
      mcqPrompt: "Solve 5 MCQs on commercial banking, NBFCs & Repo/SDF.",
      revisionPrompt: "Recall CRR vs SLR differences (cash vs liquid assets, interest earned).",
    },
    {
      subjectId: "economy",
      focusTitle: "Financial Markets, G-Secs & SEBI",
      readingTitle: "Applied Economy: Money Market vs Capital Market, T-Bills & Bond Yields",
      lectureRef: CHANNELS.economy,
      notesGuide: "Write clearly: when bond price rises, bond yield FALLS. Note G-Secs, Sovereign Green Bonds & T-Bill tenures.",
      mcqPrompt: "Solve 5 MCQs on capital markets, T-Bills & bond yield dynamics.",
      revisionPrompt: "Recall GDP exclusions (transfer payments, second-hand goods, household unpaid care).",
    },
    {
      subjectId: "economy",
      focusTitle: "GST, Direct Taxes & Fiscal Rules",
      readingTitle: "Applied Economy: Progressive/Regressive Taxes, Laffer Curve & FRBM Act",
      lectureRef: CHANNELS.economy_gov,
      notesGuide: "Note Art. 279A GST Council, tax-to-GDP ratio, tax buoyancy, fiscal drag & crowding-out effect.",
      mcqPrompt: "Solve 5 MCQs on taxation & Government Budget deficits.",
      revisionPrompt: "Recall Revenue Deficit vs Effective Revenue Deficit vs Primary Deficit.",
    },
    {
      subjectId: "economy",
      focusTitle: "Union Budget & Economic Survey Literacy",
      readingTitle: "Official Review: indiabudget.gov.in Highlights & Fiscal Trajectory",
      lectureRef: CHANNELS.economy_gov,
      notesGuide: "Record headline fiscal deficit %, capital expenditure focus, top 3 revenue sources & top 3 expenditure heads.",
      mcqPrompt: "Solve 5 MCQs on Budget definitions (Consolidated Fund, Contingency Fund, Public Account).",
      revisionPrompt: "Recall BoP Current vs Capital Account items.",
    },
    {
      subjectId: "economy",
      focusTitle: "External Sector: Forex, IMF & WTO",
      readingTitle: "Applied Economy: Forex Components, SDRs, WTO Subsidies (Amber/Blue/Green)",
      lectureRef: CHANNELS.economy,
      notesGuide: "List 4 Forex Reserve components (FCA, Gold, SDR, RTP) + WTO AoA boxes + Peace Clause.",
      mcqPrompt: "Solve 5 MCQs on BoP, FDI/FPI, exchange rates & WTO.",
      revisionPrompt: "Recall NEER vs REER (inflation adjustment).",
    },
    {
      subjectId: "economy",
      focusTitle: "Agriculture: MSP, PDS & Food Processing",
      readingTitle: "Applied Economy: CACP Cost Formulas (A2, A2+FL, C2), Buffer Stocks & e-NAM",
      lectureRef: CHANNELS.economy,
      notesGuide: "Note 22+1 MSP crops basis, NFSA 2013 coverage, One Nation One Ration Card & micro-irrigation.",
      mcqPrompt: "Solve 5 MCQs on agriculture, MSP & food subsidy concepts.",
      revisionPrompt: "Revise Indian soil/monsoon links from Geography Month 2 (10 min).",
    },
    {
      subjectId: "economy",
      focusTitle: "Infrastructure, PPP Models & Logistics",
      readingTitle: "Applied Economy: BOT-Toll, BOT-Annuity, EPC, HAM & PM Gati Shakti",
      lectureRef: CHANNELS.economy_gov,
      notesGuide: "Compare government vs private risk sharing in EPC, BOT & Hybrid Annuity Model (40%/60%).",
      mcqPrompt: "Solve 5 MCQs on infrastructure financing, InvITs/REITs & PPP.",
      revisionPrompt: "Quick check of Polity Finance Commission (Art. 280) vs GST Council (Art. 279A).",
    },
    {
      subjectId: "economy",
      focusTitle: "Growth, Inequality & Inclusive Indicators",
      readingTitle: "Applied Economy: Gini Coefficient, Lorenz Curve, Phillips Curve & Kuznets",
      lectureRef: CHANNELS.economy,
      notesGuide: "Sketch 4 mini curves (Lorenz, Laffer, Phillips, Environmental Kuznets) on 1 single page!",
      mcqPrompt: "Solve 5 MCQs on economic curves & indices.",
      revisionPrompt: "Recall key Class 12 Macroeconomics formulas before tomorrow's test.",
    },

    // Day 120: Month 4 Grand Economy Test
    {
      subjectId: "economy",
      focusTitle: "Month 4 Economy Wrap-Up & Assessment",
      readingTitle: "Final Revision: leec1 Chapters 2, 3, 5 & 6 + Applied Economy Curves",
      ncertRefs: [chRef("ncert_eco_12_macro", 2), chRef("ncert_eco_12_macro", 3), chRef("ncert_eco_12_macro", 5)],
      lectureRef: CHANNELS.economy,
      notesGuide: "Build a 1-page Economy cheat sheet (GDP, M0–M3, Repo/CRR/SLR, Deficits, BoP, Curves).",
      mcqPrompt: "Take a timed Economy MCQ test in Tests (/mcq).",
      revisionPrompt: "Log weak formulas into Revision List.",
      splits: [45, 30, 25, 20],
    }
  );

  // =========================================================================
  // MONTH 5: ENVIRONMENT, SCIENCE & ART & CULTURE (Days 121–150 · 21 Apr – 20 May 2027)
  // =========================================================================
  // Days 121–128: Art & Culture — Class 11 kefa1 (ALL 8 chapters, 1/day!)
  days.push(
    ncertDay("history", "ncert_art_11", [1], "Note Bhimbetka, Lakhudiyar, themes/pigments of Upper Palaeolithic vs Mesolithic vs Chalcolithic rock art.", CHANNELS.art),
    ncertDay("history", "ncert_art_11", [2], "List Dancing Girl (bronze), Priest-King (steatite), Unicorn/Pashupati seals, Mother Goddess & bead-making.", CHANNELS.art),
    ncertDay("history", "ncert_art_11", [3], "Compare Ashokan pillar vs Persian pillar, Lion Capital symbolism, Barabar caves, Yaksha/Yakshini & Sanchi.", CHANNELS.art),
    ncertDay("history", "ncert_art_11", [4], "Build a 3-column table: Gandhara vs Mathura vs Amaravati schools + Ajanta/Bharhut/Karle rock-cut caves.", CHANNELS.history),
    ncertDay("history", "ncert_art_11", [5], "Note mural techniques (fresco/tempera), Ajanta, Ellora, Bagh, Badami, Sittanavasal & Lepakshi.", CHANNELS.art),
    ncertDay("history", "ncert_art_11", [6], "Draw Nagara vs Dravida vs Vesara templates (Garbhagriha, Shikhara, Amalaka, Vimana, Gopuram, Mandapa).", CHANNELS.art),
    ncertDay("history", "ncert_art_11", [7], "Note Lost-Wax (Cire Perdue) bronze technique, Chola Nataraja symbolism & Pala/Hoystala bronzes.", CHANNELS.art),
    ncertDay("history", "ncert_art_11", [8], "Note Indo-Islamic features: arches/domes, arabesque, calligraphy, Pietra Dura, Charbagh & regional styles.", CHANNELS.art),

    // Days 129–132: Environment — Class 12 Biology Ecology Unit (portalOnly = verified book URL)
    ncertDay("environment", "ncert_bio_12_eco", [1], "Define habitat vs niche, eurythermal/stenothermal, Bergmann/Allen rules & 6 interactions (mutualism to amensalism).", CHANNELS.environment, { portalOnly: true }),
    ncertDay("environment", "ncert_bio_12_eco", [2], "Draw 3 ecological pyramids (Energy ALWAYS upright!), 10% law, decomposition steps & C/P cycles.", CHANNELS.environment, { portalOnly: true }),
    ncertDay("environment", "ncert_bio_12_eco", [3], "Compare in-situ vs ex-situ conservation, India's 4 biodiversity hotspots, latitudinal gradient & sacred groves.", CHANNELS.scitech, { portalOnly: true }),
    ncertDay("environment", "ncert_bio_12_eco", [4], "Note eutrophication, biomagnification, BOD/DO, catalytic converters, electrostatic precipitator & ozone.", CHANNELS.environment, { portalOnly: true }),

    // Days 133–138: Applied Environment, Laws & Treaties
    {
      subjectId: "environment",
      focusTitle: "Wetlands, Mangroves, Coral Reefs & Ramsar Sites",
      readingTitle: "Environment Core: Ramsar Convention (1971), Montreux Record & Blue Carbon",
      lectureRef: CHANNELS.environment,
      notesGuide: "List Montreux Record sites in India (Keoladeo, Loktak), coral bleaching causes & Sundarbans/Pichavaram mangroves.",
      mcqPrompt: "Solve 5 Environment MCQs on ecosystems, wetlands & coral reefs.",
      revisionPrompt: "Recall energy pyramid rule & in-situ vs ex-situ examples.",
    },
    {
      subjectId: "environment",
      focusTitle: "Protected Area Network in India",
      readingTitle: "Environment Core: National Park vs Wildlife Sanctuary vs Biosphere Reserve vs Community Reserve",
      lectureRef: CHANNELS.environment,
      notesGuide: "Make a comparison table covering boundary rules, human activity, legal Act & UNESCO MAB status.",
      mcqPrompt: "Solve 5 MCQs on protected areas, tiger reserves & wildlife corridors.",
      revisionPrompt: "Recall India's 4 biodiversity hotspots (Himalaya, Indo-Burma, Western Ghats, Sundaland).",
    },
    {
      subjectId: "environment",
      focusTitle: "Indian Environmental Legislation",
      readingTitle: "Environment Core: WPA 1972, EPA 1986, FCA 1980, FRA 2006, BDA 2002 & NGT 2010",
      lectureRef: CHANNELS.environment,
      notesGuide: "Note parent ministry, key Schedules/authorities (NTCA, NBWL, CPCB, NBA, NGT) & EIA steps.",
      mcqPrompt: "Solve 5 Environment Law MCQs (WPA 1972 / EPA 1986 / NGT 2010).",
      revisionPrompt: "Recall yesterday's National Park vs Biosphere Reserve distinction.",
    },
    {
      subjectId: "environment",
      focusTitle: "Climate Change: UNFCCC, Paris & COP",
      readingTitle: "Environment Core: Kyoto, Paris (NDCs/1.5°C), CBDR, Loss & Damage & India's Panchamrit",
      lectureRef: CHANNELS.scitech,
      notesGuide: "Write India's 5 Panchamrit pledges (500 GW, 50% RE, 1B tonne cut, 45% intensity, 2070 Net Zero).",
      mcqPrompt: "Solve 5 MCQs on UNFCCC, Kyoto, Paris Agreement & GHGs.",
      revisionPrompt: "Recall Environment Acts timeline (1972 → 1974 → 1980 → 1981 → 1986 → 2002 → 2006 → 2010).",
    },
    {
      subjectId: "environment",
      focusTitle: "Biodiversity & Hazardous Waste Treaties",
      readingTitle: "Environment Core: CBD (Nagoya/Cartagena/Kunming-Montreal), CITES, CMS, Basel, Rotterdam & Stockholm",
      lectureRef: CHANNELS.environment,
      notesGuide: "Write 1-line hook per treaty: WHAT it regulates + India ratification + binding status.",
      mcqPrompt: "Solve 5 MCQs on CITES, CBD, Montreal/Kigali & Basel/Stockholm.",
      revisionPrompt: "Recall India's Panchamrit targets.",
    },
    {
      subjectId: "environment",
      focusTitle: "Air Quality, Waste Rules & Carbon Markets",
      readingTitle: "Environment Core: AQI 8 Pollutants, PM2.5 vs PM10, E-Waste, Plastic & Green Credits",
      lectureRef: CHANNELS.environment,
      notesGuide: "List the 8 AQI pollutants (notice CO2 is NOT in AQI!), 4 plastic categories & EPR principle.",
      mcqPrompt: "Solve 5 MCQs on air pollution, AQI & climate mitigation tech.",
      revisionPrompt: "Recall Montreal (CFCs/ozone) vs Kigali (HFCs/warming).",
    },

    // Days 139–146: Science & Technology
    {
      subjectId: "scitech",
      focusTitle: "Space Tech: Orbits & ISRO Launchers",
      readingTitle: "Sci-Tech Core: LEO/MEO/GEO/SSO, Lagrange Points, PSLV, GSLV & LVM3",
      lectureRef: CHANNELS.isro,
      notesGuide: "Table: Orbit altitude (~400 km, ~20,200 km, ~35,786 km) + solid/liquid/cryogenic stages of PSLV/GSLV/LVM3.",
      mcqPrompt: "Solve 5 Sci-Tech MCQs on orbits, ISRO missions & NavIC.",
      revisionPrompt: "Revise Environment treaty 1-liners (10 min).",
    },
    {
      subjectId: "scitech",
      focusTitle: "Biotechnology & Gene Editing",
      readingTitle: "Sci-Tech Core: DNA vs RNA, CRISPR-Cas9, GM Crops, Stem Cells & Bioremediation",
      lectureRef: CHANNELS.scitech,
      notesGuide: "Draw CRISPR flow (gRNA finds target → Cas9 cuts DNA) + note Bt Cotton, DMH-11 & Golden Rice.",
      mcqPrompt: "Solve 5 MCQs on CRISPR, DNA/RNA & biotech applications.",
      revisionPrompt: "Recall geostationary altitude & PSLV vs GSLV.",
    },
    {
      subjectId: "scitech",
      focusTitle: "Public Health, Vaccines & AMR",
      readingTitle: "Sci-Tech Core: mRNA vs Vector vs Inactivated Vaccines, Bacteria vs Virus & AMR",
      lectureRef: CHANNELS.scitech,
      notesGuide: "Note viral/bacterial/protozoan disease matrix, One Health approach & causes of antimicrobial resistance.",
      mcqPrompt: "Solve 5 MCQs on vaccines, immunity & public health.",
      revisionPrompt: "Recall CRISPR-Cas9 roles.",
    },
    {
      subjectId: "scitech",
      focusTitle: "AI, Quantum, 5G/6G, Blockchain & DPI",
      readingTitle: "Sci-Tech Core: ML/LLMs, Qubits, Superposition, Web3, IoT & India Stack",
      lectureRef: CHANNELS.scitech,
      notesGuide: "Write 2-line simple definitions + 1 India use-case each for AI, Quantum, Blockchain, RFID/NFC & Li-Fi.",
      mcqPrompt: "Solve 5 MCQs on emerging digital technologies.",
      revisionPrompt: "Recall vaccine platforms & One Health.",
    },
    {
      subjectId: "scitech",
      focusTitle: "Nuclear 3-Stage & Renewable Energy",
      readingTitle: "Sci-Tech Core: Homi Bhabha's 3-Stage Programme, Green Hydrogen & Batteries",
      lectureRef: CHANNELS.isro,
      notesGuide: "Draw Stage I (Nat. U → Pu) → Stage II (FBR) → Stage III (Thorium-232 → U-233) + Grey/Blue/Green H2.",
      mcqPrompt: "Solve 5 MCQs on nuclear energy, hydrogen & solar/Li-ion.",
      revisionPrompt: "Recall AI/Quantum/Blockchain key terms.",
    },
    {
      subjectId: "scitech",
      focusTitle: "Defence Tech, Missiles & Drones",
      readingTitle: "Sci-Tech Core: IGMDP (PATNA), Ballistic vs Cruise, Submarines & S-400/RADAR",
      lectureRef: CHANNELS.isro,
      notesGuide: "Compare Ballistic (parabolic, high alt) vs Cruise (low alt, BrahMos) + note Nuclear Triad.",
      mcqPrompt: "Solve 5 MCQs on Indian defence systems & space/nuclear tech.",
      revisionPrompt: "Recall India's 3-Stage nuclear fuel cycle.",
    },
    {
      subjectId: "scitech",
      focusTitle: "Intellectual Property Rights (IPR)",
      readingTitle: "Sci-Tech Core: Patents (20y), GI Tags (10y), Copyrights, Trademarks & TRIPS",
      lectureRef: CHANNELS.scitech,
      notesGuide: "Build a validity table + note Sec 3(d) anti-evergreening & Compulsory Licensing.",
      mcqPrompt: "Solve 5 MCQs on IPR validity periods & GI Tags.",
      revisionPrompt: "Recall BrahMos/Ballistic vs Cruise differences.",
    },
    {
      subjectId: "scitech",
      focusTitle: "Cyber Security & CERT-In",
      readingTitle: "Internal Security: CERT-In, NCIIPC, Ransomware, Phishing, Deepfakes & DPDP Act",
      lectureRef: CHANNELS.scitech,
      notesGuide: "List nodal agency roles (CERT-In under MeitY, NCIIPC, I4C) + 5 cyber threat definitions.",
      mcqPrompt: "Solve 5 MCQs on cyber security & CERT-In.",
      revisionPrompt: "Recall Patent (20y) vs GI (10y renewable) vs Copyright.",
    },

    // Days 147–149: Disaster Management & Internal Security
    ncertDay("environment", "ncert_geo_11_india", [7], "Note NDMA 3-tier structure (PM/CM/DM), NDRF, Sendai 4 priorities & urban flood mitigation.", CHANNELS.environment, {
      customFocus: "Disaster Management & Sendai Framework",
      customTitle: "Class 11 Geo Ch. 7 + NDMA, NDRF & Sendai Framework",
    }),
    {
      subjectId: "scitech",
      focusTitle: "Border Management & Coastal Security",
      readingTitle: "Internal Security: BSF, ITBP, SSB, Assam Rifles, CISF & Coastal Radar",
      lectureRef: CHANNELS.maps,
      notesGuide: "List which force guards which border + key challenges (smart fencing, drug corridors, EEZ).",
      mcqPrompt: "Practice 5 MCQs mixing Geography borders with Security agencies.",
      revisionPrompt: "Recall NDMA heads at National, State & District levels.",
    },
    {
      subjectId: "scitech",
      focusTitle: "LWE, Money Laundering & FATF",
      readingTitle: "Internal Security: PMLA, FIU-IND, FATF Grey/Black List & SAMADHAN Approach",
      lectureRef: CHANNELS.economy_gov,
      notesGuide: "Note placement → layering → integration stages of money laundering + security + development duality.",
      mcqPrompt: "Practice 5 mixed Internal Security & Sci-Tech MCQs.",
      revisionPrompt: "Review Month 5 Art & Culture (kefa1) highlights briefly.",
    },

    // Day 150: Month 5 Integrated Test
    {
      subjectId: "general",
      focusTitle: "Month 5 Integrated Assessment (Env, Sci & Art)",
      readingTitle: "Consolidate kefa1, lebo1 Ecology, Treaties & Sci-Tech One-Pagers",
      ncertRefs: [chRef("ncert_art_11", 6), chRef("ncert_bio_12_eco", 3, true)],
      lectureRef: CHANNELS.strategy,
      notesGuide: "Merge your top 10 recurring mistakes from Month 5 onto 1 revision sheet.",
      mcqPrompt: "Take a timed mixed test on Environment + Sci-Tech + History/Art in Tests (/mcq).",
      revisionPrompt: "Update Revision List & prepare for Month 6 (Revision, CSAT, PYQs & Mocks).",
      splits: [45, 30, 25, 20],
    }
  );

  // =========================================================================
  // MONTH 6: REVISION, CSAT, PYQs & MOCK TESTS (Days 151–180 · 21 May – 19 Jun 2027)
  // =========================================================================
  const month6Plan: RawDaySpec[] = [
    {
      subjectId: "history",
      focusTitle: "Revision: Ancient India + CSAT Reading Comp",
      readingTitle: "Rapid Revision: Class 12 Themes Part I & Harappa/Maurya/Gupta Notes",
      ncertRefs: [chRef("ncert_hist_12_1", 1), chRef("ncert_hist_12_1", 4)],
      lectureRef: CHANNELS.strategy,
      notesGuide: "Solve 3 CSAT Reading Comprehension passages; note inference vs assumption trap words.",
      mcqPrompt: "Solve 10 Ancient History + Art PYQs/MCQs.",
      revisionPrompt: "Check Buddhism/Jainism councils & Ashokan edicts.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "history",
      focusTitle: "Revision: Art & Architecture + CSAT Number System",
      readingTitle: "Rapid Revision: Class 11 Indian Art (kefa1) Ch. 3, 4, 6 & 7",
      ncertRefs: [chRef("ncert_art_11", 4), chRef("ncert_art_11", 6)],
      lectureRef: CHANNELS.art,
      notesGuide: "Write divisibility rules, unit-digit cycles & remainder shortcuts from 10 CSAT Number System problems.",
      mcqPrompt: "Solve 10 Art & Culture PYQs/MCQs.",
      revisionPrompt: "Compare Gandhara vs Mathura vs Amaravati & Nagara vs Dravida.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "history",
      focusTitle: "Revision: Medieval India + CSAT Percentages",
      readingTitle: "Rapid Revision: Class 12 Themes Part II (Travellers, Bhakti, Vijayanagara)",
      ncertRefs: [chRef("ncert_hist_12_2", 2), chRef("ncert_hist_12_2", 3)],
      lectureRef: CHANNELS.history,
      notesGuide: "Write fraction-to-percentage table (1/2 to 1/12) + solve 8 percentage/profit-loss questions.",
      mcqPrompt: "Solve 10 Medieval History MCQs.",
      revisionPrompt: "Recall travellers chronology (Faxian → Xuanzang → Al-Biruni → Ibn Battuta → Bernier).",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "history",
      focusTitle: "Revision: Modern India + CSAT Ratios & Averages",
      readingTitle: "Rapid Revision: Class 12 Themes Part III & Our Pasts III (1857–1947)",
      ncertRefs: [chRef("ncert_hist_12_3", 3), chRef("ncert_hist_8", 9)],
      lectureRef: CHANNELS.history,
      notesGuide: "Solve 8 Ratio/Proportion & Weighted Average problems; note shortcut steps.",
      mcqPrompt: "Solve 10 Modern History PYQs/MCQs.",
      revisionPrompt: "Recall Acts 1909, 1919, 1935, Cripps & Cabinet Mission order.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "geography",
      focusTitle: "Revision: Physical Geography + CSAT Permutations",
      readingTitle: "Rapid Revision: Class 11 Physical Geo (kegy2) Atmosphere & Oceans",
      ncertRefs: [chRef("ncert_geo_11_phys", 10), chRef("ncert_geo_11_phys", 14)],
      lectureRef: CHANNELS.geography,
      notesGuide: "Note nPr/nCr formulas & solve 6 basic counting/probability problems.",
      mcqPrompt: "Solve 10 Physical Geography MCQs.",
      revisionPrompt: "Sketch major warm & cold currents without peeking.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "geography",
      focusTitle: "Revision: Indian Geography + CSAT Data Interpretation",
      readingTitle: "Rapid Revision: Class 11 India Physical (kegy1) Rivers, Monsoon & Soils",
      ncertRefs: [chRef("ncert_geo_11_india", 3), chRef("ncert_geo_11_india", 4)],
      lectureRef: CHANNELS.maps,
      notesGuide: "Solve 2 CSAT DI table/bar-chart sets carefully without a calculator.",
      mcqPrompt: "Solve 10 Indian Geography + Map MCQs.",
      revisionPrompt: "Recall west-flowing rivers & El Nino/IOD monsoon impact.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Sectional Mock #1 (History + Art + Geography)",
      readingTitle: "Warm-up Flash Review: History & Geography Mistake Sheet",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Log every wrong guess: mark whether Knowledge Gap, Misread Question, or Elimination Error.",
      mcqPrompt: "Take a timed 20-question Mixed History + Geo Mock in Tests (/mcq).",
      revisionPrompt: "Update Revision List with top 3 missed facts.",
      slot3Type: "mock",
      splits: [30, 30, 40, 20],
    },
    {
      subjectId: "polity",
      focusTitle: "Revision: Rights, DPSP & Preamble + CSAT Syllogisms",
      readingTitle: "Rapid Revision: Class 11 keps2 Ch. 1, 2 & 10",
      ncertRefs: [chRef("ncert_pol_11_const", 2), chRef("ncert_pol_11_const", 10)],
      lectureRef: CHANNELS.polity_gs2,
      notesGuide: "Practice 8 Syllogism questions using Venn diagrams; note 'some not' edge cases.",
      mcqPrompt: "Solve 10 Polity Rights/DPSP MCQs.",
      revisionPrompt: "Recite citizen-only Articles (15, 16, 19, 29, 30) & 5 Writs.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "polity",
      focusTitle: "Revision: Executive & Parliament + CSAT RC Inference",
      readingTitle: "Rapid Revision: Class 11 keps2 Ch. 4 & 5",
      ncertRefs: [chRef("ncert_pol_11_const", 4), chRef("ncert_pol_11_const", 5)],
      lectureRef: CHANNELS.polity,
      notesGuide: "Solve 4 CSAT RC passages focusing solely on 'author's main message' questions.",
      mcqPrompt: "Solve 10 Parliament & President MCQs.",
      revisionPrompt: "Review Money vs Financial Bill & Joint Sitting rules.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "polity",
      focusTitle: "Revision: Judiciary, Federalism & PRI + Seating Puzzles",
      readingTitle: "Rapid Revision: Class 11 keps2 Ch. 6, 7 & 8",
      ncertRefs: [chRef("ncert_pol_11_const", 6), chRef("ncert_pol_11_const", 7), chRef("ncert_pol_11_const", 8)],
      lectureRef: CHANNELS.polity_gs2,
      notesGuide: "Practice 6 Direction Sense, Blood Relations & Circular Seating puzzles.",
      mcqPrompt: "Solve 10 Federalism, Judiciary & 73rd/74th Amendment MCQs.",
      revisionPrompt: "Check Articles 263, 280, 324, 352, 356, 360, 368.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "polity",
      focusTitle: "Revision: Constitutional Bodies + CSAT Series/Coding",
      readingTitle: "Rapid Revision: Constitutional vs Statutory Bodies Matrix",
      lectureRef: CHANNELS.polity_gs2,
      notesGuide: "Solve 10 Number Series, Letter Series & Coding-Decoding drills.",
      mcqPrompt: "Solve 10 Bodies & Amendments MCQs.",
      revisionPrompt: "Recall Kesavananda Bharati, Bommai & Puttaswamy holdings.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "economy",
      focusTitle: "Revision: GDP, Inflation & Banking + CSAT Clocks/Calendars",
      readingTitle: "Rapid Revision: Class 12 Macroeconomics (leec1) Ch. 2 & 3",
      ncertRefs: [chRef("ncert_eco_12_macro", 2), chRef("ncert_eco_12_macro", 3)],
      lectureRef: CHANNELS.economy,
      notesGuide: "Note leap-year & clock-angle formulas + solve 6 CSAT Clock/Calendar questions.",
      mcqPrompt: "Solve 10 Money, Banking & Inflation MCQs.",
      revisionPrompt: "Recall Repo/CRR/SLR liquidity direction & M0–M3.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "economy",
      focusTitle: "Revision: Budget, Fiscal & BoP + CSAT Data Sufficiency",
      readingTitle: "Rapid Revision: Class 12 Macroeconomics (leec1) Ch. 5 & 6",
      ncertRefs: [chRef("ncert_eco_12_macro", 5), chRef("ncert_eco_12_macro", 6)],
      lectureRef: CHANNELS.economy,
      notesGuide: "Practice 6 Data Sufficiency problems (avoid solving fully — test sufficiency only!).",
      mcqPrompt: "Solve 10 Budget, Deficit & BoP MCQs.",
      revisionPrompt: "Recall FDI/FPI, NEER/REER & bond price–yield inverse link.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Sectional Mock #2 (Polity + Economy)",
      readingTitle: "Warm-up Flash Review: Articles & Macro Formulas",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Write top 5 learnings from Polity + Economy mock mistakes in your error notebook.",
      mcqPrompt: "Take a timed 20-question Polity + Economy Mock in Tests (/mcq).",
      revisionPrompt: "Recheck any confused pair (e.g., Fiscal vs Primary Deficit).",
      slot3Type: "mock",
      splits: [30, 30, 40, 20],
    },
    {
      subjectId: "environment",
      focusTitle: "Revision: Ecology & Protected Areas + CSAT RC",
      readingTitle: "Rapid Revision: Biology Ecology (lebo1) & Protected Areas Table",
      ncertRefs: [chRef("ncert_bio_12_eco", 2, true), chRef("ncert_bio_12_eco", 3, true)],
      lectureRef: CHANNELS.environment,
      notesGuide: "Practice 4 CSAT RC passages & note extreme statements ('only', 'never', 'must').",
      mcqPrompt: "Solve 10 Environment Ecology & Conservation MCQs.",
      revisionPrompt: "Recall 4 India hotspots & Montreux Record sites.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "environment",
      focusTitle: "Revision: Acts & Global Treaties + CSAT Time/Speed",
      readingTitle: "Rapid Revision: WPA/EPA/NGT & UNFCCC/CBD/CITES/Ramsar Matrix",
      lectureRef: CHANNELS.environment,
      notesGuide: "Write Speed/Distance/Time & Time-and-Work formulas + solve 6 problems.",
      mcqPrompt: "Solve 10 Environment Treaties & Laws MCQs.",
      revisionPrompt: "Check 8 AQI pollutants & Montreal vs Kigali.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "scitech",
      focusTitle: "Revision: Space, Biotech & AI + CSAT Algebra",
      readingTitle: "Rapid Revision: ISRO Launchers, CRISPR, Vaccines & Quantum",
      lectureRef: CHANNELS.scitech,
      notesGuide: "Solve 6 linear/age word problems & note algebraic setup tips.",
      mcqPrompt: "Solve 10 Sci-Tech MCQs.",
      revisionPrompt: "Recall orbits, 3-stage nuclear fuels & IPR validity years.",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "general",
      focusTitle: "CSAT Timed Mini-Mock #1",
      readingTitle: "Quick Formula Sheet Scan (Numbers, Ratios, Syllogisms)",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Track exact time split between Comprehension vs Quant; mark questions to skip early.",
      mcqPrompt: "Attempt 25 mixed CSAT questions under 50-minute pace.",
      revisionPrompt: "Review only wrong CSAT solutions carefully.",
      slot3Type: "csat",
      splits: [25, 25, 50, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Official UPSC PYQ Paper A (GS Paper I)",
      readingTitle: "Open Official Previous Year Paper via upsc.gov.in",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Classify 30 PYQs by source: NCERT / Standard Book / Current Affairs / Common Sense.",
      mcqPrompt: "Attempt first 25 PYQ-style questions (72s/question pace).",
      revisionPrompt: "Highlight 5 recurring themes UPSC loves asking.",
      slot3Type: "pyq",
      splits: [30, 30, 40, 20],
    },
    {
      subjectId: "general",
      focusTitle: "PYQ Paper A Deep Analysis",
      readingTitle: "Analyze Every Wrong & Guessed Option from Yesterday",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Write 10 one-line UPSC facts extracted strictly from yesterday's PYQ explanations.",
      mcqPrompt: "Re-test yourself on 5 topics missed in PYQ Paper A.",
      revisionPrompt: "Check 5 oldest cards in your Revision List.",
      slot3Type: "pyq",
      splits: [45, 30, 25, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Official UPSC PYQ Paper B (CSAT Paper II)",
      readingTitle: "Open Official CSAT Paper via upsc.gov.in",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Record accuracy separately: RC % vs Quant % vs Reasoning % (qualifying target 33%, aim 50%+).",
      mcqPrompt: "Solve 20 official CSAT PYQs under timed discipline.",
      revisionPrompt: "Note top 3 math/logic topics needing quick revision.",
      slot3Type: "csat",
      splits: [20, 30, 50, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Weak-Area Repair Day 1 (Lowest Progress Subject)",
      readingTitle: "Check Progress (/analytics) & Re-read Lowest-Scoring Subject Notes",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Simplify the 3 hardest concepts of your weakest subject into plain Hindi/English bullets.",
      mcqPrompt: "Solve 10 targeted MCQs on your weakest subject in Tests (/mcq).",
      revisionPrompt: "Add remaining shaky topics to Revision List.",
      splits: [50, 30, 20, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Weak-Area Repair Day 2 (2nd Lowest Subject)",
      readingTitle: "Re-read High-Priority NCERT Chapters of 2nd Weakest Subject",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Draw 1 clean mind-map connecting static facts + current news for that subject.",
      mcqPrompt: "Solve 10 targeted MCQs on that subject.",
      revisionPrompt: "Review yesterday's weak-area summary.",
      splits: [50, 30, 20, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Full-Length GS Mock Test #1",
      readingTitle: "Calm 15-Minute Pre-Mock Warm-Up (No New Material)",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Note Round 1 (sure) vs Round 2 (50-50) vs Skip counts & negative mark loss.",
      mcqPrompt: "Take a full 30-question timed Mixed 6-GS Mock in Tests (/mcq).",
      revisionPrompt: "Log total score, accuracy & biggest mistake pattern.",
      slot3Type: "mock",
      splits: [15, 25, 60, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Mock #1 Post-Mortem & Error Repair",
      readingTitle: "Review All Incorrect & Skipped Questions from Mock #1",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Write crisp 2-line corrective notes for every single incorrect answer.",
      mcqPrompt: "Add 2 custom MCQs of your own on concepts you got wrong.",
      revisionPrompt: "Revise History & Geography one-pagers (20 min).",
      splits: [45, 35, 20, 20],
    },
    {
      subjectId: "general",
      focusTitle: "CSAT Qualifying Confidence Mock #2",
      readingTitle: "Quick Formula Scan (Percentages, Ratios, Syllogisms, Clocks)",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Record final time buffer & confirm your winning RC-first vs Quant-first order.",
      mcqPrompt: "Attempt 25 timed CSAT questions.",
      revisionPrompt: "Review tricky comprehension inference traps.",
      slot3Type: "csat",
      splits: [20, 25, 55, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Rapid One-Pager Blitz: History, Art & Geography",
      readingTitle: "Revise All Month 1, Month 2 & Art (kefa1) One-Page Sheets",
      ncertRefs: [chRef("ncert_hist_12_3", 3), chRef("ncert_geo_11_india", 4), chRef("ncert_art_11", 6)],
      lectureRef: CHANNELS.maps,
      notesGuide: "Highlight ONLY the dates, sites, rivers, and temple terms you still hesitate on.",
      mcqPrompt: "Solve 10 mixed History + Geo + Art MCQs.",
      revisionPrompt: "Check off confident topics; flag shaky ones.",
      splits: [50, 30, 20, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Rapid One-Pager Blitz: Polity, Economy, Env & Sci",
      readingTitle: "Revise All Month 3, Month 4 & Month 5 One-Page Sheets",
      ncertRefs: [chRef("ncert_pol_11_const", 2), chRef("ncert_eco_12_macro", 3), chRef("ncert_bio_12_eco", 3, true)],
      lectureRef: CHANNELS.polity,
      notesGuide: "Highlight remaining tricky Articles, Formulas, Treaties & ISRO/Biotech terms.",
      mcqPrompt: "Solve 10 mixed Polity + Economy + Env + Sci MCQs.",
      revisionPrompt: "Flush remaining overdue items in Revision List.",
      splits: [50, 30, 20, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Capstone GS Mock Test #2 (Final Benchmark)",
      readingTitle: "Calm 15-Minute Focus Setup & Exam Strategy Check",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Compare Mock #2 score & accuracy against Mock #1; celebrate clear improvement!",
      mcqPrompt: "Take your Capstone 30-question timed Mixed 6-GS Mock in Tests (/mcq).",
      revisionPrompt: "Review weak areas calmly before Day 180 graduation.",
      slot3Type: "mock",
      splits: [15, 25, 60, 20],
    },
    {
      subjectId: "general",
      focusTitle: "Day 180 — Foundation Complete & Phase 2 Blueprint",
      readingTitle: "Audit 180-Day Progress (/analytics), Streaks & NCERT Completion",
      lectureRef: CHANNELS.strategy,
      notesGuide: "Write your Phase 2 plan (Laxmikanth, Spectrum, Optional selection, Newspaper & Mains Answer Writing).",
      mcqPrompt: "Reflect on top 3 exam strengths + top 3 areas to sharpen next.",
      revisionPrompt: "Export a verified full JSON Backup in Settings & Backup (/settings).",
      splits: [40, 40, 20, 20],
    },
  ];
  days.push(...month6Plan);

  if (days.length !== TOTAL_CURRICULUM_DAYS) {
    throw new Error(`Curriculum must contain exactly ${TOTAL_CURRICULUM_DAYS} days, got ${days.length}`);
  }
  return days;
}

function buildAllDaysAndWeeks(): { days: CurriculumDay[]; weeks: CurriculumWeek[] } {
  const specs = build180Specs();
  const days: CurriculumDay[] = specs.map((spec, idx) => {
    const dayNumber = idx + 1;
    const weekNumber = Math.floor(idx / 7) + 1;
    const month = Math.floor(idx / 30) + 1; // 30 days × 6 months = 180 days!
    const date = addDays(FOUNDATION_START_DATE, idx);
    const [m1, m2, m3, m4] = spec.splits ?? [50, 30, 20, 20];
    if (m1 + m2 + m3 + m4 !== DAILY_TARGET_MINUTES) {
      throw new Error(`Day ${dayNumber} splits (${m1}+${m2}+${m3}+${m4}) != ${DAILY_TARGET_MINUTES}`);
    }

    const tasks: CurriculumTask[] = [
      {
        id: `cur_d${String(dayNumber).padStart(3, "0")}_t1`,
        title: spec.readingTitle,
        subjectId: spec.subjectId,
        minutes: m1,
        taskType: spec.slot1Type ?? "reading",
        ncertRefs: spec.ncertRefs,
        lectureRef: spec.lectureRef,
        description: `Read topic and watch verified free lecture (${spec.lectureRef.channelName}).`,
      },
      {
        id: `cur_d${String(dayNumber).padStart(3, "0")}_t2`,
        title: `Notes: ${spec.focusTitle}`,
        subjectId: spec.subjectId,
        minutes: m2,
        taskType: "notes",
        notesGuide: spec.notesGuide,
        description: spec.notesGuide,
      },
      {
        id: `cur_d${String(dayNumber).padStart(3, "0")}_t3`,
        title: `Daily Practice: ${spec.mcqPrompt}`,
        subjectId: spec.subjectId,
        minutes: m3,
        taskType: spec.slot3Type ?? "practice",
        description: spec.mcqPrompt,
      },
      {
        id: `cur_d${String(dayNumber).padStart(3, "0")}_t4`,
        title: `Daily Revision: ${spec.revisionPrompt}`,
        subjectId: spec.subjectId,
        minutes: m4,
        taskType: "revision",
        description: spec.revisionPrompt,
      },
    ];

    return {
      dayNumber,
      weekNumber,
      month,
      dayOfWeek: (idx % 7) + 1,
      date,
      phaseLabel: `Month ${month} · ${MONTH_SEQUENCE[month].shortTitle}`,
      focusTitle: spec.focusTitle,
      primarySubject: spec.subjectId,
      notesPrompt: spec.notesGuide,
      totalMinutes: DAILY_TARGET_MINUTES,
      tasks,
    };
  });

  // Group into 26 clean weeks (W1–W25 = 7 days each, W26 = final 5 capstone days)
  const weeks: CurriculumWeek[] = [];
  for (let w = 1; w <= TOTAL_CURRICULUM_WEEKS; w++) {
    const weekDays = days.filter((d) => d.weekNumber === w);
    const first = weekDays[0];
    const last = weekDays[weekDays.length - 1];
    const month = first.month;
    const monthMeta = MONTH_SEQUENCE[month];
    weeks.push({
      weekNumber: w,
      month,
      startDate: first.date,
      endDate: last.date,
      theme: `${monthMeta.shortTitle} — Days ${first.dayNumber}–${last.dayNumber}`,
      subjectLabel: monthMeta.subjectLabel,
      primarySubject: first.primarySubject,
      summary: `${weekDays.length} days × 120 min (${first.focusTitle} → ${last.focusTitle}).`,
      days: weekDays,
    });
  }

  return { days, weeks };
}

const built = buildAllDaysAndWeeks();
export const CURRICULUM_DAYS: CurriculumDay[] = built.days;
export const CURRICULUM_WEEKS: CurriculumWeek[] = built.weeks;

export function getCurriculumDayByDate(dateStr: string, startDate = FOUNDATION_START_DATE): CurriculumDay | null {
  const offset = diffDays(startDate, dateStr);
  if (offset < 0 || offset >= TOTAL_CURRICULUM_DAYS) return null;
  return CURRICULUM_DAYS[offset] ?? null;
}

export function getCurriculumDayByNumber(dayNumber: number): CurriculumDay | null {
  if (dayNumber < 1 || dayNumber > TOTAL_CURRICULUM_DAYS) return null;
  return CURRICULUM_DAYS[dayNumber - 1] ?? null;
}

export function getCurriculumWeekByDate(dateStr: string, startDate = FOUNDATION_START_DATE): CurriculumWeek | null {
  const day = getCurriculumDayByDate(dateStr, startDate);
  if (!day) return null;
  return CURRICULUM_WEEKS[day.weekNumber - 1] ?? null;
}

export function resolveActiveCurriculumDay(
  dateStr: string,
  startDate = FOUNDATION_START_DATE
): { day: CurriculumDay; mode: "active" | "pre_foundation" | "post_foundation"; daysUntilStart: number } {
  const offset = diffDays(startDate, dateStr);
  if (offset < 0) {
    return {
      day: { ...CURRICULUM_DAYS[0], date: startDate },
      mode: "pre_foundation",
      daysUntilStart: Math.abs(offset),
    };
  }
  if (offset >= TOTAL_CURRICULUM_DAYS) {
    const lastIdx = TOTAL_CURRICULUM_DAYS - 1;
    return {
      day: { ...CURRICULUM_DAYS[lastIdx], date: addDays(startDate, lastIdx) },
      mode: "post_foundation",
      daysUntilStart: 0,
    };
  }
  return {
    day: { ...CURRICULUM_DAYS[offset], date: addDays(startDate, offset) },
    mode: "active",
    daysUntilStart: 0,
  };
}

/**
 * Returns past scheduled days (< today) that have at least one unfinished task so
 * missed topics are NEVER silently skipped and the student can resume them cleanly.
 */
export function getMissedCurriculumDays(
  todayDateStr: string,
  startDate: string,
  completedTaskIds: Record<string, boolean>,
  dailyPlans: Record<string, { blocks: { curriculumTaskId?: string; completed: boolean }[] }>
): CurriculumDay[] {
  const offsetToday = diffDays(startDate, todayDateStr);
  if (offsetToday <= 0) return []; // before Day 1 or on Day 1 itself — nothing missed yet!
  const limit = Math.min(TOTAL_CURRICULUM_DAYS, offsetToday);
  const missed: CurriculumDay[] = [];
  for (let i = 0; i < limit; i++) {
    const day = CURRICULUM_DAYS[i];
    const scheduledDate = addDays(startDate, i);
    const planForDay = dailyPlans[scheduledDate];
    const isAllDone = day.tasks.every((task) => {
      if (completedTaskIds[task.id]) return true;
      const blockMatch = planForDay?.blocks.find((b) => b.curriculumTaskId === task.id);
      return Boolean(blockMatch?.completed);
    });
    if (!isAllDone) {
      missed.push({ ...day, date: scheduledDate });
    }
  }
  return missed;
}
