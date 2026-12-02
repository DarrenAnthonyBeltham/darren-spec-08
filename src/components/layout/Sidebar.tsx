"use client";

import React from "react";
import {
  BookOpen,
  Box,
  CheckSquare,
  HelpCircle,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { useSpec } from "@/context/SpecContext";
import { TabId } from "@/types/spec";

const NAV_ITEMS: { id: TabId; code: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "arch", code: "01", label: "3D Arch Game", icon: Box },
  { id: "roadmap", code: "02", label: "Pro Roadmap", icon: CheckSquare },
  { id: "quiz", code: "03", label: "Daily Drill", icon: HelpCircle },
  { id: "correct", code: "04", label: "Correct Me AI", icon: ShieldAlert },
  { id: "notes", code: "05", label: "Study Notes", icon: BookOpen },
];

export default function Sidebar() {
  const { activeTab, setActiveTab, state, user, setAuthModalOpen } = useSpec();

  const rank =
    state.xp >= 2500
      ? "PRINCIPAL ARCHITECT"
      : state.xp >= 1200
        ? "SENIOR ENGINEER"
        : state.xp >= 500
          ? "MID-SENIOR SPEC"
          : "TRACK ENGINEER";

  return (
    <aside className="fixed bottom-12 left-0 top-0 z-30 hidden w-[248px] flex-col justify-between border-r border-line bg-surface lg:flex">
      <div>
        <div className="border-b border-line p-4">
          <div className="font-mono text-[10px] font-bold tracking-widest text-sky-brand">
            SPEC-08 // REV 2026.12
          </div>
          <div className="mt-0.5 text-base font-extrabold tracking-tight text-ink">
            DARREN // ARCH-SIM
          </div>
        </div>

        <nav className="divide-y divide-line border-b border-line">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                  active
                    ? "bg-sky-tint/60 font-bold text-sky-deep"
                    : "text-ink-secondary hover:bg-blueprint hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-2.5 text-xs">
                  <span className="font-mono text-[11px] font-bold text-sky-brand">{item.code}</span>
                  <span>{item.label}</span>
                </span>
                <Icon className={`h-4 w-4 ${active ? "text-sky-brand" : "text-ink-muted"}`} />
              </button>
            );
          })}
        </nav>

        <div className="p-4">
          <div className="border border-line bg-blueprint p-3">
            <div className="font-mono text-[10px] text-ink-muted">TELEMETRY RANK</div>
            <div className="mt-0.5 font-mono text-xs font-extrabold text-ink">{rank}</div>
            <div className="mt-2 flex items-center justify-between font-mono text-[11px]">
              <span className="text-sky-brand font-bold">{state.xp} XP</span>
              <span className="text-ok font-bold">SLA {state.uptime}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-line p-3">
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="flex w-full items-center justify-between border border-line bg-blueprint px-3 py-2 text-left hover:border-sky-brand"
        >
          <div className="min-w-0">
            <div className="truncate font-mono text-[11px] font-bold text-ink">{user.displayName}</div>
            <div className="font-mono text-[10px] text-sky-brand">
              {user.mode === "cloud" ? "CLOUD SYNC ACTIVE" : "LOCAL SESSION"}
            </div>
          </div>
          <UserCheck className="h-4 w-4 shrink-0 text-sky-brand" />
        </button>
      </div>
    </aside>
  );
}