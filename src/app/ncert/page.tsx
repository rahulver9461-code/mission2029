"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plus,
  Repeat,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { EmptyState, PageHeader, ProgressBar, SubjectBadge } from "@/components/ui";
import { OFFICIAL_NCERT_LINKS } from "@/data/ncert";
import type { ChapterStatus, SubjectId } from "@/lib/types";
import { SUBJECT_META, cn, formatDateShort, todayKey } from "@/lib/utils";

const STATUS_META: Record<ChapterStatus, { label: string; className: string }> = {
  not_started: { label: "Not Started", className: "border-white/10 bg-white/[0.03] text-[#8d8a82]" },
  reading: { label: "Reading", className: "border-[#e6a947]/35 bg-[#e6a947]/15 text-[#f7cc7f]" },
  completed: { label: "Completed", className: "border-[#45c486]/35 bg-[#45c486]/15 text-[#80dfaf]" },
  revised: { label: "Revised", className: "border-[#d4af37]/45 bg-[#d4af37]/20 text-[#f3d97e]" },
};

const NEXT_STATUS_ORDER: ChapterStatus[] = ["not_started", "reading", "completed", "revised"];

export default function NcertPage() {
  const {
    store,
    setChapterStatus,
    updateChapterNotes,
    addCustomChapter,
    deleteCustomChapter,
    addRevision,
  } = useMission();

  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [classFilter, setClassFilter] = useState<number | "all">("all");
  const [query, setQuery] = useState("");
  const [expandedBooks, setExpandedBooks] = useState<Record<string, boolean>>({
    ncert_pol_11_const: true,
    ncert_geo_11_phys: true,
  });
  const [chapterDrafts, setChapterDrafts] = useState<Record<string, string>>({});
  const [openNoteKey, setOpenNoteKey] = useState<string | null>(null);

  const summary = useMemo(() => {
    const total = store.ncertBooks.reduce((s, b) => s + b.chapters.length, 0);
    const completed = store.ncertBooks.reduce(
      (s, b) => s + b.chapters.filter((c) => c.status === "completed" || c.status === "revised").length,
      0
    );
    const revised = store.ncertBooks.reduce(
      (s, b) => s + b.chapters.filter((c) => c.status === "revised").length,
      0
    );
    const reading = store.ncertBooks.reduce(
      (s, b) => s + b.chapters.filter((c) => c.status === "reading").length,
      0
    );
    return { total, completed, revised, reading, pct: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }, [store.ncertBooks]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.ncertBooks.filter((book) => {
      if (subjectFilter !== "all" && book.subjectId !== subjectFilter) return false;
      if (classFilter !== "all" && book.classLevel !== classFilter) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.ncertCode.toLowerCase().includes(q) ||
        book.chapters.some((c) => c.title.toLowerCase().includes(q))
      );
    });
  }, [store.ncertBooks, subjectFilter, classFilter, query]);

  const toggleBook = (id: string) => {
    setExpandedBooks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddChapter = (bookId: string) => {
    const val = (chapterDrafts[bookId] ?? "").trim();
    if (!val) return;
    addCustomChapter(bookId, val);
    setChapterDrafts((prev) => ({ ...prev, [bookId]: "" }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Official Reading Library"
        title="NCERT Books"
        subtitle="Class VI–XII NCERT chapters with direct official ncert.nic.in PDF links."
        action={
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/subjects" className="gold-btn-ghost rounded-lg px-3 py-1.5 font-medium">GS Topics</Link>
            <Link href="/lectures" className="gold-btn-ghost rounded-lg px-3 py-1.5 font-medium">Lectures</Link>
            <Link href="/bookmarks" className="gold-btn-ghost rounded-lg px-3 py-1.5 font-medium">Helpful Links</Link>
          </div>
        }
      />

      {/* Official Portals Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {OFFICIAL_NCERT_LINKS.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="gold-card-interactive flex items-center justify-between gap-4 p-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#45c486]/30 bg-[#45c486]/10 text-[#80dfaf]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#f4f1ea]">{link.label}</p>
                <p className="text-xs text-[#a19e96]">{link.note}</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-[#f3d97e]" />
          </a>
        ))}
      </div>

      {/* Summary & Filters */}
      <div className="gold-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#a19e96]">Overall Mastery</p>
              <p className="tabular-nums font-display text-2xl font-semibold text-[#f3d97e]">{summary.pct}%</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#a19e96]">Completed</p>
              <p className="tabular-nums text-lg font-semibold text-[#80dfaf]">
                {summary.completed}/{summary.total}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#a19e96]">Reading</p>
              <p className="tabular-nums text-lg font-semibold text-[#f7cc7f]">{summary.reading}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#a19e96]">Revised</p>
              <p className="tabular-nums text-lg font-semibold text-[#f3d97e]">{summary.revised}</p>
            </div>
          </div>
          <div className="w-full sm:w-56">
            <ProgressBar value={summary.completed} max={summary.total} height="h-2.5" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f7c75]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search book title, code (e.g. keps2), or chapter..."
              className="gold-input w-full py-2 pl-9 pr-3 text-sm"
            />
          </div>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as SubjectId | "all")}
            className="gold-input px-3 py-2 text-sm"
          >
            <option value="all">All Subjects</option>
            {(Object.keys(SUBJECT_META) as (SubjectId | "general")[])
              .filter((k) => k !== "general")
              .map((sid) => (
                <option key={sid} value={sid}>{SUBJECT_META[sid].label}</option>
              ))}
          </select>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
            className="gold-input px-3 py-2 text-sm"
          >
            <option value="all">All Classes (VI–XII)</option>
            {[6, 7, 8, 9, 10, 11, 12].map((c) => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Book List */}
      {filteredBooks.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No matching NCERT textbooks"
          description="Try clearing the search query or selecting a different class/subject filter."
        />
      ) : (
        <div className="space-y-4">
          {filteredBooks.map((book) => {
            const expanded = Boolean(expandedBooks[book.id]);
            const done = book.chapters.filter(
              (c) => c.status === "completed" || c.status === "revised"
            ).length;
            const pct = book.chapters.length > 0 ? Math.round((done / book.chapters.length) * 100) : 0;

            return (
              <div key={book.id} className="gold-card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <button
                    type="button"
                    onClick={() => toggleBook(book.id)}
                    className="flex flex-1 items-start gap-3 text-left"
                  >
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/25 bg-[#d4af37]/10 font-mono text-xs font-bold text-[#f3d97e]">
                      C{book.classLevel}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#f4f1ea]">{book.title}</h3>
                        <SubjectBadge subjectId={book.subjectId} />
                        <span className="rounded-md border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-[#a19e96]">
                          {book.ncertCode}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                            book.priority === "core"
                              ? "bg-[#d4af37]/20 text-[#f3d97e]"
                              : "bg-white/[0.05] text-[#a19e96]"
                          )}
                        >
                          {book.priority}
                        </span>
                      </div>
                      {book.editionNote ? (
                        <p className="mt-1 text-xs text-[#9c988f]">{book.editionNote}</p>
                      ) : null}
                      <div className="mt-2.5 flex max-w-sm items-center gap-3">
                        <ProgressBar value={done} max={book.chapters.length} height="h-1.5" />
                        <span className="tabular-nums shrink-0 text-xs text-[#d4af37]">
                          {done}/{book.chapters.length} ({pct}%)
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <a
                      href={book.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gold-btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      Official PDF
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleBook(book.id)}
                      className="rounded-lg border border-white/10 p-2 text-[#a19e96] hover:border-[#d4af37]/30 hover:text-[#f3d97e]"
                      aria-label={expanded ? "Collapse chapters" : "Expand chapters"}
                    >
                      {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {expanded ? (
                  <div className="border-t border-[#d4af37]/12 bg-black/25 px-5 py-4">
                    <div className="space-y-2">
                      {book.chapters.map((ch) => {
                        const sm = STATUS_META[ch.status];
                        const noteKey = `${book.id}:${ch.id}`;
                        const noteOpen = openNoteKey === noteKey;
                        return (
                          <div
                            key={ch.id}
                            className="rounded-xl border border-white/[0.06] bg-[#111117]/80 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <p className="text-sm text-[#f4f1ea]">
                                  <span className="tabular-nums mr-2 font-mono text-xs text-[#d4af37]">
                                    Ch.{ch.number}
                                  </span>
                                  {ch.title}
                                </p>
                                {ch.lastRevised ? (
                                  <p className="mt-0.5 text-[11px] text-[#8d8a82]">
                                    Revised {ch.revisions}× · Last: {formatDateShort(ch.lastRevised)}
                                  </p>
                                ) : null}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {NEXT_STATUS_ORDER.map((status) => (
                                  <button
                                    key={status}
                                    type="button"
                                    onClick={() => setChapterStatus(book.id, ch.id, status)}
                                    className={cn(
                                      "rounded-md border px-2 py-1 text-[11px] font-medium transition",
                                      ch.status === status
                                        ? STATUS_META[status].className
                                        : "border-transparent text-[#6f6c65] hover:border-white/10 hover:text-[#c9c6be]"
                                    )}
                                  >
                                    {STATUS_META[status].label}
                                  </button>
                                ))}

                                <button
                                  type="button"
                                  onClick={() => setOpenNoteKey(noteOpen ? null : noteKey)}
                                  className={cn(
                                    "rounded-md border px-2 py-1 text-[11px]",
                                    ch.notes ? "border-[#d4af37]/30 text-[#f3d97e]" : "border-white/10 text-[#9b988f]"
                                  )}
                                >
                                  Note
                                </button>

                                <a
                                  href={
                                    book.ncertCode === "lebo1"
                                      ? book.officialUrl
                                      : `https://ncert.nic.in/textbook/pdf/${book.ncertCode}${String(ch.number).padStart(2, "0")}.pdf`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={`Open official NCERT PDF for Class ${book.classLevel} ${book.title} Ch.${ch.number}`}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#d4af37]/25 bg-[#d4af37]/[0.05] px-2 py-1 text-[10px] font-medium text-[#f3d97e] hover:bg-[#d4af37]/15"
                                >
                                  PDF
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>

                                <button
                                  type="button"
                                  title="Add to Revision Queue"
                                  onClick={() =>
                                    addRevision({
                                      title: `${book.title} — Ch.${ch.number}: ${ch.title}`,
                                      subjectId: book.subjectId,
                                      sourceType: "ncert",
                                      sourceId: ch.id,
                                      nextDueDate: todayKey(),
                                      notes: ch.notes,
                                    })
                                  }
                                  className="rounded-md border border-[#d4af37]/25 bg-[#d4af37]/[0.06] px-2 py-1 text-[11px] text-[#f3d97e] hover:bg-[#d4af37]/15"
                                >
                                  <Repeat className="h-3 w-3" />
                                </button>

                                {ch.isCustom ? (
                                  <button
                                    type="button"
                                    onClick={() => deleteCustomChapter(book.id, ch.id)}
                                    className="rounded-md p-1 text-[#8d8a82] hover:text-[#e26464]"
                                    aria-label="Delete custom chapter"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                ) : null}
                              </div>
                            </div>

                            {noteOpen ? (
                              <div className="mt-3 border-t border-white/[0.06] pt-2.5">
                                <textarea
                                  value={ch.notes}
                                  onChange={(e) => updateChapterNotes(book.id, ch.id, e.target.value)}
                                  rows={2}
                                  placeholder={`Write key concepts, dates, or PYQ links for ${sm.label} chapter...`}
                                  className="gold-input w-full px-3 py-2 text-xs"
                                />
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Custom Chapter */}
                    <div className="mt-3 flex gap-2 border-t border-white/[0.06] pt-3">
                      <input
                        value={chapterDrafts[book.id] ?? ""}
                        onChange={(e) =>
                          setChapterDrafts((prev) => ({ ...prev, [book.id]: e.target.value }))
                        }
                        placeholder="Add supplementary chapter or appendix..."
                        className="gold-input flex-1 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddChapter(book.id)}
                        className="gold-btn-ghost inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
