"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useNotebook } from "./notebook-context";
import { generateQuiz } from "@/lib/ai";
import { BrainCircuit, CheckCircle2, XCircle, ChevronRight, ChevronLeft, BarChart3, Sparkles, Loader2 } from "lucide-react";

export default function QuizViewer() {
  const { notebook, answerQuizQuestion, addQuiz } = useNotebook();
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [generating, setGenerating] = useState(false);

  const quizzes = notebook.quizzes;

  async function handleGenerate() {
    setGenerating(true);
    try {
      const source = notebook.sources[0];
      const content = source?.content || `Key topics in ${notebook.subject}`;
      const result = await generateQuiz(content, source?.name || "Notes", notebook.subject, 4);
      if (result.length) {
        addQuiz({
          id: Date.now().toString(),
          title: `${notebook.subject} Quiz`,
          sourceFileId: source?.id || "s1",
          questions: result.map((q, i) => ({
            id: `q${i}_${Date.now()}`,
            type: q.type,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            marks: q.marks,
            explanation: q.explanation,
          })),
          completed: false,
          totalMarks: result.reduce((s, q) => s + q.marks, 0),
          createdAt: new Date().toISOString(),
        });
      }
    } finally {
      setGenerating(false);
    }
  }

  if (quizzes.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <BrainCircuit className="mx-auto h-12 w-12 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-foreground font-medium">No quizzes yet</p>
          <p className="text-xs text-muted-foreground mt-1">Generate quizzes from your uploaded materials</p>
          <Button size="sm" className="mt-4 gap-1.5 text-xs" onClick={handleGenerate} disabled={generating}>
            {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            {generating ? "Generating..." : "Generate Quiz"}
          </Button>
        </div>
      </div>
    );
  }

  if (!selectedQuiz) {
    return (
      <div className="flex h-full flex-col p-6 overflow-y-auto">
        <h2 className="text-lg font-bold text-foreground mb-4">Quizzes</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {quizzes.map((q) => (
            <Card key={q.id} className="border-border/50 cursor-pointer transition-all hover:border-primary/30"
              onClick={() => { setSelectedQuiz(q.id); setCurrentQ(0); setShowResults(false); }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary" className="text-[10px]">{q.questions.length} questions</Badge>
                  {q.completed && <Badge variant="secondary" className="text-[10px] bg-green-500/10 text-green-400">{q.score}/{q.totalMarks}</Badge>}
                </div>
                <p className="text-sm font-medium text-foreground">{q.title}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {q.completed ? `Score: ${Math.round((q.score! / q.totalMarks) * 100)}%` : "Not attempted"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const quiz = quizzes.find((q) => q.id === selectedQuiz)!;
  const question = quiz.questions[currentQ];

  if (showResults) {
    const correct = quiz.questions.filter((q) => q.userAnswer === q.correctAnswer).length;
    const percentage = Math.round((correct / quiz.questions.length) * 100);
    return (
      <div className="flex h-full flex-col items-center justify-center p-6">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <BarChart3 className={`h-10 w-10 ${percentage >= 70 ? "text-green-400" : percentage >= 40 ? "text-yellow-400" : "text-red-400"}`} />
          </div>
          <h2 className="text-2xl font-bold text-foreground">{percentage}%</h2>
          <p className="text-sm text-muted-foreground mt-1">{correct}/{quiz.questions.length} correct</p>
          <div className="mt-6 space-y-3 text-left">
            {quiz.questions.map((q, i) => (
              <div key={q.id} className={`flex items-start gap-3 rounded-lg border p-3 ${
                q.userAnswer === q.correctAnswer ? "border-green-500/30 bg-green-500/5" : "border-red-500/30 bg-red-500/5"
              }`}>
                {q.userAnswer === q.correctAnswer ? <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 shrink-0" /> : <XCircle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-foreground font-medium">Q{i + 1}. {q.question}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Your answer: {q.userAnswer || "None"}</p>
                  {q.userAnswer !== q.correctAnswer && <p className="text-[10px] text-green-400 mt-0.5">Correct: {q.correctAnswer}</p>}
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-6">
            <Button variant="outline" className="flex-1" onClick={() => setSelectedQuiz(null)}>Back to Quizzes</Button>
            <Button className="flex-1" onClick={() => { setCurrentQ(0); setShowResults(false); }}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  const mcqOptions = question.options || [];
  const selectedAnswer = question.userAnswer;

  return (
    <div className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-[10px]">{quiz.title}</Badge>
          <Badge variant="outline" className="text-[10px] border-border/50">{currentQ + 1}/{quiz.questions.length}</Badge>
        </div>
        <Button size="sm" variant="ghost" className="text-xs text-muted-foreground" onClick={() => setSelectedQuiz(null)}>Exit</Button>
      </div>

      <Progress value={((currentQ + 1) / quiz.questions.length) * 100} className="h-1 mb-6 [&>*]:bg-primary" />

      <div className="flex-1 flex items-center justify-center">
        <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-lg space-y-6">
          <div>
            <Badge variant="secondary" className="text-[10px] mb-3 bg-blue-500/10 text-blue-400">
              {question.type === "mcq" ? "Multiple Choice" : question.type} · {question.marks} {question.marks === 1 ? "mark" : "marks"}
            </Badge>
            <p className="text-base font-medium text-foreground">{question.question}</p>
          </div>

          {question.type === "mcq" && (
            <div className="space-y-2">
              {mcqOptions.map((opt) => {
                const isSelected = selectedAnswer === opt;
                return (
                  <button key={opt}
                    onClick={() => answerQuizQuestion(quiz.id, question.id, opt)}
                    className={`w-full text-left rounded-xl border p-3.5 text-sm transition-all ${
                      isSelected ? "border-primary bg-primary/10 text-foreground" : "border-border/50 text-muted-foreground hover:border-primary/30 hover:bg-muted/20"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {question.type === "short-answer" && (
            <textarea
              placeholder="Type your answer..."
              value={selectedAnswer || ""}
              onChange={(e) => answerQuizQuestion(quiz.id, question.id, e.target.value)}
              className="w-full rounded-xl border border-border/50 bg-card p-3.5 text-sm text-foreground placeholder:text-muted-foreground min-h-[100px] outline-none resize-none"
            />
          )}
        </motion.div>
      </div>

      <div className="flex items-center justify-between mt-6">
        <Button size="sm" variant="outline" disabled={currentQ === 0}
          onClick={() => setCurrentQ(currentQ - 1)} className="gap-1">
          <ChevronLeft className="h-4 w-4" /> Previous
        </Button>
        {currentQ < quiz.questions.length - 1 ? (
          <Button size="sm" onClick={() => setCurrentQ(currentQ + 1)} className="gap-1">
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button size="sm" onClick={() => setShowResults(true)} className="gap-1">
            View Results <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
