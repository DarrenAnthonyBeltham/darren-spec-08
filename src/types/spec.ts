export type TabId = "arch" | "roadmap" | "quiz" | "correct" | "notes";

export type ArchMode = "explore" | "incident";

export type AudioPresetId = "cruise" | "lofi" | "sprint";

export type VerdictType = "ACCURATE" | "PARTIALLY RIGHT" | "MISCONCEPTION";

export interface IntelCard {
  id: string;
  tag: string;
  title: string;
  gotcha: string;
  snippet: string;
  metric: string;
}

export interface ArchNodeSpec {
  id: string;
  code: string;
  name: string;
  shortLabel: string;
  trackId: string;
  layer: string;
  position: [number, number, number];
  geometry: "box" | "cylinder" | "octahedron" | "torus" | "icosahedron" | "prism";
  latencyMs: number;
  summary: string;
  intel: IntelCard[];
}

export interface ArchEdgeSpec {
  from: string;
  to: string;
  protocol: string;
}

export interface IncidentScenario {
  id: string;
  severity: "P0" | "P1";
  title: string;
  alert: string;
  targetNodeId: string;
  wrongHint: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Milestone {
  id: string;
  title: string;
  detail: string;
  level: "MID" | "SENIOR" | "STAFF";
}

export interface RoadmapTrack {
  id: string;
  code: string;
  title: string;
  status: string;
  strategy: string;
  target: string;
  milestones: Milestone[];
}

export interface QuizQuestion {
  id: string;
  trackId: string;
  trackCode: string;
  nodeId: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyNote {
  id: string;
  trackId: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface CorrectionEntry {
  id: string;
  topic: string;
  claim: string;
  verdict: VerdictType;
  reality: string;
  failureMode: string;
  standard2026: string;
  drill: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  mode: "cloud" | "local";
}

export interface SpecPersistedState {
  xp: number;
  streak: number;
  uptime: number;
  completedMilestones: string[];
  solvedIncidents: string[];
  notes: StudyNote[];
  corrections: CorrectionEntry[];
}