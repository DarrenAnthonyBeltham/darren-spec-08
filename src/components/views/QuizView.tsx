"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, RotateCcw, ShieldAlert } from "lucide-react";
import { QUIZ_BANK } from "@/data/curriculum";
import { useSpec } from "@/context/SpecContext";
import { audioEngine } from "@/lib/audio-engine";

export default function QuizView() {
  const {
    addXp,
    focusedQuizNodeId,
    clearFocusedQuizNode,
    sendToCorrectMe,
  } = useSpec();

  const [nodeFilter, setNodeFilter] = useState<string>(() => focusedQuizNodeId || "ALL");
  const [index, setIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [combo, setCombo] = useState<number>(1);
  const [sessionScore, setSessionScore] = useState<number>(0);

  const pool = useMemo(() => {
    if (nodeFilter === "ALL") return QUIZ_BANK;
    const filtered = QUIZ_BANK.filter((q) => q.nodeId === nodeFilter);
    return filtered.length > 0 ? filtered : QUIZ_BANK;
  }, [nodeFilter]);

  const current = pool[index % pool.length];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctIndex;

  const handleChoose = (optIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optIdx);
    if (optIdx === current.correctIndex) {
      const pts = 75 * combo;
      addXp(pts);
      setSessionScore((s) => s + pts);
      setCombo((c) => Math.min(3, c + 1));
      audioEngine.playSfx("success");
    } else {
      setCombo(1);
      audioEngine.playSfx("error");
    }
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % pool.length);
    setSelectedOption(null);
    audioEngine.playSfx("click");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface p-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-brand">
            SECTION 03 {"//"} SENIOR ARCHITECTURE &amp; CODE DRILLS
          </div>
          <h1 className="mt-0.5 text-lg font-extrabold text-ink sm:text-xl">
            DAILY PIT-STOP DRILL
          </h1>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="border border-line bg-blueprint px-2.5 py-1 font-bold text-sky-brand">
            COMBO x{combo}
          </span>
          <span className="border border-line bg-blueprint px-2.5 py-1 font-bold text-ink">
            SESSION: +{sessionScore} XP
          </span>
        </div>
      </div>

      <div className="spec-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: "ALL", label: "ALL NODES (16)" },
          { id: "nextjs", label: "01 NEXT.JS" },
          { id: "flutter", label: "02 FLUTTER" },
          { id: "api", label: "03 API/AUTH" },
          { id: "redis", label: "04 REDIS" },
          { id: "postgres", label: "05 POSTGRES" },
          { id: "ai", label: "06 AI/LLM" },
          { id: "qa", label: "07 QA/OTEL" },
          { id: "infra", label: "08 VPS/DOCKER" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setNodeFilter(tab.id);
              setIndex(0);
              setSelectedOption(null);
              clearFocusedQuizNode();
            }}
            className={`shrink-0 border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              nodeFilter === tab.id
                ? "border-sky-brand bg-sky-brand text-white"
                : "border-line bg-surface text-ink-secondary hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="border border-line bg-surface p-4 sm:p-6">
        <div className="flex items-center justify-between border-b border-line pb-3 font-mono text-xs text-ink-muted">
          <span>
            QUESTION {(index % pool.length) + 1} OF {pool.length} {"//"} TRACK {current.trackCode}
          </span>
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setSelectedOption(null);
              setCombo(1);
            }}
            className="flex items-center gap-1 text-ink-secondary hover:text-sky-brand"
          >
            <RotateCcw className="h-3 w-3" />
            RESET DRILL
          </button>
        </div>

        <h2 className="mt-4 text-base font-bold leading-snug text-ink sm:text-lg">{current.prompt}</h2>

        {current.code && (
          <pre className="spec-scrollbar mt-3 overflow-x-auto border border-line bg-ink p-3 font-mono text-xs text-sky-tint">
            <code>{current.code}</code>
          </pre>
        )}

        <div className="mt-4 space-y-2.5">
          {current.options.map((opt, idx) => {
            let classes = "border-line bg-blueprint text-ink hover:border-sky-brand";
            if (isAnswered) {
              if (idx === current.correctIndex) {
                classes = "border-ok bg-ok-bg text-ok font-semibold";
              } else if (idx === selectedOption) {
                classes = "border-err bg-err-bg text-err";
              } else {
                classes = "border-line bg-surface text-ink-muted opacity-65";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(idx)}
                className={`flex w-full items-start gap-3 border p-3 text-left text-xs transition-colors sm:text-sm ${classes}`}
              >
                <span className="font-mono font-bold">0{idx + 1}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-5 space-y-3 border-t border-line pt-4">
            <div
              className={`border p-3 text-xs leading-relaxed ${
                isCorrect ? "border-ok bg-ok-bg text-ink" : "border-err bg-err-bg text-ink"
              }`}
            >
              <div className="font-mono text-[11px] font-bold uppercase">
                {isCorrect ? "VERIFIED // PRODUCTION STANDARD" : "DIAGNOSTIC // WHY THIS FAILS"}
              </div>
              <p className="mt-1">{current.explanation}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {!isCorrect && selectedOption !== null && (
                <button
                  type="button"
                  onClick={() =>
                    sendToCorrectMe(
                      `Track ${current.trackCode} Quiz Drill`,
                      `Question: "${current.prompt}"\nMy wrong answer: "${current.options[selectedOption]}"`
                    )
                  }
                  className="flex items-center gap-1.5 border border-warn bg-warn-bg px-3 py-2 font-mono text-xs font-bold text-warn"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  LOG MISTAKE TO CORRECT ME
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="ml-auto flex items-center gap-1.5 bg-sky-brand px-4 py-2 font-mono text-xs font-bold text-white hover:bg-sky-deep"
              >
                NEXT QUESTION
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}