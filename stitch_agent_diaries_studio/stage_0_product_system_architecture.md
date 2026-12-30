# Agent Diaries Studio — Stage 0: Product & System Architecture

> **Positioning:** *"Your idea. Your characters. Your universe. Your film."*  
> **Stage:** 0 (Product & Architecture Planning) — *Implementation begins only after Stage 0 approval.*

---

## 0. Gemini Provider Verification & Assumptions Audit

Before designing the provider layer, official Google AI Studio & Google Cloud documentation (checked December 30, 2026) was verified for **`gemini-omni-1.2-flash`**:

| Verification Item | Verified Status | Details & Constraints |
| :--- | :--- | :--- |
| **Model ID** | **Valid & GA** | `gemini-omni-1.2-flash` is Generally Available (Nov 2026). Replaces `veo-3.1-generate-preview` (shut down Oct 22, 2026) and `gemini-omni-1.1-flash` (deprecated, routes to 1.2). |
| **API & SDK** | **Interactions API (`v1beta`)** | Accessed via `@google/genai` SDK (`ai.interactions.create(...)`) with `background: true` and `store: true` for async jobs; polled via `ai.interactions.get(id)`. Note: `interaction.output_video` is SDK-only; REST uses `steps[].content[]`. |
| **Aspect Ratios** | **`16:9` and `9:16` only** | Square (`1:1`) or `4:5` are not natively supported by the model; any non-16:9/9:16 export requires FFmpeg crop/pad in the Video Editor. |
| **Durations** | **3s – 15s** | Text-to-video, single-image-to-video, and editing: **3–15s** (default 10s). First+last frame interpolation and per-turn extension: **3–10s** (max 30s total extended clip). |
| **Resolutions** | **`360p`, `720p`, `1080p`, `4K`** | 24 FPS. `360p` and `720p` are native; `1080p` and `4K` use upsampling. |
| **Reference Assets** | **Up to 6 images / 3 videos** | Up to **6 reference images** (max 3 per character for up to 2 characters). Reference videos: up to 3 (≤3s each) for 3–10s clips, or 1 for 11–15s clips (ignored during edit/extend). |
| **Audio** | **Native synchronized audio** | Generates ambience, SFX, and lip-synced dialogue automatically. **Limitation:** Audio file inputs/references and voice editing are **not supported** by the API. External voiceovers/music must be mixed via FFmpeg in Module 7. |
| **Video Retrieval** | **Base64 or URI** | Videos >4MB should request `delivery: "uri"` in `response_format` during creation/SSE; `GET /v1beta/interactions/{id}` falls back to inline base64. |
| **Pricing** | **$12.00 / 1M output tokens** | Effective per-second rates: `360p` (~$0.023/s), `720p` (~$0.070/s), `1080p` (~$0.104/s), `4K` (~$0.209/s). |

### Unverified / Constrained Assumptions Flagged
1. **No Artificial Progress Percentages:** The Interactions API exposes interaction states (`in_progress`, `completed`, `failed`) rather than a 0–100% render percentage. The UI will show honest state badges and elapsed time, never fabricated progress bars.
2. **Consistency Is Best-Effort:** Reference images (max 6) and `previous_interaction_id` improve character/style continuity, but AI video models cannot guarantee pixel-identical consistency across independent shots. The Continuity Assistant will surface pre-generation warnings honestly.
3. **FFmpeg & Local Storage Dependency:** Server-side rendering requires `ffmpeg` and `ffprobe` installed on the host/container, and persistent disk (or S3-compatible object storage in production) rather than ephemeral serverless filesystems.
4. **Story & Assistant Text Model:** `gemini-omni-1.2-flash` is optimized for video generation/editing. Story Director and Creative Assistant text reasoning should use a dedicated text/multimodal model (e.g., `gemini-4-neon` or `gemini-4-carbon`) with separate, much lower cost tracking.

---

## 1. Detailed Product Architecture

Agent Diaries Studio is structured as a modular **monorepo** with strict separation between UI presentation, domain services, provider adapters, background workers, and media processing:

```
agent-diaries-studio/
├── apps/
│   ├── web/                  # React + TypeScript + Vite + PWA + TanStack Query + Zustand
│   │   └── src/
│   │       ├── components/   # Reusable UI primitives & layout shells
│   │       ├── features/     # Domain modules (dashboard, story, characters, studio, editor, library, history, assistant, settings)
│   │       ├── hooks/        # Query hooks & keyboard/media hooks
│   │       ├── services/     # Typed API client & CSRF/session handling
│   │       ├── stores/       # Zustand stores (timeline editor state, active project context)
│   │       └── styles/       # Design tokens, dark-first CSS variables, responsive layouts
│   └── server/               # Node.js + Express + TypeScript REST API + Background Workers
│       └── src/
│           ├── config/       # Env validation (Zod), security & spending defaults
│           ├── middleware/   # Auth session guard, CSRF, rate limiter, error handler
│           ├── routes/       # Thin HTTP route definitions
│           ├── controllers/  # Request parsing & response formatting
│           ├── services/     # Business logic (Story, Continuity, Spending, Media/FFmpeg, Storage)
│           ├── providers/    # VideoProvider & TextProvider interfaces + Gemini/Mock implementations
│           ├── jobs/         # Persistent SQLite job queue + worker loop (generation & export)
│           ├── repositories/ # Prisma data-access layer
│           └── validators/   # Zod schemas shared/imported from packages/shared
├── packages/
│   └── shared/               # Shared TypeScript types, Zod schemas, capability constants
├── prisma/
│   ├── schema.prisma         # Normalized SQLite schema (upgradeable to PostgreSQL)
│   └── migrations/
├── storage/                  # Local managed media root (uploads/, references/, generations/, exports/, previews/)
├── docs/                     # Architecture & operational docs
└── tests/                    # Unit, integration, and E2E Playwright tests
```

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Browser / Installable PWA (React + Vite)"]
        UI["Studio UI Modules\n(Dashboard, Story, Characters, Studio, Editor)"]
        TQ["TanStack Query\n(Server State & Polling)"]
        ZS["Zustand Store\n(Timeline & Playback State)"]
        SW["Service Worker\n(App Shell & Offline Metadata Cache)"]
    end

    subgraph Server["Node.js + Express Backend"]
        API["REST API + Auth/CSRF + Rate Limit"]
        BIZ["Domain Services\n(Story, Character Memory, Continuity, Spending Ledger)"]
        STG["Storage Abstraction\n(Local FS -> S3-Compatible Adapter)"]
        JQ["Persistent Job Queue\n(SQLite-backed -> Redis/BullMQ interface)"]
        WK["Background Worker Pool"]
        FF["FFmpeg / FFprobe Service\n(Concat, Audio Mix, Subtitles, Export)"]
    end

    subgraph Providers["AI Provider Layer"]
        VP["IVideoProvider Interface"]
        GM["GeminiVideoProvider\n(gemini-omni-1.2-flash via Interactions API)"]
        MK["MockVideoProvider\n(MOCK_MODE=true, local sample MP4)"]
        TP["ITextProvider Interface\n(Story Director & Creative Assistant)"]
    end

    subgraph Data["Persistence"]
        DB[("SQLite + Prisma ORM")]
        FS[("Managed Media Storage\n(Auth-Protected Binary Files)")]
    end

    UI --> TQ & ZS
    TQ --> API
    SW -.-> UI
    API --> BIZ --> DB
    BIZ --> JQ --> DB
    WK --> JQ
    WK --> VP
    VP --> GM & MK
    BIZ --> TP
    WK --> FF --> STG --> FS
    WK --> STG
    API --> STG
```

---

## 3. Database ER Diagram

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Project : owns
    User ||--o{ Character : owns
    User ||--o{ VisualStyle : owns
    User ||--o{ Asset : owns
    User ||--o{ UsageLedger : tracks
    User ||--o{ AppSetting : configures

    Project ||--o| Story : contains
    Project ||--o{ Scene : contains
    Project ||--o{ Generation : has
    Project ||--o| Timeline : has
    Project ||--o{ ExportJob : exports
    Project }o--o| VisualStyle : uses

    Story ||--o{ Scene : breaks_into
    Scene ||--o{ Generation : produces
    Scene }o--o{ Character : features

    Character ||--o{ CharacterReference : has
    CharacterReference }o--|| Asset : references
    VisualStyle ||--o{ Asset : references

    Generation ||--o{ GenerationVersion : snapshots
    GenerationVersion ||--o| GenerationJob : executed_by
    GenerationVersion ||--o| Asset : outputs
    GenerationVersion ||--o| PromptHistory : logs

    Timeline ||--o{ TimelineTrack : contains
    TimelineTrack ||--o{ TimelineClip : holds
    TimelineClip }o--o| GenerationVersion : uses_clip
    TimelineClip }o--o| AudioAsset : uses_audio
    AudioAsset }o--|| Asset : backed_by
    ExportJob }o--o| Asset : outputs
```

### Core Data Policies
- **Soft Deletion / Archival:** `Project`, `Character`, `VisualStyle`, and `Asset` use `archivedAt` / `deletedAt` timestamps so accidental deletions are recoverable and historical `PromptHistory` / `UsageLedger` records remain intact.
- **Asset Deduplication:** `Asset` stores `sha256Hash`, `mimeType`, `sizeBytes`, and `storageKey` so identical uploads across projects reuse one physical file with reference counting.
- **Immutable Versions:** `GenerationVersion` records the exact `originalPrompt`, `finalProviderPrompt`, `modelId`, `settingsJson`, `referenceAssetIds`, `estimatedCostUsd`, `actualCostUsd`, `providerJobId`, and `status`—never overwritten.

---

## 4. Complete Screen & Navigation Map

Dark-first desktop sidebar (collapsible) + responsive bottom/drawer navigation on tablet/mobile:

1. **Login (`/login`)** — Single-owner password login with rate-limit feedback & session status.
2. **Dashboard (`/`)** — Welcome header, quick actions, Continue Working, Grid/List project views (search, filter, rename, duplicate, archive, delete), recent generations, character preview, daily/monthly spend & remaining budget, storage usage, failed job alerts.
3. **Story Builder (`/projects/:id/story`)** — Quick Story Mode vs. Advanced Director Mode, editable structured story (concept, characters, 3-act arc, dialogue/narration), scene breakdown generator, "Approve & Send to Scenes" action (zero video credits spent here).
4. **Scene Director & Video Studio (`/projects/:id/studio`)** — Split workspace:
   - *Left/Top:* Ordered Scene list with continuity badges, split/merge/reorder/duplicate/version history.
   - *Center:* Video Generation Studio (prompt, character & style injection, aspect ratio `16:9`/`9:16`, duration `3–15s`, resolution `360p–4K`, reference image slots up to 6, cost estimate + confirmation modal, honest status indicator, video preview).
   - *Right Drawer:* Contextual **Creative Assistant** (prompt refinement, continuity warnings, cost tips; suggestions require explicit user apply).
5. **Character Bible (`/characters`)** — Reusable character grid, full profile editor (identity, physical/visual traits, voice/movement, variations), reference image uploader (main + design sheet + variations), project usage links.
6. **Visual Style Library (`/styles`)** — Preset & custom style profiles (palette, lighting, texture, camera, prompt instructions, reference images).
7. **Video Editor (`/projects/:id/editor`)** — Multi-track timeline (Video, Voiceover, Music/SFX, Subtitles), drag-and-drop reorder, trim/split/replace, transitions (cut, fade, crossfade), text/subtitle editor, responsive mobile/tablet stack mode, FFmpeg MP4 export modal with resolution/FPS & export history.
8. **Asset Library (`/library`)** — Centralized media browser (character refs, generated clips, audio, uploads, exports, prompt templates) with search, tags, folders, metadata, and usage tracking.
9. **Prompt History & Intelligence (`/history`)** — Filterable ledger of all generations (project, model, status, estimated vs. actual cost), side-by-side version comparison, prompt reuse, and templates.
10. **Settings (`/settings`)** — Daily spending cap, warning thresholds, default provider/model (`MOCK_MODE` indicator), storage summary, backup/export metadata, password & session management.

---

## 5. API Endpoint Specification

All `/api/v1/*` routes (except `/auth/login` and `/health`) require an authenticated HTTP-only session cookie + CSRF token on mutations.

| Domain | Endpoints | Notes |
| :--- | :--- | :--- |
| **Auth** | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/csrf` | Argon2id verification, rate-limited login |
| **Projects** | `GET /projects`, `POST /projects`, `GET /projects/:id`, `PATCH /projects/:id`, `POST /projects/:id/duplicate`, `POST /projects/:id/archive`, `DELETE /projects/:id` | Search, filter, Grid/List metadata |
| **Story** | `GET /projects/:id/story`, `PUT /projects/:id/story`, `POST /projects/:id/story/generate`, `POST /projects/:id/story/to-scenes` | Uses `ITextProvider`; never spends video credits |
| **Characters** | `GET /characters`, `POST /characters`, `GET /characters/:id`, `PATCH /characters/:id`, `POST /characters/:id/duplicate`, `POST /characters/:id/references`, `DELETE /characters/:id` | Supports variations & cross-project reuse |
| **Styles** | `GET /styles`, `POST /styles`, `PATCH /styles/:id`, `DELETE /styles/:id` | Preset + custom visual style profiles |
| **Scenes** | `GET /projects/:id/scenes`, `POST /projects/:id/scenes`, `PATCH /scenes/:id`, `POST /scenes/:id/duplicate`, `POST /scenes/:id/split`, `POST /scenes/merge`, `PUT /projects/:id/scenes/reorder`, `POST /scenes/:id/continuity-check` | Continuity warnings before generation |
| **Generation** | `POST /generations/estimate`, `POST /generations`, `GET /generations/:id`, `POST /generations/:id/cancel`, `POST /scenes/:id/restore-version` | Requires `confirmedEstimateUsd` & reserves budget |
| **Editor & Export** | `GET /projects/:id/timeline`, `PUT /projects/:id/timeline`, `POST /projects/:id/exports`, `GET /exports/:id`, `GET /projects/:id/exports` | Enqueues FFmpeg export job |
| **Assets** | `GET /assets`, `POST /assets/upload`, `GET /assets/:id/stream`, `PATCH /assets/:id`, `DELETE /assets/:id` | Auth-gated streaming with range support (`206`) |
| **History & Spend** | `GET /history/prompts`, `GET /history/usage`, `GET /templates`, `POST /templates` | Daily/monthly spend & reconciliation |
| **Assistant** | `POST /assistant/suggest` | Contextual suggestions only; never mutates state |
| **Settings** | `GET /settings`, `PATCH /settings`, `GET /health` | Daily budget cap, default format, system status |

---

## 6. Provider Integration Design

```typescript
export interface IVideoProvider {
  readonly id: 'gemini' | 'mock';
  getCapabilities(): ProviderCapabilities;
  estimateCost(params: VideoEstimateInput): CostEstimate;
  generateVideo(params: VideoGenerationInput): Promise<ProviderJobHandle>;
  getGenerationStatus(providerJobId: string): Promise<ProviderJobStatus>;
  retrieveVideo(providerJobId: string, outputPath: string): Promise<RetrievedMedia>;
  extendVideo?(params: VideoExtendInput): Promise<ProviderJobHandle>;
  cancelGeneration?(providerJobId: string): Promise<boolean>;
}
```

- **`GeminiVideoProvider`:**
  - Uses `@google/genai` Interactions API (`model: 'gemini-omni-1.2-flash'`, `background: true`, `store: true`).
  - Uploads reference images (max 6) via Files API or inline multimodal parts; builds deterministic prompt from Character Bible + Visual Style + Scene Direction.
  - Requests `delivery: 'uri'` when output may exceed 4MB; downloads MP4 to managed storage and verifies stream integrity with `ffprobe`.
  - Maps `safety` errors and transient `429`/`503` errors to structured domain error codes.
- **`MockVideoProvider` (`MOCK_MODE=true`):**
  - Zero external calls, zero API key required.
  - Generates or copies an original locally created FFmpeg test MP4, simulates realistic async `queued -> processing -> completed/failed` transitions, and logs simulated costs to a separate `isSimulated: true` ledger flag.

---

## 7. Job-Processing Architecture

- **Persistent SQLite Queue (`GenerationJob`, `ExportJob`):**
  - States: `PENDING` → `QUEUED` → `PROCESSING` → `COMPLETED` | `FAILED` | `CANCELLED`.
  - **Crash Recovery:** On server startup, any job stuck in `PROCESSING` past its heartbeat lease is safely reconciled (re-polled if `providerJobId` exists, or marked `FAILED` and budget reservation released).
  - **Idempotency:** Each generation submission carries a client-generated `idempotencyKey` to prevent double-charging on network retries.
  - **Replaceable Interface:** `IJobQueue` abstracts enqueue/poll/heartbeat so SQLite can be swapped for Redis/BullMQ in multi-tenant SaaS scaling without touching domain services.
  - **FFmpeg Isolation:** Export jobs run in child processes via `execFile('ffmpeg', safeArgs)` (never shell interpolation) with strict timeout and temp-directory cleanup.

---

## 8. Security & Spending-Control Design

### Security
- **Single-Owner Auth (SaaS-Ready):** `User` table with Argon2id password hash, HTTP-only `SameSite=Lax` signed session cookies, configurable session TTL, CSRF double-submit/token protection, and Express login rate limiting (e.g., 5 attempts / 15 min).
- **Secrets Isolation:** `GEMINI_API_KEY` lives exclusively in backend `.env`; never logged, serialized, or sent to the browser.
- **Upload & Path Security:** Validate MIME type, magic-byte file signature, extension allowlist, and max byte size; store files under UUID keys (never user-supplied filenames) to eliminate path traversal. All media streams require an authenticated session.

### Spending Protection (Two-Phase Ledger)
1. **Pre-Flight Estimate:** `POST /generations/estimate` calculates exact token/second estimate.
2. **Atomic Budget Reservation:** Inside a SQLite transaction, verify `(dailyConfirmedSpend + activeReservations + estimatedCost) <= dailyLimitUsd`. If within cap, create a `RESERVED` entry in `UsageLedger`.
3. **Reconciliation:**
   - On `COMPLETED`: Update `UsageLedger` to `CONFIRMED` with actual provider token/cost usage.
   - On `FAILED` / `CANCELLED`: Update `UsageLedger` to `RELEASED` (`actualCostUsd = 0`) so failed jobs never consume the user's daily budget.

---

## 9. Complete Implementation Roadmap

| Stage | Focus | Key Deliverables |
| :--- | :--- | :--- |
| **Stage 0** | Architecture & Planning | Spec, Gemini verification, diagrams, ER schema, API contracts, roadmap *(Current)* |
| **Stage 1** | UI Foundation | Design system (`DESIGN.md` + dark/violet tokens), responsive shell, all 10 screens navigable with realistic demo data, UI component tests |
| **Stage 2** | Backend & Mock Mode | Express + Prisma + SQLite, Argon2id auth, Project/Character/Asset APIs, persistent job queue, `MockVideoProvider`, spending ledger, full E2E mock test |
| **Stage 3** | Real Gemini Provider | `GeminiVideoProvider` (`gemini-omni-1.2-flash`), Files API ref upload, async polling, MP4 download & `ffprobe` verify, real cost reconciliation, 1 controlled test clip |
| **Stage 4** | Story & Character Intelligence | `ITextProvider` Story Director (Quick + Advanced), Character Memory prompt builder, Visual Style injection, Continuity Assistant warnings, Creative Assistant |
| **Stage 5** | AI Video Editor & FFmpeg | Timeline store, trim/split/reorder, audio mixing (VO + music + SFX), subtitle burn-in/SRT, transitions, safe `execFile` FFmpeg export & download |
| **Stage 6** | PWA & Offline Resilience | Vite PWA manifest, app icons, service worker shell caching, offline metadata browsing, network recovery UX |
| **Stage 7** | Production Hardening | Security audit, backup/restore scripts, structured logging, storage cleanup, performance tuning, full `README.md`, full regression suite |

---

## 10. Acceptance Criteria by Stage

- **Stage 0:** Official `gemini-omni-1.2-flash` capabilities/pricing verified; all 10 architectural deliverables documented; risks/limitations flagged; explicit user approval received.
- **Stage 1:** All 8 main nav modules + Login + Story Builder render cleanly across desktop, tablet, and mobile; zero broken primary buttons; interactive demo flows work; frontend component tests pass.
- **Stage 2:** User can log in, create project/character, upload image, submit mock generation, track `PENDING->COMPLETED`, view history & simulated budget deduction, and pass backend + E2E mock tests.
- **Stage 3:** Controlled real `gemini-omni-1.2-flash` generation succeeds end-to-end, downloads playable MP4, reconciles real cost in `UsageLedger`, and handles safety/API errors gracefully.
- **Stage 4:** Idea converts to editable story & scenes without spending video credits; character references + style rules inject into prompts; continuity warnings fire on mismatches.
- **Stage 5:** Multi-scene timeline exports a valid, playable MP4 with mixed audio, transitions, and subtitles via FFmpeg without mutating source clips.
- **Stage 6:** App installs as a PWA, loads dashboard shell offline, and recovers cleanly when connectivity returns.
- **Stage 7:** Security checklist, backup/restore, `.env.example`, complete `README.md`, and full regression tests pass with zero critical issues.
