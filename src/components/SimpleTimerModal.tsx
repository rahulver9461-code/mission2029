"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, ExternalLink, Pause, Play, PlaySquare, RotateCcw, Save, X } from "lucide-react";
import type { StudyBlock } from "@/lib/types";
import { SUBJECT_META, formatTimer } from "@/lib/utils";

interface SimpleTimerModalProps {
  open: boolean;
  block: StudyBlock | null;
  onClose: () => void;
  onSaveMinutes: (minutes: number) => void;
  onToggleComplete: () => void;
}

export function SimpleTimerModal({
  open,
  block,
  onClose,
  onSaveMinutes,
  onToggleComplete,
}: SimpleTimerModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!open || !block) return;
    setRunning(false);
    setFinished(false);
    setSecondsLeft(Math.max(1, block.plannedMinutes) * 60);
  }, [open, block]);

  // Never auto-marks any task complete when the countdown ends.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (!open || !block) return null;

  const totalSeconds = Math.max(1, block.plannedMinutes) * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const elapsedMinutes = Math.round(elapsedSeconds / 60);

  const handleSave = () => {
    const mins = Math.max(1, elapsedMinutes);
    onSaveMinutes(mins);
    setRunning(false);
    setSecondsLeft(totalSeconds);
    setFinished(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Study Timer"
      onClick={() => {
        setRunning(false);
        onClose();
      }}
    >
      <div
        className="gold-card w-full max-w-lg border-[#d4af37]/35 p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#d4af37]">
              {SUBJECT_META[block.subjectId].short} · {block.plannedMinutes} min
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#f4f1ea]">
              {block.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              onClose();
            }}
            aria-label="Close timer"
            className="rounded-lg p-1.5 text-[#a19e96] hover:bg-white/10 hover:text-[#f4f1ea]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Big Calm Timer Display */}
        <div className="my-8 flex flex-col items-center justify-center rounded-2xl border border-[#d4af37]/25 bg-black/50 py-10">
          <p className="font-mono tabular-nums text-6xl font-bold tracking-wider text-[#f3d97e]">
            {formatTimer(secondsLeft)}
          </p>
          <p className="mt-3 text-sm text-[#a19e96]">
            {finished
              ? "Time poora hua! Agar task ho gaya, neeche 'Mark Complete' dabaiye."
              : running
              ? "Focus chal raha hai..."
              : "Start dabaiye aur shanti se padhiye."}
          </p>
        </div>

        {/* Helpful Notes / Reading / Lecture guidance */}
        {block.notesGuide || (block.ncertRefs && block.ncertRefs.length > 0) || block.lectureRef ? (
          <div className="mb-6 space-y-2">
            {block.notesGuide ? (
              <div className="rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.05] px-3.5 py-2.5 text-sm leading-relaxed text-[#ece6d2]">
                <span className="font-semibold text-[#f3d97e]">Kya notes banayein: </span>
                {block.notesGuide}
              </div>
            ) : null}
            {block.ncertRefs?.map((ref) => (
              <a
                key={`${ref.bookId}_${ref.chapterNumber}`}
                href={ref.officialPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-[#d4af37]/20 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#f3d97e] hover:border-[#d4af37]/45"
              >
                <span className="flex min-w-0 items-center gap-2 truncate">
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    Class {ref.ncertClass} · {ref.ncertBookTitle} · Ch.{ref.chapterNumber}: {ref.chapterTitle}
                  </span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ))}
            {block.lectureRef ? (
              <a
                href={block.lectureRef.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-[#45c486]/25 bg-[#45c486]/[0.05] px-3.5 py-2.5 text-sm text-[#9de3be] hover:border-[#45c486]/50"
              >
                <span className="flex min-w-0 items-center gap-2 truncate">
                  <PlaySquare className="h-4 w-4 shrink-0" />
                  <span className="truncate">{block.lectureRef.title}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ) : null}
          </div>
        ) : null}

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(totalSeconds);
              setFinished(false);
              setRunning((r) => !r);
            }}
            className="gold-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start Timer"}
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setFinished(false);
              setSecondsLeft(totalSeconds);
            }}
            className="gold-btn-ghost inline-flex items-center gap-1.5 rounded-xl px-4 py-3 text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>

          {elapsedSeconds >= 60 || finished ? (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#45c486]/35 bg-[#45c486]/15 px-4 py-3 text-sm font-medium text-[#80dfaf]"
            >
              <Save className="h-4 w-4" />
              Save {Math.max(1, elapsedMinutes)} min
            </button>
          ) : null}
        </div>

        {/* Manual Complete Action */}
        <div className="mt-6 border-t border-white/[0.08] pt-5">
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              onToggleComplete();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#45c486]/40 bg-[#45c486]/15 py-3 text-sm font-semibold text-[#9de3be] transition hover:bg-[#45c486]/25"
          >
            <CheckCircle2 className="h-4 w-4" />
            {block.completed ? "Completed (Click to Undo)" : "Mark Complete"}
          </button>
        </div>
      </div>
    </div>
  );
}
