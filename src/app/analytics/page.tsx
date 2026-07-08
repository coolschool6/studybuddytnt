"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart3, TrendingUp, Clock, BrainCircuit, Target, AlertTriangle, BookOpen } from "lucide-react";

const subjectData = [
  { subject: "CSEC Biology", mastery: 72, streak: 12, quizzes: 18, avgScore: 76, predicted: "B" },
  { subject: "CSEC Mathematics", mastery: 58, streak: 8, quizzes: 14, avgScore: 63, predicted: "C" },
  { subject: "CAPE Economics", mastery: 81, streak: 15, quizzes: 9, avgScore: 84, predicted: "A" },
  { subject: "CSEC Chemistry", mastery: 45, streak: 5, quizzes: 7, avgScore: 52, predicted: "C" },
  { subject: "CSEC English A", mastery: 88, streak: 20, quizzes: 11, avgScore: 86, predicted: "A" },
];

const weakTopics = [
  { topic: "Enzymes", subject: "CSEC Biology", mastery: 40 },
  { topic: "Algebraic Manipulation", subject: "CSEC Mathematics", mastery: 35 },
  { topic: "Redox Reactions", subject: "CSEC Chemistry", mastery: 30 },
  { topic: "Market Equilibrium", subject: "CAPE Economics", mastery: 55 },
];

export default function AnalyticsPage() {
  const totalStudyHours = 42;
  const totalQuizzes = 59;
  const overallMastery = 69;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Track your progress across all subjects</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <StatCard icon={BarChart3} value={`${overallMastery}%`} label="Overall Mastery" />
        <StatCard icon={Clock} value={`${totalStudyHours}h`} label="Total Study Time" />
        <StatCard icon={BrainCircuit} value={totalQuizzes.toString()} label="Quizzes Taken" />
        <StatCard icon={TrendingUp} value="+12%" label="This Week" color="text-green-400" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-6 md:grid-cols-2"
      >
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Subject Mastery</h2>
          <Card className="border-border/50">
            <CardContent className="p-4 space-y-4">
              {subjectData.map((s) => (
                <div key={s.subject} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{s.subject}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground tabular-nums">{s.mastery}%</span>
                        <Badge variant="secondary" className={`text-[10px] px-1.5 ${
                          s.predicted === "A" ? "bg-green-500/15 text-green-400" :
                          s.predicted === "B" ? "bg-blue-500/15 text-blue-400" :
                          "bg-yellow-500/15 text-yellow-400"
                        }`}>
                          Predicted {s.predicted}
                        </Badge>
                      </div>
                    </div>
                    <Progress value={s.mastery} className="h-1.5 [&>*]:bg-primary" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Weak Topics</h2>
          <Card className="border-border/50">
            <CardContent className="p-4 space-y-3">
              {weakTopics.map((t) => (
                <div key={t.topic} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{t.topic}</p>
                      <span className="text-sm font-bold text-destructive">{t.mastery}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{t.subject}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <h2 className="text-sm font-semibold text-foreground mb-3">Subject Details</h2>
        <Card className="border-border/50">
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-xs font-medium text-muted-foreground">Subject</th>
                  <th className="text-center p-3 text-xs font-medium text-muted-foreground">Study streak</th>
                  <th className="text-center p-3 text-xs font-medium text-muted-foreground">Quizzes</th>
                  <th className="text-center p-3 text-xs font-medium text-muted-foreground">Avg score</th>
                  <th className="text-center p-3 text-xs font-medium text-muted-foreground">Predicted</th>
                </tr>
              </thead>
              <tbody>
                {subjectData.map((s) => (
                  <tr key={s.subject} className="border-b border-border/50 last:border-0">
                    <td className="p-3 font-medium text-foreground">{s.subject}</td>
                    <td className="p-3 text-center text-muted-foreground">{s.streak} days</td>
                    <td className="p-3 text-center text-muted-foreground">{s.quizzes}</td>
                    <td className="p-3 text-center text-muted-foreground">{s.avgScore}%</td>
                    <td className="p-3 text-center">
                      <Badge variant="secondary" className={`text-[10px] ${
                        s.predicted === "A" ? "bg-green-500/15 text-green-400" :
                        s.predicted === "B" ? "bg-blue-500/15 text-blue-400" :
                        "bg-yellow-500/15 text-yellow-400"
                      }`}>
                        {s.predicted}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function StatCard({ icon: Icon, value, label, color }: {
  icon: React.ElementType; value: string; label: string; color?: string;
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
        </div>
      </CardContent>
    </Card>
  );
}
