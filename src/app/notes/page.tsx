"use client";

import React, { useMemo, useState } from "react";
import { Eye, NotebookPen, PenLine, Pin, Plus, Repeat, Search, Trash2 } from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { EmptyState, PageHeader, SubjectBadge } from "@/components/ui";
import type { SubjectId } from "@/lib/types";
import { SUBJECT_META, cn, formatDateShort, todayKey } from "@/lib/utils";

/** Safe declarative markdown renderer — never uses dangerouslySetInnerHTML */
function SimpleMarkdown({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed text-[#dedbd3]">
      {lines.map((line, i) => {
        if (line.startsWith("### ")) {
          return <h4 key={i} className="mt-3 text-base font-semibold text-[#f3d97e]">{line.slice(4)}</h4>;
        }
        if (line.startsWith("## ")) {
          return <h3 key={i} className="font-display mt-3 text-lg font-semibold text-[#f4f1ea]">{line.slice(3)}</h3>;
        }
        if (line.startsWith("# ")) {
          return <h2 key={i} className="font-display mt-2 text-xl font-semibold text-[#f3d97e]">{line.slice(2)}</h2>;
        }
        if (line.startsWith("> ")) {
          return (
            <blockquote key={i} className="border-l-2 border-[#d4af37] bg-[#d4af37]/[0.06] py-1.5 pl-3 text-xs italic text-[#e9d58f]">
              {line.slice(2)}
            </blockquote>
          );
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <div key={i} className="flex gap-2 pl-2">
              <span className="text-[#d4af37]">•</span>
              <span>{renderInlineBold(line.slice(2))}</span>
            </div>
          );
        }
        if (!line.trim()) return <div key={i} className="h-2" />;
        return <p key={i}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#f4f1ea]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function NotesPage() {
  const { store, addNote, updateNote, deleteNote, addRevision } = useMission();
  const [selectedId, setSelectedId] = useState<string | null>(store.notes[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "general" | "all">("all");
  const [previewMode, setPreviewMode] = useState(false);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...store.notes]
      .filter((n) => {
        if (subjectFilter !== "all" && n.subjectId !== subjectFilter) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [store.notes, query, subjectFilter]);

  const activeNote =
    store.notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;

  const handleCreate = () => {
    const id = addNote({
      title: "Untitled Study Note",
      subjectId: subjectFilter === "all" ? "general" : subjectFilter,
      content: "# Topic Summary\n\n- **Core Concept:** \n- **PYQ / Mains Angle:** \n",
      tags: ["UPSC"],
      pinned: false,
    });
    setSelectedId(id);
    setPreviewMode(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personal Knowledge Base"
        title="Study Notes"
        subtitle="Fast, laptop-first split-pane notes with safe markdown preview, subject tagging, pinning, and direct links to the Revision Queue."
        action={
          <button
            type="button"
            onClick={handleCreate}
            className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            New Note
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <aside className="gold-card flex flex-col p-4 lg:col-span-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f7c75]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes or tags..."
              className="gold-input w-full py-2 pl-9 pr-3 text-sm"
            />
          </div>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as SubjectId | "general" | "all")}
            className="gold-input mt-2.5 w-full px-3 py-2 text-xs"
          >
            <option value="all">All Subjects</option>
            {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
              <option key={sid} value={sid}>{SUBJECT_META[sid].label}</option>
            ))}
          </select>

          <div className="mt-4 max-h-[520px] space-y-2 overflow-y-auto pr-1">
            {filteredNotes.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#8d8a82]">No notes found.</p>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className={cn(
                      "w-full rounded-xl border p-3 text-left transition",
                      isSelected
                        ? "border-[#d4af37]/45 bg-[#d4af37]/12"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-[#d4af37]/25"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#f4f1ea]">{note.title}</p>
                      {note.pinned ? <Pin className="h-3.5 w-3.5 shrink-0 text-[#f3d97e]" /> : null}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-[#9b988f]">
                      {note.content.replace(/[#>*]/g, "").trim() || "Empty note"}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <SubjectBadge subjectId={note.subjectId} />
                      <span className="text-[10px] text-[#7c7971]">
                        {formatDateShort(note.updatedAt.slice(0, 10))}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Editor */}
        <section className="lg:col-span-8">
          {!activeNote ? (
            <EmptyState
              icon={<NotebookPen className="h-6 w-6" />}
              title="Select or create a study note"
              description="Keep crisp Mains frameworks, Prelims facts, and NCERT summaries organized locally."
              action={
                <button type="button" onClick={handleCreate} className="gold-btn rounded-xl px-4 py-2 text-sm">
                  Create First Note
                </button>
              }
            />
          ) : (
            <div className="gold-card flex min-h-[540px] flex-col p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                <input
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  className="font-display min-w-[200px] flex-1 bg-transparent text-2xl font-semibold text-[#f4f1ea] outline-none"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-xs",
                      activeNote.pinned
                        ? "border-[#d4af37]/45 bg-[#d4af37]/15 text-[#f3d97e]"
                        : "border-white/10 text-[#9c988f]"
                    )}
                    title="Pin note"
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode((p) => !p)}
                    className="gold-btn-ghost inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                  >
                    {previewMode ? <PenLine className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {previewMode ? "Edit" : "Preview"}
                  </button>
                  <button
                    type="button"
                    title="Add to Revision Queue"
                    onClick={() =>
                      addRevision({
                        title: `Note: ${activeNote.title}`,
                        subjectId: activeNote.subjectId,
                        sourceType: "note",
                        sourceId: activeNote.id,
                        nextDueDate: todayKey(),
                        notes: activeNote.content.slice(0, 140),
                      })
                    }
                    className="rounded-lg border border-[#d4af37]/25 bg-[#d4af37]/[0.07] px-2.5 py-1.5 text-xs text-[#f3d97e]"
                  >
                    <Repeat className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteNote(activeNote.id);
                      setSelectedId(null);
                    }}
                    className="rounded-lg border border-white/10 p-1.5 text-[#8c8981] hover:border-[#e26464]/40 hover:text-[#e26464]"
                    aria-label="Delete note"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-3">
                <select
                  value={activeNote.subjectId}
                  onChange={(e) =>
                    updateNote(activeNote.id, { subjectId: e.target.value as SubjectId | "general" })
                  }
                  className="gold-input px-3 py-1.5 text-xs"
                >
                  {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
                    <option key={sid} value={sid}>{SUBJECT_META[sid].label}</option>
                  ))}
                </select>
                <input
                  value={activeNote.tags.join(", ")}
                  onChange={(e) =>
                    updateNote(activeNote.id, {
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Tags (comma-separated)"
                  className="gold-input flex-1 px-3 py-1.5 text-xs"
                />
              </div>

              <div className="mt-4 flex-1">
                {previewMode ? (
                  <div className="h-full rounded-xl border border-white/[0.06] bg-black/30 p-5">
                    <SimpleMarkdown content={activeNote.content} />
                  </div>
                ) : (
                  <textarea
                    value={activeNote.content}
                    onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                    placeholder="Write markdown notes (# Heading, - Bullet, **Bold**, > Quote)..."
                    className="gold-input h-[380px] w-full resize-none px-4 py-3 font-mono text-xs leading-relaxed"
                  />
                )}
              </div>
              <p className="mt-2 text-right text-[11px] text-[#7c7971]">
                Auto-saved locally · Updated {formatDateShort(activeNote.updatedAt.slice(0, 10))}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
