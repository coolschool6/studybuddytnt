"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Upload,
  FileText,
  Video,
  Image,
  Link as LinkIcon,
  Bot,
  Send,
  Sparkles,
  Headphones,
  BrainCircuit,
  Lightbulb,
  Plus,
  ChevronRight,
  Check,
  X,
  Mic,
  Pause,
  Play,
  BookOpen,
  Clock,
  MessageSquare,
  GraduationCap,
  ChevronDown,
  File,
  Loader2,
} from "lucide-react";
import { chatWithAI, generateFlashcards, generateQuiz, generatePodcastScript } from "@/lib/ai";

type Mode = "tutor" | "examiner" | "beginner" | "revision" | "homework" | "study-buddy";

const modes: { id: Mode; label: string; icon: string }[] = [
  { id: "tutor", label: "Tutor", icon: "👨‍🏫" },
  { id: "examiner", label: "Examiner", icon: "📋" },
  { id: "beginner", label: "Beginner", icon: "🌱" },
  { id: "revision", label: "Revision", icon: "⚡" },
  { id: "homework", label: "Homework", icon: "✏️" },
  { id: "study-buddy", label: "Study Buddy", icon: "🤝" },
];

interface Source {
  id: number;
  name: string;
  type: string;
  pages?: number;
  duration?: string;
  selected: boolean;
}

const defaultSources: Source[] = [
  { id: 1, name: "Cell Biology Notes.pdf", type: "pdf", pages: 12, selected: true },
  { id: 2, name: "Photosynthesis Worksheet.pdf", type: "pdf", pages: 3, selected: true },
  { id: 3, name: "YouTube - Cell Division", type: "youtube", duration: "14:32", selected: false },
  { id: 4, name: "Textbook Ch.5 OCR", type: "image", pages: 8, selected: true },
];

export default function NotebookWorkspace() {
  const params = useParams();
  const router = useRouter();
  const notebookId = params.id;
  const [mode, setMode] = useState<Mode>("tutor");
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "I've read your uploaded documents. I'm in **Tutor mode**. Ask me anything about Cell Biology, Photosynthesis, or Cell Division — I'll explain based on your notes with citations.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);
  const [generatedItems, setGeneratedItems] = useState<{
    icon: React.ElementType; label: string; badge: string;
  }[]>([]);

  async function sendMessage() {
    if (!message.trim() || loading) return;
    const userMsg = message;
    setChatHistory((prev) => [...prev, { role: "user", text: userMsg }]);
    setMessage("");
    setLoading(true);

    try {
      const history = [...chatHistory, { role: "user" as const, text: userMsg }];
      const response = await chatWithAI(history, mode);
      setChatHistory((prev) => [...prev, { role: "ai", text: response }]);
    } catch {
      setChatHistory((prev) => [...prev, { role: "ai", text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate(type: string) {
    setGenerating(true);
    const subject = "CSEC Biology";
    const sourceName = defaultSources.find((s) => s.selected)?.name || "Cell Biology Notes.pdf";

    try {
      if (type === "flashcards") {
        const cards = await generateFlashcards("", sourceName, subject);
        setGeneratedItems((prev) => [...prev, {
          icon: Sparkles, label: `${subject} Flashcards`, badge: `${cards.length} cards`,
        }]);
        setChatHistory((prev) => [...prev, {
          role: "ai",
          text: `I generated **${cards.length} flashcards** for ${subject}:\n\n${cards.map((c, i) => `**${i + 1}. ${c.front}**\n${c.back}`).join("\n\n")}`,
        }]);
      } else if (type === "quiz") {
        const quiz = await generateQuiz("", sourceName, subject);
        setGeneratedItems((prev) => [...prev, {
          icon: BrainCircuit, label: `${subject} Quiz`, badge: `${quiz.length} questions`,
        }]);
        setChatHistory((prev) => [...prev, {
          role: "ai",
          text: `I created a **${subject} quiz** with ${quiz.length} questions:\n\n${quiz.map((q, i) => `**Q${i + 1}.** ${q.question} (${q.marks} marks)`).join("\n")}\n\nType "Show answers" to check your responses!`,
        }]);
      } else if (type === "podcast") {
        const podcast = await generatePodcastScript("", sourceName, subject);
        if (podcast) {
          const duration = podcast.chapters.length > 0
            ? podcast.chapters[podcast.chapters.length - 1].time
            : "8:00";
          setGeneratedItems((prev) => [...prev, {
            icon: Headphones, label: podcast.title, badge: duration,
          }]);
          setChatHistory((prev) => [...prev, {
            role: "ai",
            text: `I generated a podcast: **${podcast.title}** (${duration})\n\n**Chapters:**\n${podcast.chapters.map((ch) => `- ${ch.time} — ${ch.title}`).join("\n")}\n\n**Key Takeaways:**\n${podcast.keyTakeaways.map((k) => `- ${k}`).join("\n")}`,
          }]);
        }
      } else {
        setChatHistory((prev) => [...prev, {
          role: "ai",
          text: `I'll generate a **${type}** for ${subject} based on your materials. This feature will be fully powered by AI once you add your DeepSeek API key. For now, try generating flashcards, quizzes, or podcasts!`,
        }]);
      }
    } catch {
      setChatHistory((prev) => [...prev, {
        role: "ai", text: "Sorry, I couldn't generate that right now. Please try again.",
      }]);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Notebook top bar */}
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link
            href="/notebooks"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Separator orientation="vertical" className="h-5" />
          <div>
            <h1 className="text-sm font-semibold text-foreground">CSEC Biology</h1>
            <p className="text-[11px] text-muted-foreground">4 sources · Last edited 2h ago</p>
          </div>
        </div>
        <Badge variant="secondary" className="bg-green-500/15 text-green-400 text-[10px]">
          <span className="mr-1 h-1.5 w-1.5 rounded-full bg-green-400 inline-block" />
          CSEC
        </Badge>
      </div>

      {/* 3-panel workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* ─── Sources Panel (Left) ─── */}
        <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:flex lg:flex-col">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Sources</h2>
            <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <Upload className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {defaultSources.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-muted/50 cursor-pointer"
              >
                <Checkbox
                  checked={s.selected}
                  className="border-muted-foreground/40 data-[state=checked]:bg-primary data-[state=checked]:border-primary h-3.5 w-3.5"
                />
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                  s.type === "pdf" ? "bg-red-500/10 text-red-400" :
                  s.type === "youtube" ? "bg-red-500/10 text-red-400" :
                  s.type === "image" ? "bg-blue-500/10 text-blue-400" :
                  "bg-gray-500/10 text-gray-400"
                }`}>
                  {s.type === "pdf" ? <FileText className="h-3.5 w-3.5" /> :
                   s.type === "youtube" ? <Video className="h-3.5 w-3.5" /> :
                   <Image className="h-3.5 w-3.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-foreground truncate">{s.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {s.type === "youtube" ? s.duration : `${s.pages} pages`}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border p-3">
            <div className="grid grid-cols-2 gap-1.5">
              <button className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <Upload className="h-3 w-3" />
                Upload
              </button>
              <button className="flex items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <LinkIcon className="h-3 w-3" />
                Link
              </button>
            </div>
          </div>
        </aside>

        {/* ─── Chat Panel (Center) ─── */}
        <div className="flex flex-1 flex-col">
          {/* Mode selector */}
          <div className="flex items-center gap-1 border-b border-border bg-card px-4 py-1.5 overflow-x-auto">
            {modes.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === m.id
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
                Sources: 3 active
              </span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.map((msg, i) => (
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
                  {msg.role === "ai" && (
                    <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1 cursor-pointer hover:text-primary transition-colors">
                        <FileText className="h-3 w-3" />
                        [1] Cell Biology Notes.pdf p.12
                      </span>
                      <span className="flex items-center gap-1 cursor-pointer hover:text-primary transition-colors">
                        <FileText className="h-3 w-3" />
                        [2] Textbook Ch.5 p.8
                      </span>
                    </div>
                  )}
                </div>
                {msg.role === "user" && (
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      AS
                    </AvatarFallback>
                  </Avatar>
                )}
              </motion.div>
            ))}
          </div>

          {/* Input bar */}
          <div className="border-t border-border bg-card p-3">
            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendMessage())}
                  placeholder={`Ask about your sources in ${mode} mode...`}
                  className="h-10 border-border/50 bg-background pr-10 text-sm"
                />
                <button className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                onClick={sendMessage}
                size="icon"
                className="h-10 w-10 shrink-0"
                disabled={!message.trim() || loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>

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

            <div className="space-y-1">
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-1">Generated</p>
              {generatedItems.length === 0 ? (
                <p className="text-[10px] text-muted-foreground px-2 py-3 text-center">Click a tile above to generate content</p>
              ) : (
                generatedItems.map((item, i) => (
                  <OutputItem key={i} icon={item.icon} label={item.label} badge={item.badge} />
                ))
              )}
            </div>
          </div>

          {generating && (
            <div className="border-t border-border p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
                Generating...
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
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

function OutputItem({ icon: Icon, label, badge }: {
  icon: React.ElementType; label: string; badge?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-muted/30 cursor-pointer">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
        <Icon className="h-3.5 w-3.5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-foreground truncate">{label}</p>
        {badge && <p className="text-[10px] text-muted-foreground">{badge}</p>}
      </div>
      <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
    </div>
  );
}
