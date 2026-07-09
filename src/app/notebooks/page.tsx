"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Plus,
  BookOpen,
  Search,
  MoreHorizontal,
  FileText,
  Headphones,
  Sparkles,
  BrainCircuit,
  Check,
  Loader2,
} from "lucide-react";

interface NotebookMeta {
  id: string; name: string; exam: string; subject: string;
  sources: number; lastActive: string; mastery: number; color: string;
}

const defaultNotebooks: NotebookMeta[] = [
  { id: "1", name: "CSEC Biology", exam: "CSEC", subject: "Biology", sources: 12, lastActive: "2 hours ago", mastery: 80, color: "green" },
  { id: "2", name: "CAPE Economics Unit 1", exam: "CAPE", subject: "Economics", sources: 8, lastActive: "1 day ago", mastery: 65, color: "purple" },
  { id: "3", name: "SEA Mathematics", exam: "SEA", subject: "Mathematics", sources: 5, lastActive: "3 days ago", mastery: 45, color: "orange" },
  { id: "4", name: "CSEC Chemistry", exam: "CSEC", subject: "Chemistry", sources: 9, lastActive: "5 days ago", mastery: 72, color: "blue" },
  { id: "5", name: "CSEC English A", exam: "CSEC", subject: "English A", sources: 6, lastActive: "1 week ago", mastery: 88, color: "yellow" },
  { id: "6", name: "CAPE Communication Studies", exam: "CAPE", subject: "Communication Studies", sources: 4, lastActive: "2 weeks ago", mastery: 55, color: "pink" },
];

const examColors: Record<string, { bg: string; text: string }> = {
  CSEC: { bg: "bg-green-500/15", text: "text-green-400" },
  CAPE: { bg: "bg-purple-500/15", text: "text-purple-400" },
  SEA: { bg: "bg-orange-500/15", text: "text-orange-400" },
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemAnim = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

function NotebooksContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [notebooks, setNotebooks] = useState<NotebookMeta[]>(() => {
    if (typeof window === "undefined") return defaultNotebooks;
    const stored = localStorage.getItem("studyai_notebooks");
    return stored ? JSON.parse(stored) : defaultNotebooks;
  });
  const [newName, setNewName] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    localStorage.setItem("studyai_notebooks", JSON.stringify(notebooks));
  }, [notebooks]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setSearch(q);
  }, [searchParams]);

  function createNotebook() {
    if (!newName.trim()) return;
    setCreating(true);
    const id = Date.now().toString();
    const nbName = newName.trim();
    const newNb: NotebookMeta = {
      id,
      name: nbName,
      exam: "CSEC",
      subject: newSubject.trim() || "General",
      sources: 0,
      lastActive: "just now",
      mastery: 0,
      color: ["green", "purple", "orange", "blue", "yellow", "pink"][Math.floor(Math.random() * 6)],
    };
    setNotebooks((prev) => [newNb, ...prev]);
    localStorage.setItem(`studyai_nb_${id}`, JSON.stringify({
      id, name: nbName, exam: "CSEC", subject: newSubject.trim() || "General",
      sources: [], resources: [], flashcards: [], quizzes: [], podcasts: [],
      chatHistory: [{ role: "ai", text: "I'm your **AI Study Assistant**. Upload your materials or start chatting!", timestamp: new Date().toISOString() }],
      folders: [], syllabusProgress: [], stats: { studyTime: 0, quizzesCompleted: 0, flashcardsReviewed: 0, podcastsListened: 0, topicsMastered: 0, overallMastery: 0 },
    }));
    setDialogOpen(false);
    setNewName("");
    setNewSubject("");
    setCreating(false);
    router.push(`/notebooks/${id}`);
  }

  const filtered = notebooks.filter((n) =>
    n.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notebooks</h1>
          <p className="text-sm text-muted-foreground">
            One workspace per subject. Upload, chat, create.
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground h-9 gap-2 px-4 text-sm font-medium hover:bg-primary/90 transition-colors">
            <Plus className="h-4 w-4" />
            New Notebook
          </DialogTrigger>
          <DialogContent className="border-border/50 sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create new notebook</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Notebook name</label>
                <Input
                  placeholder="e.g. CSEC Biology"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input
                  placeholder="e.g. Biology, Mathematics"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="h-10"
                />
              </div>
              <Button onClick={createNotebook} disabled={!newName.trim() || creating} className="w-full h-10">
                {creating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : <><Check className="mr-2 h-4 w-4" />Create Notebook</>}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="relative max-w-md"
      >
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search notebooks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 border-border/50 bg-card pl-9"
        />
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filtered.map((nb) => {
          const colors = examColors[nb.exam] || examColors.CSEC;
          return (
            <motion.div key={nb.id} variants={itemAnim}>
              <Link href={`/notebooks/${nb.id}`}>
                <Card className="border-border/50 transition-all hover:border-primary/40 hover:shadow-sm hover:shadow-primary/5 cursor-pointer h-full">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <Badge
                        variant="secondary"
                        className={`${colors.bg} ${colors.text} text-[10px] px-1.5 py-0`}
                      >
                        {nb.exam}
                      </Badge>
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">{nb.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {nb.sources} sources
                      </span>
                      <span>·</span>
                      <span>{nb.lastActive}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${nb.mastery}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {nb.mastery}%
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <BookOpen className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-lg font-medium text-foreground">No notebooks found</p>
          <p className="text-sm text-muted-foreground mt-1">
            {search ? "Try a different search" : "Create your first notebook to get started"}
          </p>
        </motion.div>
      )}
    </>
  );
}

export default function NotebooksPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <Suspense fallback={null}>
        <NotebooksContent />
      </Suspense>
    </div>
  );
}
