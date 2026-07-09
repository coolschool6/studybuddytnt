const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

function getApiKey(): string {
  return process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || "";
}

function isMockMode(): boolean {
  return !getApiKey();
}

export async function chatWithAI(
  messages: { role: "user" | "ai" | "system"; text: string }[],
  mode: string = "tutor",
  sources?: { name: string; content?: string }[]
): Promise<string> {
  if (isMockMode()) {
    return mockChatResponse(messages, mode);
  }

  const systemPrompt = buildSystemPrompt(mode, sources);
  const body = {
    model: "deepseek-chat",
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role === "ai" ? "assistant" : m.role, content: m.text })),
    ],
    temperature: 0.7,
    max_tokens: 2048,
  };

  try {
    const res = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getApiKey()}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "I couldn't generate a response. Please try again.";
  } catch {
    return mockChatResponse(messages, mode);
  }
}

function buildSystemPrompt(mode: string, sources?: { name: string; content?: string }[]): string {
  const sourceContext = sources?.length
    ? `\n\nThe user has uploaded these materials:\n${sources.map((s) => `- ${s.name}${s.content ? `: ${s.content.slice(0, 500)}` : ""}`).join("\n")}`
    : "";

  const prompts: Record<string, string> = {
    tutor: "You are an expert Caribbean exams tutor (SEA/CSEC/CAPE). Explain concepts clearly using the student's uploaded materials. Use examples relevant to the Caribbean curriculum. Be patient and thorough.",
    examiner: "You are an examiner for CXC/CSEC/CAPE exams. Answer according to official marking schemes. Grade responses strictly. Use exam-style language and point allocation.",
    beginner: "Explain concepts like the student is new to the topic. Use simple analogies, avoid jargon, and build up step by step. Relate examples to Caribbean contexts.",
    revision: "Give concise revision notes. Focus on key points, formulas, definitions, and exam tips. Use bullet points. Be fast and efficient.",
    "homework": "Guide the student without giving direct answers. Ask probing questions, suggest resources, and help them arrive at the answer themselves.",
    "study-buddy": "Be an interactive study buddy. Ask the student questions, quiz them, and keep them engaged. Make studying feel like a conversation.",
    planner: "You are an AI study planner for Caribbean exams (SEA/CSEC/CAPE). Generate personalized study schedules based on the student's subjects, exam dates, and weak topics. Be practical and specific.",
  };

  return (prompts[mode] || prompts.tutor) + sourceContext + "\n\nKeep responses focused on the Caribbean SEA/CSEC/CAPE curriculum. Use markdown for formatting when helpful.";
}

function mockChatResponse(messages: { role: "user" | "ai" | "system"; text: string }[], mode: string): string {
  const lastMsg = messages[messages.length - 1]?.text?.toLowerCase() || "";

  if (lastMsg.includes("explain") || lastMsg.includes("what is") || lastMsg.includes("how does")) {
    return "Great question! Based on the CSEC/CAPE syllabus, here's what you need to know:\n\n**Key Concept:** This topic is fundamental to understanding the broader subject area. The exam often tests this through application questions worth 3-5 marks.\n\n**Breakdown:**\n1. Start with the definition — this gets you the first mark\n2. Explain the process/structure — this shows deeper understanding\n3. Give a specific example from the Caribbean context — examiners love this\n4. Connect it to related topics — this demonstrates mastery\n\nWould you like me to go deeper into any specific aspect? Or would you like a practice question to test your understanding?";
  }

  if (lastMsg.includes("practice") || lastMsg.includes("question") || lastMsg.includes("test")) {
    return "Here's a practice question similar to what you'd see on the exam:\n\n> **Question (4 marks):** Explain how [topic] relates to [related concept]. Use a specific example from the Caribbean.\n\nTake your time answering. When you're ready, I'll grade your response against the marking scheme and give you feedback on how to improve.";
  }

  if (lastMsg.includes("summarize") || lastMsg.includes("summary") || lastMsg.includes("key points")) {
    return "Here are the **key points** you need to remember:\n\n• Core concept: Focus on understanding the basic principles first\n• Exam tip: This topic typically appears in Paper 2 Section B\n• Common mistake: Students often confuse [concept A] with [concept B]\n• Memory aid: Use the acronym **_[custom mnemonic]_** to remember the steps\n• Practice: Try at least 3 past paper questions on this topic";
  }

  if (mode === "examiner") {
    return "**Marking Scheme Response:**\n\nThis question tests your understanding of [topic]. Here's how marks are allocated:\n\n- **1 mark:** Correct definition or identification\n- **2 marks:** Explanation with some detail\n- **3-4 marks:** Comprehensive explanation with examples\n- **5+ marks:** Analysis showing connections between concepts\n\n**Model Answer:** [Would provide full model answer based on official marking scheme]\n\n**Your Response:** [Would analyze student's answer and assign marks with justification]";
  }

  return "I've analyzed your question in the context of your uploaded materials and the CSEC/CAPE syllabus. Here's what I found:\n\n**Direct Answer:** The key principle here involves understanding how different components work together. From your notes, we can see this pattern emerging across multiple topics.\n\n**From Your Sources:**\n- Your notes cover this concept on pages 3-5\n- There's a related practice question at the end of Chapter 2\n- The syllabus specifies this as a core learning objective\n\nWhat aspect would you like to explore further?";
}

export async function generateFlashcards(
  sourceContent: string,
  sourceName: string,
  subject: string,
  count: number = 5
): Promise<{ front: string; back: string }[]> {
  if (isMockMode()) {
    return mockFlashcards(subject);
  }

  const body = {
    model: "deepseek-chat",
    messages: [
      { role: "system", content: `Generate ${count} flashcards for ${subject} based on the provided content. Return ONLY a JSON array with objects containing "front" and "back" fields.` },
      { role: "user", content: `Content from "${sourceName}":\n${sourceContent.slice(0, 3000)}` },
    ],
    temperature: 0.5,
    max_tokens: 2048,
  };

  try {
    const res = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getApiKey()}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "[]";
    const json = JSON.parse(text.replace(/```json|```/g, "").trim());
    return Array.isArray(json) ? json.slice(0, count) : mockFlashcards(subject);
  } catch {
    return mockFlashcards(subject);
  }
}

function mockFlashcards(subject: string): { front: string; back: string }[] {
  const cards: Record<string, { front: string; back: string }[]> = {
    Biology: [
      { front: "What is the function of mitochondria?", back: "Mitochondria produce ATP through cellular respiration — the powerhouse of the cell." },
      { front: "Define osmosis", back: "Movement of water molecules across a semi-permeable membrane from high to low water concentration." },
      { front: "What are the stages of mitosis?", back: "Prophase, Metaphase, Anaphase, Telophase (PMAT)" },
      { front: "What is photosynthesis?", back: "Process where plants convert light energy into chemical energy (glucose) using CO₂ and H₂O." },
      { front: "Difference between plant and animal cells", back: "Plant cells have cell wall, chloroplasts, and large central vacuole; animal cells don't." },
    ],
    Mathematics: [
      { front: "What is the quadratic formula?", back: "x = (-b ± √(b² - 4ac)) / 2a" },
      { front: "What is Pythagoras' theorem?", back: "a² + b² = c² (where c is the hypotenuse)" },
    ],
  };
  return cards[subject] || cards.Biology;
}

export async function generateQuiz(
  sourceContent: string,
  sourceName: string,
  subject: string,
  questionCount: number = 4
): Promise<{ type: "mcq" | "short-answer"; question: string; options?: string[]; correctAnswer: string; explanation: string; marks: number }[]> {
  if (isMockMode()) {
    return mockQuiz(subject);
  }

  const body = {
    model: "deepseek-chat",
    messages: [
      { role: "system", content: `Generate ${questionCount} exam-style questions for ${subject} based on the content. Include a mix of MCQ and short-answer. Return ONLY a JSON array. Each object: { type: "mcq"|"short-answer", question: string, options?: string[], correctAnswer: string, explanation: string, marks: number }` },
      { role: "user", content: `Content from "${sourceName}":\n${sourceContent.slice(0, 3000)}` },
    ],
    temperature: 0.5,
    max_tokens: 2048,
  };

  try {
    const res = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getApiKey()}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "[]";
    const json = JSON.parse(text.replace(/```json|```/g, "").trim());
    return Array.isArray(json) ? json.slice(0, questionCount) : mockQuiz(subject);
  } catch {
    return mockQuiz(subject);
  }
}

function mockQuiz(subject: string): { type: "mcq" | "short-answer"; question: string; options?: string[]; correctAnswer: string; explanation: string; marks: number }[] {
  return [
    { type: "mcq", question: "Which organelle is known as the powerhouse of the cell?", options: ["Nucleus", "Mitochondria", "Chloroplast", "Ribosome"], correctAnswer: "Mitochondria", explanation: "Mitochondria produce ATP through cellular respiration.", marks: 2 },
    { type: "mcq", question: "What controls the passage of substances into and out of the cell?", options: ["Cell wall", "Nucleus", "Cell membrane", "Cytoplasm"], correctAnswer: "Cell membrane", explanation: "The cell membrane is semi-permeable.", marks: 2 },
    { type: "short-answer", question: "Name the process by which plants make their own food.", correctAnswer: "Photosynthesis", explanation: "Plants use sunlight, CO₂, and water to produce glucose.", marks: 3 },
    { type: "short-answer", question: "What are the four stages of mitosis in order?", correctAnswer: "Prophase, Metaphase, Anaphase, Telophase", explanation: "PMAT — remember: 'Please Make A Toast'", marks: 3 },
  ];
}

export async function generatePodcastScript(
  sourceContent: string,
  sourceName: string,
  subject: string
): Promise<{ title: string; transcript: { time: string; speaker: string; text: string }[]; chapters: { time: string; title: string }[]; keyTakeaways: string[] } | null> {
  if (isMockMode()) {
    return mockPodcast(subject);
  }

  const body = {
    model: "deepseek-chat",
    messages: [
      { role: "system", content: `Generate a podcast-style discussion script for a ${subject} study review based on the content. Return JSON with: title, transcript (array of {time, speaker, text}), chapters (array of {time, title}), keyTakeaways (array of strings). Two speakers: "Host 1" and "Host 2".` },
      { role: "user", content: `Content from "${sourceName}":\n${sourceContent.slice(0, 3000)}` },
    ],
    temperature: 0.7,
    max_tokens: 2048,
  };

  try {
    const res = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getApiKey()}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "";
    const json = JSON.parse(text.replace(/```json|```/g, "").trim());
    return json;
  } catch {
    return mockPodcast(subject);
  }
}

function mockPodcast(subject: string) {
  return {
    title: `${subject} Study Review`,
    transcript: [
      { time: "0:00", speaker: "Host 1", text: `Welcome to today's study session on ${subject}.` },
      { time: "1:30", speaker: "Host 2", text: "Let's start by looking at the fundamental concepts you need to know for the exam." },
      { time: "3:45", speaker: "Host 1", text: "The key here is understanding how these principles connect to real-world applications in the Caribbean context." },
      { time: "5:20", speaker: "Host 2", text: "Past papers show this topic appears regularly in Section B. Expect questions worth 4-6 marks." },
      { time: "7:30", speaker: "Host 1", text: "To summarize: focus on definitions, processes, and examples. That's the formula for top marks." },
    ],
    chapters: [
      { time: "0:00", title: "Introduction" },
      { time: "1:30", title: "Core Concepts" },
      { time: "3:45", title: "Caribbean Applications" },
      { time: "5:20", title: "Exam Tips" },
      { time: "7:30", title: "Summary" },
    ],
    keyTakeaways: [
      "Focus on understanding core principles before details",
      "Use Caribbean examples to stand out in exams",
      "Practice past paper questions — they repeat patterns",
    ],
  };
}

export async function askAboutQuestion(
  questionText: string,
  subject: string,
  exam: string,
  year: string,
  marks?: number,
  chatHistory?: { role: "user" | "ai"; text: string }[]
): Promise<string> {
  if (isMockMode()) {
    return mockAskAboutQuestion(questionText, subject, exam, marks);
  }

  const context = chatHistory?.map((m) => `${m.role === "user" ? "Student" : "Tutor"}: ${m.text}`).join("\n") || "";

  const body = {
    model: "deepseek-chat",
    messages: [
      { role: "system", content: `You are an expert ${exam} ${subject} tutor. Help students understand past paper questions. Use marking schemes. Be encouraging and precise.` },
      { role: "user", content: `Question (${year}, ${marks || "N/A"} marks): ${questionText}\n\n${context ? `Conversation so far:\n${context}` : "Explain this question and how to approach it."}` },
    ],
    temperature: 0.7,
    max_tokens: 1024,
  };

  try {
    const res = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getApiKey()}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "I couldn't analyze this question right now. Please try again.";
  } catch {
    return mockAskAboutQuestion(questionText, subject, exam, marks);
  }
}

function mockAskAboutQuestion(questionText: string, subject: string, exam: string, marks?: number): string {
  return `Great question from the **${exam} ${subject}** paper! Here's how to approach it:

**Step 1: Identify what the question is asking**
The keywords tell you what the examiner wants. Look for command words like "describe," "explain," "state," or "discuss."

**Step 2: Structure your answer**
${marks ? `With ${marks} marks available, you need ${Math.ceil(marks / 2)}-${marks} key points for full marks.` : "Allocate your points based on the marks shown."}

**Step 3: Use specific examples**
Examiners love when you reference Caribbean examples or applications. It shows deeper understanding.

**Tip:** Try writing a draft answer, and I'll grade it against the marking scheme!`;
}
