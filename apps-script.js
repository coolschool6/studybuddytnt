/**
 * StudyAI — Google Apps Script Backend
 *
 * Deploy as a Web App (Executed as: Me, Access: Anyone)
 * Set NEXT_PUBLIC_SHEETS_API_URL to the deployed URL in .env.local
 *
 * Sheet structure (1 sheet per tab):
 *   1. "Users" — email, password, name, country, exam, subjects (JSON), createdAt
 */

const SHEET_NAME = "Users";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    if (action === "signup") return handleSignup(data);
    if (action === "login") return handleLogin(data);

    return respond(400, { success: false, error: "Unknown action" });
  } catch (err) {
    return respond(500, { success: false, error: err.message });
  }
}

function handleSignup(data) {
  const { email, password, name, country, exam, subjects } = data;

  if (!email || !password || !name || !country || !exam) {
    return respond(400, { success: false, error: "Missing required fields" });
  }

  const sheet = getOrCreateSheet();
  const existing = findRow(sheet, 1, email);

  if (existing) {
    return respond(409, { success: false, error: "An account with this email already exists" });
  }

  sheet.appendRow([
    email,
    password,
    name,
    country,
    exam,
    JSON.stringify(subjects || []),
    new Date().toISOString(),
  ]);

  return respond(200, { success: true });
}

function handleLogin(data) {
  const { email, password } = data;

  if (!email || !password) {
    return respond(400, { success: false, error: "Missing email or password" });
  }

  const sheet = getOrCreateSheet();
  const row = findRow(sheet, 1, email);

  if (!row) {
    return respond(401, { success: false, error: "No account found with this email" });
  }

  const storedPassword = row[2];
  if (password !== storedPassword) {
    return respond(401, { success: false, error: "Incorrect password" });
  }

  return respond(200, {
    success: true,
    user: {
      email: row[1],
      name: row[3],
      country: row[4],
      exam: row[5],
      subjects: JSON.parse(row[6] || "[]"),
      createdAt: row[7],
    },
  });
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["email", "password", "name", "country", "exam", "subjects", "createdAt"]);
  }
  return sheet;
}

function findRow(sheet, col, value) {
  const data = sheet.getDataRange().getValues();
  for (let i = 0; i < data.length; i++) {
    if (data[i][col - 1] === value) return data[i];
  }
  return null;
}

function respond(code, payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON)
    .setStatusCode(code);
}
