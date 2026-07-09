"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Target,
  TrendingUp,
  BookOpen,
  Headphones,
  BrainCircuit,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { chatWithAI } from "@/lib/ai";
import { useToast } from "@/contexts/ToastContext";

const defaultTasks = [
  { id: 1, subject: "CSEC Biology", task: "Review Photosynthesis notes", type: "reading", completed: true },
  { id: 2, subject: "CSEC Biology", task: "Complete Photosynthesis quiz", type: "quiz", completed: true },
  { id: 3, subject: "CSEC Mathematics", task: "Practice Algebra past paper questions", type: "practice", completed: false },
  { id: 4, subject: "CSEC Biology", task: 'Listen to "Cell Division" podcast', type: "podcast", completed: false },
  { id: 5, subject: "CSEC Mathematics", task: "Review Algebra flashcards (15 due)", type: "flashcards", completed: false },
  { id: 6, subject: "CAPE Economics", task: "Read Chapter 4: Market Structures", type: "reading", completed: false },
];

const defaultWeekDays = [
  { day: "Mon", hours: 1.5, full: true },
  { day: "Tue", hours: 1.0, full: true },
  { day: "Wed", hours: 2.0, full: true },
  { day: "Thu", hours: 0.5, full: true },
  { day: "Fri", hours: 0, full: false },
  { day: "Sat", hours: 1.0, full: true },
  { day: "Sun", hours: 0, full: false },
];

export default function PlannerPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [todayTasks, setTodayTasks] = useState<typeof defaultTasks>(() => {
    try { const s = localStorage.getItem("studyai_tasks"); return s ? JSON.parse(s) : defaultTasks; }
    catch { return defaultTasks; }
  });
  const [weekDays, setWeekDays] = useState<typeof defaultWeekDays>(() => {
    try { const s = localStorage.getItem("studyai_weekdays"); return s ? JSON.parse(s) : defaultWeekDays; }
    catch { return defaultWeekDays; }
  });
  const [regenerating, setRegenerating] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => { localStorage.setItem("studyai_tasks", JSON.stringify(todayTasks)); }, [todayTasks]);
  useEffect(() => { localStorage.setItem("studyai_weekdays", JSON.stringify(weekDays)); }, [weekDays]);
  const completed = todayTasks.filter((t) => t.completed).length;
  const total = todayTasks.length;

  function toggleTask(id: number) {
    setTogglingId(id);
    setTimeout(() => {
      setTodayTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );
      setTogglingId(null);
    }, 200);
  }

  async function regeneratePlan() {
    setRegenerating(true);
    try {
      const response = await chatWithAI(
        [{ role: "user", text: "Create a one-week study plan with daily tasks for CSEC Biology, CSEC Mathematics, and CAPE Economics. Return exactly 6 tasks as a numbered list, one per line. Each line format: Subject|Task|type(reading/quiz/practice/podcast/flashcards)" }],
        "planner"
      );
      const lines = response.split("\n").filter((l) => l.match(/^\d+\./));
      if (lines.length > 0) {
        const tasks = lines.slice(0, 6).map((line, i) => {
          const parts = line.replace(/^\d+\.\s*/, "").split("|");
          return {
            id: Date.now() + i,
            subject: parts[0]?.trim() || "CSEC Biology",
            task: parts[1]?.trim() || "Review notes",
            type: (parts[2]?.trim() as "reading" | "quiz" | "practice" | "podcast" | "flashcards") || "reading",
            completed: false,
          };
        });
        setTodayTasks(tasks);
      }
      toast("success", "Plan regenerated!", "New study schedule is ready.");
    } catch {
      toast("error", "Regeneration failed", "Could not generate plan. Using default tasks.");
    } finally {
      setRegenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Study Planner</h1>
            <p className="text-sm text-muted-foreground mt-1">
              AI-optimized schedule based on your exams and progress
            </p>
          </div>
          <Button onClick={regeneratePlan} disabled={regenerating} className="h-9 gap-2">
            {regenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4" />}
            {regenerating ? "Regenerating..." : "Regenerate Plan"}
          </Button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <PlannerStat icon={Target} value="5h" label="This week" sub="of 7h goal" />
        <PlannerStat icon={TrendingUp} value="71%" label="On track" sub="for CSEC exams" color="text-green-400" />
        <PlannerStat icon={Clock} value="351d" label="Until CSEC Bio" sub="Jun 2027" />
        <PlannerStat icon={AlertTriangle} value="3" label="Weak topics" sub="need attention" color="text-destructive" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-6 md:grid-cols-2"
      >
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Today's Tasks</h2>
          <Card className="border-border/50">
            <CardContent className="p-4 space-y-1">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-muted-foreground">
                  {completed}/{total} completed
                </p>
                <Progress value={(completed / total) * 100} className="h-1.5 w-24 [&>*]:bg-primary" />
              </div>
              {todayTasks.map((t) => {
                const notebookUrl = t.subject === "CSEC Biology" ? "/notebooks/1" :
                  t.subject === "CSEC Mathematics" ? "/notebooks/3" :
                  t.subject === "CAPE Economics" ? "/notebooks/2" : "/notebooks";
                return (
                <div
                  key={t.id}
                  onClick={() => router.push(notebookUrl)}
                  className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/30 cursor-pointer"
                >
                  <div onClick={(e) => { e.stopPropagation(); toggleTask(t.id); }}>
                    {t.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-green-400 shrink-0 cursor-pointer" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground shrink-0 cursor-pointer" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${t.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                      {t.task}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="secondary" className="text-[10px] px-1 py-0">{t.subject}</Badge>
                      <Badge variant="outline" className={`text-[10px] px-1 py-0 border ${
                        t.type === "reading" ? "border-blue-500/30 text-blue-400" :
                        t.type === "quiz" ? "border-purple-500/30 text-purple-400" :
                        t.type === "podcast" ? "border-orange-500/30 text-orange-400" :
                        t.type === "flashcards" ? "border-green-500/30 text-green-400" :
                        "border-yellow-500/30 text-yellow-400"
                      }`}>
                        {t.type}
                      </Badge>
                    </div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </div>
              );
            })}
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">This Week</h2>
          <Card className="border-border/50">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-4">Study hours per day</p>
              <div className="grid grid-cols-7 gap-2 mb-4">
                {weekDays.map((d) => (
                  <div key={d.day} className="flex flex-col items-center gap-1.5">
                    <div className="flex h-24 w-full items-end justify-center">
                      <div
                        className={`w-full rounded-sm transition-all ${
                          d.full ? "bg-primary/60" : "bg-muted"
                        }`}
                        style={{ height: `${Math.max(d.hours / 2.5 * 100, d.full ? 8 : 2)}%` }}
                      />
                    </div>
                    <span className={`text-[10px] ${d.full ? "text-foreground" : "text-muted-foreground"}`}>{d.day}</span>
                    <span className="text-[9px] text-muted-foreground">{d.hours}h</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total: 6h</span>
                <span className="text-green-400">+2h vs last week</span>
              </div>
            </CardContent>
          </Card>

          <div className="mt-4">
            <h2 className="text-sm font-semibold text-foreground mb-3">AI Recommendations</h2>
            <Card className="border-border/50">
              <CardContent className="p-4 space-y-2">
                <RecItem icon={BookOpen} text="Review Enzymes (40% mastery — weak topic)" href="/notebooks/1" />
                <RecItem icon={Headphones} text='Listen to "Photosynthesis" podcast (12 min)' href="/library" />
                <RecItem icon={BrainCircuit} text="Complete Algebra practice quiz" href="/notebooks/3" />
                <RecItem icon={Sparkles} text="Review 15 due flashcards" href="/library" />
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function PlannerStat({ icon: Icon, value, label, sub, color }: {
  icon: React.ElementType; value: string; label: string; sub: string; color?: string;
}) {
  return (
    <Card className="border-border/50">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Icon className={`h-5 w-5 ${color || "text-primary"}`} />
        </div>
        <div>
          <p className="text-xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-[10px] text-muted-foreground">{sub}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function RecItem({ icon: Icon, text, href }: { icon: React.ElementType; text: string; href: string }) {
  const router = useRouter();
  return (
    <div onClick={() => router.push(href)} className="flex items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-muted/30 cursor-pointer">
      <Icon className="h-3.5 w-3.5 text-primary" />
      <span className="text-xs text-foreground flex-1">{text}</span>
      <ChevronRight className="h-3 w-3 text-muted-foreground" />
    </div>
  );
}
