const SHEETS_ENABLED = !!process.env.NEXT_PUBLIC_SHEETS_API_URL;

export interface UserData {
  email: string;
  name: string;
  country: string;
  exam: string;
  subjects: string[];
  createdAt: string;
}

async function callSheetsApi(body: unknown): Promise<Response> {
  return fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function signupUser(data: {
  email: string;
  password: string;
  name: string;
  country: string;
  exam: string;
  subjects: string[];
}): Promise<{ success: boolean; error?: string }> {
  if (!SHEETS_ENABLED) {
    console.log("Mock signup:", data);
    return { success: true };
  }
  try {
    const res = await callSheetsApi({ action: "signup", ...data });
    return await res.json();
  } catch {
    return { success: false, error: "Network error. Please try again." };
  }
}

export async function loginUser(data: {
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string; user?: UserData }> {
  if (!SHEETS_ENABLED) {
    console.log("Mock login:", data);
    return {
      success: true,
      user: {
        email: data.email,
        name: "Student",
        country: "Trinidad & Tobago",
        exam: "CSEC",
        subjects: ["Biology", "Mathematics"],
        createdAt: new Date().toISOString(),
      },
    };
  }
  try {
    const res = await callSheetsApi({ action: "login", ...data });
    return await res.json();
  } catch {
    return { success: false, error: "Network error. Please try again." };
  }
}
