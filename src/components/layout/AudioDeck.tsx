"use client";

import React from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useSpec } from "@/context/SpecContext";
import { AudioPresetId } from "@/types/spec";

const PRESET_LIST: { id: AudioPresetId; label: string }[] = [
  { id: "cruise", label: "NIGHT CRUISE // 88 BPM" },
  { id: "lofi", label: "PIT LANE LO-FI // 76 BPM" },
  { id: "sprint", label: "APEX SPRINT // 118 BPM" },
];

export default function AudioDeck() {
  const {
    audioPlaying,
    audioPreset,
    sfxEnabled,
    toggleAudio,
    selectAudioPreset,
    toggleSfx,
  } = useSpec();

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 hidden h-12 items-center justify-between border-t border-line bg-surface px-4 lg:flex">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleAudio}
          className={`flex items-center gap-1.5 border px-3 py-1 font-mono text-xs font-bold transition-colors ${
            audioPlaying
              ? "border-sky-brand bg-sky-brand text-white"
              : "border-line bg-blueprint text-ink hover:border-sky-brand"
          }`}
        >
          {audioPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{audioPlaying ? "DECK ON" : "FOCUS DECK"}</span>
        </button>

        <div className="flex items-center gap-1.5">
          {PRESET_LIST.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectAudioPreset(p.id)}
              className={`border px-2.5 py-1 font-mono text-[10px] font-semibold ${
                audioPreset === p.id
                  ? "border-sky-brand bg-sky-tint text-sky-deep"
                  : "border-line bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 font-mono text-[11px]">
        <span className="text-ink-muted">WEB AUDIO SYNTH // 0 KB ASSETS</span>
        <button
          type="button"
          onClick={toggleSfx}
          className="flex items-center gap-1 border border-line bg-blueprint px-2.5 py-1 font-bold text-ink hover:border-sky-brand"
        >
          {sfxEnabled ? <Volume2 className="h-3.5 w-3.5 text-sky-brand" /> : <VolumeX className="h-3.5 w-3.5 text-ink-muted" />}
          <span>SFX: {sfxEnabled ? "ON" : "OFF"}</span>
        </button>
      </div>
    </footer>
  );
}