import type { QuestionIndex, ParsedPaper, ParsedQuestion } from "./types";

let cachedIndex: QuestionIndex | null = null;
let cachedPapers: Map<string, ParsedPaper> = new Map();

export async function getQuestionIndex(): Promise<QuestionIndex> {
  if (cachedIndex) return cachedIndex;
  const res = await fetch("/data/papers-index.json");
  cachedIndex = await res.json();
  return cachedIndex!;
}

export async function getPaper(paperId: string): Promise<ParsedPaper | null> {
  if (cachedPapers.has(paperId)) return cachedPapers.get(paperId)!;
  try {
    const res = await fetch(`/data/papers/${paperId}.json`);
    if (!res.ok) return null;
    const paper = await res.json();
    cachedPapers.set(paperId, paper);
    return paper;
  } catch {
    return null;
  }
}

export async function getQuestion(
  questionId: string
): Promise<{ question: ParsedQuestion; paper: ParsedPaper } | null> {
  const index = await getQuestionIndex();
  const meta = index.questions.find((q) => q.id === questionId);
  if (!meta) return null;
  const paper = await getPaper(meta.paperId);
  if (!paper) return null;
  const question = paper.questions.find((q) => q.id === questionId);
  if (!question) return null;
  return { question, paper };
}

export async function searchQuestions(query: string, filters?: {
  exam?: string;
  subject?: string;
  year?: string;
}) {
  const index = await getQuestionIndex();
  const q = query.toLowerCase();
  return index.questions.filter((item) => {
    if (filters?.exam && item.exam !== filters.exam) return false;
    if (filters?.subject && item.subject !== filters.subject) return false;
    if (filters?.year && item.year !== filters.year) return false;
    if (!query) return true;
    return (
      item.text.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      item.number.includes(q)
    );
  });
}

export async function getSubjects(): Promise<string[]> {
  const index = await getQuestionIndex();
  return [...new Set(index.papers.map((p) => p.subject))].sort();
}

export async function getExams(): Promise<string[]> {
  const index = await getQuestionIndex();
  return [...new Set(index.papers.map((p) => p.exam))].sort();
}
