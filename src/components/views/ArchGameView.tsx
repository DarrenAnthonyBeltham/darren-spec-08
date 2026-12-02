"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  Compass,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import { ARCH_NODES, INCIDENT_SCENARIOS } from "@/data/architecture";
import { useSpec } from "@/context/SpecContext";
import { audioEngine } from "@/lib/audio-engine";
import { ArchMode } from "@/types/spec";

const ArchViewport = dynamic(() => import("@/components/three/ArchViewport"), {
  ssr: false,
  loading: () => (
    <div className="flex h-90 w-full items-center justify-center border border-line bg-cad-grid font-mono text-xs text-ink-muted sm:h-107.5">
      INITIALIZING CAD TOPOLOGY ENGINE...
    </div>
  ),
});

export default function ArchGameView() {
  const {
    state,
    addXp,
    adjustUptime,
    resetUptime,
    markIncidentSolved,
    saveNote,
    launchNodeQuiz,
    sendToCorrectMe,
  } = useSpec();

  const [mode, setMode] = useState<ArchMode>("explore");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("nextjs");
  const [intelIndices, setIntelIndices] = useState<Record<string, number>>({});
  const [traceSequence, setTraceSequence] = useState<string[]>([]);
  const [traceTrigger, setTraceTrigger] = useState<number>(0);
  const [traceLog, setTraceLog] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const [incidentIndex, setIncidentIndex] = useState<number>(0);
  const [incidentStage, setIncidentStage] = useState<"hunt" | "patch" | "resolved">("hunt");
  const [incidentFeedback, setIncidentFeedback] = useState<string | null>(null);
  const [selectedPatchOption, setSelectedPatchOption] = useState<number | null>(null);
  const [combo, setCombo] = useState<number>(1);

  const selectedNode = useMemo(
    () => ARCH_NODES.find((n) => n.id === selectedNodeId) || ARCH_NODES[0],
    [selectedNodeId]
  );

  const activeIntelIndex = intelIndices[selectedNode.id] || 0;
  const activeIntel = selectedNode.intel[activeIntelIndex % selectedNode.intel.length];
  const currentIncident = INCIDENT_SCENARIOS[incidentIndex % INCIDENT_SCENARIOS.length];

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    if (mode === "explore") {
      audioEngine.playSfx("click");
      return;
    }

    if (incidentStage === "hunt") {
      const clicked = ARCH_NODES.find((n) => n.id === nodeId);
      if (nodeId === currentIncident.targetNodeId) {
        audioEngine.playSfx("success");
        setIncidentStage("patch");
        setIncidentFeedback(
          `TARGET LOCKED: [${clicked?.code || "00"}] ${clicked?.name || nodeId}. Apply production patch below.`
        );
      } else {
        audioEngine.playSfx("error");
        adjustUptime(-10);
        setCombo(1);
        setIncidentFeedback(
          `MISDIAGNOSIS (-10% UPTIME): ${clicked?.name || nodeId} is nominal. HINT: ${currentIncident.wrongHint}`
        );
      }
    }
  };

  const shuffleIntel = () => {
    const total = selectedNode.intel.length;
    const next = (activeIntelIndex + 1) % total;
    setIntelIndices((prev) => ({ ...prev, [selectedNode.id]: next }));
    audioEngine.playSfx("click");
  };

  const triggerPacketTrace = () => {
    const routes: Record<string, string[]> = {
      nextjs: ["nextjs", "api", "redis", "postgres"],
      flutter: ["flutter", "api", "postgres"],
      api: ["api", "redis", "postgres", "ai"],
      redis: ["nextjs", "api", "redis"],
      postgres: ["api", "postgres", "infra"],
      ai: ["nextjs", "api", "ai", "postgres"],
      qa: ["qa", "api", "ai"],
      infra: ["nextjs", "api", "postgres", "infra"],
    };
    const seq = routes[selectedNode.id] || ["nextjs", "api", "postgres"];
    const totalMs = seq.reduce((acc, id) => {
      const found = ARCH_NODES.find((n) => n.id === id);
      return acc + (found ? found.latencyMs : 10);
    }, 0);
    setTraceSequence(seq);
    setTraceTrigger((prev) => prev + 1);
    setTraceLog(`TRACE OK // ${seq.map((s) => s.toUpperCase()).join(" -> ")} // E2E: ${totalMs}ms`);
    audioEngine.playSfx("success");
  };

  const handleSaveIntelToNotes = () => {
    saveNote({
      trackId: selectedNode.trackId,
      title: `[${selectedNode.code}] ${activeIntel.title}`,
      body: `GOTCHA:\n${activeIntel.gotcha}\n\nBLUEPRINT:\n${activeIntel.snippet}\n\nTARGET METRIC: ${activeIntel.metric}`,
    });
    setSavedBanner("SAVED TO STUDY NOTES (+20 XP)");
    setTimeout(() => setSavedBanner(null), 2400);
  };

  const handlePatchAnswer = (optionIdx: number) => {
    if (selectedPatchOption !== null) return;
    setSelectedPatchOption(optionIdx);
    if (optionIdx === currentIncident.correctIndex) {
      const earned = 120 * combo;
      addXp(earned);
      adjustUptime(5);
      markIncidentSolved(currentIncident.id);
      setCombo((c) => Math.min(3, c + 1));
      setIncidentStage("resolved");
      setIncidentFeedback(`PATCH VERIFIED (+${earned} XP, +5% UPTIME): ${currentIncident.explanation}`);
      audioEngine.playSfx("success");
    } else {
      adjustUptime(-10);
      setCombo(1);
      setIncidentStage("resolved");
      setIncidentFeedback(`PATCH FAILED (-10% UPTIME): ${currentIncident.explanation}`);
      audioEngine.playSfx("error");
    }
  };

  const nextIncident = () => {
    const nextIdx = (incidentIndex + 1) % INCIDENT_SCENARIOS.length;
    setIncidentIndex(nextIdx);
    setIncidentStage("hunt");
    setSelectedPatchOption(null);
    setIncidentFeedback(null);
    audioEngine.playSfx("alert");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface p-3 sm:p-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-brand">
            SECTION 01 {"//"} INTERACTIVE 3D PRODUCTION TOPOLOGY
          </div>
          <h1 className="mt-0.5 text-lg font-extrabold tracking-tight text-ink sm:text-xl">
            ARCH-SIM {"//"} FULL-STACK &amp; MOBILE EXPLORER
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-line bg-blueprint p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode("explore");
                audioEngine.playSfx("click");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                mode === "explore" ? "bg-sky-brand text-white" : "text-ink-secondary hover:text-ink"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              EXPLORE &amp; INTEL
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("incident");
                setIncidentStage("hunt");
                setSelectedPatchOption(null);
                setIncidentFeedback(null);
                audioEngine.playSfx("alert");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                mode === "incident" ? "bg-ink text-white" : "text-ink-secondary hover:text-ink"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              INCIDENT OPS GAME
            </button>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex items-center gap-1.5 border border-line bg-surface px-2.5 py-1.5 font-mono text-xs font-semibold text-ink hover:border-sky-brand hover:text-sky-brand"
            title="Toggle Viewport Height"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{expanded ? "COMPACT" : "EXPAND 3D"}</span>
          </button>
        </div>
      </div>

      {mode === "incident" && (
        <div className="border-2 border-ink bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
            <div className="flex items-center gap-2">
              <span className="bg-err px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                {currentIncident.severity} ALERT
              </span>
              <span className="font-mono text-xs font-bold text-ink">{currentIncident.title}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-ink-secondary">
                SLA UPTIME:{" "}
                <strong className={state.uptime < 60 ? "text-err" : "text-ok"}>{state.uptime}%</strong>
              </span>
              <span className="font-bold text-sky-brand">COMBO x{combo}</span>
              {state.uptime === 0 && (
                <button
                  type="button"
                  onClick={resetUptime}
                  className="border border-err bg-err-bg px-2 py-0.5 text-[10px] font-bold text-err"
                >
                  REBOOT CLUSTER
                </button>
              )}
            </div>
          </div>

          <p className="mt-2.5 text-sm font-medium text-ink">{currentIncident.alert}</p>

          <div className="mt-2 font-mono text-[11px] text-sky-deep">
            {incidentStage === "hunt" &&
              "STEP 1: ORBIT THE 3D TOPOLOGY BELOW AND CLICK THE RESPONSIBLE ARCHITECTURE NODE."}
            {incidentStage === "patch" && "STEP 2: SELECT THE SENIOR PRODUCTION PATCH BELOW."}
            {incidentStage === "resolved" && "INCIDENT LOGGED. ADVANCE TO NEXT PRODUCTION SCENARIO."}
          </div>

          {incidentFeedback && (
            <div
              className={`mt-3 border p-2.5 font-mono text-xs ${
                incidentFeedback.includes("MISDIAGNOSIS") || incidentFeedback.includes("FAILED")
                  ? "border-err bg-err-bg text-err"
                  : "border-ok bg-ok-bg text-ok"
              }`}
            >
              {incidentFeedback}
            </div>
          )}

          {(incidentStage === "patch" || incidentStage === "resolved") && (
            <div className="mt-3 space-y-2 border-t border-line pt-3">
              <div className="text-xs font-bold text-ink">{currentIncident.question}</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {currentIncident.options.map((opt, idx) => {
                  const chosen = selectedPatchOption === idx;
                  const isCorrect = idx === currentIncident.correctIndex;
                  let style = "border-line bg-blueprint text-ink hover:border-sky-brand";
                  if (selectedPatchOption !== null) {
                    if (isCorrect) style = "border-ok bg-ok-bg text-ok font-semibold";
                    else if (chosen) style = "border-err bg-err-bg text-err";
                    else style = "border-line bg-surface text-ink-muted opacity-70";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedPatchOption !== null}
                      onClick={() => handlePatchAnswer(idx)}
                      className={`border p-2.5 text-left text-xs transition-colors ${style}`}
                    >
                      <span className="mr-2 font-mono font-bold">0{idx + 1}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {incidentStage === "resolved" && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  {selectedPatchOption !== null && selectedPatchOption !== currentIncident.correctIndex && (
                    <button
                      type="button"
                      onClick={() =>
                        sendToCorrectMe(
                          currentIncident.title,
                          `During incident "${currentIncident.title}", I thought the fix was: "${currentIncident.options[selectedPatchOption]}"`
                        )
                      }
                      className="border border-warn bg-warn-bg px-3 py-1.5 font-mono text-xs font-semibold text-warn"
                    >
                      SEND MISTAKE TO CORRECT ME AI
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={nextIncident}
                    className="ml-auto flex items-center gap-1.5 bg-sky-brand px-4 py-1.5 font-mono text-xs font-bold text-white hover:bg-sky-deep"
                  >
                    NEXT INCIDENT
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        <div className={expanded ? "lg:col-span-12" : "lg:col-span-7"}>
          <ArchViewport
            selectedNodeId={selectedNodeId}
            onSelectNode={handleSelectNode}
            traceSequence={traceSequence}
            traceTrigger={traceTrigger}
            alertNodeId={mode === "incident" && incidentStage !== "resolved" ? undefined : null}
            expanded={expanded}
          />

          <div className="spec-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
            {ARCH_NODES.map((node) => {
              const active = node.id === selectedNodeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  className={`shrink-0 border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? "border-sky-brand bg-sky-brand text-white"
                      : "border-line bg-surface text-ink-secondary hover:border-sky-brand hover:text-ink"
                  }`}
                >
                  {node.shortLabel}
                </button>
              );
            })}
          </div>

          {traceLog && (
            <div className="mt-2 flex items-center justify-between border border-sky-brand bg-sky-tint/50 px-3 py-1.5 font-mono text-[11px] text-sky-deep">
              <span>{traceLog}</span>
              <span className="font-bold">OK</span>
            </div>
          )}
        </div>

        <div className={expanded ? "lg:col-span-12" : "lg:col-span-5"}>
          <div className="flex h-full flex-col justify-between border border-line bg-surface p-4">
            <div>
              <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-brand">
                    NODE [{selectedNode.code}] {"//"} {selectedNode.layer}
                  </div>
                  <h2 className="mt-0.5 text-base font-extrabold text-ink">{selectedNode.name}</h2>
                </div>
                <span className="border border-line bg-blueprint px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
                  BUDGET: {selectedNode.latencyMs}ms
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">{selectedNode.summary}</p>

              <div className="mt-3 border border-line bg-blueprint p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-sky-tint px-2 py-0.5 font-mono text-[10px] font-bold text-sky-deep">
                    {activeIntel.tag} {"//"} {activeIntel.metric}
                  </span>
                  <button
                    type="button"
                    onClick={shuffleIntel}
                    className="flex items-center gap-1 border border-line bg-surface px-2 py-1 font-mono text-[10px] font-semibold text-ink hover:border-sky-brand hover:text-sky-brand"
                  >
                    <RefreshCw className="h-3 w-3" />
                    SHUFFLE INTEL ({(activeIntelIndex % selectedNode.intel.length) + 1}/{selectedNode.intel.length})
                  </button>
                </div>

                <h3 className="mt-2 text-sm font-bold text-ink">{activeIntel.title}</h3>

                <div className="mt-2 flex items-start gap-1.5 border-l-2 border-warn bg-warn-bg/60 p-2 text-xs text-ink">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />
                  <span>
                    <strong className="font-mono text-[10px]">GOTCHA:</strong> {activeIntel.gotcha}
                  </span>
                </div>

                <pre className="spec-scrollbar mt-2.5 overflow-x-auto border border-line bg-ink p-2.5 font-mono text-[11px] leading-relaxed text-sky-tint">
                  <code>{activeIntel.snippet}</code>
                </pre>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-line pt-3">
              {savedBanner && (
                <div className="flex items-center gap-1.5 border border-ok bg-ok-bg px-2.5 py-1 font-mono text-[11px] font-semibold text-ok">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {savedBanner}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={triggerPacketTrace}
                  className="flex items-center justify-center gap-1.5 border border-line bg-surface px-3 py-2 font-mono text-xs font-semibold text-ink hover:border-sky-brand hover:text-sky-brand"
                >
                  <Activity className="h-3.5 w-3.5 text-sky-brand" />
                  TRACE REQUEST
                </button>
                <button
                  type="button"
                  onClick={handleSaveIntelToNotes}
                  className="flex items-center justify-center gap-1.5 border border-line bg-surface px-3 py-2 font-mono text-xs font-semibold text-ink hover:border-sky-brand hover:text-sky-brand"
                >
                  <BookmarkPlus className="h-3.5 w-3.5 text-sky-brand" />
                  SAVE TO NOTES
                </button>
              </div>

              <button
                type="button"
                onClick={() => launchNodeQuiz(selectedNode.id)}
                className="flex w-full items-center justify-center gap-2 bg-sky-brand px-4 py-2.5 font-mono text-xs font-bold text-white hover:bg-sky-deep"
              >
                <Play className="h-3.5 w-3.5" />
                QUIZ THIS NODE ({selectedNode.shortLabel})
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-line bg-surface p-3">
          <div className="font-mono text-[10px] text-ink-muted">TOTAL XP</div>
          <div className="mt-1 font-mono text-lg font-extrabold text-sky-brand">{state.xp} XP</div>
        </div>
        <div className="border border-line bg-surface p-3">
          <div className="font-mono text-[10px] text-ink-muted">ROADMAP MASTERY</div>
          <div className="mt-1 font-mono text-lg font-extrabold text-ink">
            {Math.round((state.completedMilestones.length / 40) * 100)}%
          </div>
        </div>
        <div className="border border-line bg-surface p-3">
          <div className="font-mono text-[10px] text-ink-muted">INCIDENTS PATCHED</div>
          <div className="mt-1 font-mono text-lg font-extrabold text-ok">
            {state.solvedIncidents.length} / {INCIDENT_SCENARIOS.length}
          </div>
        </div>
        <div className="border border-line bg-surface p-3">
          <div className="font-mono text-[10px] text-ink-muted">CLUSTER SLA</div>
          <div className="mt-1 flex items-center gap-1.5 font-mono text-lg font-extrabold text-ink">
            <Terminal className="h-4 w-4 text-sky-brand" />
            {state.uptime}%
          </div>
        </div>
      </div>
    </div>
  );
}