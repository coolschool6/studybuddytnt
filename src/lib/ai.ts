export async function chatWithAI(
  messages: { role: "user" | "ai" | "system"; text: string }[],
  mode: string = "tutor",
  sources?: { name: string; content?: string }[]
): Promise<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, mode, sources }),
  });
  const data = await res.json();
  return data.text || "AI service unavailable. Please check your API key.";
}

export async function generateFlashcards(
  sourceContent: string,
  sourceName: string,
  subject: string,
  count: number = 5
): Promise<{ front: string; back: string }[]> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "flashcards", sourceContent, sourceName, subject, count }),
  });
  const data = await res.json();
  if (data.data && Array.isArray(data.data)) return data.data.slice(0, count);
  return [];
}

export async function generateQuiz(
  sourceContent: string,
  sourceName: string,
  subject: string,
  questionCount: number = 4
): Promise<{ type: "mcq" | "short-answer"; question: string; options?: string[]; correctAnswer: string; explanation: string; marks: number }[]> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "quiz", sourceContent, sourceName, subject, count: questionCount }),
  });
  const data = await res.json();
  if (data.data && Array.isArray(data.data)) return data.data.slice(0, questionCount);
  return [];
}

export async function generatePodcastScript(
  sourceContent: string,
  sourceName: string,
  subject: string
): Promise<{ title: string; transcript: { time: string; speaker: string; text: string }[]; chapters: { time: string; title: string }[]; keyTakeaways: string[] } | null> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "podcast", sourceContent, sourceName, subject }),
  });
  const data = await res.json();
  if (data.data && data.data.title) return data.data;
  return null;
}

export async function askAboutQuestion(
  questionText: string,
  subject: string,
  exam: string,
  year: string,
  marks?: number,
  chatHistory?: { role: "user" | "ai"; text: string }[]
): Promise<string> {
  const context = chatHistory?.map((m) => `${m.role === "user" ? "Student" : "Tutor"}: ${m.text}`).join("\n") || "";
  const systemMsg = `You are an expert ${exam} ${subject} tutor. Help students understand past paper questions. Use marking schemes. Be encouraging and precise.`;
  const userMsg = `Question (${year}, ${marks || "N/A"} marks): ${questionText}\n\n${context ? `Conversation so far:\n${context}` : "Explain this question and how to approach it."}`;

  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [
        { role: "system" as const, text: systemMsg },
        { role: "user" as const, text: userMsg },
      ],
      mode: "tutor",
    }),
  });
  const data = await res.json();
  return data.text || "AI service unavailable. Please check your API key.";
}
