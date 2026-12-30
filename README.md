# Agent Diaries Studio

> *"Your idea. Your characters. Your universe. Your film."*

An AI filmmaking and creative production workspace built with a dark-first **Obsidian Studio** design system.

## Current Status: Stage 1 — UI Foundation
- **10 navigable, responsive screens:** Dashboard, AI Story Director, Character Bible, Scene Director & Video Studio, Visual Style Library, AI Video Editor, Asset Library, Prompt History, Settings, and Login.
- **Demo Mode:** Interactive client-side workspace with starter assets and honest cost-estimation confirmation modals (no API keys required yet).
- **Live Free Preview:** Deployed automatically to GitHub Pages via `.github/workflows/deploy-pages.yml`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Test & Build

```bash
npm run typecheck
npm test
npm run build
```

## Architecture & Roadmap
- **Stage 0:** Product & System Architecture (`stitch_agent_diaries_studio/stage_0_product_system_architecture.md`)
- **Stage 1:** UI Foundation *(Complete)*
- **Stage 2:** Express + Prisma/SQLite Backend, Argon2id Auth & `MockVideoProvider`
- **Stage 3:** Live `gemini-omni-1.2-flash` Video Provider (Interactions API)
- **Stage 4:** Story & Character Intelligence + Continuity Assistant
- **Stage 5:** AI Video Editor + FFmpeg MP4 Export
- **Stage 6:** Installable PWA & Offline Shell
- **Stage 7:** Production Hardening, Backups & Regression Suite

## Security Notes
- Never commit `.env` or API keys. See `.env.example` for backend configuration variables.
