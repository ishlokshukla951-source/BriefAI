# BriefReady

**Clarity Before Complexity.**
*Before You Build, Understand.*

BriefReady is a stateless, evidence-first requirement intelligence web application. It transforms informal, vague, or contradictory client messages into verified, human-controlled, structured project briefs backed by source quotation verification.

## Architecture

```mermaid
flowchart TD
  A[USER] --> B[REACT + VITE]
  B --> C[NODE.JS + EXPRESS]
  C --> D[GEMINI API]
  D --> E[STRUCTURED JSON]
  E --> F[JSON SCHEMA VALIDATION]
  F --> G[EVIDENCE VERIFICATION]
  G --> H[EDITABLE PROJECT BRIEF]
  H --> I[COPY / EXPORT]
```

## Technology Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, CSS 3D transforms & keyframes, `lucide-react`
- **Backend:** Node.js, Express.js (`server.ts`)
- **AI Engine:** Google Gemini API via `@google/genai` Interactions API (server-side only, `store: false`)
- **Validation:** Deterministic runtime JSON Schema check + character-offset source quotation verification + anti-hallucination downgrade rule

## Key Capabilities

1. **Interactive 3D Clarity Engine:** CSS 3D transformation illustrating `Raw Message → Analysis → Structured Brief` with pointer perspective tilt and stage switching.
2. **Evidence Traceability (Evidence Map):** Split-screen mapping linking every Confirmed, Unclear, Contradiction, and Missing item to its exact character span in the original client message.
3. **Anti-Hallucination Guard:** Any `confirmed` item whose `sourceQuote` cannot be verified against the original text is deterministically downgraded to `unclear`.
4. **Advanced Uncertainty Intelligence:** Vague phrase detection, contradiction detection, missing-field detection, and prioritized `HIGH` / `MEDIUM` / `LOW` clarification questions.
5. **Editable 10-Section Project Brief:** Every section defaults unresolved details to `[To be confirmed]` and exports the latest human-edited text as TXT, Markdown, JSON, or printable PDF.
6. **Project Readiness Checklist:** 11 standard items across `PROJECT PURPOSE`, `SCOPE`, `CONTENT`, `TIMELINE`, and `COMPLETION` with `Confirmed`, `To be confirmed`, and `Reviewed by human` states.

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
GEMINI_MODEL="gemini-helium"
PORT="3000"
CLIENT_ORIGIN=""
```

## Running Locally

```bash
npm install
npm run dev
```

## Testing & Verification

```bash
npx tsx --test src/shared/validation.test.ts
npm run lint
npm run build
```

## Security & Privacy

- Stateless MVP: no user accounts, no database, and no permanent project-history storage.
- `GEMINI_API_KEY` remains strictly server-side.
- Untrusted client messages are wrapped in delimiters to mitigate prompt injection.
- Messages are transmitted to the configured Gemini API service for processing with `store: false`.
- AI outputs must be reviewed by a human before sharing any final project brief.
- Security headers, configurable CORS (`CLIENT_ORIGIN`), request size limits, and basic IP rate limiting are enabled on API routes.

## Honest Limitations

- Analysis latency depends on the upstream Gemini API response time (timeout set to 90 seconds).
- Single-request focus: multi-file document parsing (PDF/DOCX) is outside this stateless MVP scope (`.txt` and `.md` import supported).
- Third-party API data retention is governed by the configured Gemini API provider terms.

## Libraries & Licenses

- `react`, `react-dom` (MIT)
- `vite`, `@vitejs/plugin-react` (MIT)
- `tailwindcss`, `@tailwindcss/vite` (MIT)
- `express` (MIT)
- `lucide-react` (ISC)
- `@google/genai` (Apache-2.0)
- `dotenv` (BSD-2-Clause)
