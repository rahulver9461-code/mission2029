"use client";

import React, { useMemo, useState } from "react";
import { Bookmark, ExternalLink, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { EmptyState, Modal, PageHeader, SubjectBadge } from "@/components/ui";
import type { BookmarkItem, SubjectId } from "@/lib/types";
import { SUBJECT_META, isValidHttpUrl } from "@/lib/utils";

const CATEGORIES: BookmarkItem["category"][] = [
  "Official Portal",
  "Current Affairs",
  "Parliament & Law",
  "Economy",
  "NCERT & Books",
  "Personal",
];

export default function BookmarksPage() {
  const { store, addBookmark, deleteBookmark } = useMission();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<BookmarkItem["category"] | "all">("all");
  const [openAdd, setOpenAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<BookmarkItem["category"]>("Personal");
  const [subjectId, setSubjectId] = useState<SubjectId | "general">("general");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.bookmarks.filter((b) => {
      if (categoryFilter !== "all" && b.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [store.bookmarks, query, categoryFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a bookmark title.");
      return;
    }
    if (!isValidHttpUrl(url)) {
      setError("Enter a valid https:// or http:// URL.");
      return;
    }
    setError("");
    addBookmark({
      title: title.trim(),
      url: url.trim(),
      category,
      subjectId,
      description: description.trim(),
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setTitle("");
    setUrl("");
    setDescription("");
    setTagsText("");
    setOpenAdd(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Resource Directory"
        title="Bookmarks & Official Portals"
        subtitle="Verified government, policy, budget, and NCERT portals pre-loaded alongside your personal reading links."
        action={
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Bookmark
          </button>
        }
      />

      <div className="gold-card flex flex-wrap gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f7c75]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search portal, URL, or tag..."
            className="gold-input w-full py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as BookmarkItem["category"] | "all")}
          className="gold-input px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-6 w-6" />}
          title="No bookmarks match"
          description="Clear search or add a new resource link."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((bm) => (
            <div key={bm.id} className="gold-card-interactive flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#c8c5bd]">
                      {bm.category}
                    </span>
                    {bm.isOfficial ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#45c486]/30 bg-[#45c486]/10 px-2 py-0.5 text-[10px] text-[#80dfaf]">
                        <ShieldCheck className="h-3 w-3" /> Official
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBookmark(bm.id)}
                    aria-label="Delete bookmark"
                    className="rounded-md p-1 text-[#7f7c75] hover:text-[#e26464]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#f4f1ea]">{bm.title}</h3>
                <p className="mt-1 truncate font-mono text-[11px] text-[#d4af37]/85">{bm.url}</p>
                {bm.description ? (
                  <p className="mt-2 text-xs leading-relaxed text-[#a8a49c]">{bm.description}</p>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <SubjectBadge subjectId={bm.subjectId} />
                  {bm.tags.map((t) => (
                    <span key={t} className="rounded-md border border-white/[0.07] px-1.5 py-0.5 text-[10px] text-[#9b988f]">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
              <a
                href={bm.url}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-btn-ghost mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium"
              >
                Visit Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}

      <Modal open={openAdd} title="Save New Bookmark" onClose={() => setOpenAdd(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          {error ? (
            <p className="rounded-lg border border-[#e26464]/40 bg-[#e26464]/10 px-3 py-2 text-xs text-[#ffbdbd]">
              {error}
            </p>
          ) : null}
          <label className="block text-xs text-[#b7b4ac]">
            Title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. RBI Monthly Bulletin"
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            URL *
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-[#b7b4ac]">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BookmarkItem["category"])}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-[#b7b4ac]">
              Subject
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as SubjectId | "general")}
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              >
                {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
                  <option key={sid} value={sid}>{SUBJECT_META[sid].label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-xs text-[#b7b4ac]">
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Tags (comma-separated)
            <input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Prelims, Reports"
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="gold-btn-ghost rounded-xl px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="gold-btn rounded-xl px-4 py-2 text-sm">
              Save Bookmark
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
