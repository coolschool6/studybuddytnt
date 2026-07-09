# StudyBuddyTNT — AI-Powered Caribbean Exam Study Platform

An AI-powered study platform built for Caribbean students preparing for **SEA**, **CSEC**, and **CAPE** examinations. Upload notes, past papers, and videos — AI generates summaries, quizzes, flashcards, and audio overviews from your materials.

## Tech Stack

- **Framework:** Next.js 16.2.10 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui (@base-ui/react)
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Font:** Geist (Vercel)
- **Auth:** Email/password via AuthContext (localStorage) + optional Google Sheets API
- **AI:** DeepSeek API integration with offline mock fallback

## Features

### Pages
| Route | Description |
|---|---|
| `/` | Landing page — hero, features, stats, CTA |
| `/login` | Sign in with email/password |
| `/signup` | 4-step wizard (Account → Country → Exam → Subjects) |
| `/dashboard` | Study dashboard — streak, stats, notebooks, mastery, weak topics, weekly chart, upcoming exams |
| `/notebooks` | Notebook grid with search and create dialog |
| `/notebooks/[id]` | 3-panel workspace — Sources + AI Chat (6 modes) + Studio (generate flashcards, quizzes, podcasts) |
| `/library` | All generated content with tabs and search |
| `/past-papers` | Papers tab + Question Bank (24 questions) with "Ask AI" per-question chat |
| `/analytics` | Subject mastery, predicted grades, weak topics |
| `/planner` | Daily tasks, weekly study chart, AI recommendations |
| `/settings` | Profile, notifications, subjects, privacy/delete account |
| `/teacher` | Teacher dashboard — classes, student activity, alerts |

### AI Capabilities (DeepSeek)
- **Chat** in 6 modes: Tutor, Examiner, Beginner, Revision, Homework Helper, Study Buddy
- **Flashcard generation** from uploaded materials
- **Quiz generation** (MCQ + short-answer)
- **Podcast script generation** with chapters and key takeaways
- **Past paper question answering** with marking scheme context

### Auth
- Email/password with localStorage persistence
- Route protection (unauthenticated users redirected to login)
- Auto-redirect logged-in users away from login/signup
- Optional Google Sheets API for cloud storage

## Getting Started

### Prerequisites
- Node.js 20+
- npm/pnpm/bun

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables (optional)

Create `.env.local`:

```env
# Google Sheets API for user persistence (optional — falls back to localStorage)
NEXT_PUBLIC_SHEETS_API_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec

# DeepSeek API for AI responses (optional — falls back to mock responses)
NEXT_PUBLIC_DEEPSEEK_API_KEY=your_deepseek_api_key
```

Without API keys, the app works fully with mock data and simulated AI responses.

### Generate Past Papers Index

```bash
npm run build-index
```

Scans `public/past-papers/` for PDFs and builds the question bank index.

## Build

```bash
npm run build
```

## Project Structure

```
src/
├── app/               # 14 pages + 2 API routes
│   ├── api/chat/      # DeepSeek proxy (server-side)
│   └── api/generate/  # Content generation proxy
├── components/
│   ├── layout/        # AppShell, Sidebar, Topbar
│   ├── notebook/      # Workspace, flashcards, quizzes, podcasts, upload
│   └── ui/            # 13 shadcn/ui primitives
├── contexts/          # Auth, Toast, Search
└── lib/               # AI service, API client, constants, past papers
```

## Stats

- **6,429 lines** of TypeScript/TSX across **52 source files**
- **16 routes** (14 pages + 2 APIs)
- **13 UI components** built on @base-ui/react
- **3 context providers** for state management
- **24 past paper questions** across 4 papers (expandable)
