"use client";

import { useState } from "react";
import { useNotebook } from "./notebook-context";
import {
  FileText, File, Folder, ChevronRight, ChevronDown, Headphones, BrainCircuit,
  Sparkles, Lightbulb, BookOpen, MessageSquare, Plus, MoreHorizontal,
  Trash2, Download, Star, Pencil, ListChecks, GraduationCap, Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ResourceSidebar() {
  const { notebook, activeView, setActiveView } = useNotebook();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    sources: true, resources: true, generated: true, syllabus: true,
  });
  const [searchQuery, setSearchQuery] = useState("");

  const toggle = (key: string) => setExpanded((e) => ({ ...e, [key]: !e[key] }));

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider">Resources</h2>
        <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Search */}
      <div className="relative border-b border-border px-3 py-2">
        <Search className="absolute left-5 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search resources..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-md border border-border/50 bg-background py-1.5 pl-7 pr-2 text-xs text-foreground placeholder:text-muted-foreground outline-none"
        />
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* Uploaded Files */}
        <Section title="Uploaded Files" icon={FileText} expanded={expanded.sources} onToggle={() => toggle("sources")}>
          {notebook.sources.map((s) => (
            <ResourceItem
              key={s.id}
              icon={s.type === "pdf" ? FileText : s.type === "youtube" ? MessageSquare : File}
              label={s.name}
              badge={s.type === "pdf" ? `${s.pages}p` : s.type === "youtube" ? s.duration : s.type}
              active={activeView.type === "source" && activeView.id === s.id}
              onClick={() => setActiveView({ type: "source", id: s.id })}
            />
          ))}
        </Section>

        {/* AI Generated */}
        <Section title="AI Resources" icon={Sparkles} expanded={expanded.resources} onToggle={() => toggle("resources")}>
          {notebook.resources.map((r) => (
            <ResourceItem
              key={r.id}
              icon={r.type === "summary" ? Lightbulb : r.type === "key-points" ? ListChecks : r.type === "definitions" ? BookOpen : FileText}
              label={r.title}
              badge={r.type.replace("-", " ")}
              active={activeView.type === "resource" && activeView.id === r.id}
              onClick={() => setActiveView({ type: "resource", id: r.id })}
            />
          ))}
        </Section>

        {/* Generated Content */}
        <Section title="Generated" icon={BrainCircuit} expanded={expanded.generated} onToggle={() => toggle("generated")}>
          <ResourceItem icon={BrainCircuit} label={`Quizzes (${notebook.quizzes.length})`} badge="quiz" active={activeView.type === "quiz"} onClick={() => setActiveView({ type: "quiz" })} />
          <ResourceItem icon={Sparkles} label={`Flashcards (${notebook.flashcards.length})`} badge="cards" active={activeView.type === "flashcard"} onClick={() => setActiveView({ type: "flashcard" })} />
          <ResourceItem icon={Headphones} label={`Podcasts (${notebook.podcasts.length})`} badge="audio" active={activeView.type === "podcast"} onClick={() => setActiveView({ type: "podcast" })} />
        </Section>

        {/* Syllabus Progress */}
        <Section title="Syllabus Progress" icon={GraduationCap} expanded={expanded.syllabus} onToggle={() => toggle("syllabus")}>
          {notebook.syllabusProgress.map((t) => (
            <div key={t.topic} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-muted/30 cursor-pointer">
              <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", t.completed ? "bg-green-400" : "bg-muted-foreground/30")} />
              <span className="flex-1 truncate text-foreground">{t.topic}</span>
              <span className="text-[10px] text-muted-foreground tabular-nums">{t.mastery}%</span>
            </div>
          ))}
        </Section>
      </div>

      {/* Bottom Stats */}
      <div className="border-t border-border p-3">
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>{notebook.stats.overallMastery}% mastery</span>
          <span>{notebook.sources.length} sources</span>
        </div>
      </div>
    </aside>
  );
}

function Section({ title, icon: Icon, expanded, onToggle, children }: {
  title: string; icon: React.ElementType; expanded: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div>
      <button onClick={onToggle} className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-muted/30 transition-colors">
        {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        <Icon className="h-3 w-3" />
        {title}
      </button>
      {expanded && <div className="ml-1 space-y-0.5 mt-0.5">{children}</div>}
    </div>
  );
}

function ResourceItem({ icon: Icon, label, badge, active, onClick }: {
  icon: React.ElementType; label: string; badge?: string; active?: boolean; onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className={cn(
      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
      active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
    )}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="flex-1 truncate text-left">{label}</span>
      {badge && <span className="shrink-0 text-[9px] text-muted-foreground bg-muted/50 px-1 rounded">{badge}</span>}
    </button>
  );
}
