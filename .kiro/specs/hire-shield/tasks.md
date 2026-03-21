# Implementation Plan: HireShield

## Overview

Incremental implementation of HireShield as a React + TypeScript single-page app. Each task builds on the previous, ending with a fully wired demo-ready application. The OpenAI API key is provided via environment variable (`VITE_OPENAI_API_KEY`) for the demo build.

## Tasks

- [x] 1. Project scaffold and core type definitions
  - Initialize Vite + React + TypeScript project
  - Install dependencies: `openai`, `zod`, `fast-check` (dev), `vitest` (dev)
  - Create `src/types/index.ts` defining all shared types: `ModuleId`, `ModuleStatus`, `Signal`, `ModuleResult`, `AnalysisResult`, `ChecklistItem`, `FeedbackSubmission`, `PreprocessorOutput`, `SuspiciousLinkSignal`, `LLMAnalysisResponse`, `LLMModuleOutput`
  - Create `src/fixtures/` directory and add all five fixture text files: `suspicious-recruiter-email.txt`, `suspicious-link.txt`, `legitimate-job-posting.txt`, `ghost-job-posting.txt`, `inconclusive-limited-signal.txt`
  - _Requirements: 1.1, 1.2, 7.1_

- [x] 2. Deterministic preprocessor
  - Implement `src/lib/preprocessor.ts`
  - `truncateInput(input: string): { text: string; wasTruncated: boolean }` — caps at 10,000 chars
  - `extractUrls(input: string): string[]` — regex-based URL extraction, deduped
  - `parseEmailDomain(input: string): string | null` — extracts domain from email address in text
  - `isFreeEmailDomain(domain: string): boolean` — checks against hardcoded free-email list
  - `detectSuspiciousLinkPatterns(urls: string[]): SuspiciousLinkSignal[]` — checks URL shorteners and lookalike domains
  - `preprocess(input: string): PreprocessorOutput` — composes all of the above
  - _Requirements: 1.5, 4.1, 5.1, 5.5_

- [x] 3. Zod schema and LLM response validation
  - Implement `src/lib/schema.ts`
  - Define Zod schema for `LLMModuleOutput` and `LLMAnalysisResponse`
  - Export `parseAnalysisResponse(raw: unknown): LLMAnalysisResponse` — validates and throws on failure
  - _Requirements: 7.1, 7.2, 7.3_

- [x] 4. Scoring engine
  - Implement `src/lib/scoringEngine.ts`
  - `computeScore(modules: ModuleResult[]): number | null` — weighted average over conclusive modules only; null if all inconclusive
  - `getRiskLabel(score: number | null): AnalysisResult['riskLabel']`
  - `getConfidenceLevel(modules: ModuleResult[], llmConfidence: string): AnalysisResult['confidenceLevel']`
  - `buildAnalysisResult(llmResponse: LLMAnalysisResponse): AnalysisResult`
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 5. Checklist generator
  - Implement `src/lib/checklistGenerator.ts`
  - `generateChecklist(modules: ModuleResult[]): ChecklistItem[]`
  - For each flagged module, include at least one action item with matching `category`
  - For Low Risk results, include general best-practice items with `category: 'general'`
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 6. Analysis orchestrator
  - Implement `src/lib/orchestrator.ts`
  - `analyzeInput(input: string): Promise<AnalysisResult>`
  - Calls `preprocess()`, builds system + user prompt injecting preprocessor signals as context
  - Calls OpenAI API (`gpt-4o`) with JSON mode / structured output
  - Validates response with `parseAnalysisResponse()`
  - Calls `buildAnalysisResult()` from scoring engine
  - Handles API errors, Zod validation errors, and network timeouts (15s abort)
  - Reads API key from `import.meta.env.VITE_OPENAI_API_KEY`
  - _Requirements: 2.1, 3.1, 4.1, 5.1, 6.1, 7.1_

- [x] 7. React UI — Input form
  - Implement `src/components/InputForm.tsx`
  - Textarea for job posting / recruiter email input
  - Inline validation: empty input → error message (Req 1.3)
  - Warning banner for input < 20 chars (Req 1.4)
  - Notification banner when input is truncated (Req 1.5)
  - "Analyze" submit button with loading state
  - Five pre-loaded demo example buttons that populate the textarea from `src/fixtures/`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 8. React UI — Results view
  - [x] 8.1 Implement `src/components/ScoreBadge.tsx`
    - Displays Opportunity_Credibility_Score (0–100 or "Inconclusive"), color-coded by risk label
    - Displays Confidence_Level badge
    - _Requirements: 7.1, 7.2, 7.3_

  - [x] 8.2 Implement `src/components/ModuleCard.tsx`
    - Displays per-module status (clean / flagged / inconclusive) with icon
    - Expands to show signals with labels and explanations
    - Shows `inconclusiveReason` when status is inconclusive
    - _Requirements: 2.2, 3.2, 4.2, 5.2, 6.2, 11.1, 11.3_

  - [x] 8.3 Implement `src/components/Checklist.tsx`
    - Renders `ChecklistItem[]` as interactive checkboxes with top reasons summary above
    - _Requirements: 7.5, 8.1, 8.2, 8.3, 8.4_

  - [x] 8.4 Implement `src/components/ResultsView.tsx`
    - Composes ScoreBadge, ModuleCard (×5), Checklist
    - Handles all-inconclusive full-page state with explanation and input improvement suggestions
    - Handles error state with retry button
    - _Requirements: 7.1, 11.2, 11.4_

- [x] 9. Wire everything together in App.tsx
  - Implement `src/App.tsx`
  - State machine: idle → loading → results | error
  - Renders InputForm in idle/error state; calls `analyzeInput()` on submit
  - Renders ResultsView on success
  - Privacy disclosure note about URL safety lookups (Req 10.2)
  - On new analysis: clear previous results (Req 10.3)
  - _Requirements: 1.1, 10.2, 10.3, 10.4_

- [x] 10. Checkpoint — Ensure MVP is working end-to-end
  - Ensure all tests pass, ask the user if questions arise.
  - Verify all five demo fixture examples load and produce expected risk labels in the UI.

- [x] 11. Feedback form (polish)
  - Implement `src/components/FeedbackForm.tsx`
  - Rating buttons: "Correct", "Incorrect", "Unsure"
  - Optional free-text comment (max 500 chars)
  - On submit: store to in-memory array (no PII, no input text), show success message
  - Wire into ResultsView below the results
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 10.1_

- [ ] 12. Property-based and integration tests (polish)
  - [ ]* 12.1 Write property test: input truncation (Property 9, Req 1.5)
  - [ ]* 12.2 Write property test: URL extraction (Property 10, Req 5.5)
  - [ ]* 12.3 Write property test: score range (Property 1, Req 7.1)
  - [ ]* 12.4 Write property test: risk label consistency (Property 2, Req 7.2)
  - [ ]* 12.5 Write property test: all-inconclusive → null score (Property 3, Req 7.4, 11.2)
  - [ ]* 12.6 Write property test: inconclusive excluded from denominator (Property 11, Req 7.4)
  - [ ]* 12.7 Write property test: flagged modules have signals (Property 4, Req 2.2–6.2)
  - [ ]* 12.8 Write property test: clean modules have no signals (Property 5, Req 2.3–6.3)
  - [ ]* 12.9 Write property test: inconclusive modules have reason (Property 6, Req 11.3)
  - [ ]* 12.10 Write property test: LLM response round-trip (Property 7, Req 7.1–7.3)
  - [ ]* 12.11 Write property test: checklist covers flagged modules (Property 8, Req 8.2)
  - [ ]* 12.12 Write integration tests for all five demo fixture scenarios (Req 12.1–12.5)

## Notes

- Tasks marked with `*` are optional polish tasks — skip for MVP, add after core is working
- MVP order: tasks 1–10 in sequence, then 11–12 for polish
- Fixtures in `src/fixtures/` serve as both test inputs and UI demo examples
- Property tests use `fast-check` with minimum 100 iterations each
- The OpenAI API key is read from `VITE_OPENAI_API_KEY` environment variable
- No authentication, persistent storage, backend services, or non-essential integrations
