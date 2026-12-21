"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  Trophy,
  XCircle,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { Modal, PageHeader, SubjectBadge } from "@/components/ui";
import type { McqQuestion, SubjectId } from "@/lib/types";
import {
  SUBJECT_META,
  calculateMcqScore,
  cn,
  formatDateShort,
  formatTimer,
} from "@/lib/utils";

type Phase = "setup" | "running" | "review";

export default function McqPage() {
  const { store, recordMcqAttempt, addCustomMcq, deleteCustomMcq } = useMission();

  const [phase, setPhase] = useState<Phase>("setup");
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [mode, setMode] = useState<"practice" | "timed">("practice");
  const [questionCount, setQuestionCount] = useState(10);

  // Active test state
  const [activeIds, setActiveIds] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  // Add custom MCQ modal
  const [openAdd, setOpenAdd] = useState(false);
  const [cSubject, setCSubject] = useState<SubjectId>("polity");
  const [cTopic, setCTopic] = useState("");
  const [cQuestion, setCQuestion] = useState("");
  const [cOpts, setCOpts] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [cCorrect, setCCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [cExplanation, setCExplanation] = useState("");
  const [cSource, setCSource] = useState("");
  const [cError, setCError] = useState("");

  const bankMap = useMemo(() => {
    const map: Record<string, McqQuestion> = {};
    for (const q of store.mcqBank) map[q.id] = q;
    return map;
  }, [store.mcqBank]);

  const pool = useMemo(
    () =>
      store.mcqBank.filter(
        (q) => subjectFilter === "all" || q.subjectId === subjectFilter
      ),
    [store.mcqBank, subjectFilter]
  );

  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      if (mode === "timed") {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, mode]);

  const submitTest = () => {
    const result = calculateMcqScore(activeIds, answers, bankMap);
    recordMcqAttempt({
      date: new Date().toISOString(),
      mode,
      subjectFilter,
      totalQuestions: result.totalQuestions,
      attempted: result.attempted,
      correct: result.correct,
      incorrect: result.incorrect,
      unanswered: result.unanswered,
      score: result.score,
      maxScore: result.maxScore,
      durationSeconds: Math.max(1, elapsedSeconds),
      answers: { ...answers },
      questionIds: [...activeIds],
    });
    setPhase("review");
  };

  useEffect(() => {
    if (phase === "running" && mode === "timed" && remainingSeconds === 0 && elapsedSeconds > 0) {
      submitTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, phase, mode]);

  const startTest = () => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, Math.min(questionCount, shuffled.length));
    if (chosen.length === 0) return;
    setActiveIds(chosen.map((q) => q.id));
    setAnswers({});
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setRemainingSeconds(chosen.length * 72); // 1.2 min/question = UPSC Prelims pace (100Q in 120m)
    setPhase("running");
  };

  const currentQuestion = activeIds[currentIdx] ? bankMap[activeIds[currentIdx]] : null;
  const reviewSummary = useMemo(
    () => calculateMcqScore(activeIds, answers, bankMap),
    [activeIds, answers, bankMap]
  );

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cQuestion.trim() || cOpts.some((o) => !o.trim()) || !cExplanation.trim()) {
      setCError("Please fill the question, all 4 options, and the explanation.");
      return;
    }
    setCError("");
    addCustomMcq({
      subjectId: cSubject,
      topic: cTopic.trim() || "Custom Drill",
      difficulty: "UPSC Standard",
      question: cQuestion.trim(),
      options: [cOpts[0].trim(), cOpts[1].trim(), cOpts[2].trim(), cOpts[3].trim()],
      correctIndex: cCorrect,
      explanation: cExplanation.trim(),
      source: cSource.trim() || "Self-authored",
    });
    setCTopic("");
    setCQuestion("");
    setCOpts(["", "", "", ""]);
    setCExplanation("");
    setCSource("");
    setOpenAdd(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Prelims Simulation Engine"
        title="UPSC MCQ Tests"
        subtitle="Authentic Prelims scoring (+2.00 correct, −2/3 negative marking, 72 sec/question pace). Every test updates your analytics automatically."
        action={
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="gold-btn-ghost inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            Add Custom MCQ
          </button>
        }
      />

      {phase === "setup" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="gold-card p-6 lg:col-span-7">
              <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">Configure Test Session</h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-xs text-[#a19e96]">
                  GS Subject Pool
                  <select
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value as SubjectId | "all")}
                    className="gold-input mt-1.5 w-full px-3 py-2.5 text-sm"
                  >
                    <option value="all">All 6 GS Subjects ({store.mcqBank.length} Qs)</option>
                    {(Object.keys(SUBJECT_META) as (SubjectId | "general")[])
                      .filter((k) => k !== "general")
                      .map((sid) => {
                        const c = store.mcqBank.filter((q) => q.subjectId === sid).length;
                        return (
                          <option key={sid} value={sid}>
                            {SUBJECT_META[sid].label} ({c} Qs)
                          </option>
                        );
                      })}
                  </select>
                </label>

                <label className="block text-xs text-[#a19e96]">
                  Number of Questions
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="gold-input mt-1.5 w-full px-3 py-2.5 text-sm"
                  >
                    {[5, 10, 15, 20, 30].map((n) => (
                      <option key={n} value={n}>{n} Questions</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mt-5">
                <p className="mb-2 text-xs text-[#a19e96]">Test Mode</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode("practice")}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition",
                      mode === "practice"
                        ? "border-[#d4af37]/50 bg-[#d4af37]/15 text-[#f3d97e]"
                        : "border-white/10 bg-white/[0.02] text-[#b4b1a9]"
                    )}
                  >
                    <p className="text-sm font-semibold">Untimed Practice</p>
                    <p className="mt-0.5 text-[11px] opacity-80">Learn carefully with full review after submit</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("timed")}
                    className={cn(
                      "rounded-xl border p-3.5 text-left transition",
                      mode === "timed"
                        ? "border-[#d4af37]/50 bg-[#d4af37]/15 text-[#f3d97e]"
                        : "border-white/10 bg-white/[0.02] text-[#b4b1a9]"
                    )}
                  >
                    <p className="text-sm font-semibold">Timed Prelims Mode</p>
                    <p className="mt-0.5 text-[11px] opacity-80">72s per question · auto-submits at 00:00</p>
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
                <p className="text-xs text-[#a19e96]">
                  Available in pool: <strong className="text-[#f3d97e]">{pool.length} questions</strong> ·
                  Marking: +2 / −0.66
                </p>
                <button
                  type="button"
                  disabled={pool.length === 0}
                  onClick={startTest}
                  className="gold-btn inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm"
                >
                  <Target className="h-4 w-4" />
                  Start MCQ Test
                </button>
              </div>
            </section>

            {/* Attempt History */}
            <section className="gold-card p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">Recent Attempts</h2>
                <Trophy className="h-4 w-4 text-[#f3d97e]" />
              </div>
              {store.mcqAttempts.length === 0 ? (
                <p className="text-sm text-[#a19e96]">No tests recorded yet. Complete your first drill to track score progression.</p>
              ) : (
                <div className="space-y-2.5">
                  {store.mcqAttempts.slice(0, 6).map((att) => (
                    <div key={att.id} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#f3d97e]">
                          {att.subjectFilter === "all" ? "Mixed 6 GS" : SUBJECT_META[att.subjectFilter].short}
                        </span>
                        <span className="text-[#8f8c84]">{formatDateShort(att.date.slice(0, 10))}</span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-xs">
                        <span className="tabular-nums font-bold text-[#f4f1ea]">
                          Score: {att.score} / {att.maxScore}
                        </span>
                        <span className="text-[#a19e96]">
                          <span className="text-[#80dfaf]">{att.correct}✓</span> ·{" "}
                          <span className="text-[#f59999]">{att.incorrect}✗</span> · {att.unanswered}–
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Custom questions list if any */}
          {store.mcqBank.some((q) => q.isCustom) ? (
            <section className="gold-card p-5">
              <h3 className="mb-3 text-sm font-semibold text-[#f4f1ea]">Your Custom MCQs</h3>
              <div className="space-y-2">
                {store.mcqBank
                  .filter((q) => q.isCustom)
                  .map((q) => (
                    <div key={q.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] px-3 py-2 text-xs">
                      <div className="min-w-0 flex items-center gap-2">
                        <SubjectBadge subjectId={q.subjectId} />
                        <span className="truncate text-[#e6e3dc]">{q.question}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCustomMcq(q.id)}
                        className="text-[#7f7c75] hover:text-[#e26464]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : phase === "running" && currentQuestion ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="gold-card p-6 lg:col-span-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
              <div className="flex items-center gap-2">
                <span className="tabular-nums font-mono text-xs font-bold text-[#f3d97e]">
                  Q {currentIdx + 1} / {activeIds.length}
                </span>
                <SubjectBadge subjectId={currentQuestion.subjectId} />
                <span className="text-xs text-[#9c988f]">{currentQuestion.difficulty}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-1 font-mono text-xs font-semibold text-[#f3d97e]">
                <Clock className="h-3.5 w-3.5" />
                {formatTimer(mode === "timed" ? remainingSeconds : elapsedSeconds)}
              </div>
            </div>

            <p className="whitespace-pre-line text-base leading-relaxed text-[#f4f1ea]">
              {currentQuestion.question}
            </p>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const selected = answers[currentQuestion.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.id]: prev[currentQuestion.id] === idx ? null : idx,
                      }))
                    }
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition",
                      selected
                        ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f4f1ea]"
                        : "border-white/10 bg-white/[0.02] text-[#cfccc4] hover:border-[#d4af37]/30"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold",
                        selected
                          ? "border-[#f3d97e] bg-[#d4af37] text-black"
                          : "border-white/20 text-[#a19e96]"
                      )}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="gold-btn-ghost rounded-xl px-4 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: null }))}
                  className="rounded-xl border border-white/10 px-3 py-2 text-xs text-[#a19e96] hover:text-[#f4f1ea]"
                >
                  Clear Choice
                </button>
              </div>
              <div className="flex gap-2">
                {currentIdx < activeIds.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(activeIds.length - 1, i + 1))}
                    className="gold-btn rounded-xl px-5 py-2 text-sm"
                  >
                    Next Question
                  </button>
                ) : (
                  <button type="button" onClick={submitTest} className="gold-btn rounded-xl px-5 py-2 text-sm">
                    Submit Test
                  </button>
                )}
              </div>
            </div>
          </section>

          <aside className="gold-card p-5 lg:col-span-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#f3d97e]">
              Question Palette
            </h3>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {activeIds.map((id, i) => {
                const answered = answers[id] !== undefined && answers[id] !== null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCurrentIdx(i)}
                    className={cn(
                      "tabular-nums rounded-lg border py-2 text-xs font-semibold transition",
                      i === currentIdx
                        ? "border-[#f3d97e] bg-[#d4af37] text-black"
                        : answered
                        ? "border-[#45c486]/45 bg-[#45c486]/20 text-[#80dfaf]"
                        : "border-white/10 bg-white/[0.02] text-[#9e9b93]"
                    )}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={submitTest}
              className="gold-btn-ghost mt-6 w-full rounded-xl py-2.5 text-sm font-semibold"
            >
              Finish & Submit Test
            </button>
          </aside>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="gold-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                  Result Summary · UPSC Marking (+2 / −0.66)
                </p>
                <h2 className="font-display mt-1 text-3xl font-semibold text-[#f4f1ea]">
                  Score: <span className="gold-text">{reviewSummary.score}</span> / {reviewSummary.maxScore}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPhase("setup")}
                className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                New Test
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#45c486]/30 bg-[#45c486]/10 p-3.5 text-center">
                <p className="tabular-nums text-2xl font-bold text-[#80dfaf]">{reviewSummary.correct}</p>
                <p className="text-xs text-[#b5e4cb]">Correct</p>
              </div>
              <div className="rounded-xl border border-[#e26464]/30 bg-[#e26464]/10 p-3.5 text-center">
                <p className="tabular-nums text-2xl font-bold text-[#f7a8a8]">{reviewSummary.incorrect}</p>
                <p className="text-xs text-[#f0bcbc]">Incorrect</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-center">
                <p className="tabular-nums text-2xl font-bold text-[#d4d1c9]">{reviewSummary.unanswered}</p>
                <p className="text-xs text-[#9c988f]">Unanswered</p>
              </div>
              <div className="rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 p-3.5 text-center">
                <p className="tabular-nums text-2xl font-bold text-[#f3d97e]">{reviewSummary.accuracy}%</p>
                <p className="text-xs text-[#e8cf78]">Accuracy</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {activeIds.map((id, i) => {
              const q = bankMap[id];
              if (!q) return null;
              const picked = answers[id];
              const isCorrect = picked === q.correctIndex;
              const isSkipped = picked === undefined || picked === null;
              return (
                <div
                  key={id}
                  className={cn(
                    "gold-card p-5",
                    isCorrect
                      ? "border-[#45c486]/35"
                      : isSkipped
                      ? "border-white/15"
                      : "border-[#e26464]/35"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#d4af37]">Q.{i + 1}</span>
                      <SubjectBadge subjectId={q.subjectId} />
                      <span className="text-xs text-[#9c988f]">{q.topic}</span>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-xs font-semibold",
                        isCorrect ? "text-[#80dfaf]" : isSkipped ? "text-[#a19e96]" : "text-[#f7a8a8]"
                      )}
                    >
                      {isCorrect ? (
                        <><CheckCircle2 className="h-3.5 w-3.5" /> Correct (+2)</>
                      ) : isSkipped ? (
                        "Unanswered (0)"
                      ) : (
                        <><XCircle className="h-3.5 w-3.5" /> Incorrect (−0.67)</>
                      )}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm text-[#f4f1ea]">{q.question}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-xs",
                          idx === q.correctIndex
                            ? "border-[#45c486]/45 bg-[#45c486]/15 text-[#c8f5dc]"
                            : idx === picked
                            ? "border-[#e26464]/45 bg-[#e26464]/15 text-[#ffd2d2]"
                            : "border-white/[0.06] text-[#9b988f]"
                        )}
                      >
                        <strong className="mr-1.5">{String.fromCharCode(65 + idx)}.</strong>
                        {opt}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 rounded-xl border border-[#d4af37]/15 bg-black/40 p-3 text-xs leading-relaxed text-[#d4d1c9]">
                    <p className="font-semibold text-[#f3d97e]">Explanation</p>
                    <p className="mt-1">{q.explanation}</p>
                    <p className="mt-1.5 text-[11px] text-[#8d8a82]">Source: {q.source}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Modal open={openAdd} title="Add Custom UPSC MCQ" onClose={() => setOpenAdd(false)}>
        <form onSubmit={handleAddCustom} className="space-y-3.5">
          {cError ? (
            <p className="rounded-lg border border-[#e26464]/40 bg-[#e26464]/10 px-3 py-2 text-xs text-[#ffbdbd]">
              {cError}
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-[#b7b4ac]">
              Subject
              <select
                value={cSubject}
                onChange={(e) => setCSubject(e.target.value as SubjectId)}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              >
                {(Object.keys(SUBJECT_META) as (SubjectId | "general")[])
                  .filter((k) => k !== "general")
                  .map((sid) => (
                    <option key={sid} value={sid}>{SUBJECT_META[sid].label}</option>
                  ))}
              </select>
            </label>
            <label className="text-xs text-[#b7b4ac]">
              Topic
              <input
                value={cTopic}
                onChange={(e) => setCTopic(e.target.value)}
                placeholder="e.g. Writ Jurisdiction"
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              />
            </label>
          </div>
          <label className="block text-xs text-[#b7b4ac]">
            Question *
            <textarea
              value={cQuestion}
              onChange={(e) => setCQuestion(e.target.value)}
              rows={3}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          {[0, 1, 2, 3].map((idx) => (
            <label key={idx} className="block text-xs text-[#b7b4ac]">
              Option {String.fromCharCode(65 + idx)} *
              <input
                value={cOpts[idx]}
                onChange={(e) => {
                  const next = [...cOpts] as [string, string, string, string];
                  next[idx] = e.target.value;
                  setCOpts(next);
                }}
                className="gold-input mt-1 w-full px-3 py-1.5 text-sm"
              />
            </label>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-[#b7b4ac]">
              Correct Answer
              <select
                value={cCorrect}
                onChange={(e) => setCCorrect(Number(e.target.value) as 0 | 1 | 2 | 3)}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              >
                <option value={0}>Option A</option>
                <option value={1}>Option B</option>
                <option value={2}>Option C</option>
                <option value={3}>Option D</option>
              </select>
            </label>
            <label className="text-xs text-[#b7b4ac]">
              Source Reference
              <input
                value={cSource}
                onChange={(e) => setCSource(e.target.value)}
                placeholder="e.g. Laxmikanth / PIB"
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              />
            </label>
          </div>
          <label className="block text-xs text-[#b7b4ac]">
            Explanation *
            <textarea
              value={cExplanation}
              onChange={(e) => setCExplanation(e.target.value)}
              rows={2}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="gold-btn-ghost rounded-xl px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="gold-btn rounded-xl px-4 py-2 text-sm">
              Save MCQ
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
