"use client";

import React from "react";
import { UserCheck, Volume2, VolumeX } from "lucide-react";
import { useSpec } from "@/context/SpecContext";

export default function MobileHeader() {
  const { state, audioPlaying, toggleAudio, setAuthModalOpen, user } = useSpec();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-3 lg:hidden">
      <div>
        <div className="font-mono text-[9px] font-bold tracking-widest text-sky-brand">
          SPEC-08 // {state.xp} XP
        </div>
        <div className="text-sm font-extrabold text-ink">DARREN // ARCH-SIM</div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleAudio}
          className={`flex items-center gap-1 border px-2 py-1.5 font-mono text-[10px] font-bold ${
            audioPlaying
              ? "border-sky-brand bg-sky-brand text-white"
              : "border-line bg-blueprint text-ink"
          }`}
        >
          {audioPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span>DECK</span>
        </button>

        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="flex items-center gap-1 border border-line bg-blueprint px-2 py-1.5 font-mono text-[10px] font-bold text-ink"
        >
          <UserCheck className="h-3.5 w-3.5 text-sky-brand" />
          <span>{user.mode === "cloud" ? "CLOUD" : "SYNC"}</span>
        </button>
      </div>
    </header>
  );
}