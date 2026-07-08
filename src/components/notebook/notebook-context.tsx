"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { NotebookData, UploadedFile, AIResource, Flashcard, Quiz, Podcast, ChatMessage, AiMode } from "./types";

function makeId() { return Math.random().toString(36).slice(2, 9); }

function createSampleNotebook(id: string, name: string): NotebookData {
  return {
    id, name, exam: name.includes("CAPE") ? "CAPE" : name.includes("SEA") ? "SEA" : "CSEC",
    subject: name.replace(/^(CSEC|CAPE|SEA)\s/, ""),
    sources: [
      { id: "s1", name: "Cell Biology Notes.pdf", type: "pdf", pages: 12, status: "ready", progress: 100, uploadedAt: new Date().toISOString() },
      { id: "s2", name: "Photosynthesis Worksheet.pdf", type: "pdf", pages: 3, status: "ready", progress: 100, uploadedAt: new Date().toISOString() },
      { id: "s3", name: "YouTube - Cell Division", type: "youtube", duration: "14:32", status: "ready", progress: 100, uploadedAt: new Date().toISOString() },
    ],
    resources: [
      { id: "r1", type: "summary", title: "Chapter Summary", content: "This chapter covers the fundamental concepts of cell biology including cell structure, organelles, and their functions. The key topics include the cell membrane, nucleus, mitochondria, and chloroplasts.", sourceFileId: "s1", generatedAt: new Date().toISOString() },
      { id: "r2", type: "key-points", title: "Key Points", content: "• Cells are the basic unit of life\n• Prokaryotic vs Eukaryotic cells\n• Cell membrane controls passage of substances\n• Mitochondria = powerhouse of the cell\n• Chloroplasts = site of photosynthesis", sourceFileId: "s1", generatedAt: new Date().toISOString() },
      { id: "r3", type: "definitions", title: "Key Definitions", content: "**Nucleus:** Contains genetic material (DNA) and controls cell activities\n**Mitochondria:** Organelle responsible for cellular respiration\n**Chloroplast:** Site of photosynthesis in plant cells\n**Cell Membrane:** Semi-permeable barrier controlling substance movement", sourceFileId: "s1", generatedAt: new Date().toISOString() },
    ],
    flashcards: [
      { id: "f1", front: "What is the function of mitochondria?", back: "Mitochondria are the powerhouse of the cell — they produce ATP through cellular respiration.", confidence: 3, createdAt: new Date().toISOString() },
      { id: "f2", front: "Define osmosis", back: "Osmosis is the movement of water molecules across a semi-permeable membrane from a region of high water concentration to low water concentration.", confidence: 2, createdAt: new Date().toISOString() },
      { id: "f3", front: "What are the stages of mitosis?", back: "Prophase, Metaphase, Anaphase, Telophase (PMAT)", confidence: 4, createdAt: new Date().toISOString() },
      { id: "f4", front: "Difference between plant and animal cells", back: "Plant cells have cell wall, chloroplasts, and a large central vacuole. Animal cells do not.", confidence: 3, createdAt: new Date().toISOString() },
      { id: "f5", front: "What is photosynthesis?", back: "Photosynthesis is the process by which plants convert light energy into chemical energy (glucose) using carbon dioxide and water, releasing oxygen as a byproduct.", confidence: 1, createdAt: new Date().toISOString() },
    ],
    quizzes: [
      {
        id: "q1", title: "Cell Biology Basics", sourceFileId: "s1",
        questions: [
          { id: "qq1", type: "mcq", question: "Which organelle is known as the powerhouse of the cell?", options: ["Nucleus", "Mitochondria", "Chloroplast", "Ribosome"], correctAnswer: "Mitochondria", marks: 2, explanation: "Mitochondria produce ATP through cellular respiration." },
          { id: "qq2", type: "mcq", question: "What controls the passage of substances into and out of the cell?", options: ["Cell wall", "Nucleus", "Cell membrane", "Cytoplasm"], correctAnswer: "Cell membrane", marks: 2, explanation: "The cell membrane is semi-permeable." },
          { id: "qq3", type: "short-answer", question: "Name the process by which plants make their own food.", correctAnswer: "Photosynthesis", marks: 3, explanation: "Plants use sunlight, CO2, and water to produce glucose." },
        ],
        completed: true, score: 5, totalMarks: 7, createdAt: new Date().toISOString(),
      },
    ],
    podcasts: [
      {
        id: "p1", title: "Cell Division Explained", sourceFileId: "s3", duration: "12:34",
        transcript: [
          { time: "0:00", speaker: "Host 1", text: "Welcome to today's study session on cell division." },
          { time: "0:45", speaker: "Host 2", text: "Let's start with mitosis — the process of cell division for growth and repair." },
          { time: "2:30", speaker: "Host 1", text: "Mitosis has four main stages: Prophase, Metaphase, Anaphase, and Telophase." },
        ],
        chapters: [{ time: "0:00", title: "Introduction" }, { time: "0:45", title: "Mitosis Overview" }, { time: "2:30", title: "Stages of Mitosis" }],
        keyTakeaways: ["Mitosis produces 2 identical daughter cells", "Meiosis produces 4 genetically different cells", "DNA replication occurs in interphase"],
        createdAt: new Date().toISOString(),
      },
    ],
    chatHistory: [
      { role: "ai", text: "I've read your uploaded documents. I'm in **Tutor mode**. Ask me anything about Cell Biology, Photosynthesis, or Cell Division — I'll explain based on your notes with citations.", timestamp: new Date().toISOString() },
    ],
    folders: [],
    syllabusProgress: [
      { topic: "Cell Structure", completed: true, mastery: 85 },
      { topic: "Cell Division", completed: true, mastery: 70 },
      { topic: "Photosynthesis", completed: false, mastery: 45 },
      { topic: "Respiration", completed: false, mastery: 30 },
    ],
    stats: { studyTime: 840, quizzesCompleted: 1, flashcardsReviewed: 15, podcastsListened: 2, topicsMastered: 2, overallMastery: 62 },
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
  const [notebook, setNotebook] = useState<NotebookData>(() => createSampleNotebook(id, name || "CSEC Biology"));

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
