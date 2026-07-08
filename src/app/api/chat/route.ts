import { NextRequest, NextResponse } from "next/server";

const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const { messages, mode, sources } = await req.json();

    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        text: "I'm running in offline mode. For AI-powered responses, add your DeepSeek API key to `.env.local`:\n\n```\nDEEPSEEK_API_KEY=your_key_here\n```\n\nIn the meantime, I'll provide mock responses to demonstrate the interface.",
      });
    }

    const systemPrompt = buildSystemPrompt(mode, sources);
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
          ...messages.map((m: { role: string; text: string }) => ({
            role: m.role === "ai" ? "assistant" : m.role,
            content: m.text,
          })),
        ],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("DeepSeek API error:", err);
      return NextResponse.json({
        text: "The AI service is temporarily unavailable. Please try again later.",
      });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "I couldn't generate a response.";

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { text: "An error occurred. Please try again." },
      { status: 500 }
    );
  }
}

function buildSystemPrompt(mode: string, sources?: { name: string; content?: string }[]): string {
  const sourceContext = sources?.length
    ? `\n\nThe user has uploaded these materials:\n${sources.map((s) => `- ${s.name}`).join("\n")}`
    : "";

  const prompts: Record<string, string> = {
    tutor:
      "You are an expert Caribbean exams tutor (SEA/CSEC/CAPE). Explain concepts clearly using the student's uploaded materials. Use examples relevant to the Caribbean curriculum. Be patient and thorough.",
    examiner:
      "You are an examiner for CXC/CSEC/CAPE exams. Answer according to official marking schemes. Grade responses strictly. Use exam-style language and point allocation.",
    beginner:
      "Explain concepts like the student is new to the topic. Use simple analogies, avoid jargon, and build up step by step. Relate examples to Caribbean contexts.",
    revision:
      "Give concise revision notes. Focus on key points, formulas, definitions, and exam tips. Use bullet points. Be fast and efficient.",
    homework:
      "Guide the student without giving direct answers. Ask probing questions, suggest resources, and help them arrive at the answer themselves.",
    "study-buddy":
      "Be an interactive study buddy. Ask the student questions, quiz them, and keep them engaged. Make studying feel like a conversation.",
  };

  return (prompts[mode] || prompts.tutor) + sourceContext;
}
