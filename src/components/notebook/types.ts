export type AiMode = "tutor" | "examiner" | "beginner" | "revision" | "homework" | "study-buddy";

export const aiModes: { id: AiMode; label: string; icon: string; desc: string }[] = [
  { id: "tutor", label: "Tutor", icon: "👨‍🏫", desc: "Detailed explanations like a teacher" },
  { id: "examiner", label: "Examiner", icon: "📋", desc: "Answers to exam standards" },
  { id: "beginner", label: "Beginner", icon: "🌱", desc: "Simple explanations" },
  { id: "revision", label: "Revision", icon: "⚡", desc: "Concise review notes" },
  { id: "homework", label: "Homework", icon: "✏️", desc: "Guided help without giving answers" },
  { id: "study-buddy", label: "Study Buddy", icon: "🤝", desc: "Interactive Q&A" },
];

export interface UploadedFile {
  id: string;
  name: string;
  type: "pdf" | "doc" | "ppt" | "txt" | "image" | "link" | "youtube" | "note";
  size?: number;
  pages?: number;
  duration?: string;
  url?: string;
  content?: string;
  status: "uploading" | "processing" | "ready" | "error";
  progress: number;
  uploadedAt: string;
}

export interface AIResource {
  id: string;
  type: "summary" | "detailed-notes" | "key-points" | "definitions" | "formulas" | "vocabulary" | "common-mistakes" | "revision-areas";
  title: string;
  content: string;
  sourceFileId: string;
  generatedAt: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  sourceFileId?: string;
  confidence: 0 | 1 | 2 | 3 | 4 | 5;
  lastReviewed?: string;
  nextReview?: string;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  type: "mcq" | "true-false" | "short-answer" | "structured" | "essay" | "fill-blank" | "matching";
  question: string;
  options?: string[];
  correctAnswer: string;
  userAnswer?: string;
  marks: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  sourceFileId: string;
  questions: QuizQuestion[];
  completed: boolean;
  score?: number;
  totalMarks: number;
  timeLimit?: number;
  createdAt: string;
}

export interface Podcast {
  id: string;
  title: string;
  sourceFileId: string;
  duration: string;
  audioUrl?: string;
  transcript: { time: string; speaker: string; text: string }[];
  chapters: { time: string; title: string }[];
  keyTakeaways: string[];
  createdAt: string;
}

export interface ChatMessage {
  role: "user" | "ai";
  text: string;
  citations?: { document: string; page?: string }[];
  timestamp: string;
}

export interface NotebookData {
  id: string;
  name: string;
  exam: string;
  subject: string;
  sources: UploadedFile[];
  resources: AIResource[];
  flashcards: Flashcard[];
  quizzes: Quiz[];
  podcasts: Podcast[];
  chatHistory: ChatMessage[];
  folders: { id: string; name: string; fileIds: string[] }[];
  syllabusProgress: { topic: string; completed: boolean; mastery: number }[];
  stats: {
    studyTime: number;
    quizzesCompleted: number;
    flashcardsReviewed: number;
    podcastsListened: number;
    topicsMastered: number;
    overallMastery: number;
  };
}
