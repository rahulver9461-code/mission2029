"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookMarked,
  CheckCircle2,
  Circle,
  Plus,
  Repeat,
  Trash2,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { PageHeader, ProgressBar } from "@/components/ui";
import type { SubjectId, TopicConfidence } from "@/lib/types";
import { SUBJECT_META, cn, todayKey } from "@/lib/utils";

function SubjectsContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("module") as SubjectId | null;
  const {
    store,
    toggleTopicComplete,
    setTopicConfidence,
    updateTopicNotes,
    addCustomTopic,
    deleteCustomTopic,
    addRevision,
  } = useMission();

  const validIds = store.subjects.map((s) => s.id);
  const [activeId, setActiveId] = useState<SubjectId>(
    initialParam && validIds.includes(initialParam) ? initialParam : "polity"
  );
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newTag, setNewTag] = useState<"Prelims" | "Mains" | "Both">("Both");
  const [newPriority, setNewPriority] = useState<"High" | "Medium" | "Low">("High");
  const [newSource, setNewSource] = useState("");

  const activeModule = useMemo(
    () => store.subjects.find((s) => s.id === activeId) ?? store.subjects[0],
    [store.subjects, activeId]
  );

  const completedCount = activeModule.topics.filter((t) => t.completed).length;
  const pct =
    activeModule.topics.length > 0
      ? Math.round((completedCount / activeModule.topics.length) * 100)
      : 0;

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addCustomTopic(activeModule.id, newTitle.trim(), newTag, newPriority, newSource.trim() || "Self Notes");
    setNewTitle("");
    setNewSource("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Core GS Architecture"
        title="Six GS Subject Modules"
        subtitle="Master Prelims and Mains General Studies syllabus topic by topic—track confidence levels, notes, core books, and schedule revisions."
      />

      {/* Module Selector Grid */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {store.subjects.map((sub) => {
          const done = sub.topics.filter((t) => t.completed).length;
          const p = sub.topics.length > 0 ? Math.round((done / sub.topics.length) * 100) : 0;
          const active = sub.id === activeModule.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setActiveId(sub.id)}
              className={cn(
                "rounded-xl border p-3.5 text-left transition",
                active
                  ? "border-[#d4af37]/55 bg-gradient-to-br from-[#d4af37]/20 to-[#14141a] shadow-[0_0_24px_rgba(212,175,55,0.14)]"
                  : "border-white/[0.08] bg-[#0e0e14] hover:border-[#d4af37]/30"
              )}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d4af37]">
                {sub.code}
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-[#f4f1ea]">{sub.shortName}</p>
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#a19e96]">
                <span>{done}/{sub.topics.length}</span>
                <span className="tabular-nums font-semibold text-[#f3d97e]">{p}%</span>
              </div>
              <ProgressBar
                value={done}
                max={sub.topics.length}
                color={SUBJECT_META[sub.id].color}
                height="h-1"
                className="mt-1.5"
              />
            </button>
          );
        })}
      </div>

      {/* Active Module Detail */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="gold-card p-6 xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                {activeModule.code} · {activeModule.paperMapping}
              </span>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#f4f1ea]">
                {activeModule.name}
              </h2>
              <p className="mt-1 max-w-xl text-sm text-[#a19e96]">{activeModule.description}</p>
            </div>
            <div className="rounded-xl border border-[#d4af37]/25 bg-[#d4af37]/[0.07] px-4 py-2.5 text-center">
              <p className="tabular-nums font-display text-2xl font-semibold text-[#f3d97e]">{pct}%</p>
              <p className="text-[11px] text-[#a19e96]">{completedCount}/{activeModule.topics.length} done</p>
            </div>
          </div>

          <div className="space-y-3">
            {activeModule.topics.map((topic) => {
              const noteOpen = expandedNoteId === topic.id;
              return (
                <div
                  key={topic.id}
                  className={cn(
                    "rounded-xl border p-4 transition",
                    topic.completed
                      ? "border-[#45c486]/30 bg-[#45c486]/[0.05]"
                      : "border-white/[0.08] bg-white/[0.02]"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleTopicComplete(activeModule.id, topic.id)}
                        className="mt-0.5 shrink-0"
                        aria-label={`Toggle ${topic.title}`}
                      >
                        {topic.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-[#45c486]" />
                        ) : (
                          <Circle className="h-5 w-5 text-[#6e6c65] hover:text-[#d4af37]" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-sm font-medium",
                            topic.completed ? "text-[#b6dec9]" : "text-[#f4f1ea]"
                          )}
                        >
                          {topic.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[#c8c5bd]">
                            {topic.examTag}
                          </span>
                          <span
                            className={cn(
                              "rounded-md border px-2 py-0.5",
                              topic.priority === "High"
                                ? "border-[#d4af37]/35 bg-[#d4af37]/10 text-[#f3d97e]"
                                : "border-white/10 text-[#9c988f]"
                            )}
                          >
                            {topic.priority} Priority
                          </span>
                          <span className="text-[#8a877f]">Ref: {topic.sourceRef}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(["low", "medium", "high"] as TopicConfidence[]).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setTopicConfidence(activeModule.id, topic.id, level)}
                          className={cn(
                            "rounded-md border px-2 py-1 text-[10px] font-semibold uppercase",
                            topic.confidence === level
                              ? level === "high"
                                ? "border-[#45c486]/40 bg-[#45c486]/20 text-[#80dfaf]"
                                : level === "medium"
                                ? "border-[#e6a947]/40 bg-[#e6a947]/20 text-[#f7cc7f]"
                                : "border-[#e26464]/40 bg-[#e26464]/15 text-[#f7a8a8]"
                              : "border-white/[0.06] text-[#6d6a63] hover:text-[#bfbcb4]"
                          )}
                        >
                          {level}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setExpandedNoteId(noteOpen ? null : topic.id)}
                        className="rounded-md border border-white/10 px-2 py-1 text-[11px] text-[#c8c5bd] hover:border-[#d4af37]/35"
                      >
                        Note
                      </button>
                      <button
                        type="button"
                        title="Send to Revision Queue"
                        onClick={() =>
                          addRevision({
                            title: `${activeModule.shortName}: ${topic.title}`,
                            subjectId: activeModule.id,
                            sourceType: "gs_topic",
                            sourceId: topic.id,
                            nextDueDate: todayKey(),
                            notes: topic.notes || `Source: ${topic.sourceRef}`,
                          })
                        }
                        className="rounded-md border border-[#d4af37]/25 bg-[#d4af37]/[0.07] px-2 py-1 text-[#f3d97e] hover:bg-[#d4af37]/15"
                      >
                        <Repeat className="h-3.5 w-3.5" />
                      </button>
                      {topic.isCustom ? (
                        <button
                          type="button"
                          onClick={() => deleteCustomTopic(activeModule.id, topic.id)}
                          aria-label="Delete topic"
                          className="rounded-md p-1 text-[#7f7c75] hover:text-[#e26464]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {noteOpen ? (
                    <div className="mt-3 border-t border-white/[0.06] pt-3">
                      <textarea
                        value={topic.notes}
                        onChange={(e) => updateTopicNotes(activeModule.id, topic.id, e.target.value)}
                        rows={3}
                        placeholder="Add PYQ trends, constitutional articles, case studies, or Mains keywords..."
                        className="gold-input w-full px-3 py-2 text-xs leading-relaxed"
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Add Custom Topic */}
          <form onSubmit={handleAddTopic} className="mt-5 grid grid-cols-1 gap-2 border-t border-white/[0.06] pt-4 md:grid-cols-12">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add custom syllabus topic..."
              className="gold-input px-3 py-2 text-sm md:col-span-5"
            />
            <input
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              placeholder="Source ref"
              className="gold-input px-3 py-2 text-sm md:col-span-2"
            />
            <select
              value={newTag}
              onChange={(e) => setNewTag(e.target.value as "Prelims" | "Mains" | "Both")}
              className="gold-input px-2 py-2 text-xs md:col-span-2"
            >
              <option value="Both">Both</option>
              <option value="Prelims">Prelims</option>
              <option value="Mains">Mains</option>
            </select>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as "High" | "Medium" | "Low")}
              className="gold-input px-2 py-2 text-xs md:col-span-2"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <button type="submit" className="gold-btn inline-flex items-center justify-center rounded-xl py-2 text-sm md:col-span-1">
              <Plus className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Side Booklist & Mastery Card */}
        <aside className="space-y-5 xl:col-span-4">
          <div className="gold-card p-5">
            <div className="mb-3 flex items-center gap-2 text-[#f3d97e]">
              <BookMarked className="h-4 w-4" />
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em]">Core Reference Stack</h3>
            </div>
            <ul className="space-y-2.5 text-sm text-[#d4d1c9]">
              {activeModule.coreBooks.map((book) => (
                <li
                  key={book}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs leading-relaxed"
                >
                  {book}
                </li>
              ))}
            </ul>
          </div>

          <div className="gold-card p-5">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#f3d97e]">
              Confidence Breakdown
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              {(["high", "medium", "low"] as TopicConfidence[]).map((level) => {
                const count = activeModule.topics.filter((t) => t.confidence === level).length;
                const color =
                  level === "high" ? "#45c486" : level === "medium" ? "#e6a947" : "#e26464";
                return (
                  <div key={level}>
                    <div className="mb-1 flex justify-between">
                      <span className="capitalize text-[#c9c6be]">{level} Confidence</span>
                      <span className="tabular-nums text-[#f4f1ea]">{count} topics</span>
                    </div>
                    <ProgressBar value={count} max={Math.max(1, activeModule.topics.length)} color={color} height="h-1.5" />
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function SubjectsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#a19e96]">Loading GS modules...</div>}>
      <SubjectsContent />
    </Suspense>
  );
}
