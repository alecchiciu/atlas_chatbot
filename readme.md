# Atlas CNB – Customer Support Chatbot (Replit Agent Build Spec, Extended)

> **Goal:** Build a web app for the Atlas CNB team that behaves like ChatGPT: sidebar with “New chat” + past conversations, chat panel with streaming replies, login screen, file upload, and voice recording.  
> **Backend:** All AI/automation is proxied to **n8n** via a single webhook (provided via environment variable).  
> **Scope:** This document is the build contract for the Replit Agent. Includes MVP, extended features, and future considerations.

---

## 1) Tech & Project Setup

- **Frontend:** React + Vite (or Next.js SPA mode), TypeScript preferred.
- **Styling:** Tailwind CSS + CSS variables for theme (derived from a photo provided later).
- **State:** Zustand for global state; localStorage for persistence.
- **Audio:** MediaRecorder API for `audio/webm`.
- **Uploads:** `<input type="file">` + `fetch` multipart POST to n8n webhook.
- **Env:**  
  - `N8N_WEBHOOK_URL` (string)  
  - `APP_NAME="Atlas CNB Chat"`  
  - `TEAM_NAME="Atlas CNB"`
  - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `MONGODB_URI`, `MONGODB_DB`
  - `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY` (escape newlines with \n)
- **Hosting:** Replit Node web server; static build via Express.

---

## 2) UX Requirements (ChatGPT-like)

- **Sidebar**:
  - Logo + app name.
  - **New Chat** button.
  - **Conversations list** with context menu (Rename, Duplicate, Archive, Delete).
  - **Settings** (Theme toggle, Export/Import, Logout).
- **Main Chat Panel**:
  - Header: title + status indicator (online/offline).
  - Message stream: assistant/user bubbles, markdown, timestamps, copy/share.
  - **Composer**: textarea (`Shift+Enter` = newline, `Enter` = send), upload button, record button.
  - Quick actions: “Summarize”, “Create Ticket”, “Escalate”.
- **Login Page**:
  - Minimal: name + email.
  - Store in localStorage.
- **Mobile**:
  - Sidebar collapses into drawer.
  - Sticky composer at bottom.
- **Empty State**:
  - Welcome screen: logo, tagline, example prompts, “New Chat” button.

---

## 3) Theme System (From Reference Photo)

- CSS variables defined in `:root`.
- Palette extracted from photo:
  - `--bg`, `--panel`, `--text`, `--muted`, `--accent`, `--accent-contrast`, `--border`, `--ring`.
- Theme import/export: allow user to upload JSON of color variables.
- WCAG AA accessibility check built into Settings.

---

## 4) Data Models

```ts
type ChatMessageRole = "user" | "assistant" | "system";

type Attachment = {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
  dataUrl?: string;
};

type AudioAttachment = {
  id: string;
  mime: string;
  durationMs: number;
  blobUrl: string;
};

type ChatMessage = {
  id: string;
  role: ChatMessageRole;
  content: string; 
  createdAt: string; 
  attachments?: Attachment[];
  audio?: AudioAttachment;
  meta?: Record<string, any>;
};

type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  settings?: { temperature?: number; language?: string };
  archived?: boolean;
};

type UserProfile = {
  name: string;
  email: string;
  team: "Atlas CNB";
};
