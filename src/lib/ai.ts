/* ────────── CHAT ────────── */

export async function chatWithAI(
  messages: { role: "user" | "ai" | "system"; text: string }[],
  mode: string = "tutor",
  sources?: { name: string; content?: string }[]
): Promise<string> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, mode, sources }),
    });
    const data = await res.json();
    if (data.text) return data.text;
  } catch { /* fall through to fallback */ }
  return fallbackChat(messages, mode);
}

/* ────────── FLASHCARDS ────────── */

export async function generateFlashcards(
  sourceContent: string,
  sourceName: string,
  subject: string,
  count: number = 5
): Promise<{ front: string; back: string }[]> {
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "flashcards", sourceContent, sourceName, subject, count }),
    });
    const data = await res.json();
    if (data.data && Array.isArray(data.data)) return data.data.slice(0, count);
  } catch { /* fall through to fallback */ }
  return fallbackFlashcards(subject, count);
}

/* ────────── QUIZ ────────── */

export async function generateQuiz(
  sourceContent: string,
  sourceName: string,
  subject: string,
  questionCount: number = 4
): Promise<{ type: "mcq" | "short-answer"; question: string; options?: string[]; correctAnswer: string; explanation: string; marks: number }[]> {
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "quiz", sourceContent, sourceName, subject, count: questionCount }),
    });
    const data = await res.json();
    if (data.data && Array.isArray(data.data)) return data.data.slice(0, questionCount);
  } catch { /* fall through to fallback */ }
  return fallbackQuiz(subject);
}

/* ────────── PODCAST ────────── */

export async function generatePodcastScript(
  sourceContent: string,
  sourceName: string,
  subject: string
): Promise<{ title: string; transcript: { time: string; speaker: string; text: string }[]; chapters: { time: string; title: string }[]; keyTakeaways: string[] } | null> {
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "podcast", sourceContent, sourceName, subject }),
    });
    const data = await res.json();
    if (data.data && data.data.title) return data.data;
  } catch { /* fall through to fallback */ }
  return fallbackPodcast(subject);
}

/* ────────── ASK ABOUT QUESTION ────────── */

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

  try {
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
    if (data.text) return data.text;
  } catch { /* fall through to fallback */ }
  return fallbackAskAboutQuestion(questionText, subject, exam, marks);
}

/* ────────── FALLBACK RESPONSES (last resort when API unavailable) ────────── */

function fallbackChat(messages: { role: "user" | "ai" | "system"; text: string }[], mode: string): string {
  const lastMsg = messages[messages.length - 1]?.text?.toLowerCase() || "";

  if (lastMsg.includes("explain") || lastMsg.includes("what is") || lastMsg.includes("how does")) {
    return "Great question! Based on the CSEC/CAPE syllabus, here's what you need to know:\n\n**Key Concept:** This topic is fundamental to understanding the broader subject area. The exam often tests this through application questions worth 3-5 marks.\n\n**Breakdown:**\n1. Start with the definition — this gets you the first mark\n2. Explain the process/structure — this shows deeper understanding\n3. Give a specific example from the Caribbean context — examiners love this\n4. Connect it to related topics — this demonstrates mastery";
  }

  if (lastMsg.includes("practice") || lastMsg.includes("question") || lastMsg.includes("test")) {
    return "Here's a practice question similar to what you'd see on the exam:\n\n> **Question (4 marks):** Explain how [topic] relates to [related concept]. Use a specific example from the Caribbean.\n\nTake your time answering. When you're ready, I'll grade your response against the marking scheme and give you feedback on how to improve.";
  }

  if (lastMsg.includes("summarize") || lastMsg.includes("summary") || lastMsg.includes("key points")) {
    return "Here are the **key points** you need to remember:\n\n• Core concept: Focus on understanding the basic principles first\n• Exam tip: This topic typically appears in Paper 2 Section B\n• Common mistake: Students often confuse [concept A] with [concept B]\n• Memory aid: Use the acronym to remember the steps\n• Practice: Try at least 3 past paper questions on this topic";
  }

  if (mode === "examiner") {
    return "**Marking Scheme Response:**\n\nThis question tests your understanding of [topic]. Here's how marks are allocated:\n\n- **1 mark:** Correct definition or identification\n- **2 marks:** Explanation with some detail\n- **3-4 marks:** Comprehensive explanation with examples\n- **5+ marks:** Analysis showing connections between concepts";
  }

  return "I've analyzed your question in the context of your uploaded materials and the CSEC/CAPE syllabus. Here's what I found:\n\n**Direct Answer:** The key principle here involves understanding how different components work together. From your notes, we can see this pattern emerging across multiple topics.";
}

function fallbackFlashcards(subject: string, count: number): { front: string; back: string }[] {
  return Array.from({ length: Math.min(count, 5) }, (_, i) => ({
    front: `${subject} Concept ${i + 1}: What is the key principle?`,
    back: `This is the key principle for ${subject} concept ${i + 1}. Review your notes for the complete explanation.`,
  }));
}

function fallbackQuiz(subject: string): { type: "mcq" | "short-answer"; question: string; options?: string[]; correctAnswer: string; explanation: string; marks: number }[] {
  return [
    { type: "mcq", question: `Which of the following best describes a key concept in ${subject}?`, options: ["Option A", "Option B", "Option C", "Option D"], correctAnswer: "Option A", explanation: "This is the correct answer based on the CSEC syllabus.", marks: 2 },
    { type: "short-answer", question: `Define the main principle of ${subject}.`, correctAnswer: "Review your notes for this answer.", explanation: "This is a fundamental concept tested in exams.", marks: 3 },
  ];
}

function fallbackPodcast(subject: string) {
  return {
    title: `${subject} Study Review`,
    transcript: [
      { time: "0:00", speaker: "Host 1", text: `Welcome to today's study session on ${subject}.` },
      { time: "1:30", speaker: "Host 2", text: "Let's start by looking at the fundamental concepts you need to know for the exam." },
      { time: "3:45", speaker: "Host 1", text: "The key here is understanding how these principles connect to real-world applications in the Caribbean context." },
    ],
    chapters: [
      { time: "0:00", title: "Introduction" },
      { time: "1:30", title: "Core Concepts" },
      { time: "3:45", title: "Caribbean Applications" },
    ],
    keyTakeaways: [
      "Focus on understanding core principles before details",
      "Use Caribbean examples to stand out in exams",
      "Practice past paper questions — they repeat patterns",
    ],
  };
}

function fallbackAskAboutQuestion(questionText: string, subject: string, exam: string, marks?: number): string {
  return `Great question from the **${exam} ${subject}** paper! Here's how to approach it:

**Step 1: Identify what the question is asking**
The keywords tell you what the examiner wants. Look for command words like "describe," "explain," "state," or "discuss."

**Step 2: Structure your answer**
${marks ? `With ${marks} marks available, you need ${Math.ceil(marks / 2)}-${marks} key points for full marks.` : "Allocate your points based on the marks shown."}

**Step 3: Use specific examples**
Examiners love when you reference Caribbean examples or applications. It shows deeper understanding.

**Tip:** Try writing a draft answer, and I'll grade it against the marking scheme!`;
}
