import { NextRequest, NextResponse } from "next/server";

const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const { type, sourceContent, sourceName, subject, count } = await req.json();
    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ offline: true });
    }

    const systemPrompt = getPrompt(type, subject, count || 5);
    const response = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Content from "${sourceName}":\n${(sourceContent || "").slice(0, 4000)}` },
        ],
        temperature: 0.5,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ offline: true });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";

    try {
      const cleaned = text.replace(/```json|```/g, "").trim();
      const json = JSON.parse(cleaned);
      return NextResponse.json({ data: json });
    } catch {
      return NextResponse.json({ offline: true });
    }
  } catch {
    return NextResponse.json({ offline: true });
  }
}

function getPrompt(type: string, subject: string, count: number): string {
  switch (type) {
    case "flashcards":
      return `Generate ${count} flashcards for ${subject} based on the provided content. Return ONLY a valid JSON array with objects containing "front" (the question) and "back" (the answer) fields. No markdown, no code fences.`;
    case "quiz":
      return `Generate ${count} exam-style questions for ${subject} based on the content. Include a mix of MCQ and short-answer. Return ONLY a valid JSON array. Each object: { "type": "mcq"|"short-answer", "question": string, "options"?: string[], "correctAnswer": string, "explanation": string, "marks": number }. MCQ questions must have 4 options. No markdown, no code fences.`;
    case "podcast":
      return `Generate a podcast-style discussion script for a ${subject} study review based on the content. Return ONLY a valid JSON object with: { "title": string, "transcript": [{ "time": string, "speaker": "Host 1"|"Host 2", "text": string }], "chapters": [{ "time": string, "title": string }], "keyTakeaways": string[] }. 5-8 transcript segments. No markdown, no code fences.`;
    default:
      return `Generate educational content for ${subject}. Return valid JSON.`;
  }
}
