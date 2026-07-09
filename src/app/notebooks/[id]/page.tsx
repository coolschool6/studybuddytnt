"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { NotebookProvider, useNotebook } from "@/components/notebook/notebook-context";
import ResourceSidebar from "@/components/notebook/resource-sidebar";
import FlashcardViewer from "@/components/notebook/flashcard-viewer";
import QuizViewer from "@/components/notebook/quiz-viewer";
import PodcastPlayer from "@/components/notebook/podcast-player";
import { UploadProgress } from "@/components/notebook/upload-zone";
import type { AiMode, Flashcard, Quiz, QuizQuestion, Podcast } from "@/components/notebook/types";
import {
  ArrowLeft,
  FileText,
  Bot,
  Send,
  Sparkles,
  Headphones,
  BrainCircuit,
  Lightbulb,
  ChevronRight,
  BookOpen,
  MessageSquare,
  Loader2,
  X,
} from "lucide-react";
import { chatWithAI, generateFlashcards, generateQuiz, generatePodcastScript } from "@/lib/ai";
import { aiModes } from "@/components/notebook/types";
import { recordSession } from "@/lib/study-data";

function NotebookContent() {
  const params = useParams();
  const { notebook, activeView, setActiveView, aiMode, setAiMode, addChatMessage, addFlashcard, addQuiz, addPodcast, addResource } = useNotebook();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => { recordSession(); }, []);

  async function sendMessage() {
    if (!message.trim() || loading) return;
    const userMsg = message;
    addChatMessage({ role: "user", text: userMsg, timestamp: new Date().toISOString() });
    setMessage("");
    setLoading(true);

    try {
      const sources = notebook.sources
        .filter((s) => s.status === "ready" && s.content)
        .map((s) => ({ name: s.name, content: s.content }));

      const history = [...notebook.chatHistory, { role: "user" as const, text: userMsg }];
      const response = await chatWithAI(history, aiMode, sources);
      addChatMessage({ role: "ai", text: response, timestamp: new Date().toISOString() });
    } catch {
      addChatMessage({ role: "ai", text: "Sorry, I encountered an error. Please try again.", timestamp: new Date().toISOString() });
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate(type: string) {
    setGenerating(true);
    const subject = notebook.subject || "CSEC Biology";
    const firstSource = notebook.sources.find((s) => s.status === "ready");
    const sourceName = firstSource?.name || "Notes";
    const sourceContent = firstSource?.content || "";

    try {
      if (type === "flashcards") {
        const cards = await generateFlashcards(sourceContent, sourceName, subject);
        for (const c of cards) {
          addFlashcard({
            id: Math.random().toString(36).slice(2, 9),
            front: c.front, back: c.back,
            confidence: 3, createdAt: new Date().toISOString(),
          } as Flashcard);
        }
        setActiveView({ type: "flashcard" });
        addChatMessage({ role: "ai", text: `Generated **${cards.length} flashcards** for ${subject}. Open the Flashcards tab to study them.`, timestamp: new Date().toISOString() });
      } else if (type === "quiz") {
        const questions = await generateQuiz(sourceContent, sourceName, subject);
        const qId = Math.random().toString(36).slice(2, 9);
        addQuiz({
          id: qId, title: `${subject} Quiz`, sourceFileId: "",
          questions: questions.map((q: { type: string; question: string; options?: string[]; correctAnswer: string; marks: number; explanation: string }, i: number) => ({
            id: `q${i}`, type: q.type, question: q.question, options: q.options,
            correctAnswer: q.correctAnswer, marks: q.marks, explanation: q.explanation,
          }) as QuizQuestion),
          completed: false, totalMarks: questions.reduce((s: number, q: { marks: number }) => s + q.marks, 0),
          createdAt: new Date().toISOString(),
        } as Quiz);
        setActiveView({ type: "quiz" });
        addChatMessage({ role: "ai", text: `Created a **${subject} quiz** with ${questions.length} questions. Open the Quiz tab to take it.`, timestamp: new Date().toISOString() });
      } else if (type === "podcast") {
        const script = await generatePodcastScript(sourceContent, sourceName, subject);
        if (script) {
          addPodcast({
            id: Math.random().toString(36).slice(2, 9),
            title: script.title,
            sourceFileId: "",
            duration: script.chapters.length > 0 ? script.chapters[script.chapters.length - 1].time : "8:00",
            transcript: script.transcript,
            chapters: script.chapters,
            keyTakeaways: script.keyTakeaways,
            createdAt: new Date().toISOString(),
          } as Podcast);
          setActiveView({ type: "podcast" });
          addChatMessage({ role: "ai", text: `Generated podcast: **${script.title}**. Open the Podcast tab to listen.`, timestamp: new Date().toISOString() });
        }
      } else if (type === "summary") {
        const msg = await chatWithAI([{ role: "user", text: `Write a concise summary of ${subject} based on ${sourceName}` }], "revision");
        addResource({ id: Math.random().toString(36).slice(2, 9), type: "summary", title: `${subject} Summary`, content: msg, sourceFileId: "", generatedAt: new Date().toISOString() });
        addChatMessage({ role: "ai", text: `**Summary generated** for ${subject}:\n\n${msg}`, timestamp: new Date().toISOString() });
      } else if (type === "study-guide") {
        const msg = await chatWithAI([{ role: "user", text: `Create a study guide for ${subject} covering key topics, formulas, and exam tips.` }], "revision");
        addResource({ id: Math.random().toString(36).slice(2, 9), type: "key-points", title: `${subject} Study Guide`, content: msg, sourceFileId: "", generatedAt: new Date().toISOString() });
        addChatMessage({ role: "ai", text: `**Study guide created** for ${subject}:\n\n${msg}`, timestamp: new Date().toISOString() });
      } else {
        addChatMessage({ role: "ai", text: `I'll work on a **${type}** for ${subject}. Try flashcards, quizzes, or podcasts in the meantime!`, timestamp: new Date().toISOString() });
      }
    } catch {
      addChatMessage({ role: "ai", text: "Sorry, I couldn't generate that right now. Please try again.", timestamp: new Date().toISOString() });
    } finally {
      setGenerating(false);
    }
  }

  const uploadingFiles = notebook.sources.filter((s) => s.status === "uploading" || s.status === "processing");

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Notebook top bar */}
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link href="/notebooks" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Separator orientation="vertical" className="h-5" />
          <div>
            <h1 className="text-sm font-semibold text-foreground">{notebook.name}</h1>
            <p className="text-[11px] text-muted-foreground">{notebook.sources.length} sources · {notebook.stats.overallMastery}% mastery</p>
          </div>
        </div>
        <Badge variant="secondary" className="bg-green-500/15 text-green-400 text-[10px]">
          <span className="mr-1 h-1.5 w-1.5 rounded-full bg-green-400 inline-block" />
          {notebook.exam}
        </Badge>
      </div>

      {/* 3-panel workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* ─── Sources Panel (Left) ─── */}
        <ResourceSidebar />

        {/* ─── Center: Chat or Viewer ─── */}
        {activeView.type === "flashcard" ? (
          <div className="flex flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2">
              <h2 className="text-xs font-semibold text-foreground">Flashcards</h2>
              <button onClick={() => setActiveView({ type: "chat" })} className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FlashcardViewer />
            </div>
          </div>
        ) : activeView.type === "quiz" ? (
          <div className="flex flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2">
              <h2 className="text-xs font-semibold text-foreground">Quiz</h2>
              <button onClick={() => setActiveView({ type: "chat" })} className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <QuizViewer />
            </div>
          </div>
        ) : activeView.type === "podcast" ? (
          <div className="flex flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2">
              <h2 className="text-xs font-semibold text-foreground">Podcast</h2>
              <button onClick={() => setActiveView({ type: "chat" })} className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <PodcastPlayer />
            </div>
          </div>
        ) : (
          /* ─── Chat Panel (Center) ─── */
          <div className="flex flex-1 flex-col">
            {/* Mode selector */}
            <div className="flex items-center gap-1 border-b border-border bg-card px-4 py-1.5 overflow-x-auto">
              {aiModes.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setAiMode(m.id as AiMode)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    aiMode === m.id
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <span>{m.icon}</span>
                  {m.label}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-500 mr-1" />
                  Sources: {notebook.sources.filter((s) => s.status === "ready").length} active
                </span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {notebook.chatHistory.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
                >
                  {msg.role === "ai" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-card border border-border/50 rounded-tl-sm"
                    }`}
                  >
                    {msg.text.split("\n").map((line, j) => (
                      <p key={j}>{line}</p>
                    ))}
                    {msg.role === "ai" && msg.citations && msg.citations.length > 0 && (
                      <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
                        {msg.citations.map((c, k) => (
                          <span key={k} className="flex items-center gap-1 cursor-pointer hover:text-primary transition-colors">
                            <FileText className="h-3 w-3" /> [{k + 1}] {c.document}{c.page ? ` p.${c.page}` : ""}
                          </span>
                        ))}
                      </div>
                    )}
                    {msg.role === "ai" && (!msg.citations || msg.citations.length === 0) && notebook.sources.length > 0 && (
                      <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          Sources: {notebook.sources.filter((s) => s.status === "ready").length} files
                        </span>
                      </div>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">AS</AvatarFallback>
                    </Avatar>
                  )}
                </motion.div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Input bar */}
            <div className="border-t border-border bg-card p-3">
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <Input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendMessage())}
                    placeholder={`Ask about your sources in ${aiMode} mode...`}
                    className="h-10 border-border/50 bg-background pr-10 text-sm"
                  />
                </div>
                <Button onClick={sendMessage} size="icon" className="h-10 w-10 shrink-0" disabled={!message.trim() || loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ─── Studio Panel (Right) ─── */}
        <aside className="hidden w-72 shrink-0 border-l border-border bg-card lg:flex lg:flex-col">
          <div className="border-b border-border px-4 py-2.5">
            <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Studio</h2>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <StudioTile icon={Headphones} label="Podcast" color="text-orange-400" bg="bg-orange-500/10" onClick={() => handleGenerate("podcast")} />
              <StudioTile icon={BrainCircuit} label="Quiz" color="text-blue-400" bg="bg-blue-500/10" onClick={() => handleGenerate("quiz")} />
              <StudioTile icon={Sparkles} label="Flashcards" color="text-purple-400" bg="bg-purple-500/10" onClick={() => handleGenerate("flashcards")} />
              <StudioTile icon={Lightbulb} label="Summary" color="text-green-400" bg="bg-green-500/10" onClick={() => handleGenerate("summary")} />
              <StudioTile icon={BookOpen} label="Study Guide" color="text-yellow-400" bg="bg-yellow-500/10" onClick={() => handleGenerate("study-guide")} />
              <StudioTile icon={MessageSquare} label="Mind Map" color="text-pink-400" bg="bg-pink-500/10" onClick={() => handleGenerate("mind-map")} />
            </div>

            <Separator className="my-3" />

            {/* Upload progress */}
            <UploadProgress files={uploadingFiles} />

            {/* Generated stats */}
            <div className="space-y-1">
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-1">Content</p>
              <div className="px-2 space-y-1">
                <StatRow icon={Sparkles} label="Flashcards" count={notebook.flashcards.length} onClick={() => setActiveView({ type: "flashcard" })} />
                <StatRow icon={BrainCircuit} label="Quizzes" count={notebook.quizzes.length} onClick={() => setActiveView({ type: "quiz" })} />
                <StatRow icon={Headphones} label="Podcasts" count={notebook.podcasts.length} onClick={() => setActiveView({ type: "podcast" })} />
              </div>
            </div>
          </div>

          {generating && (
            <div className="border-t border-border p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
                Generating with AI...
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function NotebookWorkspace() {
  const params = useParams();
  const id = params.id as string;
  const notebookName = (() => {
    try {
      const meta = localStorage.getItem("studyai_notebooks");
      if (meta) {
        const list = JSON.parse(meta);
        const found = list.find((n: { id: string }) => n.id === id);
        if (found?.name) return found.name;
      }
      const stored = localStorage.getItem(`studyai_nb_${id}`);
      if (stored) {
        const nb = JSON.parse(stored);
        if (nb?.name) return nb.name;
      }
    } catch { /* ignore */ }
    return "My Notebook";
  })();

  return (
    <NotebookProvider id={id} name={notebookName}>
      <NotebookContent />
    </NotebookProvider>
  );
}

function StudioTile({ icon: Icon, label, color, bg, onClick }: {
  icon: React.ElementType; label: string; color: string; bg: string; onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-border/50 p-3 transition-colors hover:border-primary/30 hover:bg-muted/30">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
    </button>
  );
}

function StatRow({ icon: Icon, label, count, onClick }: {
  icon: React.ElementType; label: string; count: number; onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-xs text-foreground/70 hover:bg-muted/30 transition-colors">
      <Icon className="h-3 w-3 text-primary" />
      <span className="flex-1 text-left">{label}</span>
      <span className="text-[10px] text-muted-foreground">{count}</span>
      <ChevronRight className="h-2.5 w-2.5 text-muted-foreground" />
    </button>
  );
}
