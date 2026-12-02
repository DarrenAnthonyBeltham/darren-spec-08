"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { useSpec } from "@/context/SpecContext";

export default function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    user,
    cloudReady,
    signInGoogle,
    signInEmail,
    registerEmail,
    signOutUser,
  } = useSpec();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!authModalOpen) return null;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isRegister) {
        await registerEmail(email, password);
      } else {
        await signInEmail(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="w-full max-w-md border border-line-strong bg-surface p-5">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div>
            <div className="font-mono text-[10px] font-bold text-sky-brand">
              IDENTITY &amp; TELEMETRY SYNC
            </div>
            <h2 className="text-base font-extrabold text-ink">ENGINEER ACCOUNT</h2>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="border border-line p-1 text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 border border-line bg-blueprint p-3 font-mono text-xs">
          <div>ACTIVE PROFILE: {user.displayName}</div>
          <div className="mt-0.5 text-[11px] text-sky-brand">
            STORAGE MODE: {user.mode === "cloud" ? "FIREBASE CLOUD + LOCAL" : "LOCAL BROWSER STORAGE"}
          </div>
        </div>

        {!cloudReady ? (
          <div className="mt-3 border border-warn bg-warn-bg p-3 text-xs text-ink">
            Firebase environment keys are currently empty in <code>.env.local</code>. Your XP, roadmap progress, notes, and AI audits are saved automatically in Local Session mode. Add your Firebase keys anytime to enable multi-device Cloud sync.
          </div>
        ) : user.mode === "cloud" ? (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => signOutUser()}
              className="w-full border border-err bg-err-bg py-2 font-mono text-xs font-bold text-err"
            >
              SIGN OUT OF CLOUD SESSION
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <button
              type="button"
              onClick={async () => {
                setError(null);
                try {
                  await signInGoogle();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Google Sign-In failed.");
                }
              }}
              className="w-full border border-ink bg-ink py-2 font-mono text-xs font-bold text-white hover:bg-sky-deep hover:border-sky-deep"
            >
              CONTINUE WITH GOOGLE
            </button>

            <form onSubmit={handleEmailAuth} className="space-y-2.5 border-t border-line pt-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="engineer@domain.com"
                className="w-full border border-line bg-blueprint px-3 py-2 text-xs text-ink"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full border border-line bg-blueprint px-3 py-2 text-xs text-ink"
              />
              {error && <div className="font-mono text-[11px] text-err">{error}</div>}
              <button
                type="submit"
                disabled={busy}
                className="w-full bg-sky-brand py-2 font-mono text-xs font-bold text-white hover:bg-sky-deep"
              >
                {isRegister ? "CREATE CLOUD ACCOUNT" : "SIGN IN WITH EMAIL"}
              </button>
              <button
                type="button"
                onClick={() => setIsRegister((prev) => !prev)}
                className="w-full text-center font-mono text-[11px] text-ink-secondary hover:text-sky-brand"
              >
                {isRegister ? "Already have an account? Sign in" : "Need an account? Register"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}