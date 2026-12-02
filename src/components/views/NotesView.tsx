"use client";

import React, { useState } from "react";
import { Plus, Save, ShieldAlert, Trash2 } from "lucide-react";
import { ROADMAP_TRACKS } from "@/data/curriculum";
import { useSpec } from "@/context/SpecContext";

export default function NotesView() {
  const { state, saveNote, deleteNote, sendToCorrectMe } = useSpec();
  const [selectedId, setSelectedId] = useState<string | null>(state.notes[0]?.id || null);
  const [trackId, setTrackId] = useState<string>(state.notes[0]?.trackId || "t1");
  const [title, setTitle] = useState<string>(state.notes[0]?.title || "");
  const [body, setBody] = useState<string>(state.notes[0]?.body || "");

  const handleSelectNote = (id: string) => {
    const found = state.notes.find((n) => n.id === id);
    if (!found) return;
    setSelectedId(found.id);
    setTrackId(found.trackId);
    setTitle(found.title);
    setBody(found.body);
  };

  const handleNewNote = () => {
    setSelectedId(null);
    setTrackId("t1");
    setTitle("");
    setBody("");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    saveNote({
      id: selectedId || undefined,
      trackId,
      title: title.trim(),
      body: body.trim(),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface p-4">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-brand">
            SECTION 05 // PIT-WALL ARCHITECTURE NOTEBOOK
          </div>
          <h1 className="mt-0.5 text-lg font-extrabold text-ink sm:text-xl">
            STUDY NOTES ({state.notes.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={handleNewNote}
          className="flex items-center gap-1.5 bg-sky-brand px-3 py-2 font-mono text-xs font-bold text-white hover:bg-sky-deep"
        >
          <Plus className="h-3.5 w-3.5" />
          NEW BLUEPRINT NOTE
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {state.notes.map((n) => {
            const track = ROADMAP_TRACKS.find((t) => t.id === n.trackId);
            const active = n.id === selectedId;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => handleSelectNote(n.id)}
                className={`w-full border p-3 text-left transition-colors ${
                  active
                    ? "border-sky-brand bg-sky-tint/40"
                    : "border-line bg-surface hover:border-sky-brand"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-sky-brand">
                  <span>TRACK {track?.code || "01"}</span>
                  <span className="text-ink-muted">{n.updatedAt}</span>
                </div>
                <div className="mt-1 truncate text-xs font-bold text-ink">{n.title}</div>
                <p className="mt-1 line-clamp-2 text-[11px] text-ink-secondary">{n.body}</p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSave} className="space-y-3 border border-line bg-surface p-4 lg:col-span-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[10px] font-bold text-ink">TRACK TAG</label>
              <select
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                className="mt-1 w-full border border-line bg-blueprint px-2.5 py-2 font-mono text-xs text-ink focus:border-sky-brand focus:outline-none"
              >
                {ROADMAP_TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code} — {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] font-bold text-ink">NOTE TITLE</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Hono + Drizzle Transaction Pattern"
                className="mt-1 w-full border border-line bg-blueprint px-3 py-2 text-xs font-semibold text-ink focus:border-sky-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-bold text-ink">
              TECHNICAL SPECIFICATION / NOTES
            </label>
            <textarea
              rows={11}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your architecture notes, SQL queries, or system trade-offs..."
              className="mt-1 w-full border border-line bg-blueprint p-3 font-mono text-xs leading-relaxed text-ink focus:border-sky-brand focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <div className="flex items-center gap-2">
              {selectedId && (
                <button
                  type="button"
                  onClick={() => {
                    deleteNote(selectedId);
                    handleNewNote();
                  }}
                  className="flex items-center gap-1 border border-err bg-err-bg px-2.5 py-1.5 font-mono text-xs font-semibold text-err"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  DELETE
                </button>
              )}

              {body.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    const track = ROADMAP_TRACKS.find((t) => t.id === trackId);
                    sendToCorrectMe(
                      `${track?.code || "01"} — ${track?.title || "Architecture"}`,
                      `${title}\n\n${body}`
                    );
                  }}
                  className="flex items-center gap-1 border border-warn bg-warn-bg px-2.5 py-1.5 font-mono text-xs font-semibold text-warn"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  AUDIT WITH CORRECT ME
                </button>
              )}
            </div>

            <button
              type="submit"
              className="flex items-center gap-1.5 bg-sky-brand px-4 py-2 font-mono text-xs font-bold text-white hover:bg-sky-deep"
            >
              <Save className="h-3.5 w-3.5" />
              SAVE NOTE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}