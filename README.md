# Agent Diaries Studio

> **Your idea. Your characters. Your universe. Your film.**  
> A free-first, local-first AI filmmaking and creative production workspace built with the **Obsidian Studio** dark charcoal & violet design system.

---

## Core Promise (Free-First)

- **No subscriptions, no paid tiers, no credit packs, no paywalls.**
- **Paid video APIs disabled by policy** (`DISABLE_PAID_PROVIDERS=true`). Commercial APIs such as `gemini-omni-1.2-flash` have no free tier and are excluded from the default build.
- **Useful with zero API keys configured:** Story planning, Creator Toolkit (A–H), Character Bible, Visual Styles, asset management, clip import, timeline editing, and FFmpeg MP4 export all run locally.
- **Honest limitations:** Local open-source video generation (`Wan 2.1`, `CogVideoX`, `LTX-Video`) requires an 8–24+ GB VRAM GPU. Public multi-user cloud hosting, storage, bandwidth, and SMTP email carry real infrastructure costs—this app is designed local-first and self-hostable.

---

## What's Inside

```text
apps/
  web/      # React + TypeScript + Vite + PWA + Obsidian Studio CSS + Zustand + TanStack Query
  server/   # Node.js + Express + TypeScript + Prisma + SQLite + FFmpeg + Multi-User Auth
packages/
  shared/   # Shared TypeScript interfaces & provider capability definitions
prisma/
  schema.prisma  # Multi-user relational schema (zero billing tables)
storage/         # Managed local media storage (gitignored, auth-gated)
```

### Modules
1. **Auth & Onboarding:** Welcome, Sign Up, Log In, Forgot/Reset Password (scrypt + HTTP-only cookies + CSRF + rate limiting), skippable 4-step Creator Onboarding.
2. **Dashboard:** Free Resource Monitor (local storage & tool availability), Continue Working, Quick Actions, Projects Grid/List, Recurring Characters, Upcoming Content.
3. **Creator Toolkit (A–H):** Strategy Planner, Idea Research, Hook & Script Studio, Repurpose Studio, Thumbnail Planner, Brand Kit, Publishing Calendar + checklist, manual Performance Journal.
4. **Story Builder:** Quick / Advanced Director Mode, editable 3-act outline, template scene drafting.
5. **Character Bible & Visual Styles:** Reusable identities, locked traits, wardrobe/props, custom style profiles.
6. **Scene Director & Video Studio:** Scene reordering, continuity warnings, `MockVideoProvider` (clearly labeled `MOCK_SAMPLE`), clip import, Creative Assistant drawer.
7. **Video Editor & FFmpeg Export:** Multi-track timeline preview, transitions, subtitle overlay, safe `execFile` FFmpeg concatenation & export.
8. **Asset Library, History & Settings:** Private owner-scoped media streaming, non-financial prompt/resource history, account data export, account deletion, and Provider Capability Registry.

---

## Quick Start (Local)

### Prerequisites
- Node.js `>= 20`
- `ffmpeg` installed on `PATH` (for mock MP4 generation & real exports)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
copy .env.example .env
```
Edit `.env` to set a strong `SESSION_SECRET`. Default settings enable `MOCK_MODE=true` and `DISABLE_PAID_PROVIDERS=true`.

### 3. Initialize Database
```bash
npm run db:generate
npm run db:push
```

### 4. Start Development Servers
Terminal 1 (Frontend on `http://localhost:5173`):
```bash
npm run dev
```
Terminal 2 (Backend API on `http://localhost:3001`):
```bash
npm run dev:server
```

---

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite frontend (`http://localhost:5173`) |
| `npm run dev:server` | Start Express backend (`http://localhost:3001`) |
| `npm run typecheck` | Type-check web & server |
| `npm run test` | Run frontend Vitest + backend cross-user isolation tests |
| `npm run build` | Production build for web & server |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push SQLite schema |

---

## Security Notes
- Passwords hashed with Node `scrypt` + per-user random salt + `timingSafeEqual`.
- Sessions stored as SHA-256 hashes in SQLite, sent as HTTP-only `SameSite=Lax` cookies.
- CSRF token required on all mutating `/api/v1/*` routes.
- Strict `userId` ownership isolation verified in automated tests.
- Uploaded & exported media stored outside public static folders under UUID keys and streamed only behind authenticated routes.
- Paid providers are rejected at the API level (`403`) and listed as `disabled_by_policy`.
