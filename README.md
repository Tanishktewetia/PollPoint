<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="PollPoint: ask better questions, reward every answer. Survey results bars grow and a participant earns 100 points.">

<br>

<a href="https://pollpoint.vercel.app"><img src="https://img.shields.io/badge/live-pollpoint.vercel.app-d8f477?style=flat-square&labelColor=153e2e" alt="Live site"></a>
<a href="https://github.com/Tanishktewetia/PollPoint/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Tanishktewetia/PollPoint/ci.yml?branch=main&style=flat-square&label=quality%20checks&labelColor=153e2e" alt="Quality checks"></a>
<img src="https://img.shields.io/badge/Next.js-16-ffffff?style=flat-square&logo=nextdotjs&logoColor=white&labelColor=153e2e" alt="Next.js 16">
<img src="https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ecf8e?style=flat-square&logo=supabase&logoColor=white&labelColor=153e2e" alt="Supabase Auth and Postgres">
<img src="https://img.shields.io/badge/security-row--level-5fd3a4?style=flat-square&labelColor=153e2e" alt="Row-level security">
<img src="https://img.shields.io/badge/a11y-WCAG%202.2%20AA%20checked-c4b5fd?style=flat-square&labelColor=153e2e" alt="WCAG 2.2 AA checked">

<a href="https://pollpoint.vercel.app"><img src="https://img.shields.io/badge/Open%20the%20app-pollpoint.vercel.app-205743?style=for-the-badge&logo=vercel&logoColor=white" alt="Open the live app"></a>
<a href="#-run-it-locally-in-one-command"><img src="https://img.shields.io/badge/Try%20the%20demo-npm%20run%20demo-d8f477?style=for-the-badge&logo=npm&logoColor=153e2e" alt="Run the local demo"></a>

<sub><a href="ARCHITECTURE.md">Architecture</a> · <a href="docs/PHASE_5_VERIFICATION.md">Verification log</a> · <a href="https://github.com/Tanishktewetia/PollPoint/issues">Report a bug</a></sub>

<br>

<img src="docs/assets/screenshots/01-pollpoint-overview.png" width="92%" alt="PollPoint landing page in a browser frame: Ask better questions. Reward every answer.">

</div>

PollPoint is a survey and rewards platform. **Admins** write a survey (or have Gemini draft one from a requirement document), approve the exact version and push it to participants. **Participants** answer one question at a time, review their answers, submit once and receive a fixed points award with a receipt. Every rule that matters, from who can see a survey to who gets paid, is enforced by **PostgreSQL row-level security and guarded RPCs**, not only by the UI.

<img src="docs/assets/divider.svg" width="100%" alt="">

## ✨ Highlights

<table>
<tr>
<td width="33%" valign="top">

### 🧾 Fair rewards
One fixed award per completion, credited in the same transaction as the answers. Points live in an **append-only ledger**; retries return the original receipt.

</td>
<td width="33%" valign="top">

### 🤖 AI drafting, human approval
Upload a `.txt`, `.docx` or `.pdf` brief. Gemini returns a schema-checked draft marked **needs review**; nothing ships until an admin approves it.

</td>
<td width="33%" valign="top">

### 🔐 Database-enforced access
Supabase Auth plus **RLS on every table**. Admins can't take surveys, participants can't see each other's data, and no client can pick its own award.

</td>
</tr>
<tr>
<td valign="top">

### ✅ Answers checked twice
Required answers are enforced while you navigate and again by PostgreSQL on submit. **Attention checks** flag responses for admins without docking rewards.

</td>
<td valign="top">

### 📣 Push with precision
Send an approved survey to every participant or hand-picked accounts. Idempotent pushes never double-assign; publication **freezes** questions and reward.

</td>
<td valign="top">

### ♿ Accessible and responsive
Automated **axe** checks for WCAG 2.2 A/AA at 390, 768 and 1440 px, plus reflow at 320 px, run against the real production build.

</td>
</tr>
</table>

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🖼️ Screenshots

<table>
<tr>
<td width="50%"><img src="docs/assets/screenshots/02-participant-dashboard.png" alt="Participant dashboard with points balance, surveys waiting and the completion receipt on mobile"><p align="center"><sub><b>Dashboard</b> with live balance and receipts</sub></p></td>
<td width="50%"><img src="docs/assets/screenshots/03-survey-experience.png" alt="Survey runner on desktop and the review screen on mobile"><p align="center"><sub><b>Survey runner</b>, one question at a time</sub></p></td>
</tr>
<tr>
<td><img src="docs/assets/screenshots/04-admin-workspace.png" alt="Admin survey builder reviewing a Gemini draft, and the admin workspace on mobile"><p align="center"><sub><b>Admin builder</b> reviewing a Gemini draft</sub></p></td>
<td><img src="docs/assets/screenshots/raw/history.png" alt="History and points page with a total balance and completed surveys"><p align="center"><sub><b>History & points</b> from the immutable ledger</sub></p></td>
</tr>
</table>

<details>
<summary><b>▶ More screens: roster, responses, document import</b></summary>
<br>

| User roster | Response review | Draft from a document |
| --- | --- | --- |
| <img src="docs/assets/screenshots/raw/roster.png" alt="Read-only roster of participants with total points"> | <img src="docs/assets/screenshots/raw/responses.png" alt="Responses for a survey with an attention-check flag"> | <img src="docs/assets/screenshots/raw/import.png" alt="Upload a requirement document to generate a draft"> |

</details>

<sub>Screenshots are generated from the seeded local demo with `node scripts/screenshots.mjs`. Names and emails are sample data.</sub>

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🏗️ Architecture

<p align="center"><img src="docs/assets/architecture.svg" width="100%" alt="Browser to Next.js on Vercel; Next.js calls Supabase Auth and PostgreSQL through user-scoped clients with RLS and guarded RPCs, and sends extracted document text to Gemini for a reviewable draft"></p>

There is no separate backend service. Server components read through a **user-scoped Supabase client**, so the visitor's JWT and RLS policies apply end to end. Multi-step writes (submit, approve, push, import) are SQL functions defined in migrations, so validation and side effects share one transaction.

### A survey's life, step by step

```mermaid
sequenceDiagram
    autonumber
    actor A as 🛠️ Admin
    participant N as ▲ Next.js
    participant G as ✨ Gemini
    participant DB as 🐘 Postgres (RLS)
    actor P as 🙋 Participant
    A->>N: Upload brief (.txt / .docx / .pdf)
    N->>G: Extracted text (server-only key)
    G-->>N: Draft questions (JSON)
    N->>DB: admin_finish_import → status needs_review
    A->>DB: Edit, then admin_approve_survey(version)
    A->>DB: admin_push_survey(audience) → publish + assign
    P->>N: Answer one question at a time
    N->>DB: submit_survey(answers)
    Note over DB: Validate required answers, flag attention checks,<br/>write submission + ledger row in one transaction
    DB-->>P: Receipt: +100 points
```

### Guarantees

| | How it is enforced |
| --- | --- |
| **Access** | RLS on every table; admin membership checked in `private.assert_admin()` inside each admin RPC |
| **One completion, one award** | Unique assignment and submission per user and survey; award written with the submission |
| **No self-awarding** | Clients have no write access to the ledger; awards come from the survey's frozen reward |
| **Immutable history** | Ledger and submissions are append-only; published questions and rewards can't change |
| **Admins don't earn** | Admins are excluded from targeting and denied participation routes and RPCs |
| **Private checks** | Attention-check rules live in a `private` schema that participants never read |

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🚀 Run it locally in one command

The demo starts a throwaway PostgreSQL with all migrations and realistic sample data, a tiny local stand-in for the Supabase API, and the real Next.js app. **No Supabase project, no API keys, and no hosted writes.** Gemini is mocked.

```sh
npm ci
npm run demo
```

Then open:

| | |
| --- | --- |
| Landing page | http://127.0.0.1:3210 |
| Sign in as a participant | http://127.0.0.1:54329/demo/participant |
| Sign in as an admin | http://127.0.0.1:54329/demo/admin |

Requires Node.js 22.18+ (Node 24 recommended). Use `npm run build && npm run demo -- --prod` to run the production build. The demo database is deleted when you stop it.

<details>
<summary><b>Develop against a real Supabase project</b></summary>

<br>

Copy `.env.example` to `.env` if it does not already exist. Set the Supabase URL and anon key, `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, and the server-only Gemini key for document generation. Keep `.env` untracked. Apply the committed migrations to the intended Supabase project, then:

```sh
npm run dev
```

Profile creation is automatic on signup; signup metadata cannot grant admin access. For a new installation only, `npm run admin:bootstrap -- <confirmed-user-uuid>` uses the service-role key and a restricted one-time RPC to create the first admin.

</details>

<details>
<summary><b>Tests and verification</b></summary>

<br>

```sh
npm run lint
npm run typecheck
npm test                    # unit + PGlite database tests (RLS, admin rules, ledger, imports)
npm run test:concurrency    # independent PostgreSQL 17 sessions racing submits and pushes
npm run build
npm run test:e2e            # Playwright auth flows + axe accessibility checks
npm run test:survey-browser # full participant and admin journey on the production build
```

The survey browser test uses an isolated PostgreSQL cluster, a test-only Supabase adapter on port 54329 and the production Next.js build on port 3001. It exercises survey completion and the shared admin/import workflow without hosted responses or rewards; only that process mocks Gemini. Run `test:e2e` before the survey integration test because Playwright clears the results directory.

`npm run test:hosted` is an opt-in smoke test against real Supabase (`-- --production` targets `https://pollpoint.vercel.app`). It creates one temporary Auth identity, tests confirmation, login, logout and non-admin denial, then removes it. It sends no email and awards no points.

Automated checks do not replace physical-device or screen-reader testing.

</details>

<details>
<summary><b>Deploying to Vercel and Supabase</b></summary>

<br>

**Vercel.** Use the Next.js framework preset, the repository root, `npm run build` and the default output directory, on Node 24 with Fluid Compute. Configure:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Anon key; user-scoped clients enforce RLS |
| `GEMINI_API_KEY` | Server-only Google Gemini key |
| `NEXT_PUBLIC_SITE_URL` | `https://pollpoint.vercel.app` in Production |
| `GEMINI_MODEL` | Optional; defaults to `gemini-3.6-flash` |

Never prefix service-role or Gemini secrets with `NEXT_PUBLIC_`. For previews, use an isolated Supabase project and leave the production site URL out. The import route exports `maxDuration = 120`, within the Hobby plan's 300-second limit with Fluid Compute.

**Supabase.** `supabase/migrations/*.sql` is the source of truth; never edit applied migrations. The GitHub integration applies migrations from `main`; check with `npm run db:check`. Under **Authentication → URL Configuration**, set the Site URL to `https://pollpoint.vercel.app` and allow `https://pollpoint.vercel.app/auth/confirm` (plus `http://localhost:3000/auth/confirm` for local work). Enable email confirmations and use this link in the **Confirm signup** template:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Confirm email</a>
```

**Diagnosing an HTTP 500.** Open the project's Runtime Logs, select Production, reload the failing URL and match the request by timestamp and path. For a failed deployment, read the first relevant error in the Build Logs.

</details>

<details>
<summary><b>Document import limits</b></summary>

<br>

One `.txt`, `.docx` or text-based `.pdf` per import: 4 MiB upload, 100 PDF pages, 20 MiB expanded DOCX, 50,000 extracted characters. Image-only or encrypted PDFs need preparation first. Extraction has a 15-second budget, upload 15 seconds and Gemini 60 seconds, inside the 120-second route budget.

The UI discloses that extracted text is sent to Gemini. PollPoint keeps import metadata and validated drafts, not raw files, extracted text or raw provider output. Retrying the same file and reward recovers an interrupted import without duplicating the draft.

</details>

<details>
<summary><b>Project structure</b></summary>

<br>

```
src/
  app/(auth)/            Sign in and sign up
  app/(user)/            Dashboard, survey runner, receipts, history
  app/admin/             Survey list, builder, push, responses, roster, import
  app/api/admin/         Document import route (Node runtime, 120 s)
  components/            Landing page, layout, survey runner, admin builder
  lib/                   Supabase clients, auth guards, Zod schemas, import extraction
supabase/migrations/     Schema, RLS policies and RPCs (source of truth)
scripts/                 Demo server, screenshots, DB types, admin bootstrap
tests/                   Unit, PGlite database, concurrency, Playwright, browser journey
docs/                    Phase verification logs and README assets
```

</details>

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🔒 Security and retained history

Protected routes verify Auth; SQL RLS and guarded RPCs enforce ownership and admin membership independently. Submission validates and awards atomically. Private attention rules never reach participants. Private responses use session cookies and `private, no-store`; callback destinations stay within the app.

The first admin's historical 100-point award is preserved and excluded from the participant-only roster. New admin participation and earnings are denied.

## 🤝 Contributing

Bug reports and suggestions are welcome. Please [open an issue](https://github.com/Tanishktewetia/PollPoint/issues) with steps to reproduce.

<br>

<p align="center"><img src="src/app/icon.svg" width="52" alt="PollPoint logo"></p>
<p align="center"><sub>Built by <a href="https://github.com/Tanishktewetia">Tanishk Tewetia</a>. Every perspective has a place.</sub></p>
