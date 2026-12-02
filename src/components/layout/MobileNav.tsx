"use client";

import React from "react";
import { BookOpen, Box, CheckSquare, HelpCircle, ShieldAlert } from "lucide-react";
import { useSpec } from "@/context/SpecContext";
import { TabId } from "@/types/spec";

const MOBILE_TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "arch", label: "3D SIM", icon: Box },
  { id: "roadmap", label: "ROADMAP", icon: CheckSquare },
  { id: "quiz", label: "DRILL", icon: HelpCircle },
  { id: "correct", label: "CORRECT", icon: ShieldAlert },
  { id: "notes", label: "NOTES", icon: BookOpen },
];

export default function MobileNav() {
  const { activeTab, setActiveTab } = useSpec();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-5 border-t border-line bg-surface lg:hidden">
      {MOBILE_TABS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center gap-0.5 font-mono text-[9px] font-bold ${
              active ? "bg-sky-tint/60 text-sky-deep" : "text-ink-muted"
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? "text-sky-brand" : "text-ink-muted"}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}