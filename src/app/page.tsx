"use client";

import React from "react";
import { useSpec } from "@/context/SpecContext";
import Sidebar from "@/components/layout/Sidebar";
import MobileHeader from "@/components/layout/MobileHeader";
import MobileNav from "@/components/layout/MobileNav";
import AudioDeck from "@/components/layout/AudioDeck";
import AuthModal from "@/components/layout/AuthModal";
import ArchGameView from "@/components/views/ArchGameView";
import RoadmapView from "@/components/views/RoadmapView";
import QuizView from "@/components/views/QuizView";
import CorrectMeView from "@/components/views/CorrectMeView";
import NotesView from "@/components/views/NotesView";

export default function HomePage() {
  const { activeTab } = useSpec();

  return (
    <div className="min-h-screen bg-blueprint text-ink">
      <MobileHeader />
      <Sidebar />

      <main className="mx-auto max-w-6xl px-3 pb-20 pt-4 sm:px-6 lg:ml-[248px] lg:max-w-none lg:px-8 lg:pb-20 lg:pt-6">
        {activeTab === "arch" && <ArchGameView />}
        {activeTab === "roadmap" && <RoadmapView />}
        {activeTab === "quiz" && <QuizView />}
        {activeTab === "correct" && <CorrectMeView />}
        {activeTab === "notes" && <NotesView />}
      </main>

      <MobileNav />
      <AudioDeck />
      <AuthModal />
    </div>
  );
}