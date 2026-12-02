"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { audioEngine } from "@/lib/audio-engine";
import { STARTER_NOTES } from "@/data/curriculum";
import {
  AudioPresetId,
  CorrectionEntry,
  SpecPersistedState,
  StudyNote,
  TabId,
  UserProfile,
} from "@/types/spec";

const STORAGE_KEY = "darren_spec08_state_v1";

const DEFAULT_STATE: SpecPersistedState = {
  xp: 240,
  streak: 1,
  uptime: 100,
  completedMilestones: ["01-1", "01-3"],
  solvedIncidents: [],
  notes: STARTER_NOTES,
  corrections: [],
};

interface PrefillClaim {
  topic: string;
  claim: string;
}

interface SpecContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  state: SpecPersistedState;
  user: UserProfile;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  audioPlaying: boolean;
  audioPreset: AudioPresetId;
  sfxEnabled: boolean;
  toggleAudio: () => void;
  selectAudioPreset: (preset: AudioPresetId) => void;
  toggleSfx: () => void;
  addXp: (amount: number) => void;
  adjustUptime: (delta: number) => void;
  resetUptime: () => void;
  toggleMilestone: (id: string) => void;
  markIncidentSolved: (id: string) => void;
  saveNote: (note: Omit<StudyNote, "id" | "updatedAt"> & { id?: string }) => void;
  deleteNote: (id: string) => void;
  addCorrection: (entry: Omit<CorrectionEntry, "id" | "createdAt">) => void;
  prefillClaim: PrefillClaim | null;
  sendToCorrectMe: (topic: string, claim: string) => void;
  clearPrefillClaim: () => void;
  focusedQuizNodeId: string | null;
  launchNodeQuiz: (nodeId: string) => void;
  clearFocusedQuizNode: () => void;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, pass: string) => Promise<void>;
  registerEmail: (email: string, pass: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  cloudReady: boolean;
}

const LOCAL_USER: UserProfile = {
  uid: "local-darren",
  email: "local@spec08.dev",
  displayName: "DARREN // LOCAL",
  mode: "local",
};

const SpecContext = createContext<SpecContextValue | null>(null);

export function SpecProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTabState] = useState<TabId>("arch");
  const [state, setState] = useState<SpecPersistedState>(DEFAULT_STATE);
  const [user, setUser] = useState<UserProfile>(LOCAL_USER);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioPreset, setAudioPreset] = useState<AudioPresetId>("cruise");
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [prefillClaim, setPrefillClaim] = useState<PrefillClaim | null>(null);
  const [focusedQuizNodeId, setFocusedQuizNodeId] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabState(tab);
    if (tab !== "correct") {
      setPrefillClaim(null);
    }
    if (tab !== "quiz") {
      setFocusedQuizNodeId(null);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      hasLoadedRef.current = true;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SpecPersistedState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            notes: parsed.notes && parsed.notes.length > 0 ? parsed.notes : prev.notes,
          }));
        }
      } catch {
        setState(DEFAULT_STATE);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const firebaseAuth = auth;
    const firestoreDb = db;
    if (!firebaseAuth || !firestoreDb) return;

    const unsub = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!fbUser) {
        setUser(LOCAL_USER);
        return;
      }
      setUser({
        uid: fbUser.uid,
        email: fbUser.email || "user@spec08.dev",
        displayName: fbUser.displayName || fbUser.email?.split("@")[0] || "ENGINEER",
        mode: "cloud",
      });
      try {
        const snap = await getDoc(doc(firestoreDb, "spec08_users", fbUser.uid));
        if (snap.exists()) {
          const remote = snap.data() as Partial<SpecPersistedState>;
          setState((prev) => ({ ...prev, ...remote }));
        }
      } catch {
        return;
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!hasLoadedRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      return;
    }
    const firestoreDb = db;
    if (user.mode === "cloud" && firestoreDb) {
      setDoc(doc(firestoreDb, "spec08_users", user.uid), state, { merge: true }).catch(() => {});
    }
  }, [state, user]);

  const toggleAudio = useCallback(() => {
    setAudioPlaying((prev) => {
      if (prev) {
        audioEngine.stop();
        return false;
      }
      audioEngine.start(audioPreset);
      return true;
    });
  }, [audioPreset]);

  const selectAudioPreset = useCallback((preset: AudioPresetId) => {
    setAudioPreset(preset);
    audioEngine.setPreset(preset);
    audioEngine.playSfx("click");
  }, []);

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      audioEngine.setSfxEnabled(next);
      return next;
    });
  }, []);

  const addXp = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, xp: Math.max(0, prev.xp + amount) }));
  }, []);

  const adjustUptime = useCallback((delta: number) => {
    setState((prev) => ({ ...prev, uptime: Math.max(0, Math.min(100, prev.uptime + delta)) }));
  }, []);

  const resetUptime = useCallback(() => {
    setState((prev) => ({ ...prev, uptime: 100 }));
  }, []);

  const toggleMilestone = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.completedMilestones.includes(id);
      const completedMilestones = exists
        ? prev.completedMilestones.filter((m) => m !== id)
        : [...prev.completedMilestones, id];
      const xp = exists ? Math.max(0, prev.xp - 50) : prev.xp + 50;
      audioEngine.playSfx(exists ? "click" : "success");
      return { ...prev, completedMilestones, xp };
    });
  }, []);

  const markIncidentSolved = useCallback((id: string) => {
    setState((prev) => {
      if (prev.solvedIncidents.includes(id)) return prev;
      return { ...prev, solvedIncidents: [...prev.solvedIncidents, id] };
    });
  }, []);

  const saveNote = useCallback(
    (input: Omit<StudyNote, "id" | "updatedAt"> & { id?: string }) => {
      const now = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        if (input.id) {
          return {
            ...prev,
            notes: prev.notes.map((n) =>
              n.id === input.id
                ? { ...n, title: input.title, body: input.body, trackId: input.trackId, updatedAt: now }
                : n
            ),
          };
        }
        const created: StudyNote = {
          id: `note-${Date.now()}`,
          trackId: input.trackId,
          title: input.title,
          body: input.body,
          updatedAt: now,
        };
        return { ...prev, notes: [created, ...prev.notes], xp: prev.xp + 20 };
      });
      audioEngine.playSfx("success");
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
    audioEngine.playSfx("click");
  }, []);

  const addCorrection = useCallback((entry: Omit<CorrectionEntry, "id" | "createdAt">) => {
    const created: CorrectionEntry = {
      ...entry,
      id: `corr-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      corrections: [created, ...prev.corrections],
      xp: prev.xp + 35,
    }));
  }, []);

  const sendToCorrectMe = useCallback((topic: string, claim: string) => {
    setPrefillClaim({ topic, claim });
    setActiveTabState("correct");
    audioEngine.playSfx("click");
  }, []);

  const clearPrefillClaim = useCallback(() => setPrefillClaim(null), []);

  const launchNodeQuiz = useCallback((nodeId: string) => {
    setFocusedQuizNodeId(nodeId);
    setActiveTabState("quiz");
    audioEngine.playSfx("click");
  }, []);

  const clearFocusedQuizNode = useCallback(() => setFocusedQuizNodeId(null), []);

  const signInGoogle = useCallback(async () => {
    const firebaseAuth = auth;
    if (!firebaseAuth) throw new Error("Firebase env keys not configured.");
    await signInWithPopup(firebaseAuth, googleProvider);
    setAuthModalOpen(false);
  }, []);

  const signInEmail = useCallback(async (email: string, pass: string) => {
    const firebaseAuth = auth;
    if (!firebaseAuth) throw new Error("Firebase env keys not configured.");
    await signInWithEmailAndPassword(firebaseAuth, email, pass);
    setAuthModalOpen(false);
  }, []);

  const registerEmail = useCallback(async (email: string, pass: string) => {
    const firebaseAuth = auth;
    if (!firebaseAuth) throw new Error("Firebase env keys not configured.");
    await createUserWithEmailAndPassword(firebaseAuth, email, pass);
    setAuthModalOpen(false);
  }, []);

  const signOutUser = useCallback(async () => {
    const firebaseAuth = auth;
    if (firebaseAuth) await signOut(firebaseAuth);
    setUser(LOCAL_USER);
    setAuthModalOpen(false);
  }, []);

  const value = useMemo<SpecContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      state,
      user,
      authModalOpen,
      setAuthModalOpen,
      audioPlaying,
      audioPreset,
      sfxEnabled,
      toggleAudio,
      selectAudioPreset,
      toggleSfx,
      addXp,
      adjustUptime,
      resetUptime,
      toggleMilestone,
      markIncidentSolved,
      saveNote,
      deleteNote,
      addCorrection,
      prefillClaim,
      sendToCorrectMe,
      clearPrefillClaim,
      focusedQuizNodeId,
      launchNodeQuiz,
      clearFocusedQuizNode,
      signInGoogle,
      signInEmail,
      registerEmail,
      signOutUser,
      cloudReady: isFirebaseConfigured,
    }),
    [
      activeTab,
      setActiveTab,
      state,
      user,
      authModalOpen,
      audioPlaying,
      audioPreset,
      sfxEnabled,
      toggleAudio,
      selectAudioPreset,
      toggleSfx,
      addXp,
      adjustUptime,
      resetUptime,
      toggleMilestone,
      markIncidentSolved,
      saveNote,
      deleteNote,
      addCorrection,
      prefillClaim,
      sendToCorrectMe,
      clearPrefillClaim,
      focusedQuizNodeId,
      launchNodeQuiz,
      clearFocusedQuizNode,
      signInGoogle,
      signInEmail,
      registerEmail,
      signOutUser,
    ]
  );

  return <SpecContext.Provider value={value}>{children}</SpecContext.Provider>;
}

export function useSpec() {
  const ctx = useContext(SpecContext);
  if (!ctx) throw new Error("useSpec must be used inside SpecProvider");
  return ctx;
}