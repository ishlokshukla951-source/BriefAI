# BriefReady Architecture

## System Overview

BriefReady runs as a single full-stack Node.js + Express service serving the React + Vite frontend and exposing two stateless API endpoints:

- `GET /api/health` — Returns service health, model name, and whether `GEMINI_API_KEY` is configured.
- `POST /api/analyze` — Validates untrusted input, calls Gemini with strict JSON Schema output, performs one controlled repair retry on invalid JSON/schema, applies deterministic verification and anti-hallucination downgrading, and returns a structured result.
- `POST /api/followup` — Generates a plain-text clarification email from unresolved contradictions, ambiguities, and missing fields.

## Deterministic Verification Pipeline (`src/shared/validation.ts`)

1. **Schema Validation:** Checks required object structures, array types, non-empty strings, and valid priority enums.
2. **Three-Tier Quotation Matching:**
   - **Exact match:** Verbatim substring lookup inside the original message.
   - **Normalized match:** Case-insensitive lookup normalizing whitespace, smart quotes, and dashes while mapping indices back to the original string.
   - **Partial match:** Token-overlap match (`>= 70%`) across sentence boundaries.
   - **Unverified:** No match found.
3. **Anti-Hallucination Downgrade Rule:** Any item classified as `confirmed` whose quotation evaluates to `unverified` is deterministically moved into `unclear` with `downgradedFromConfirmed: true`.
4. **Checklist & Brief Safeguards:** AI outputs cannot mark items as `Reviewed by human`. Unresolved sections default to `[To be confirmed]`.
