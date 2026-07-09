"use client";

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { NotebookData, UploadedFile, AIResource, Flashcard, Quiz, Podcast, ChatMessage, AiMode } from "./types";

function makeId() { return Math.random().toString(36).slice(2, 9); }

const STORAGE_PREFIX = "studyai_nb_";

function loadNotebook(id: string, name: string): NotebookData {
  try {
    const stored = localStorage.getItem(STORAGE_PREFIX + id);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return createFreshNotebook(id, name);
}

function saveNotebook(nb: NotebookData) {
  try {
    localStorage.setItem(STORAGE_PREFIX + nb.id, JSON.stringify(nb));
  } catch { /* ignore */ }
}

function createFreshNotebook(id: string, name: string): NotebookData {
  return {
    id, name, exam: name.includes("CAPE") ? "CAPE" : name.includes("SEA") ? "SEA" : "CSEC",
    subject: name.replace(/^(CSEC|CAPE|SEA)\s/, ""),
    sources: [],
    resources: [],
    flashcards: [],
    quizzes: [],
    podcasts: [],
    chatHistory: [
      { role: "ai", text: "I'm your **AI Study Assistant**. Upload your materials or start chatting — I'll help you with explanations, flashcards, quizzes, and more.", timestamp: new Date().toISOString() },
    ],
    folders: [],
    syllabusProgress: [
      { topic: "Topic 1", completed: false, mastery: 0 },
      { topic: "Topic 2", completed: false, mastery: 0 },
      { topic: "Topic 3", completed: false, mastery: 0 },
      { topic: "Topic 4", completed: false, mastery: 0 },
    ],
    stats: { studyTime: 0, quizzesCompleted: 0, flashcardsReviewed: 0, podcastsListened: 0, topicsMastered: 0, overallMastery: 0 },
  };
}

interface NotebookCtx {
  notebook: NotebookData;
  activeView: { type: "source" | "resource" | "flashcard" | "quiz" | "podcast" | "chat"; id?: string };
  setActiveView: (v: NotebookCtx["activeView"]) => void;
  aiMode: AiMode;
  setAiMode: (m: AiMode) => void;
  addFile: (f: UploadedFile) => void;
  removeFile: (id: string) => void;
  updateFileStatus: (id: string, status: UploadedFile["status"], progress: number) => void;
  updateFileContent: (id: string, content: string) => void;
  addResource: (r: AIResource) => void;
  addFlashcard: (f: Flashcard) => void;
  updateFlashcardConfidence: (id: string, c: number) => void;
  addQuiz: (q: Quiz) => void;
  answerQuizQuestion: (quizId: string, questionId: string, answer: string) => void;
  addPodcast: (p: Podcast) => void;
  addChatMessage: (m: ChatMessage) => void;
  updateStats: (partial: Partial<NotebookData["stats"]>) => void;
  setNotebookName: (name: string) => void;
  toggleSyllabusTopic: (topic: string) => void;
}

const NotebookCtx = createContext<NotebookCtx | null>(null);

export function NotebookProvider({ id, name, children }: { id: string; name?: string; children: ReactNode }) {
  const [notebook, setNotebook] = useState<NotebookData>(() => loadNotebook(id, name || "CSEC Biology"));

  useEffect(() => {
    saveNotebook(notebook);
  }, [notebook]);

  const update = useCallback((fn: (d: NotebookData) => NotebookData) => setNotebook(fn), []);

  const [activeView, setActiveView] = useState<NotebookCtx["activeView"]>({ type: "chat" });
  const [aiMode, setAiMode] = useState<AiMode>("tutor");

  const ctx: NotebookCtx = {
    notebook, activeView, setActiveView, aiMode, setAiMode,
    addFile: (f) => update((d) => ({ ...d, sources: [...d.sources, f] })),
    removeFile: (id) => update((d) => ({ ...d, sources: d.sources.filter((s) => s.id !== id) })),
    updateFileStatus: (id, status, progress) => update((d) => ({
      ...d, sources: d.sources.map((s) => s.id === id ? { ...s, status, progress } : s),
    })),
    updateFileContent: (id, content) => update((d) => ({
      ...d, sources: d.sources.map((s) => s.id === id ? { ...s, content } : s),
    })),
    addResource: (r) => update((d) => ({ ...d, resources: [...d.resources, r] })),
    addFlashcard: (f) => update((d) => ({ ...d, flashcards: [...d.flashcards, f] })),
    updateFlashcardConfidence: (id, c) => update((d) => ({
      ...d, flashcards: d.flashcards.map((f) => f.id === id ? { ...f, confidence: c as 0|1|2|3|4|5 } : f),
    })),
    addQuiz: (q) => update((d) => ({ ...d, quizzes: [...d.quizzes, q] })),
    answerQuizQuestion: (quizId, questionId, answer) => update((d) => ({
      ...d, quizzes: d.quizzes.map((q) => q.id === quizId ? {
        ...q, questions: q.questions.map((qq) => qq.id === questionId ? { ...qq, userAnswer: answer } : qq),
      } : q),
    })),
    addPodcast: (p) => update((d) => ({ ...d, podcasts: [...d.podcasts, p] })),
    addChatMessage: (m) => update((d) => ({ ...d, chatHistory: [...d.chatHistory, m] })),
    updateStats: (partial) => update((d) => ({ ...d, stats: { ...d.stats, ...partial } })),
    setNotebookName: (name) => update((d) => ({ ...d, name })),
    toggleSyllabusTopic: (topic) => update((d) => ({
      ...d, syllabusProgress: d.syllabusProgress.map((t) => t.topic === topic ? { ...t, completed: !t.completed } : t),
    })),
  };

  return <NotebookCtx.Provider value={ctx}>{children}</NotebookCtx.Provider>;
}

export function useNotebook() {
  const ctx = useContext(NotebookCtx);
  if (!ctx) throw new Error("useNotebook must be inside NotebookProvider");
  return ctx;
}
