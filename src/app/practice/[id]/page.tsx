"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Clock, Send, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { getQuestionIndex, getPaper } from "@/lib/past-papers";
import { askAboutQuestion } from "@/lib/ai";
import type { QuestionIndex, ParsedPaper, ParsedQuestion } from "@/lib/past-papers/types";

export default function PracticePage() {
  const params = useParams();
  const router = useRouter();
  const [paper, setPaper] = useState<ParsedPaper | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [askAi, setAskAi] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const idx = await getQuestionIndex();
      if (!idx) { setLoading(false); return; }
      const paperMeta = idx.papers[Number(params.id) - 1];
      if (!paperMeta) { setLoading(false); return; }
      const full = await getPaper(paperMeta.id);
      setPaper(full);
      setLoading(false);
    }
    load();
  }, [params.id]);

  async function handleAskAI(question: ParsedQuestion) {
    setAskAi(question.text);
    setAiLoading(true);
    try {
      const res = await askAboutQuestion(question.text, question.subject, question.exam, question.year, question.marks);
      setAiResponse(res);
    } catch {
      setAiResponse("Sorry, couldn't get an answer right now.");
    } finally {
      setAiLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading paper...
        </div>
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="mx-auto max-w-3xl p-6 text-center">
        <h1 className="text-xl font-bold text-foreground mb-2">Paper not found</h1>
        <p className="text-sm text-muted-foreground mb-4">The paper you're looking for doesn't exist.</p>
        <Button onClick={() => router.push("/past-papers")}>Back to Past Papers</Button>
      </div>
    );
  }

  const q = paper.questions[currentQ];
  const isLast = currentQ === paper.questions.length - 1;

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/past-papers" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-foreground">{paper.subject} {paper.paperType}</h1>
            <p className="text-xs text-muted-foreground">{paper.exam} · {paper.year} · {paper.totalMarks} marks</p>
          </div>
        </div>
        <Badge variant="secondary" className="text-[10px] flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {paper.timeAllowed || "1h 30m"}
        </Badge>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <Progress value={((currentQ + 1) / paper.questions.length) * 100} className="h-1.5 flex-1 [&>*]:bg-primary" />
        <span className="text-xs text-muted-foreground tabular-nums">
          {currentQ + 1}/{paper.questions.length}
        </span>
      </div>

      {/* Question */}
      {!submitted && (
        <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="border-border/50">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <span className="text-sm font-bold text-primary">Q{currentQ + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{q.text}</p>
                  {q.marks && (
                    <Badge variant="secondary" className="mt-2 text-[10px] bg-blue-500/10 text-blue-400">{q.marks} marks</Badge>
                  )}
                </div>
              </div>

              <textarea
                placeholder="Write your answer here..."
                value={answers[q.id] || ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                className="w-full min-h-[120px] rounded-xl border border-border/50 bg-card p-3 text-sm text-foreground placeholder:text-muted-foreground/50 resize-y"
              />

              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => handleAskAI(q)} disabled={aiLoading} className="text-xs gap-1">
                  {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                  Ask AI for help
                </Button>
                <div className="flex gap-2">
                  {currentQ > 0 && (
                    <Button variant="outline" size="sm" onClick={() => setCurrentQ((p) => p - 1)} className="text-xs">
                      Previous
                    </Button>
                  )}
                  {isLast ? (
                    <Button size="sm" onClick={() => setSubmitted(true)} className="text-xs gap-1">
                      <Send className="h-3 w-3" />
                      Submit
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => setCurrentQ((p) => p + 1)} className="text-xs">
                      Next
                    </Button>
                  )}
                </div>
              </div>

              {askAi && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <p className="text-xs font-medium text-primary mb-1">AI Suggestion</p>
                  <p className="text-sm text-foreground/80 whitespace-pre-wrap">{aiResponse}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Results */}
      {submitted && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">Practice Complete! 🎉</h2>
          <p className="text-sm text-muted-foreground">You answered {Object.keys(answers).length} of {paper.questions.length} questions.</p>
          <div className="space-y-3">
            {paper.questions.map((pq, i) => {
              const answered = answers[pq.id]?.trim();
              return (
                <Card key={pq.id} className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {answered ? (
                        <CheckCircle2 className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-5 w-5 text-muted-foreground/40 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm text-foreground mb-1"><span className="font-medium text-primary">Q{i + 1}.</span> {pq.text}</p>
                        {answered ? (
                          <p className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-2">Your answer: {answered}</p>
                        ) : (
                          <p className="text-xs text-muted-foreground italic">Not answered</p>
                        )}
                      </div>
                      {pq.marks && <Badge variant="secondary" className="text-[10px]">{pq.marks} marks</Badge>}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={() => { setSubmitted(false); setCurrentQ(0); setAnswers({}); setAskAi(null); }} variant="outline" className="h-10">
              Try Again
            </Button>
            <Button onClick={() => router.push("/past-papers")} className="h-10">
              Back to Papers
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
