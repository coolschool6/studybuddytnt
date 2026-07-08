export interface ParsedQuestion {
  id: string;
  paperId: string;
  subject: string;
  exam: string;
  year: string;
  paperType: string;
  section?: string;
  number: string;
  text: string;
  marks?: number;
  type: "mcq" | "structured" | "essay" | "short-answer";
  options?: string[];
  correctAnswer?: string;
  pageNumber?: number;
}

export interface ParsedPaper {
  id: string;
  subject: string;
  exam: string;
  year: string;
  paperType: string;
  totalMarks?: number;
  timeAllowed?: string;
  questions: ParsedQuestion[];
  sourceFile: string;
  parsedAt: string;
}

export interface PaperMeta {
  id: string;
  subject: string;
  exam: string;
  year: string;
  paperType: string;
  questionCount: number;
  totalMarks?: number;
  sourceFile: string;
}

export interface QuestionIndex {
  version: string;
  updatedAt: string;
  papers: PaperMeta[];
  questions: {
    id: string;
    paperId: string;
    subject: string;
    exam: string;
    year: string;
    number: string;
    text: string;
    marks?: number;
    type: string;
  }[];
}
