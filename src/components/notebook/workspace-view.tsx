"use client";

import { useNotebook } from "./notebook-context";
import UploadZone from "./upload-zone";
import FlashcardViewer from "./flashcard-viewer";
import QuizViewer from "./quiz-viewer";
import PodcastPlayer from "./podcast-player";
import { FileText, Lightbulb, ListChecks, BookOpen, GraduationCap, Sparkles, BrainCircuit, Headphones } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function WorkspaceView() {
  const { notebook, activeView, setActiveView } = useNotebook();
  const { type, id } = activeView;

  if (type === "source") {
    const file = notebook.sources.find((s) => s.id === id);
    if (!file) return <Placeholder />;
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">{file.name}</span>
          </div>
          <Badge variant="secondary" className="text-[10px]">{file.type.toUpperCase()}</Badge>
        </div>
        <div className="flex flex-1 items-center justify-center bg-muted/20">
          <div className="text-center">
            <FileText className="mx-auto h-16 w-16 text-muted-foreground/30 mb-4" />
            <p className="text-sm text-muted-foreground">PDF preview would render here</p>
            <p className="text-xs text-muted-foreground/50 mt-1">Powered by PDF.js viewer</p>
          </div>
        </div>
      </div>
    );
  }

  if (type === "resource") {
    const resource = notebook.resources.find((r) => r.id === id);
    if (!resource) return <Placeholder />;
    const iconMap: Record<string, React.ElementType> = {
      summary: Lightbulb, "key-points": ListChecks, definitions: BookOpen,
      formulas: GraduationCap, vocabulary: BookOpen, "common-mistakes": Sparkles,
    };
    const Icon = iconMap[resource.type] || FileText;
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
          <Icon className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">{resource.title}</span>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {resource.content.split("\n").map((line, i) => (
              <p key={i} className="text-sm text-foreground/80 leading-relaxed mb-2">{line}</p>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "flashcard") return <FlashcardViewer />;
  if (type === "quiz") return <QuizViewer />;
  if (type === "podcast") return <PodcastPlayer />;

  return (
    <div className="flex h-full flex-col overflow-y-auto p-6 space-y-6">
      <div>
        <h2 className="text-lg font-bold text-foreground mb-1">{notebook.name}</h2>
        <p className="text-sm text-muted-foreground">Upload materials to start studying. AI will generate summaries, quizzes, flashcards, and more.</p>
      </div>

      <UploadZone />

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { icon: FileText, label: "Sources", value: notebook.sources.length, color: "text-blue-400", bg: "bg-blue-500/10" },
          { icon: BrainCircuit, label: "Quizzes", value: notebook.quizzes.length, color: "text-purple-400", bg: "bg-purple-500/10" },
          { icon: Sparkles, label: "Flashcards", value: notebook.flashcards.length, color: "text-orange-400", bg: "bg-orange-500/10" },
          { icon: Headphones, label: "Podcasts", value: notebook.podcasts.length, color: "text-green-400", bg: "bg-green-500/10" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.bg}`}>
                <Icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Syllabus Progress */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-primary" />
          Syllabus Progress
        </h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {notebook.syllabusProgress.map((t) => (
            <div key={t.topic} className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-3"
              onClick={() => setActiveView({ type: "resource", id: "r1" })}
            >
              <div className={`h-2 w-2 rounded-full ${t.completed ? "bg-green-400" : "bg-muted-foreground/30"}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{t.topic}</p>
                <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${t.mastery}%` }} />
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground tabular-nums">{t.mastery}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Placeholder() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">Select a resource to view</p>
      </div>
    </div>
  );
}
