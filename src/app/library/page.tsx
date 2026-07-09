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
import { useStudyStats } from "@/lib/study-data";

const tabs = [
  { id: "all", label: "All", icon: Search },
  { id: "podcasts", label: "Podcasts", icon: Headphones },
  { id: "quizzes", label: "Quizzes", icon: BrainCircuit },
  { id: "flashcards", label: "Flashcards", icon: Sparkles },
  { id: "summaries", label: "Summaries", icon: Lightbulb },
] as const;

type TabId = (typeof tabs)[number]["id"];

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
  const stats = useStudyStats();

  const items = stats.allItems.map((item) => ({
    id: item.id,
    type: item.type,
    title: item.title,
    notebook: item.notebook,
    date: timeAgo(item.date),
    ...(item.type === "flashcard" ? { cards: 1, due: 0 } : {}),
    ...(item.type === "quiz" ? { questions: 1, score: 70 } : {}),
    ...(item.type === "podcast" ? { duration: "10 min", plays: 0 } : {}),
    ...(item.type === "resource" ? { format: "AI generated" } : {}),
  }));

  const filtered = items.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    const tabMap: Record<string, string> = { podcasts: "podcast", quizzes: "quiz", flashcards: "flashcard", summaries: "resource" };
    const matchesTab = tab === "all" || item.type === tabMap[tab];
    return matchesSearch && matchesTab;
  });

  const typeColors: Record<string, { bg: string; text: string; label: string }> = {
    podcast: { bg: "bg-orange-500/15", text: "text-orange-400", label: "🎙️ Podcast" },
    quiz: { bg: "bg-blue-500/15", text: "text-blue-400", label: "🧠 Quiz" },
    flashcard: { bg: "bg-purple-500/15", text: "text-purple-400", label: "✨ Flashcards" },
    resource: { bg: "bg-green-500/15", text: "text-green-400", label: "💡 Summary" },
  };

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
                const notebookSlug = `/notebooks/${item.notebook.toLowerCase().replace(/\s+/g, "-")}`;
                const tc = typeColors[item.type === "flashcard" ? "flashcard" :
                             item.type === "podcast" ? "podcast" :
                             item.type === "quiz" ? "quiz" : "resource"];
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
                          className={`text-[10px] px-1.5 py-0 ${tc.bg} ${tc.text}`}
                        >
                          {tc.label}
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

function timeAgo(timestamp?: string): string {
  if (!timestamp) return "recent";
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
