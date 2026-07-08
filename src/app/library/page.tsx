"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Headphones,
  BrainCircuit,
  Sparkles,
  Lightbulb,
  ChevronRight,
  Clock,
  BookOpen,
  Play,
  FileText,
  MessageSquare,
  BarChart3,
} from "lucide-react";

const tabs = [
  { id: "all", label: "All", icon: Search },
  { id: "podcasts", label: "Podcasts", icon: Headphones },
  { id: "quizzes", label: "Quizzes", icon: BrainCircuit },
  { id: "flashcards", label: "Flashcards", icon: Sparkles },
  { id: "summaries", label: "Summaries", icon: Lightbulb },
] as const;

type TabId = (typeof tabs)[number]["id"];

const items = [
  { id: 1, type: "podcast", title: "Cell Division Explained", notebook: "CSEC Biology", duration: "12 min", date: "2 days ago", plays: 8 },
  { id: 2, type: "quiz", title: "Photosynthesis Basics", notebook: "CSEC Biology", questions: 10, score: 70, date: "3 days ago" },
  { id: 3, type: "flashcards", title: "Biology Key Terms", notebook: "CSEC Biology", cards: 24, due: 15, date: "1 day ago" },
  { id: 4, type: "summary", title: "Chapter 5: Cell Structure", notebook: "CSEC Biology", format: "Bullet points", date: "4 days ago" },
  { id: 5, type: "podcast", title: "Market Mechanics Review", notebook: "CAPE Economics", duration: "8 min", date: "5 days ago", plays: 3 },
  { id: 6, type: "quiz", title: "Algebra Fundamentals", notebook: "SEA Mathematics", questions: 15, score: 85, date: "1 week ago" },
  { id: 7, type: "flashcards", title: "Economics Definitions", notebook: "CAPE Economics", cards: 30, due: 10, date: "3 days ago" },
  { id: 8, type: "summary", title: "Photosynthesis Overview", notebook: "CSEC Biology", format: "Revision notes", date: "6 days ago" },
  { id: 9, type: "podcast", title: "Enzymes & Metabolism", notebook: "CSEC Biology", duration: "15 min", date: "1 week ago", plays: 5 },
  { id: 10, type: "quiz", title: "Cell Division Quiz", notebook: "CSEC Biology", questions: 8, score: 62, date: "2 days ago" },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemAnim = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export default function LibraryPage() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<TabId>("all");
  const router = useRouter();

  const filtered = items.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    const matchesTab = tab === "all" || item.type === tab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-foreground">Library</h1>
        <p className="text-sm text-muted-foreground mt-1">
          All your generated content in one place
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)}>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search library..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 border-border/50 bg-card pl-9"
              />
            </div>
            <TabsList className="bg-card border border-border/50">
              {tabs.map((t) => (
                <TabsTrigger key={t.id} value={t.id} className="text-xs gap-1.5">
                  {t.icon && <t.icon className="h-3.5 w-3.5" />}
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value={tab} className="mt-0">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((item) => {
                const notebookSlug = item.notebook === "CSEC Biology" ? "/notebooks/1" :
                  item.notebook === "CAPE Economics" ? "/notebooks/2" :
                  item.notebook === "SEA Mathematics" ? "/notebooks/3" :
                  "/notebooks";
                return (
                <motion.div key={item.id} variants={itemAnim}>
                  <Card
                    className="border-border/50 transition-all hover:border-primary/30 cursor-pointer h-full"
                    onClick={() => router.push(notebookSlug)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <Badge
                          variant="secondary"
                          className={`text-[10px] px-1.5 py-0 ${
                            item.type === "podcast" ? "bg-orange-500/15 text-orange-400" :
                            item.type === "quiz" ? "bg-blue-500/15 text-blue-400" :
                            item.type === "flashcards" ? "bg-purple-500/15 text-purple-400" :
                            "bg-green-500/15 text-green-400"
                          }`}
                        >
                          {item.type === "podcast" ? "🎙️ Podcast" :
                           item.type === "quiz" ? "🧠 Quiz" :
                           item.type === "flashcards" ? "✨ Flashcards" :
                           "💡 Summary"}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">{item.date}</span>
                      </div>

                      <h3 className="text-sm font-semibold text-foreground mb-1">{item.title}</h3>
                      <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {item.notebook}
                      </p>

                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {"duration" in item && (
                          <>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {item.duration}
                            </span>
                            <span className="flex items-center gap-1">
                              <Play className="h-3 w-3" />
                              {item.plays} plays
                            </span>
                          </>
                        )}
                        {"questions" in item && (
                          <span className="flex items-center gap-1">
                            <BarChart3 className="h-3 w-3" />
                            {item.score}%
                          </span>
                        )}
                        {"cards" in item && (
                          <span>{item.due} due</span>
                        )}
                        {"format" in item && (
                          <span>{item.format}</span>
                        )}
                        <ChevronRight className="h-3 w-3 ml-auto" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
            </motion.div>

            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted mb-4">
                  <Search className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No results found</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
