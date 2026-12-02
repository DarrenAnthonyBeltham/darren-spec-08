# DARREN — SPEC 08 // ARCH-SIM

**Interactive 3D Systems Architecture Simulator, Senior Engineering Roadmap & AI Peer-Review Workbench**

---

## Overview

**DARREN — SPEC 08 // ARCH-SIM** is a personal engineering learning workstation built to bridge the gap between everyday feature delivery and Senior/Staff-level production architecture. Instead of passive video watching or static checklists, the platform combines a playable 3D production topology, live incident-response drills, structured technical note-taking, and an AI-powered assumption stress-tester into a single unified workspace.

The curriculum and 3D simulation cover eight core engineering pillars:
1. **Frontend Production & Architecture** (Next.js 16 App Router, `use cache`, React 19 concurrency, Core Web Vitals)
2. **Backend & Database Flow** (TypeScript, Hono, Drizzle ORM, PostgreSQL indexing, ACID row locks)
3. **Real-World Integrations** (Session auth, RBAC, payment gateways, constant-time HMAC webhooks, PostgreSQL RLS)
4. **Testing & Observability** (Vitest, Testcontainers, Playwright E2E, OpenTelemetry distributed tracing)
5. **Applied AI Engineering** (Structured JSON outputs, Hybrid `pgvector` + BM25 RAG, automated evals)
6. **Docker, VPS & Cloud** (Multi-stage non-root containers, Docker Compose networks, Caddy auto-HTTPS, hybrid Vercel + VPS deployments)
7. **Flutter Production Mobile** (Dart 3, Riverpod 3.x, GoRouter, Dio queued interceptors, Drift offline SQLite sync)
8. **System Design & Senior Pillars** (Cache stampede prevention, Transactional Outbox, sliding-window rate limiting, ADRs)

---

## Design Philosophy

Inspired by **Dieter Rams' Swiss Technical Manual** industrial design, motorsport telemetry HUDs, and studio synthesizer hardware, the interface rejects decorative clutter in favor of high-contrast functional clarity:
- **Sky Blue & Crisp White CAD Palette:** `#FFFFFF` primary surfaces paired with `#F5F9FC` blueprint grids, `#0284C7` telemetry accents, `1px` exposed hairline borders, and sharp `2px` corners.
- **Typography:** `Plus Jakarta Sans` for UI hierarchy paired with `JetBrains Mono` for telemetry readouts, latency budgets, and code blueprints.
- **Responsive Engineering Workstation:** Fixed `248px` index rail and docked `48px` Braun Focus Audio Deck on desktop, adapting cleanly to a sticky `56px` header and 5-tab bottom navigation bar on mobile.

---

## Core Modules

### 01 // 3D Arch Game (`ArchViewport` & `ArchGameView`)
- **Interactive 3D Topology:** Eight clickable 3D architecture modules (`Next.js 16 Edge`, `Flutter Client`, `API Gateway & Auth`, `Redis & BullMQ`, `PostgreSQL DB`, `AI / LLM Engine`, `QA & OTel Rig`, and `Docker VPS & Caddy`) linked by live animated data pipes and 3D-to-2D projected CAD labels.
- **Explore & Intel Mode:** Inspect any node to cycle through 32 senior production intel cards featuring real-world gotchas, code blueprints, latency budgets, multi-hop E2E packet traces, and one-click saving to Study Notes.
- **Incident Ops Game:** Diagnose 16 randomized P0/P1 production outages (such as cache stampedes, duplicate payment webhooks, and write-blocking migrations) by orbiting the 3D cluster to locate the failing node and applying the right architectural patch under an SLA uptime meter.

### 02 // Pro Roadmap
- A 40-milestone curriculum tracking progression across `MID`, `SENIOR`, and `STAFF` engineering competencies with real-time completion percentages and XP rewards.

### 03 // Daily Pit-Stop Drill
- A 16-question technical drill filterable by 3D architecture node, complete with code snippets, combo multipliers (`x1`–`x3`), diagnostic explanations, and one-click mistake forwarding to the **Correct Me** workbench.

### 04 // Correct Me AI Workbench
- A server-side Principal Engineer peer-review tool powered by Gemini (`gemini-3.5-flash-lite`) using strict JSON schema enforcement. Submitting any technical assumption or mental model returns a blunt verdict (`ACCURATE`, `PARTIALLY RIGHT`, or `MISCONCEPTION`), the exact production failure mode, the 2026 production standard, and a 10-minute verification drill.

### 05 // Pit-Wall Study Notes
- A split-pane technical notebook tagged by curriculum track, pre-loaded with architecture checklists and integrated directly with the **Correct Me** AI auditor.

### Braun Focus Audio Deck & Procedural SFX
- A zero-asset **Web Audio API** synthesizer built directly into the browser, generating three focus loops (`NIGHT CRUISE // 88 BPM`, `PIT LANE LO-FI // 76 BPM`, and `APEX SPRINT // 118 BPM`) alongside procedural UI sound effects and live audio-reactive rotation in the 3D viewport.

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript | Server-first routing, route handlers, and strict type safety |
| **Styling** | Tailwind CSS v4 (`@theme` tokens), Lucide Icons | Swiss CAD layout, blueprint grids, and responsive design |
| **3D & Motion** | Three.js, GSAP | Procedural WebGL topology, raycasting, and smooth camera fly-to transitions |
| **AI Integration** | `@google/genai` (`gemini-3.5-flash-lite`) | Server-side structured JSON evaluation for the Correct Me workbench |
| **Auth & Sync** | Firebase Auth, Cloud Firestore, `localStorage` | Google/Email sign-in with multi-device cloud persistence and automatic local fallback |
| **Audio** | Native Web Audio API | Zero-dependency procedural focus synth and interactive SFX |

---

## Performance & Security Engineering

- **Isolated WebGL Bundle:** `ArchViewport` is dynamically imported with `ssr: false` inside fixed-height containers to keep initial server HTML fast and Cumulative Layout Shift (`CLS`) at `0.00`.
- **Battery & Frame Throttling:** The Three.js `requestAnimationFrame` loop caps `devicePixelRatio` at `2` and automatically pauses whenever `document.hidden` is true.
- **Server-Only AI Credentials:** All Gemini API calls execute inside `/api/correct-me`, ensuring `GEMINI_API_KEY` never touches client bundles.
- **Zero-Mismatch Hydration:** Browser storage hydrates asynchronously post-mount to avoid React 19 SSR hydration mismatches.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
