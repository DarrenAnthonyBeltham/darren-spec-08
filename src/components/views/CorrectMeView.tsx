"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send, ShieldCheck } from "lucide-react";
import { ROADMAP_TRACKS } from "@/data/curriculum";
import { useSpec } from "@/context/SpecContext";
import { audioEngine } from "@/lib/audio-engine";
import { VerdictType } from "@/types/spec";

export default function CorrectMeView() {
  const { state, addCorrection, prefillClaim, clearPrefillClaim } = useSpec();
  const [topic, setTopic] = useState<string>(
    () => prefillClaim?.topic || "02 — Backend & Database Flow (TypeScript)"
  );
  const [claim, setClaim] = useState<string>(() => prefillClaim?.claim || "");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/correct-me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, claim }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Peer review request failed.");
      }

      addCorrection({
        topic,
        claim: claim.trim(),
        verdict: (data.verdict as VerdictType) || "PARTIALLY RIGHT",
        reality: data.reality || "",
        failureMode: data.failureMode || "",
        standard2026: data.standard2026 || "",
        drill: data.drill || "",
      });
      setClaim("");
      clearPrefillClaim();
      audioEngine.playSfx("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run peer review.");
      audioEngine.playSfx("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border border-line bg-surface p-4">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-brand">
          SECTION 04 {"//"} PRINCIPAL ENGINEER PEER-REVIEW WORKBENCH
        </div>
        <h1 className="mt-0.5 text-lg font-extrabold text-ink sm:text-xl">
          CORRECT ME {"//"} ASSUMPTION STRESS-TESTER
        </h1>
        <p className="mt-1 text-xs text-ink-secondary">
          Write any architectural assumption, SQL idea, or mental model below. Gemini evaluates it strictly like a Staff/Principal interviewer and logs the 2026 production standard (+35 XP).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 border border-line bg-surface p-4">
        <div>
          <label className="block font-mono text-[11px] font-bold text-ink">DOMAIN / TRACK</label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1 w-full border border-line bg-blueprint px-3 py-2 font-mono text-xs text-ink focus:border-sky-brand focus:outline-none"
          >
            {ROADMAP_TRACKS.map((t) => (
              <option key={t.id} value={`${t.code} — ${t.title}`}>
                {t.code} — {t.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-[11px] font-bold text-ink">
            YOUR ASSUMPTION OR MENTAL MODEL
          </label>
          <textarea
            rows={4}
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            placeholder="Example: Using JWT inside localStorage is fine as long as HTTPS is enabled, and I can just add an index on every column in Postgres to make all queries fast..."
            className="mt-1 w-full border border-line bg-blueprint p-3 text-xs leading-relaxed text-ink placeholder:text-ink-muted focus:border-sky-brand focus:outline-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 border border-err bg-err-bg p-2.5 font-mono text-xs text-err">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] text-ink-muted">
            SERVER ROUTE: /api/correct-me • STRUCTURED JSON
          </span>
          <button
            type="submit"
            disabled={loading || !claim.trim()}
            className="flex items-center gap-2 bg-sky-brand px-4 py-2 font-mono text-xs font-bold text-white hover:bg-sky-deep disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            {loading ? "AUDITING CLAIM..." : "STRESS-TEST ASSUMPTION"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <div className="font-mono text-xs font-bold text-ink">
          CORRECTION LOG ({state.corrections.length})
        </div>

        {state.corrections.length === 0 ? (
          <div className="border border-dashed border-line-strong bg-blueprint p-6 text-center font-mono text-xs text-ink-muted">
            NO AUDIT LOGS YET. SUBMIT AN ASSUMPTION ABOVE OR SEND A MISSED QUIZ QUESTION HERE.
          </div>
        ) : (
          state.corrections.map((item) => {
            const badgeStyle =
              item.verdict === "ACCURATE"
                ? "border-ok bg-ok-bg text-ok"
                : item.verdict === "MISCONCEPTION"
                  ? "border-err bg-err-bg text-err"
                  : "border-warn bg-warn-bg text-warn";

            return (
              <article key={item.id} className="border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
                  <span className="font-mono text-[11px] font-bold text-sky-brand">{item.topic}</span>
                  <div className="flex items-center gap-2">
                    <span className={`border px-2 py-0.5 font-mono text-[10px] font-bold ${badgeStyle}`}>
                      {item.verdict}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">{item.createdAt}</span>
                  </div>
                </div>

                <blockquote className="mt-2.5 border-l-2 border-line-strong bg-blueprint p-2.5 text-xs italic text-ink-secondary">
                  &ldquo;{item.claim}&rdquo;
                </blockquote>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div className="border border-line p-2.5">
                    <div className="flex items-center gap-1 font-mono text-[10px] font-bold text-ink">
                      <CheckCircle2 className="h-3 w-3 text-sky-brand" />
                      TECHNICAL REALITY
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.reality}</p>
                  </div>

                  <div className="border border-line p-2.5">
                    <div className="flex items-center gap-1 font-mono text-[10px] font-bold text-err">
                      <AlertCircle className="h-3 w-3" />
                      PRODUCTION FAILURE MODE
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.failureMode}</p>
                  </div>

                  <div className="border border-line p-2.5">
                    <div className="flex items-center gap-1 font-mono text-[10px] font-bold text-ok">
                      <ShieldCheck className="h-3 w-3" />
                      2026 PRODUCTION STANDARD
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.standard2026}</p>
                  </div>

                  <div className="border border-line bg-blueprint p-2.5">
                    <div className="font-mono text-[10px] font-bold text-sky-deep">
                      10-MIN VERIFICATION DRILL
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink">{item.drill}</p>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}