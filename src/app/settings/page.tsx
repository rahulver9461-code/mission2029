"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Lock,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import { useMission } from "@/components/MissionProvider";
import { Modal, PageHeader } from "@/components/ui";
import {
  STORAGE_KEY,
  parseBackupJson,
  serializeBackup,
  type ValidateImportResult,
} from "@/lib/storage";
import { formatDateShort, todayKey } from "@/lib/utils";

export default function SettingsPage() {
  const {
    store,
    storageBytes,
    updateSettings,
    replaceStore,
    markExportedNow,
    resetStoreToDefaults,
    notify,
  } = useMission();

  const [aspirantName, setAspirantName] = useState(store.settings.aspirantName);
  const [roadmapStartDate, setRoadmapStartDate] = useState(store.settings.roadmapStartDate);
  const [targetPrelimsDate, setTargetPrelimsDate] = useState(store.settings.targetPrelimsDate);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(store.settings.dailyGoalMinutes);
  const [targetYear, setTargetYear] = useState(store.settings.targetYear);

  const [importPreview, setImportPreview] = useState<ValidateImportResult | null>(null);
  const [importError, setImportError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      aspirantName: aspirantName.trim() || "Aspirant",
      roadmapStartDate: roadmapStartDate || "2026-12-22",
      targetYear: Math.min(2040, Math.max(2026, Number(targetYear) || 2029)),
      targetPrelimsDate: targetPrelimsDate || "2029-05-27",
      dailyGoalMinutes: Math.min(480, Math.max(30, Number(dailyGoalMinutes) || 120)),
    });
    notify("Mission settings saved locally.");
  };

  const handleExport = () => {
    try {
      const json = serializeBackup(store);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `upsc-mission-2029-backup-${todayKey()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      markExportedNow();
      notify("Backup JSON downloaded.");
    } catch (err) {
      notify(`Export failed: ${err instanceof Error ? err.message : "unknown error"}`, "error");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError("");
    setImportPreview(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setImportError("Backup file exceeds 10 MB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const result = parseBackupJson(text);
      if (!result.valid) {
        setImportError(result.errors.join(" "));
        return;
      }
      setImportPreview(result);
    };
    reader.onerror = () => {
      setImportError("Unable to read selected file.");
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!importPreview?.store) return;
    replaceStore(importPreview.store);
    setAspirantName(importPreview.store.settings.aspirantName);
    setTargetPrelimsDate(importPreview.store.settings.targetPrelimsDate);
    setDailyGoalMinutes(importPreview.store.settings.dailyGoalMinutes);
    setTargetYear(importPreview.store.settings.targetYear);
    setImportPreview(null);
  };

  const kbUsed = (storageBytes / 1024).toFixed(1);
  const approxLimitKb = 5120; // typical ~5 MB LocalStorage cap
  const usagePct = Math.min(100, Math.round((storageBytes / (approxLimitKb * 1024)) * 100));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Local Vault & Preferences"
        title="JSON Backup, Restore & Settings"
        subtitle="Your personal preparation history lives solely in browser LocalStorage. Export regular backups to move between laptops or keep permanent snapshots."
      />

      {/* Privacy Guarantee Card */}
      <div className="gold-card flex flex-wrap items-center justify-between gap-4 border-[#45c486]/25 bg-[#45c486]/[0.05] p-5">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#45c486]" />
          <div>
            <p className="text-sm font-semibold text-[#9de3be]">100% Local Browser Persistence</p>
            <p className="mt-0.5 text-xs text-[#b7d6c6]">
              Storage key: <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[11px]">{STORAGE_KEY}</code> ·
              No AWS, no external database, no analytics beacons, zero personal data leaves your machine.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="tabular-nums font-mono text-sm font-bold text-[#f3d97e]">{kbUsed} KB used</p>
          <p className="text-[11px] text-[#9ec4b0]">~{usagePct}% of typical 5 MB quota</p>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="gold-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2 text-[#f3d97e]">
              <Download className="h-5 w-5" />
              <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">Export Full JSON Backup</h2>
            </div>
            <p className="mt-2 text-sm text-[#a19e96]">
              Downloads a human-readable JSON file containing your roadmap, daily 2-hour plans, study logs,
              NCERT chapter progress, lectures, GS topics, custom MCQs, attempts, revisions, notes, and bookmarks.
            </p>
            <p className="mt-3 text-xs text-[#d4af37]">
              Last exported:{" "}
              {store.settings.lastExportedAt
                ? formatDateShort(store.settings.lastExportedAt.slice(0, 10))
                : "Never exported yet"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="gold-btn mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm"
          >
            <Download className="h-4 w-4" />
            Download JSON Backup
          </button>
        </section>

        <section className="gold-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2 text-[#f3d97e]">
              <Upload className="h-5 w-5" />
              <h2 className="font-display text-xl font-semibold text-[#f4f1ea]">Restore from JSON Backup</h2>
            </div>
            <p className="mt-2 text-sm text-[#a19e96]">
              Import a previously exported `.json` backup. Every file is schema-validated before overwriting
              your current LocalStorage vault.
            </p>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#d4af37]/35 bg-black/30 px-4 py-6 text-center transition hover:border-[#d4af37]/65">
              <Database className="mb-2 h-6 w-6 text-[#d4af37]" />
              <span className="text-xs font-medium text-[#f4f1ea]">Click to choose backup `.json` file</span>
              <span className="mt-0.5 text-[11px] text-[#8d8a82]">Max 10 MB · Local browser validation</span>
              <input type="file" accept=".json,application/json" onChange={handleFileChange} className="hidden" />
            </label>

            {importError ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#e26464]/40 bg-[#e26464]/10 p-3 text-xs text-[#ffbdbd]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{importError}</span>
              </div>
            ) : null}

            {importPreview?.valid && importPreview.summary ? (
              <div className="mt-3 rounded-xl border border-[#45c486]/35 bg-[#45c486]/[0.07] p-4 text-xs">
                <p className="flex items-center gap-1.5 font-semibold text-[#9de3be]">
                  <CheckCircle2 className="h-4 w-4" /> Backup Verified — Ready to Restore
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[#c8e3d4]">
                  <span>Study Days: {importPreview.summary.studyDaysLogged}</span>
                  <span>NCERT Done: {importPreview.summary.ncertChaptersCompleted}</span>
                  <span>MCQ Attempts: {importPreview.summary.mcqAttemptsCount}</span>
                  <span>Custom MCQs: {importPreview.summary.customMcqsCount}</span>
                  <span>Notes: {importPreview.summary.notesCount}</span>
                  <span>Bookmarks: {importPreview.summary.bookmarksCount}</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={confirmImport}
                    className="gold-btn flex-1 rounded-lg py-2 text-xs"
                  >
                    Confirm & Restore Vault
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportPreview(null)}
                    className="gold-btn-ghost rounded-lg px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      {/* Preferences */}
      <form onSubmit={handleSaveSettings} className="gold-card p-6">
        <h2 className="font-display mb-4 text-xl font-semibold text-[#f4f1ea]">Mission Preferences</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block text-xs text-[#b7b4ac]">
            Aspirant Name
            <input
              value={aspirantName}
              onChange={(e) => setAspirantName(e.target.value)}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Foundation Start Date
            <input
              type="date"
              value={roadmapStartDate}
              onChange={(e) => setRoadmapStartDate(e.target.value)}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Target Exam Year
            <input
              type="number"
              min={2026}
              max={2040}
              value={targetYear}
              onChange={(e) => setTargetYear(Number(e.target.value))}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Target Prelims Date
            <input
              type="date"
              value={targetPrelimsDate}
              onChange={(e) => setTargetPrelimsDate(e.target.value)}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs text-[#b7b4ac]">
            Daily Study Goal (minutes)
            <input
              type="number"
              min={30}
              max={480}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="gold-input mt-1 w-full px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e26464]/35 bg-[#e26464]/10 px-4 py-2 text-xs font-medium text-[#f8adad] hover:bg-[#e26464]/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Factory Reset Workspace
          </button>
          <button type="submit" className="gold-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </div>
      </form>

      <Modal open={confirmReset} title="Reset Workspace to Default Seed?" onClose={() => setConfirmReset(false)}>
        <p className="text-sm leading-relaxed text-[#cfccc4]">
          This clears all personal study logs, custom notes, MCQ attempts, and progress from LocalStorage and
          restores the verified default UPSC Mission 2029 dataset. <strong>Export a JSON backup first</strong> if you
          want to keep your current data.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setConfirmReset(false)} className="gold-btn-ghost rounded-xl px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              resetStoreToDefaults();
              setConfirmReset(false);
            }}
            className="rounded-xl border border-[#e26464]/50 bg-[#e26464]/25 px-4 py-2 text-sm font-semibold text-[#ffd1d1]"
          >
            Yes, Reset Everything
          </button>
        </div>
      </Modal>
    </div>
  );
}
