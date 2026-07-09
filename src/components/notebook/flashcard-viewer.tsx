"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useNotebook } from "./notebook-context";
import { generateFlashcards } from "@/lib/ai";
import { Sparkles, RotateCcw, ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight, Shuffle, BarChart3, Loader2 } from "lucide-react";

export default function FlashcardViewer() {
  const { notebook, updateFlashcardConfidence, addFlashcard } = useNotebook();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mode, setMode] = useState<"study" | "overview">("study");
  const [generating, setGenerating] = useState(false);

  const cards = notebook.flashcards;
  const current = cards[index];

  async function handleGenerate() {
    setGenerating(true);
    try {
      const source = notebook.sources[0];
      const content = source?.content || `Key concepts for ${notebook.subject}`;
      const result = await generateFlashcards(content, source?.name || "Notes", notebook.subject, 5);
      result.forEach((c) => addFlashcard({
        id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
        front: c.front, back: c.back, confidence: 0, createdAt: new Date().toISOString(),
      }));
    } finally {
      setGenerating(false);
    }
  }

  if (cards.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <Sparkles className="mx-auto h-12 w-12 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-foreground font-medium">No flashcards yet</p>
          <p className="text-xs text-muted-foreground mt-1">Generate flashcards from your uploaded materials</p>
          <Button size="sm" className="mt-4 gap-1.5 text-xs" onClick={handleGenerate} disabled={generating}>
            {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            {generating ? "Generating..." : "Generate from Notes"}
          </Button>
        </div>
      </div>
    );
  }

  if (mode === "overview") {
    const avgConf = cards.reduce((s, c) => s + c.confidence, 0) / cards.length;
    return (
      <div className="flex h-full flex-col p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-foreground">Flashcards</h2>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => setMode("study")}>
            <Shuffle className="h-3 w-3 mr-1" /> Start Studying
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => (
            <div key={c.id}
              className="rounded-xl border border-border/50 bg-card p-4 cursor-pointer transition-all hover:border-primary/30"
              onClick={() => { setIndex(i); setMode("study"); setFlipped(false); }}
            >
              <div className="flex items-center justify-between mb-2">
                <Badge variant="secondary" className={`text-[10px] ${c.confidence >= 3 ? "bg-green-500/10 text-green-400" : c.confidence >= 1 ? "bg-yellow-500/10 text-yellow-400" : "bg-red-500/10 text-red-400"}`}>
                  {c.confidence >= 3 ? "Learned" : c.confidence >= 1 ? "Reviewing" : "New"}
                </Badge>
              </div>
              <p className="text-sm text-foreground line-clamp-3">{c.front}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-foreground">Flashcards</h2>
          <Badge variant="secondary" className="text-[10px]">{index + 1}/{cards.length}</Badge>
        </div>
        <Button size="sm" variant="ghost" className="text-xs text-muted-foreground" onClick={() => setMode("overview")}>
          <BarChart3 className="h-3 w-3 mr-1" /> Overview
        </Button>
      </div>

      <Progress value={((index + 1) / cards.length) * 100} className="h-1 mb-6 [&>*]:bg-primary" />

      <div className="flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index + (flipped ? "-flipped" : "")}
            initial={{ opacity: 0, rotateY: flipped ? -90 : 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFlipped(!flipped)}
            className="w-full max-w-lg cursor-pointer rounded-2xl border border-border/50 bg-card p-8 text-center min-h-[250px] flex flex-col items-center justify-center"
          >
            {flipped ? (
              <>
                <Badge variant="secondary" className="text-[10px] mb-4 bg-primary/10 text-primary">Answer</Badge>
                <p className="text-base text-foreground leading-relaxed">{current.back}</p>
              </>
            ) : (
              <>
                <Badge variant="secondary" className="text-[10px] mb-4">Question</Badge>
                <p className="text-base text-foreground font-medium leading-relaxed">{current.front}</p>
                <p className="text-xs text-muted-foreground mt-6">Tap to reveal answer</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-4 mt-4">
        <Button size="sm" variant="outline" className="h-9 w-9 p-0" onClick={() => { setFlipped(false); setIndex((i) => Math.max(0, i - 1)); }}>
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {flipped && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="h-9 gap-1.5 text-xs text-red-400 border-red-500/30 hover:bg-red-500/10"
              onClick={() => { updateFlashcardConfidence(current.id, Math.max(0, current.confidence - 1)); setFlipped(false); setIndex((i) => Math.min(cards.length - 1, i + 1)); }}>
              <ThumbsDown className="h-3 w-3" /> Still Learning
            </Button>
            <Button size="sm" className="h-9 gap-1.5 text-xs"
              onClick={() => { updateFlashcardConfidence(current.id, Math.min(5, current.confidence + 1)); setFlipped(false); setIndex((i) => Math.min(cards.length - 1, i + 1)); }}>
              <ThumbsUp className="h-3 w-3" /> Got It
            </Button>
          </div>
        )}

        <Button size="sm" variant="outline" className="h-9 w-9 p-0" onClick={() => { setFlipped(false); setIndex((i) => Math.min(cards.length - 1, i + 1)); }}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center justify-center gap-3 mt-3">
        <button onClick={() => setFlipped(!flipped)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <RotateCcw className="h-3 w-3" /> Flip card
        </button>
      </div>
    </div>
  );
}
