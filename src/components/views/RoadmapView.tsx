"use client";

import React, { useState } from "react";
import { CheckSquare, Square } from "lucide-react";
import { ROADMAP_TRACKS } from "@/data/curriculum";
import { useSpec } from "@/context/SpecContext";

export default function RoadmapView() {
  const { state, toggleMilestone } = useSpec();
  const [selectedTrack, setSelectedTrack] = useState<string>("ALL");

  const visibleTracks =
    selectedTrack === "ALL"
      ? ROADMAP_TRACKS
      : ROADMAP_TRACKS.filter((t) => t.id === selectedTrack);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface p-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-brand">
            SECTION 02 {"//"} 8-TRACK SENIOR ENGINEERING CURRICULUM
          </div>
          <h1 className="mt-0.5 text-lg font-extrabold text-ink sm:text-xl">
            PRO ROADMAP ({state.completedMilestones.length} / 40 COMPLETED)
          </h1>
        </div>

        <div className="spec-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedTrack("ALL")}
            className={`border px-2.5 py-1 font-mono text-xs font-semibold ${
              selectedTrack === "ALL"
                ? "border-sky-brand bg-sky-brand text-white"
                : "border-line bg-blueprint text-ink-secondary hover:text-ink"
            }`}
          >
            ALL (08)
          </button>
          {ROADMAP_TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTrack(t.id)}
              className={`border px-2.5 py-1 font-mono text-xs font-semibold ${
                selectedTrack === t.id
                  ? "border-sky-brand bg-sky-brand text-white"
                  : "border-line bg-blueprint text-ink-secondary hover:text-ink"
              }`}
            >
              {t.code}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {visibleTracks.map((track) => {
          const doneCount = track.milestones.filter((m) =>
            state.completedMilestones.includes(m.id)
          ).length;
          const pct = Math.round((doneCount / track.milestones.length) * 100);

          return (
            <section key={track.id} className="border border-line bg-surface">
              <div className="border-b border-line bg-blueprint p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-sky-brand">
                      TRACK {track.code} {"//"} {track.strategy.toUpperCase()}
                    </span>
                    <h2 className="mt-0.5 text-base font-extrabold text-ink">{track.title}</h2>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <span className="font-bold text-ink">
                      {doneCount}/{track.milestones.length} ({pct}%)
                    </span>
                    <div className="mt-1 h-1.5 w-32 bg-line">
                      <div className="h-full bg-sky-brand transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] text-ink-secondary">
                  <span>BASELINE: {track.status}</span>
                  <span>TARGET: {track.target}</span>
                </div>
              </div>

              <div className="divide-y divide-line">
                {track.milestones.map((m) => {
                  const checked = state.completedMilestones.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMilestone(m.id)}
                      className={`flex w-full items-start gap-3 p-3.5 text-left transition-colors ${
                        checked ? "bg-sky-tint/25" : "hover:bg-blueprint/70"
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-sky-brand" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              checked ? "text-ink-muted line-through" : "text-ink"
                            }`}
                          >
                            {m.id} — {m.title}
                          </span>
                          <span
                            className={`border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                              m.level === "STAFF"
                                ? "border-ink bg-ink text-white"
                                : m.level === "SENIOR"
                                  ? "border-sky-brand bg-sky-tint text-sky-deep"
                                  : "border-line bg-blueprint text-ink-secondary"
                            }`}
                          >
                            {m.level} • +50 XP
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{m.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}