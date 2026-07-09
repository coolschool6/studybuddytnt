"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  FileText,
  ChevronRight,
  Clock,
  BarChart3,
  Filter,
  Play,
  MessageSquare,
  BookOpen,
  GraduationCap,
  Sparkles,
  BrainCircuit,
  Send,
  Loader2,
} from "lucide-react";
import type { QuestionIndex } from "@/lib/past-papers/types";
import { searchQuestions, getSubjects, getExams, getQuestionIndex, getPaper, getQuestion } from "@/lib/past-papers";
import { askAboutQuestion } from "@/lib/ai";

const papers = [
  { id: 1, subject: "Biology", year: "2024", type: "Paper 2", exam: "CSEC", difficulty: "Hard", questions: 12, completed: true, score: 72 },
  { id: 2, subject: "Mathematics", year: "2024", type: "Paper 1", exam: "CSEC", difficulty: "Medium", questions: 60, completed: true, score: 85 },
  { id: 3, subject: "Chemistry", year: "2023", type: "Paper 2", exam: "CSEC", difficulty: "Hard", questions: 10, completed: false },
  { id: 4, subject: "Physics", year: "2024", type: "Paper 1", exam: "CSEC", difficulty: "Medium", questions: 50, completed: false },
  { id: 5, subject: "Economics", year: "2024", type: "Unit 1 Paper 1", exam: "CAPE", difficulty: "Hard", questions: 45, completed: true, score: 68 },
  { id: 6, subject: "Biology", year: "2023", type: "Paper 1", exam: "CSEC", difficulty: "Easy", questions: 60, completed: true, score: 91 },
  { id: 7, subject: "English A", year: "2024", type: "Paper 1", exam: "CSEC", difficulty: "Medium", questions: 65, completed: false },
  { id: 8, subject: "Mathematics", year: "2023", type: "Paper 2", exam: "CSEC", difficulty: "Medium", questions: 10, completed: true, score: 78 },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemAnim = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

type Tab = "papers" | "questions";

export default function PastPapersPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("papers");
  const [search, setSearch] = useState("");
  const [startPaper, setStartPaper] = useState<typeof papers[number] | null>(null);

  /* ─── Question Bank State ─── */
  const [questionIndex, setQuestionIndex] = useState<QuestionIndex | null>(null);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [exams, setExams] = useState<string[]>([]);
  const [qFilterSubject, setQFilterSubject] = useState("");
  const [qFilterExam, setQFilterExam] = useState("");
  const [qFilterYear, setQFilterYear] = useState("");

  /* ─── Ask AI State ─── */
  const [askQuestion, setAskQuestion] = useState<{
    id: string;
    text: string;
    subject: string;
    exam: string;
    year: string;
    marks?: number;
  } | null>(null);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (tab === "questions") {
      getQuestionIndex().then(setQuestionIndex);
      getSubjects().then(setSubjects);
      getExams().then(setExams);
    }
  }, [tab]);

  const filtered = papers.filter((p) => {
    const q = search.toLowerCase();
    return p.subject.toLowerCase().includes(q) || p.exam.toLowerCase().includes(q) || p.year.includes(q);
  });

  const qResults = questionIndex
    ? questionIndex.questions.filter((q) => {
        if (qFilterSubject && q.subject !== qFilterSubject) return false;
        if (qFilterExam && q.exam !== qFilterExam) return false;
        if (qFilterYear && q.year !== qFilterYear) return false;
        if (!search) return true;
        const s = search.toLowerCase();
        return q.text.toLowerCase().includes(s) || q.subject.toLowerCase().includes(s) || q.number.includes(s);
      })
    : [];

  function openAskAI(q: typeof qResults[number]) {
    setAskQuestion({
      id: q.id,
      text: q.text,
      subject: q.subject,
      exam: q.exam,
      year: q.year,
      marks: q.marks,
    });
    setChatHistory([
      {
        role: "ai",
        text: `I see you're looking at this **${q.exam} ${q.subject}** question from **${q.year}**:\n\n> ${q.text}\n\nWhat would you like to know about it? I can explain the concept, walk through the answer, or give you study tips.`,
      },
    ]);
    setChatMessage("");
  }

  async function sendChat() {
    if (!chatMessage.trim() || !askQuestion || aiLoading) return;
    const userMsg = chatMessage;
    setChatHistory((prev) => [...prev, { role: "user", text: userMsg }]);
    setChatMessage("");
    setAiLoading(true);

    try {
      const history = [...chatHistory, { role: "user" as const, text: userMsg }];
      const response = await askAboutQuestion(
        askQuestion.text,
        askQuestion.subject,
        askQuestion.exam,
        askQuestion.year,
        askQuestion.marks,
        history
      );
      setChatHistory((prev) => [...prev, { role: "ai", text: response }]);
    } catch {
      setChatHistory((prev) => [...prev, {
        role: "ai",
        text: "I couldn't process your question right now. Please try again.",
      }]);
    } finally {
      setAiLoading(false);
    }
  }

  const qYears = questionIndex ? [...new Set(questionIndex.papers.map((p) => p.year))].sort().reverse() : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground">Past Papers</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Practice with real CXC/CSEC/CAPE past papers and browse the question bank
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.03 }}
        className="flex gap-1 rounded-xl bg-muted/50 p-1 border border-border/50 w-fit"
      >
        <button
          onClick={() => setTab("papers")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            tab === "papers" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <FileText className="h-4 w-4" />
          Papers
        </button>
        <button
          onClick={() => setTab("questions")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            tab === "questions" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <BrainCircuit className="h-4 w-4" />
          Question Bank
          {questionIndex && (
            <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0 rounded-full">
              {questionIndex.questions.length}
            </span>
          )}
        </button>
      </motion.div>

      {/* Papers Tab */}
      {tab === "papers" && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex items-center gap-3"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by subject, exam, year..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 border-border/50 bg-card pl-9"
              />
            </div>
            <Button variant="outline" size="sm" className="h-10 gap-2 border-border/50">
              <Filter className="h-4 w-4" />
              Filter
            </Button>
          </motion.div>

          <motion.div variants={container} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((paper) => (
              <motion.div key={paper.id} variants={itemAnim}>
                <Card
                  className="border-border/50 transition-all hover:border-primary/30 cursor-pointer h-full"
                  onClick={() => !paper.completed && setStartPaper(paper)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${
                        paper.exam === "CSEC" ? "bg-green-500/15 text-green-400" : "bg-purple-500/15 text-purple-400"
                      }`}>
                        {paper.exam}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border ${
                        paper.difficulty === "Hard" ? "border-red-500/30 text-red-400" :
                        paper.difficulty === "Medium" ? "border-yellow-500/30 text-yellow-400" :
                        "border-green-500/30 text-green-400"
                      }`}>
                        {paper.difficulty}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground mb-1">{paper.subject}</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      {paper.year} · {paper.type} · {paper.questions} questions
                    </p>
                    <div className="flex items-center justify-between">
                      {paper.completed ? (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="flex items-center gap-1 text-green-400">
                            <BarChart3 className="h-3 w-3" />
                            {paper.score}%
                          </span>
                          <Badge variant="secondary" className="text-[10px] bg-green-500/10 text-green-400">Completed</Badge>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={(e) => { e.stopPropagation(); setStartPaper(paper); }}
                        >
                          <FileText className="h-3 w-3" />
                          Start Practice
                        </Button>
                      )}
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* Start Practice Dialog */}
          <Dialog open={!!startPaper} onOpenChange={(o) => !o && setStartPaper(null)}>
            <DialogContent className="border-border/50 sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Start Practice</DialogTitle>
              </DialogHeader>
              {startPaper && (
                <div className="space-y-4 pt-2">
                  <div className="rounded-lg border border-border/50 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{startPaper.subject}</span>
                      <Badge variant="secondary" className="text-[10px]">{startPaper.exam}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {startPaper.year} · {startPaper.type} · {startPaper.questions} questions
                    </p>
                    <p className="text-xs text-muted-foreground">Difficulty: {startPaper.difficulty}</p>
                  </div>
                  <div className="rounded-lg bg-primary/5 border border-primary/20 p-3">
                    <p className="text-xs text-primary flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      You have 1 hour 30 minutes to complete this paper. AI will grade your answers afterward.
                    </p>
                  </div>
                  <div className="flex gap-3 pt-1">
                    <Button variant="outline" className="flex-1 h-10 border-border" onClick={() => setStartPaper(null)}>
                      Cancel
                    </Button>
                    <Button className="flex-1 h-10 gap-2" onClick={() => {
                      router.push(`/practice/${startPaper.id}`);
                      setStartPaper(null);
                    }}>
                      <Play className="h-4 w-4" />
                      Start Paper
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </>
      )}

      {/* Question Bank Tab */}
      {tab === "questions" && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex items-center gap-3 flex-wrap"
          >
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 border-border/50 bg-card pl-9"
              />
            </div>
            <select
              value={qFilterExam}
              onChange={(e) => setQFilterExam(e.target.value)}
              className="h-10 rounded-lg border border-border/50 bg-card px-3 text-sm text-foreground"
            >
              <option value="">All exams</option>
              {exams.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
            <select
              value={qFilterSubject}
              onChange={(e) => setQFilterSubject(e.target.value)}
              className="h-10 rounded-lg border border-border/50 bg-card px-3 text-sm text-foreground"
            >
              <option value="">All subjects</option>
              {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={qFilterYear}
              onChange={(e) => setQFilterYear(e.target.value)}
              className="h-10 rounded-lg border border-border/50 bg-card px-3 text-sm text-foreground"
            >
              <option value="">All years</option>
              {qYears.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </motion.div>

          <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
            {qResults.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <BrainCircuit className="h-12 w-12 text-muted-foreground/40 mb-4" />
                <p className="text-lg font-medium text-foreground">No questions found</p>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters</p>
              </div>
            )}
            {qResults.map((q) => (
              <motion.div key={q.id} variants={itemAnim}>
                <Card
                  className="border-border/50 transition-all hover:border-primary/30 cursor-pointer"
                  onClick={() => openAskAI(q)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${
                            q.exam === "CSEC" ? "bg-green-500/15 text-green-400" : "bg-purple-500/15 text-purple-400"
                          }`}>
                            {q.exam}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-border/50">
                            {q.subject}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-border/50">
                            {q.year}
                          </Badge>
                          {q.marks && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-blue-500/10 text-blue-400">
                              {q.marks} marks
                            </Badge>
                          )}
                          {q.type !== "structured" && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-orange-500/10 text-orange-400">
                              {q.type === "mcq" ? "Multiple Choice" : q.type}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-foreground leading-relaxed">
                          <span className="font-medium text-primary mr-1">Q{q.number}.</span>
                          {q.text}
                        </p>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/5 text-primary transition-colors hover:bg-primary/15">
                        <MessageSquare className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </>
      )}

      {/* Ask AI Dialog */}
      <Dialog open={!!askQuestion} onOpenChange={(o) => { if (!o) setAskQuestion(null); }}>
        <DialogContent className="border-border/50 sm:max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Ask AI about this question
            </DialogTitle>
          </DialogHeader>
          {askQuestion && (
            <div className="flex flex-1 flex-col min-h-0 gap-4 pt-2">
              {/* Question Card */}
              <div className="rounded-xl border border-border/50 bg-muted/30 p-4">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{askQuestion.exam}</Badge>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-border/50">{askQuestion.subject}</Badge>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-border/50">{askQuestion.year}</Badge>
                  {askQuestion.marks && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-blue-500/10 text-blue-400">
                      {askQuestion.marks} marks
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{askQuestion.text}</p>
              </div>

              {/* Chat */}
              <div className="flex-1 overflow-y-auto space-y-3 min-h-0 max-h-[300px] pr-1">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                    {msg.role === "ai" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                        <Sparkles className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-tr-sm"
                          : "bg-card border border-border/50 rounded-tl-sm text-foreground"
                      }`}
                    >
                      {msg.text.split("\n").map((line, j) => (
                        <p key={j}>{line || "\u00A0"}</p>
                      ))}
                    </div>
                    {msg.role === "user" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-medium">
                        AS
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <Separator className="bg-border/50" />

              {/* Input */}
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <Input
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendChat())}
                    placeholder="Ask about this question — concept, answer, tips..."
                    className="h-10 border-border/50 bg-card pr-10 text-sm"
                  />
                </div>
                <Button
                  onClick={sendChat}
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  disabled={!chatMessage.trim() || aiLoading}
                >
                  {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
