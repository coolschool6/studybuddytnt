import { NextResponse } from "next/server";

const SHEETS_URL = process.env.NEXT_PUBLIC_SHEETS_API_URL || "";

export async function POST(req: Request) {
  if (!SHEETS_URL) {
    return NextResponse.json({ success: false, error: "Google Sheets API not configured" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const res = await fetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ success: false, error: "Network error. Please try again." }, { status: 500 });
  }
}
