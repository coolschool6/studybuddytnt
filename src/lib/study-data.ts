import { useState, useEffect } from "react";
import type { NotebookData } from "@/components/notebook/types";

const STORAGE_PREFIX = "studyai_nb_";
const SESSION_KEY = "studyai_study_sessions";

export function getAllNotebooks(): NotebookData[] {
  if (typeof window === "undefined") return [];
  const notebooks: NotebookData[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) {
      try {
        const nb = JSON.parse(localStorage.getItem(key) || "{}");
        notebooks.push(nb);
      } catch { /* skip */ }
    }
  }
  return notebooks;
}

export interface StudyStats {
  totalStudyTime: number;
  totalQuizzes: number;
  avgQuizScore: number;
  totalFlashcards: number;
  totalPodcasts: number;
  overallMastery: number;
  streak: number;
  weakTopics: { topic: string; subject: string; mastery: number }[];
  subjectMastery: { subject: string; mastery: number; quizzes: number; avgScore: number; predicted: string }[];
  recentNotebooks: { id: string; name: string; exam: string; mastery: number; lastActive: string }[];
  allItems: { id: string; type: "flashcard" | "quiz" | "podcast" | "resource"; title: string; notebook: string; date: string }[];
}

export function computeStudyStats(): StudyStats {
  const notebooks = getAllNotebooks();

  let totalStudyTime = 0;
  let totalQuizzes = 0;
  let totalQuizScore = 0;
  let totalFlashcards = 0;
  let totalPodcasts = 0;
  let totalMastery = 0;

  const weakTopics: StudyStats["weakTopics"] = [];
  const subjectMastery: StudyStats["subjectMastery"] = [];
  const allItems: StudyStats["allItems"] = [];

  for (const nb of notebooks) {
    totalStudyTime += nb.stats.studyTime || 0;
    totalQuizzes += nb.quizzes.length;
    totalFlashcards += nb.flashcards.length;
    totalPodcasts += nb.podcasts.length;

    if (nb.stats.overallMastery) totalMastery += nb.stats.overallMastery;

    let totalScore = 0;
    let scoreCount = 0;
    for (const q of nb.quizzes) {
      if (q.score !== undefined) {
        totalScore += q.score;
        scoreCount++;
      }
    }
    if (scoreCount > 0) totalQuizScore += totalScore;

    if (nb.flashcards.length > 0 || nb.quizzes.length > 0) {
      const avgMastery = nb.stats.overallMastery || 0;
      const avgQScore = scoreCount > 0 ? Math.round((totalScore / scoreCount) * 10) / 10 : 0;
      subjectMastery.push({
        subject: nb.subject || nb.name,
        mastery: avgMastery,
        quizzes: nb.quizzes.length,
        avgScore: avgQScore,
        predicted: avgMastery >= 80 ? "A" : avgMastery >= 65 ? "B" : avgMastery >= 50 ? "C" : "D",
      });
    }

    for (const t of nb.syllabusProgress || []) {
      if (t.mastery < 60 && t.mastery > 0) {
        weakTopics.push({ topic: t.topic, subject: nb.subject || nb.name, mastery: t.mastery });
      }
    }

    for (const f of nb.flashcards) {
      allItems.push({ id: f.id, type: "flashcard", title: f.front, notebook: nb.name, date: f.createdAt });
    }
    for (const q of nb.quizzes) {
      allItems.push({ id: q.id, type: "quiz", title: q.title, notebook: nb.name, date: q.createdAt });
    }
    for (const p of nb.podcasts) {
      allItems.push({ id: p.id, type: "podcast", title: p.title, notebook: nb.name, date: p.createdAt });
    }
    for (const r of nb.resources) {
      allItems.push({ id: r.id, type: "resource", title: r.title, notebook: nb.name, date: r.generatedAt });
    }
  }

  const streak = computeStreak();
  const overallMastery = notebooks.length > 0 ? Math.round(totalMastery / notebooks.length) : 0;

  const recentNotebooks = notebooks
    .sort((a, b) => {
      const aTime = a.chatHistory[a.chatHistory.length - 1]?.timestamp || a.id;
      const bTime = b.chatHistory[b.chatHistory.length - 1]?.timestamp || b.id;
      return bTime.localeCompare(aTime);
    })
    .slice(0, 5)
    .map((nb) => ({
      id: nb.id,
      name: nb.name,
      exam: nb.exam,
      mastery: nb.stats.overallMastery || 0,
      lastActive: timeAgo(nb.chatHistory[nb.chatHistory.length - 1]?.timestamp),
    }));

  allItems.sort((a, b) => b.date.localeCompare(a.date));

  return {
    totalStudyTime,
    totalQuizzes,
    avgQuizScore: totalQuizzes > 0 ? Math.round(totalQuizScore / totalQuizzes) : 0,
    totalFlashcards,
    totalPodcasts,
    overallMastery,
    streak,
    weakTopics: weakTopics.sort((a, b) => a.mastery - b.mastery).slice(0, 10),
    subjectMastery,
    recentNotebooks,
    allItems,
  };
}

function computeStreak(): number {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const sessions: string[] = raw ? JSON.parse(raw) : [];
    if (sessions.length === 0) return 0;
    const dates = [...new Set(sessions.map((s) => s.split("T")[0]))].sort().reverse();
    let streak = 1;
    const today = new Date().toISOString().split("T")[0];
    if (dates[0] !== today && dates[0] !== getYesterday()) return 0;
    for (let i = 1; i < dates.length; i++) {
      const expected = new Date(dates[i - 1]);
      expected.setDate(expected.getDate() - 1);
      if (dates[i] === expected.toISOString().split("T")[0]) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  } catch {
    return 0;
  }
}

function getYesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

function timeAgo(timestamp?: string): string {
  if (!timestamp) return "never";
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function recordSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const sessions: string[] = raw ? JSON.parse(raw) : [];
    sessions.push(new Date().toISOString());
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessions.slice(-365)));
  } catch { /* ignore */ }
}

export function useStudyStats() {
  const [stats, setStats] = useState<StudyStats>(computeStudyStats);

  useEffect(() => {
    setStats(computeStudyStats());
    const interval = setInterval(() => setStats(computeStudyStats()), 5000);
    return () => clearInterval(interval);
  }, []);

  return stats;
}
