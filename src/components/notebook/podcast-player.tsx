"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useNotebook } from "./notebook-context";
import { Headphones, Play, Pause, Download, ChevronRight, Clock, MessageSquare, Sparkles, ListChecks } from "lucide-react";

export default function PodcastPlayer() {
  const { notebook, addPodcast } = useNotebook();
  const [selectedPodcast, setSelectedPodcast] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const podcasts = notebook.podcasts;

  if (podcasts.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <Headphones className="mx-auto h-12 w-12 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-foreground font-medium">No podcasts yet</p>
          <p className="text-xs text-muted-foreground mt-1">Generate audio overviews from your materials</p>
          <Button size="sm" className="mt-4 gap-1.5 text-xs" onClick={() => {
            addPodcast({
              id: Date.now().toString(), title: "Cell Biology Overview", sourceFileId: "s1", duration: "8:45",
              transcript: [
                { time: "0:00", speaker: "Host 1", text: "Welcome to today's study session on Cell Biology." },
                { time: "1:30", speaker: "Host 2", text: "Let's start by looking at the basic structure of a cell." },
                { time: "3:45", speaker: "Host 1", text: "The cell membrane is the gatekeeper — it controls what enters and exits." },
                { time: "5:20", speaker: "Host 2", text: "Inside the cell, we find organelles like mitochondria and chloroplasts." },
                { time: "7:30", speaker: "Host 1", text: "To summarize: cells are the building blocks of life." },
              ],
              chapters: [
                { time: "0:00", title: "Introduction" },
                { time: "1:30", title: "Cell Structure" },
                { time: "3:45", title: "Cell Membrane" },
                { time: "5:20", title: "Organelles" },
                { time: "7:30", title: "Summary" },
              ],
              keyTakeaways: ["Cells are the basic unit of life", "Cell membrane controls substance movement", "Mitochondria produce energy (ATP)"],
              createdAt: new Date().toISOString(),
            });
          }}>
            <Sparkles className="h-3 w-3" /> Generate Podcast
          </Button>
        </div>
      </div>
    );
  }

  if (!selectedPodcast) {
    return (
      <div className="flex h-full flex-col p-6 overflow-y-auto">
        <h2 className="text-lg font-bold text-foreground mb-4">Podcasts</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {podcasts.map((p) => (
            <div key={p.id}
              className="rounded-xl border border-border/50 bg-card p-4 cursor-pointer transition-all hover:border-primary/30"
              onClick={() => { setSelectedPodcast(p.id); setPlaying(false); setProgress(0); }}
            >
              <div className="flex items-center justify-between mb-3">
                <Badge variant="secondary" className="text-[10px] bg-orange-500/10 text-orange-400">
                  {p.duration}
                </Badge>
                <Play className="h-3.5 w-3.5 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">{p.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{p.transcript.length} segments</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const podcast = podcasts.find((p) => p.id === selectedPodcast)!;

  return (
    <div className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setSelectedPodcast(null)} className="text-xs text-muted-foreground hover:text-foreground transition-colors">← Back to podcasts</button>
        <Badge variant="secondary" className="text-[10px] bg-orange-500/10 text-orange-400">{podcast.duration}</Badge>
      </div>

      {/* Player */}
      <div className="rounded-2xl border border-border/50 bg-card p-6 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => setPlaying(!playing)}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            {playing ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">{podcast.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5">AI Generated · Study Discussion</p>
          </div>
          <Button variant="outline" size="sm" className="h-9 w-9 p-0 shrink-0">
            <Download className="h-4 w-4" />
          </Button>
        </div>

        <Progress value={progress} className="h-1 mb-1 [&>*]:bg-primary cursor-pointer"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setProgress(((e.clientX - rect.left) / rect.width) * 100);
          }}
        />
        <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
          <span>{Math.floor((progress / 100) * parseFloat(podcast.duration.split(":")[0]) * 60 + parseFloat(podcast.duration.split(":")[1]) * (progress / 100)) > 60 ? `${Math.floor((progress / 100) * parseFloat(podcast.duration.split(":")[0]))}:${String(Math.floor((progress / 100) * parseFloat(podcast.duration.split(":")[1]))).padStart(2, "0")}` : `0:${String(Math.floor((progress / 100) * parseFloat(podcast.duration.split(":")[0]) * 60 + parseFloat(podcast.duration.split(":")[1]) * (progress / 100))).padStart(2, "0")}`}</span>
          <span>{podcast.duration}</span>
        </div>
      </div>

      {/* Chapters */}
      <div className="mb-4">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Clock className="h-3 w-3" /> Chapters
        </h3>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {podcast.chapters.map((ch) => (
            <button key={ch.time}
              onClick={() => setProgress(podcast.chapters.indexOf(ch) * (100 / podcast.chapters.length))}
              className="shrink-0 rounded-lg border border-border/50 px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/30 hover:text-foreground transition-colors"
            >
              {ch.time} · {ch.title}
            </button>
          ))}
        </div>
      </div>

      {/* Transcript */}
      <div className="flex-1 overflow-y-auto space-y-3">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <MessageSquare className="h-3 w-3" /> Transcript
        </h3>
        {podcast.transcript.map((seg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted/30 cursor-pointer"
            onClick={() => setProgress((i / podcast.transcript.length) * 100)}
          >
            <span className="shrink-0 text-[10px] text-muted-foreground w-10 tabular-nums">{seg.time}</span>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-medium text-primary">{seg.speaker}</span>
              <p className="text-xs text-foreground mt-0.5">{seg.text}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Key Takeaways */}
      <div className="mt-4 rounded-xl border border-border/50 bg-card p-4">
        <h3 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
          <ListChecks className="h-3 w-3 text-primary" /> Key Takeaways
        </h3>
        <ul className="space-y-1">
          {podcast.keyTakeaways.map((k, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-primary" />
              {k}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
