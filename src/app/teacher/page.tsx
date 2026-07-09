"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Users,
  BookOpen,
  TrendingUp,
  Clock,
  ChevronRight,
  FileText,
  BarChart3,
  MessageSquare,
  Plus,
  GraduationCap,
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

const recentActivity = [
  { student: "Amara W.", action: "completed quiz", detail: "Photosynthesis (92%)", time: "10m ago", color: "text-green-400" },
  { student: "Kyle B.", action: "started practice", detail: "Math Paper 2", time: "25m ago", color: "text-blue-400" },
  { student: "Shanice M.", action: "needs help", detail: "Enzymes topic stuck at 30%", time: "1h ago", color: "text-destructive" },
  { student: "Daniel P.", action: "achieved 7-day streak", detail: "All subjects", time: "2h ago", color: "text-yellow-400" },
  { student: "Rashid K.", action: "submitted assignment", detail: "Biology Lab Report", time: "3h ago", color: "text-green-400" },
];

const studentAlerts = [
  { name: "Kyle B.", issue: "3 consecutive days low activity", subject: "Mathematics", severity: "warning" },
  { name: "Shanice M.", issue: "Enzymes mastery dropped to 30%", subject: "Biology", severity: "critical" },
  { name: "Tiana R.", issue: "Missed 2 quiz deadlines", subject: "Economics", severity: "warning" },
];

export default function TeacherPage() {
  const { toast } = useToast();
  const [showNewClass, setShowNewClass] = useState(false);
  const [className, setClassName] = useState("");
  const [classSubject, setClassSubject] = useState("");
  const [classExam, setClassExam] = useState("CSEC");
  const [classes, setClasses] = useState<{ id: number; name: string; students: number; avgMastery: number; nextExam: string }[]>(() => {
    try {
      const stored = localStorage.getItem("studyai_classes");
      return stored ? JSON.parse(stored) : [
        { id: 1, name: "CSEC Biology 2027", students: 28, avgMastery: 68, nextExam: "Jun 2027" },
        { id: 2, name: "CSEC Mathematics 2027", students: 32, avgMastery: 55, nextExam: "Jun 2027" },
        { id: 3, name: "CAPE Economics Unit 1", students: 15, avgMastery: 72, nextExam: "May 2027" },
      ];
    } catch { return []; }
  });

  useEffect(() => { localStorage.setItem("studyai_classes", JSON.stringify(classes)); }, [classes]);

  function createClass() {
    if (!className.trim()) return;
    const newCls = {
      id: Date.now(),
      name: className.trim(),
      students: 0,
      avgMastery: 0,
      nextExam: classExam === "CSEC" ? "Jun 2027" : "May 2027",
    };
    setClasses((prev) => [...prev, newCls]);
    setClassName("");
    setClassSubject("");
    setShowNewClass(false);
    toast("success", "Class created", `${newCls.name} has been added.`);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Teacher Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Monitor classes, track student progress, and manage assignments
            </p>
          </div>
          <Button onClick={() => setShowNewClass(true)} className="h-9 gap-2">
            <Plus className="h-4 w-4" />
            New Class
          </Button>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={Users} value="75" label="Total Students" />
        <StatCard icon={BookOpen} value="3" label="Active Classes" />
        <StatCard icon={TrendingUp} value="65%" label="Avg Mastery" />
        <StatCard icon={GraduationCap} value="12" label="At Risk" color="text-destructive" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid gap-6 md:grid-cols-3">
        {classes.map((cls) => (
          <Card key={cls.id} className="border-border/50 transition-all hover:border-primary/30 cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="secondary" className="text-[10px]">
                  {cls.students} students
                </Badge>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <p className="font-semibold text-foreground text-sm mb-2">{cls.name}</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Avg mastery</span>
                  <span className="text-foreground font-medium">{cls.avgMastery}%</span>
                </div>
                <Progress value={cls.avgMastery} className="h-1.5 [&>*]:bg-primary" />
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Next exam: {cls.nextExam}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Recent Activity</h2>
          <Card className="border-border/50">
            <CardContent className="p-4 space-y-1">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/30 cursor-pointer">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                      {a.student.split(" ").map((s) => s[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">{a.student}</span> {a.action}
                    </p>
                    <span className={`text-xs ${a.color}`}>{a.detail}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{a.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">
            Student Alerts
            <Badge variant="secondary" className="ml-2 text-[10px] bg-destructive/10 text-destructive">
              {studentAlerts.length}
            </Badge>
          </h2>
          <Card className="border-border/50">
            <CardContent className="p-4 space-y-2">
              {studentAlerts.map((a, i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg border border-border/50 p-3 transition-colors hover:border-primary/30 cursor-pointer">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    a.severity === "critical" ? "bg-destructive/10" : "bg-yellow-500/10"
                  }`}>
                    {a.severity === "critical" ? (
                      <GraduationCap className={`h-4 w-4 ${a.severity === "critical" ? "text-destructive" : "text-yellow-400"}`} />
                    ) : (
                      <BarChart3 className="h-4 w-4 text-yellow-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">{a.name}</p>
                      <span className={`text-[10px] px-1 py-0 rounded ${
                        a.severity === "critical"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}>
                        {a.severity}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{a.issue}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{a.subject}</p>
                  </div>
                  <MessageSquare className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </motion.div>
      {/* New Class Dialog */}
      <Dialog open={showNewClass} onOpenChange={setShowNewClass}>
        <DialogContent className="border-border/50 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Create New Class</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Class name</label>
              <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. CSEC Biology 2028" className="h-10" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Input value={classSubject} onChange={(e) => setClassSubject(e.target.value)} placeholder="e.g. Biology" className="h-10" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Exam</label>
              <select value={classExam} onChange={(e) => setClassExam(e.target.value)} className="h-10 w-full rounded-lg border border-border/50 bg-card px-3 text-sm text-foreground">
                <option value="CSEC">CSEC</option>
                <option value="CAPE">CAPE</option>
                <option value="SEA">SEA</option>
              </select>
            </div>
            <div className="flex gap-3 pt-1">
              <Button variant="outline" className="flex-1 h-10" onClick={() => setShowNewClass(false)}>Cancel</Button>
              <Button onClick={createClass} disabled={!className.trim()} className="flex-1 h-10">Create Class</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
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
