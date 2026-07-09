"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Flame,
  BookOpen,
  Zap,
  Clock,
  Sparkles,
  ChevronRight,
  Target,
  BrainCircuit,
  Headphones,
  FileText,
  Trophy,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useStudyStats, getAllNotebooks } from "@/lib/study-data";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

const examColors: Record<string, { bg: string; text: string }> = {
  CSEC: { bg: "bg-green-500/15", text: "text-green-400" },
  CAPE: { bg: "bg-purple-500/15", text: "text-purple-400" },
  SEA: { bg: "bg-orange-500/15", text: "text-orange-400" },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const stats = useStudyStats();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const recentNotebooks = stats.recentNotebooks.slice(0, 3);
  const currentLevel = Math.floor((stats.totalStudyTime || 0) / 120) + 1;
  const subjectsActive = stats.subjectMastery.length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Greeting */}
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {greeting}, {user?.name?.split(" ")[0] || "Student"} 👋
          </h1>
          <p className="text-sm text-muted-foreground">Let&apos;s pick up where you left off.</p>
        </div>
      </motion.div>

      {/* Top stats row */}
      <motion.div variants={item} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={Flame} value={String(stats.streak)} label="Day streak" color="text-orange-400" bg="bg-orange-500/10" />
        <Link href="/analytics" className="block">
          <StatCard icon={BookOpen} value={`${subjectsActive}`} label="Subjects active" color="text-blue-400" bg="bg-blue-500/10" />
        </Link>
        <StatCard icon={Zap} value={String(currentLevel)} label="Level" color="text-yellow-400" bg="bg-yellow-500/10" />
        <Link href="/planner" className="block">
          <StatCard icon={Clock} value={`${stats.totalStudyTime > 0 ? Math.round(stats.totalStudyTime / 60) + "h" : "0h"}`} label="Total study time" color="text-red-400" bg="bg-red-500/10" />
        </Link>
      </motion.div>

      {/* Recent notebooks */}
      <motion.div variants={item}>
        <SectionHeader title="Recent Notebooks" linkHref="/notebooks" linkLabel="View all" />
        <div className="grid gap-3 sm:grid-cols-3">
          {recentNotebooks.length > 0 ? recentNotebooks.map((nb) => {
            const colors = examColors[nb.exam] || examColors.CSEC;
            return (
              <Link key={nb.id} href={`/notebooks/${nb.id}`}>
                <NotebookCard
                  subject={nb.name}
                  tag={nb.exam}
                  tagColor={`${colors.bg} ${colors.text}`}
                  docs={Math.round(nb.mastery / 10)}
                  mastery={nb.mastery}
                  lastActive={nb.lastActive}
                />
              </Link>
            );
          }) : (
            <>
              <Link href="/notebooks">
                <NotebookCard subject="Create your first notebook" tag="New" tagColor="bg-primary/15 text-primary" docs={0} mastery={0} lastActive="" />
              </Link>
              <div />
              <div />
            </>
          )}
        </div>
      </motion.div>

      {/* AI Recommendations */}
      <motion.div variants={item}>
        <SectionHeader title="AI Recommendations" />
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-2">
            <Link href="/notebooks/1">
              <RecommendationItem
                icon={BrainCircuit}
                text="Review Photosynthesis — quiz ready (you scored 60%)"
                action="Take quiz"
              />
            </Link>
            <Link href="/library">
              <RecommendationItem
                icon={Headphones}
                text='Listen to "Cell Division" revision podcast (12 min)'
                action="Play"
              />
            </Link>
            <Link href="/past-papers">
              <RecommendationItem
                icon={FileText}
                text="Practice 2024 CSEC Biology Paper 2 — 8 questions remaining"
                action="Continue"
              />
            </Link>
            <Link href="/library">
              <RecommendationItem
                icon={Sparkles}
                text='Study "Enzymes" flashcards — 15 cards due for review'
                action="Review"
              />
            </Link>
          </CardContent>
        </Card>
      </motion.div>

      {/* Topic Mastery + Weak Topics side by side */}
      <motion.div variants={item} className="grid gap-6 md:grid-cols-2">
        <div>
          <SectionHeader title="Topic Mastery" linkHref="/analytics" linkLabel="Details →" />
          <Card className="border-border/50">
            <CardContent className="p-4 space-y-4">
              {stats.subjectMastery.slice(0, 6).map((s) => (
                <TopicRow key={s.subject} subject={s.subject} topic={s.subject} mastery={s.mastery} weak={s.mastery < 60} />
              ))}
              {stats.subjectMastery.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No subjects yet. Create a notebook to get started.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <SectionHeader title="This Week" />
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">Study time</p>
                <p className="text-sm font-medium text-foreground">{Math.round(stats.totalStudyTime / 6)}m / day avg</p>
              </div>
              <div className="grid grid-cols-7 gap-1.5 mb-4">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => {
                  const heights = [30, 20, 45, 10, 0, 15, 0];
                  const maxH = 45;
                  return (
                    <div key={day} className="flex flex-col items-center gap-1">
                      <div className="flex h-20 w-full items-end justify-center">
                        <div
                          className="w-full rounded-sm bg-primary/60 transition-all"
                          style={{ height: `${(heights[i] / maxH) * 100}%`, minHeight: heights[i] > 0 ? 4 : 0 }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground">{day}</span>
                    </div>
                  );
                })}
              </div>
              <Link href="/planner">
                <div className="space-y-2 cursor-pointer hover:opacity-80 transition-opacity">
                  <p className="text-xs font-medium text-foreground flex items-center gap-2">
                    <TrendingUp className="h-3 w-3 text-green-400" />
                    {stats.overallMastery}% overall mastery — keep going!
                  </p>
                </div>
              </Link>
            </CardContent>
          </Card>

          <div className="mt-4">
            <SectionHeader title="Weak Topics" linkHref="/analytics" linkLabel="View all →" />
            <Card className="border-border/50">
              <CardContent className="p-4 space-y-3">
                {stats.weakTopics.slice(0, 5).map((t) => (
                  <Link key={t.topic} href="/notebooks" className="block">
                    <WeakTopic topic={t.topic} mastery={t.mastery} subject={t.subject} />
                  </Link>
                ))}
                {stats.weakTopics.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-2">No weak topics identified yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>

      {/* Upcoming Exams */}
      <motion.div variants={item}>
        <SectionHeader title="Upcoming Exams" linkHref="/planner" linkLabel="Plan →" />
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-3">
            {stats.subjectMastery.slice(0, 5).map((s) => (
              <Link key={s.subject} href="/planner" className="block">
                <ExamRow exam={s.subject} date="Jun 2027" days={351} color={s.mastery >= 65 ? "text-green-400" : "text-yellow-400"} />
              </Link>
            ))}
            {stats.subjectMastery.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">Add subjects to track exam readiness.</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Achievements */}
      <motion.div variants={item}>
        <SectionHeader title="Recent Achievements" />
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex gap-3 overflow-x-auto pb-1">
              {stats.streak >= 1 && <AchievementBadge icon={Flame} label={`${stats.streak}-day streak`} color="text-yellow-400" bg="bg-yellow-500/10" />}
              {stats.totalQuizzes >= 1 && <AchievementBadge icon={BrainCircuit} label={`${stats.totalQuizzes} quizzes done`} color="text-green-400" bg="bg-green-500/10" />}
              {stats.subjectMastery.length >= 1 && <AchievementBadge icon={BookOpen} label={`${stats.subjectMastery.length} subjects`} color="text-blue-400" bg="bg-blue-500/10" />}
              {stats.totalFlashcards >= 1 && <AchievementBadge icon={Sparkles} label={`${stats.totalFlashcards} flashcards`} color="text-purple-400" bg="bg-purple-500/10" />}
              {stats.totalStudyTime === 0 && <AchievementBadge icon={Target} label="Start studying!" color="text-muted-foreground" bg="bg-muted" />}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

/* ─── Sub-components ─── */

function StatCard({ icon: Icon, value, label, color, bg }: {
  icon: React.ElementType; value: string; label: string; color: string; bg: string;
}) {
  return (
    <Card className="border-border/50">
      <CardContent className="flex items-center gap-3 p-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg}`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        <div>
          <p className="text-xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionHeader({ title, linkHref, linkLabel }: { title: string; linkHref?: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {linkHref && linkLabel && (
        <Link href={linkHref} className="text-xs text-primary hover:underline flex items-center gap-1">
          {linkLabel} <ChevronRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

function NotebookCard({ subject, tag, tagColor, docs, mastery, lastActive }: {
  subject: string; tag: string; tagColor: string; docs: number; mastery: number; lastActive: string;
}) {
  return (
    <Card className="border-border/50 cursor-pointer transition-colors hover:border-primary/30">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${tagColor}`}>
            {tag}
          </Badge>
        </div>
        <p className="font-medium text-sm text-foreground">{subject}</p>
        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
          <span>{docs} documents</span>
          <span>·</span>
          <span>{lastActive}</span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Progress value={mastery} className="h-1.5 [&>*]:bg-primary" />
          <span className="text-xs text-muted-foreground tabular-nums">{mastery}%</span>
        </div>
      </CardContent>
    </Card>
  );
}

function RecommendationItem({ icon: Icon, text, action }: {
  icon: React.ElementType; text: string; action: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{text}</p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 shrink-0 text-xs text-primary hover:text-primary hover:bg-primary/10"
        onClick={(e) => e.stopPropagation()}
      >
        {action}
      </Button>
    </div>
  );
}

function TopicRow({ subject, topic, mastery, weak }: {
  subject: string; topic: string; mastery: number; weak?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">{topic}</span>
          {weak && <AlertTriangle className="h-3 w-3 text-destructive shrink-0" />}
        </div>
        <span className="text-[10px] text-muted-foreground">{subject}</span>
      </div>
      <Progress value={mastery} className="h-1.5 w-24 [&>*]:bg-primary" />
      <span className="text-xs text-muted-foreground tabular-nums w-8 text-right">{mastery}%</span>
    </div>
  );
}

function WeakTopic({ topic, mastery, subject }: { topic: string; mastery: number; subject: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10">
        <AlertTriangle className="h-4 w-4 text-destructive" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">{topic}</p>
        <p className="text-xs text-muted-foreground">{subject}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-destructive">{mastery}%</p>
        <p className="text-[10px] text-muted-foreground">mastery</p>
      </div>
    </div>
  );
}

function ExamRow({ exam, date, days, color }: {
  exam: string; date: string; days: number; color: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
          <FileText className="h-4 w-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">{exam}</p>
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
      </div>
      <p className={`text-sm font-bold ${color}`}>{days} days</p>
    </div>
  );
}

function AchievementBadge({ icon: Icon, label, color, bg }: {
  icon: React.ElementType; label: string; color: string; bg: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2 rounded-xl border border-border/50 p-3">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <span className="text-xs text-foreground whitespace-nowrap">{label}</span>
    </div>
  );
}
