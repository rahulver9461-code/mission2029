"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Play,
  PlaySquare,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { EmptyState, Modal, PageHeader, SubjectBadge } from "@/components/ui";
import type { LectureResource, SubjectId } from "@/lib/types";
import { SUBJECT_META, cn, parseYouTubeUrl } from "@/lib/utils";

export default function LecturesPage() {
  const { store, addLecture, updateLecture, deleteLecture } = useMission();
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "general" | "all">("all");
  const [query, setQuery] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [playingLecture, setPlayingLecture] = useState<LectureResource | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);

  // Add form state
  const [title, setTitle] = useState("");
  const [channelName, setChannelName] = useState("");
  const [url, setUrl] = useState("");
  const [subjectId, setSubjectId] = useState<SubjectId | "general">("polity");
  const [tagsText, setTagsText] = useState("");
  const [personalNotes, setPersonalNotes] = useState("");
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.lectures.filter((lec) => {
      if (subjectFilter !== "all" && lec.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        lec.title.toLowerCase().includes(q) ||
        lec.channelName.toLowerCase().includes(q) ||
        lec.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [store.lectures, subjectFilter, query]);

  const parsedPreview = useMemo(() => parseYouTubeUrl(url), [url]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a lecture or channel title.");
      return;
    }
    const parsed = parseYouTubeUrl(url);
    if (!parsed.valid || !parsed.sanitizedUrl || parsed.kind === "invalid") {
      setError("Enter a valid official YouTube URL (youtube.com/watch?v=..., playlist?list=..., youtu.be/..., or youtube.com/@handle).");
      return;
    }
    setError("");
    const kind = parsed.kind === "channel" ? "verified_channel" : parsed.kind;
    addLecture({
      title: title.trim(),
      channelName: channelName.trim() || "YouTube",
      channelHandle: parsed.kind === "channel" ? new URL(parsed.sanitizedUrl).pathname : "Custom Video",
      subjectId,
      kind,
      url: parsed.sanitizedUrl,
      channelUrl: parsed.sanitizedUrl,
      verifiedSource: "Added & validated by user",
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      personalNotes: personalNotes.trim(),
      timestamps: "",
    });
    setTitle("");
    setChannelName("");
    setUrl("");
    setTagsText("");
    setPersonalNotes("");
    setOpenAdd(false);
  };

  const playingParsed = playingLecture ? parseYouTubeUrl(playingLecture.url) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curated Video Vault"
        title="Verified YouTube Lecture Library"
        subtitle="Pre-seeded exclusively with verified official UPSC, NCERT, and government YouTube channels—zero fabricated links. Paste any exact video or playlist URL to embed via youtube-nocookie.com."
        action={
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Lecture / Playlist
          </button>
        }
      />

      {/* Transparency banner */}
      <div className="gold-card flex items-start gap-3 border-[#45c486]/25 bg-[#45c486]/[0.05] px-5 py-3.5 text-xs text-[#b8e5cd]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#45c486]" />
        <p className="leading-relaxed">
          <strong className="text-[#80dfaf]">Zero Fabricated Links Guarantee:</strong> Pre-loaded entries link
          strictly to verified official channel URLs (<span className="font-mono">@SansadTV</span>,{" "}
          <span className="font-mono">@NCERTOFFICIAL</span>, <span className="font-mono">@pibindia</span>,{" "}
          <span className="font-mono">@MEAIndia</span>, <span className="font-mono">@amitsengupta01</span>, etc.).
          Embeds load <strong>only</strong> when you click Play on a specific video or playlist you add.
        </p>
      </div>

      {/* Filters */}
      <div className="gold-card flex flex-wrap gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f7c75]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channel, subject, or tag..."
            className="gold-input w-full py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value as SubjectId | "general" | "all")}
          className="gold-input px-3 py-2 text-sm"
        >
          <option value="all">All Subjects</option>
          {(Object.keys(SUBJECT_META) as (SubjectId | "general")[]).map((sid) => (
            <option key={sid} value={sid}>{SUBJECT_META[sid].label}</option>
          ))}
        </select>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<PlaySquare className="h-6 w-6" />}
          title="No lectures match your filter"
          description="Clear filters or add a new verified YouTube lecture/playlist URL."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((lec) => {
            const parsed = parseYouTubeUrl(lec.url);
            const canEmbed = Boolean(parsed.embedUrl);
            const noteExpanded = editingNotesId === lec.id;
            return (
              <div
                key={lec.id}
                className={cn(
                  "gold-card flex flex-col justify-between p-5 transition",
                  lec.watched && "border-[#45c486]/30"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <SubjectBadge subjectId={lec.subjectId} />
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#45c486]/30 bg-[#45c486]/10 px-2 py-0.5 text-[10px] font-medium text-[#80dfaf]">
                          <ShieldCheck className="h-3 w-3" />
                          {lec.kind === "verified_channel"
                            ? "Verified Channel"
                            : lec.kind === "playlist"
                            ? "Playlist"
                            : "Video"}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-base font-semibold text-[#f4f1ea]">{lec.title}</h3>
                      <p className="mt-0.5 text-xs text-[#d4af37]">
                        {lec.channelName} · <span className="font-mono text-[#9c988f]">{lec.channelHandle}</span>
                      </p>
                      <p className="mt-1 text-[11px] text-[#8d8a82]">{lec.verifiedSource}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateLecture(lec.id, { watched: !lec.watched, progressPercent: !lec.watched ? 100 : 0 })}
                      className={cn(
                        "shrink-0 rounded-full border p-2 transition",
                        lec.watched
                          ? "border-[#45c486]/40 bg-[#45c486]/15 text-[#45c486]"
                          : "border-white/10 text-[#7f7c75] hover:border-[#d4af37]/35 hover:text-[#f3d97e]"
                      )}
                      title={lec.watched ? "Watched" : "Mark watched"}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>

                  {lec.tags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {lec.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10px] text-[#b4b1a9]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {lec.personalNotes ? (
                    <p className="mt-3 rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2 text-xs leading-relaxed text-[#bdb9b0]">
                      {lec.personalNotes}
                    </p>
                  ) : null}

                  {noteExpanded ? (
                    <div className="mt-3 space-y-2 border-t border-white/[0.06] pt-3">
                      <textarea
                        value={lec.personalNotes}
                        onChange={(e) => updateLecture(lec.id, { personalNotes: e.target.value })}
                        rows={2}
                        placeholder="Key takeaways or playlist name..."
                        className="gold-input w-full px-3 py-2 text-xs"
                      />
                      <input
                        value={lec.timestamps}
                        onChange={(e) => updateLecture(lec.id, { timestamps: e.target.value })}
                        placeholder="Timestamps (e.g. 12:30 Basic Structure, 41:10 Art. 368)"
                        className="gold-input w-full px-3 py-1.5 text-xs"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5">
                  <div className="flex flex-wrap gap-2">
                    {canEmbed ? (
                      <button
                        type="button"
                        onClick={() => setPlayingLecture(lec)}
                        className="gold-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Watch In-App
                      </button>
                    ) : null}
                    <a
                      href={lec.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gold-btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      Open on YouTube
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setEditingNotesId(noteExpanded ? null : lec.id)}
                      className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-[#b7b4ac] hover:border-[#d4af37]/30"
                    >
                      {noteExpanded ? "Done Notes" : "Notes"}
                    </button>
                  </div>
                  {lec.isCustom ? (
                    <button
                      type="button"
                      onClick={() => deleteLecture(lec.id)}
                      className="rounded-lg p-1.5 text-[#7f7c75] hover:bg-[#e26464]/15 hover:text-[#e26464]"
                      aria-label="Delete lecture"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Lecture Modal */}
      <Modal open={openAdd} title="Add Verified YouTube Video or Playlist" onClose={() => setOpenAdd(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          {error ? (
            <p className="rounded-lg border border-[#e26464]/40 bg-[#e26464]/10 px-3 py-2 text-xs text-[#ffbdbd]">
              {error}
            </p>
          ) : null}
          <label className="block text-xs text-[#b7b4ac]">
            YouTube URL *
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or /playlist?list=..."
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
            {url.trim() ? (
              <span
                className={cn(
                  "mt-1 block text-[11px]",
                  parsedPreview.valid ? "text-[#80dfaf]" : "text-[#e26464]"
                )}
              >
                {parsedPreview.valid
                  ? `Valid YouTube ${parsedPreview.kind}${parsedPreview.embedUrl ? " (in-app player enabled)" : " (external channel link)"}`
                  : "Invalid or non-YouTube URL."}
              </span>
            ) : null}
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Lecture / Playlist Title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fundamental Rights Complete Lecture"
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-[#b7b4ac]">
              Channel / Educator
              <input
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="e.g. Sansad TV"
                className="gold-input mt-1 w-full px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs text-[#b7b4ac]">
              GS Subject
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
            Tags (comma-separated)
            <input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Prelims, NCERT, Class 11"
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Personal Notes
            <textarea
              value={personalNotes}
              onChange={(e) => setPersonalNotes(e.target.value)}
              rows={2}
              placeholder="Key chapters or topics covered..."
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="gold-btn-ghost rounded-xl px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="gold-btn rounded-xl px-4 py-2 text-sm">
              Save Lecture
            </button>
          </div>
        </form>
      </Modal>

      {/* Privacy-Enhanced Player Modal */}
      <Modal
        open={Boolean(playingLecture && playingParsed?.embedUrl)}
        title={playingLecture?.title ?? "Lecture Player"}
        onClose={() => setPlayingLecture(null)}
        maxWidth="max-w-4xl"
      >
        {playingLecture && playingParsed?.embedUrl ? (
          <div className="space-y-4">
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#d4af37]/25 bg-black">
              <iframe
                src={playingParsed.embedUrl}
                title={playingLecture.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#a19e96]">
              <span>Playing via privacy-enhanced youtube-nocookie.com embed.</span>
              <a
                href={playingLecture.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f3d97e] hover:underline"
              >
                Open directly on YouTube ↗
              </a>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
