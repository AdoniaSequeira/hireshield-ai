# Design Document: HireShield

## Overview

HireShield is a single-page web application that accepts job postings, recruiter emails, and URLs as text input and returns an AI-powered credibility analysis. The system is composed of a deterministic preprocessing layer, five analysis modules evaluated by a single LLM call, a scoring engine that aggregates results, and a results UI that presents findings with evidence-based explanations, a confidence level, and a "Before You Apply" checklist.

The hackathon MVP runs entirely in the browser with an OpenAI GPT-4o API call as the analysis backend. No user data is persisted beyond the session. A production version would move LLM calls to a secure backend to protect the API key and enable server-side logging and rate limiting.

---

## Architecture

```mermaid
graph TD
    UI[React UI] --> InputForm[Input Form]
    InputForm --> Preprocessor[Deterministic Preprocessor]
    Preprocessor --> Orchestrator[Analysis Orchestrator]
    Orchestrator --> LLM[GPT-4o Structured Output]
    LLM --> ZodValidator[Zod Schema Validator]
    ZodValidator --> ScoringEngine[Scoring Engine]
    ScoringEngine --> ResultsView[Results View]
    ResultsView --> Checklist[Before You Apply Checklist]
    ResultsView --> FeedbackForm[Feedback Form]
    FeedbackForm --> FeedbackStore[In-Memory Feedback Store]

    Preprocessor --> URLExtractor[URL Extractor]
    Preprocessor --> DomainParser[Email Domain Parser]
    Preprocessor --> FreeEmailDetector[Free Email Domain Detector]
    Preprocessor --> LinkPatternChecker[Basic Link Pattern Checker]
    Preprocessor --> InputTruncator[Input Truncator]
```

**Key architectural decisions:**

- **Deterministic preprocessing before LLM**: URL extraction, email domain parsing, free email domain detection, input truncation, and basic suspicious link pattern checks run locally before the LLM call. This reduces hallucination risk and provides reliable structured signals.
- **Single LLM call with structured output**: The orchestrator sends one prompt to GPT-4o with a JSON schema response. This reduces latency and cost for the demo.
- **Excluded modules don't penalize score**: Modules that return `inconclusive` are excluded from the scoring denominator rather than dragging the score down.
- **Client-side MVP**: No backend server. The OpenAI API key is entered by the user at runtime or injected via environment variable for the demo build.
- **TypeScript + React**: Type safety for the structured analysis result makes the UI layer reliable and easy to extend.
- **Zod schema validation**: All LLM responses are validated against a Zod schema before rendering to prevent malformed output from crashing the UI.

---

## Components and Interfaces

### Deterministic Preprocessor

Runs before the LLM call. Returns structured signals that are injected into the LLM prompt as context.

```typescript
interface PreprocessorOutput {
  truncatedInput: string;          // input capped at 10,000 chars
  wasTruncated: boolean;
  extractedUrls: string[];         // all URLs found in input
  emailDomain: string | null;      // domain from email address if present
  isFreeEmailDomain: boolean;      // true if domain is gmail, yahoo, etc.
  suspiciousLinkPatterns: SuspiciousLinkSignal[];
}

interface SuspiciousLinkSignal {
  url: string;
  pattern: 'url_shortener' | 'lookalike_domain' | 'mismatched_display' | 'malformed';
  detail: string;
}
```

**Free email domain list** (deterministic, no LLM): gmail.com, yahoo.com, hotmail.com, outlook.com, aol.com, icloud.com, protonmail.com, mail.com, yandex.com, gmx.com.

**URL shortener list** (deterministic): bit.ly, tinyurl.com, t.co, ow.ly, buff.ly, goo.gl, short.io, rb.gy.

### InputForm

Accepts user input (text or URL), validates length constraints, and dispatches to the Preprocessor.

```typescript
interface InputFormProps {
  onSubmit: (input: string) => void;
  isLoading: boolean;
}
```

### Analysis Orchestrator

Receives preprocessor output, builds the LLM prompt (injecting preprocessor signals as context), calls the OpenAI API, validates the response with Zod, and returns a structured `AnalysisResult`.

```typescript
async function analyzeInput(
  preprocessorOutput: PreprocessorOutput
): Promise<AnalysisResult>
```

### Module Result Types

Each module returns a `ModuleResult`:

```typescript
type ModuleStatus = 'clean' | 'flagged' | 'inconclusive';

interface Signal {
  id: string;
  label: string;
  explanation: string;
  severity: 'low' | 'medium' | 'high';
}

interface ModuleResult {
  moduleId: ModuleId;
  status: ModuleStatus;
  moduleScore: number | null;      // 0–100, null if inconclusive
  confidence: 'low' | 'medium' | 'high';
  signals: Signal[];
  inconclusiveReason?: string;     // required when status = 'inconclusive'
}

type ModuleId =
  | 'scam_analyzer'
  | 'ghost_job_analyzer'
  | 'recruiter_trust_analyzer'
  | 'link_safety_analyzer'
  | 'company_credibility_analyzer';
```

### AnalysisResult (Scoring Engine output)

```typescript
interface AnalysisResult {
  score: number | null;            // null when all modules are inconclusive
  riskLabel: 'High Risk' | 'Moderate Risk' | 'Low Risk' | 'Inconclusive';
  confidenceLevel: 'low' | 'medium' | 'high';
  modules: ModuleResult[];
  evidenceSummary: string[];       // top 3–5 contributing signals (from LLM)
  checklist: ChecklistItem[];      // from LLM structured output
  topReasons: string[];            // LLM-generated top reasons for final score
}

interface ChecklistItem {
  id: string;
  action: string;
  category: ModuleId | 'general';
  checked: boolean;
}
```

### LLM Structured Output Schema

The LLM returns this JSON structure (validated by Zod):

```typescript
interface LLMAnalysisResponse {
  modules: {
    scam_analyzer: LLMModuleOutput;
    ghost_job_analyzer: LLMModuleOutput;
    recruiter_trust_analyzer: LLMModuleOutput;
    link_safety_analyzer: LLMModuleOutput;
    company_credibility_analyzer: LLMModuleOutput;
  };
  top_reasons: string[];           // 3–5 top reasons for the overall assessment
  before_you_apply_checklist: Array<{
    action: string;
    category: string;
  }>;
  overall_confidence: 'low' | 'medium' | 'high';
}

interface LLMModuleOutput {
  status: 'clean' | 'flagged' | 'inconclusive';
  module_score: number | null;     // 0–100, null if inconclusive
  confidence: 'low' | 'medium' | 'high';
  signals: Array<{
    label: string;
    explanation: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  inconclusive_reason?: string;
}
```

### ResultsView

Renders the score, risk label, confidence level, per-module results, evidence summary, checklist, and top reasons.

**UX handling for edge cases:**

| State | UX Behavior |
|---|---|
| Partial input (short text) | Warning banner: "Limited input — results may be less reliable" |
| Failed URL parsing | Link Safety module shows Inconclusive with "URL could not be parsed" |
| Limited company data | Company Credibility module shows Inconclusive with "Company name not identified" |
| All modules inconclusive | Full-page Inconclusive state with explanation and suggestions for better input |
| LLM parse failure | Error state with retry button |

### FeedbackForm

Collects user rating and optional comment. Stores to in-memory array (no persistence, no PII).

```typescript
interface FeedbackSubmission {
  rating: 'correct' | 'incorrect' | 'unsure';
  comment?: string;
  timestamp: number;
  // No input text, no user identity stored
}
```

---

## Data Models

### Score Computation

The Scoring Engine computes the final score using a weighted average over **only the conclusive modules** (inconclusive modules are excluded from both numerator and denominator):

| Module | Weight |
|---|---|
| scam_analyzer | 30% |
| ghost_job_analyzer | 20% |
| recruiter_trust_analyzer | 20% |
| link_safety_analyzer | 15% |
| company_credibility_analyzer | 15% |

**Weighted average formula (excluding inconclusive modules):**

```
score = Σ(moduleScore[i] × weight[i]) / Σ(weight[i])
        for all modules where status ≠ 'inconclusive'
```

If all modules are inconclusive → `score = null`, `riskLabel = 'Inconclusive'`.

**Risk labels:**
- 70–100 → "Low Risk"
- 40–69 → "Moderate Risk"
- 0–39 → "High Risk"
- All inconclusive → "Inconclusive"

**Confidence level (computed by Scoring Engine, cross-checked with LLM's `overall_confidence`):**
- All conclusive modules with high individual confidence → "High"
- 1–2 inconclusive modules or mixed individual confidence → "Medium"
- 3+ inconclusive modules or all low individual confidence → "Low"

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Score is within valid range

*For any* set of module results where at least one module is conclusive, the computed score must be a number between 0 and 100 inclusive.

**Validates: Requirements 7.1**

---

### Property 2: Risk label is consistent with score

*For any* `AnalysisResult` where `score` is not null, the `riskLabel` must be "High Risk" if score < 40, "Moderate Risk" if 40 ≤ score < 70, and "Low Risk" if score ≥ 70.

**Validates: Requirements 7.2**

---

### Property 3: All-inconclusive produces null score and Inconclusive label

*For any* set of module results where every module has `status = 'inconclusive'`, the computed `score` must be null and `riskLabel` must be "Inconclusive".

**Validates: Requirements 7.4, 11.2**

---

### Property 4: Flagged modules produce at least one signal

*For any* `ModuleResult` where `status = 'flagged'`, the `signals` array must contain at least one entry.

**Validates: Requirements 2.2, 3.2, 4.2, 5.2, 6.2**

---

### Property 5: Clean modules produce no signals

*For any* `ModuleResult` where `status = 'clean'`, the `signals` array must be empty.

**Validates: Requirements 2.3, 3.3, 4.3, 5.3, 6.3**

---

### Property 6: Inconclusive modules include a reason

*For any* `ModuleResult` where `status = 'inconclusive'`, the `inconclusiveReason` field must be a non-empty string.

**Validates: Requirements 11.3**

---

### Property 7: LLM response round-trip validity

*For any* raw LLM JSON response string that passes Zod validation, serializing the parsed object back to JSON and re-parsing it must produce an object that passes Zod validation again (round-trip stability).

**Validates: Requirements 7.1, 7.2, 7.3**

---

### Property 8: Checklist has at least one item per flagged module

*For any* `AnalysisResult` where at least one module is flagged, the `checklist` array must contain at least one item whose `category` matches a flagged module's `moduleId`.

**Validates: Requirements 8.2**

---

### Property 9: Input truncation produces exactly 10,000 characters

*For any* input string longer than 10,000 characters, the truncated string passed to the orchestrator must be exactly 10,000 characters.

**Validates: Requirements 1.5**

---

### Property 10: URL extraction finds all URLs in text

*For any* input string containing N valid URLs (no duplicates), the URL extractor must return a list of exactly N URLs.

**Validates: Requirements 5.5**

---

### Property 11: Inconclusive modules are excluded from score denominator

*For any* set of module results with a mix of conclusive and inconclusive modules, the computed score must equal the weighted average of only the conclusive modules' scores (i.e., the denominator is the sum of weights of conclusive modules only).

**Validates: Requirements 7.4**

---

## Error Handling

| Scenario | Behavior |
|---|---|
| OpenAI API returns non-200 | Display user-facing error: "Analysis failed. Please try again." with retry button |
| LLM response fails Zod validation | Display error: "We couldn't parse the analysis result." with retry button |
| Input is empty | Inline validation error before API call |
| Input < 20 chars (non-URL) | Warning banner shown; analysis still allowed |
| Input > 10,000 chars | Truncate to 10,000 chars; show notification banner |
| URL is malformed | Link_Safety_Analyzer returns Inconclusive with reason "URL could not be parsed" |
| Company name not found | Company_Credibility_Analyzer returns Inconclusive with reason "Company name not identified in input" |
| All modules inconclusive | Full-page Inconclusive state with explanation and input improvement suggestions |
| Network timeout (>15s) | Abort and show timeout error with retry button |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are used. Unit tests cover specific examples and edge cases. Property-based tests verify universal correctness across generated inputs. Both are complementary and required for comprehensive coverage.

**Property-based testing library**: `fast-check` (TypeScript)

Each property test runs a minimum of 100 iterations.

Tag format: `Feature: hire-shield, Property {N}: {property_text}`

### Unit Tests

- Input validation: empty, short, long, URL-only inputs
- Preprocessor: URL extraction from mixed text, free email domain detection, URL shortener detection
- Score computation: known module result combinations → expected score and label
- Risk label assignment: boundary values (39, 40, 69, 70)
- Scoring with inconclusive modules: excluded from denominator correctly
- Checklist generation: flagged modules produce correct checklist categories
- Feedback submission: rating + comment stored without PII
- Inconclusive state: all-inconclusive → null score + "Inconclusive" label
- LLM response parsing: valid JSON → AnalysisResult, invalid JSON → error

### Property-Based Tests

Each property from the Correctness Properties section maps to one property-based test:

| Property | Test Description |
|---|---|
| Property 1 | Generate random conclusive module results → score always in [0, 100] |
| Property 2 | Generate random scores → risk label always matches threshold |
| Property 3 | Generate all-inconclusive module sets → score null, label Inconclusive |
| Property 4 | Generate flagged ModuleResults → signals array always non-empty |
| Property 5 | Generate clean ModuleResults → signals array always empty |
| Property 6 | Generate inconclusive ModuleResults → inconclusiveReason always non-empty string |
| Property 7 | Generate valid LLMAnalysisResponse objects → round-trip parse/serialize passes Zod schema |
| Property 8 | Generate results with ≥1 flagged module → checklist contains matching category item |
| Property 9 | Generate strings of length > 10,000 → truncated length exactly 10,000 |
| Property 10 | Generate strings with N embedded URLs → extractor returns exactly N URLs |
| Property 11 | Generate mixed conclusive/inconclusive module sets → score equals weighted avg of conclusive only |

### Integration Tests (Demo Scenarios)

Integration tests use the fixtures in `src/fixtures/` with a mocked OpenAI client:

- Full orchestrator flow with mocked OpenAI response → valid AnalysisResult
- `suspicious-recruiter-email.txt` → High Risk, Recruiter_Trust_Analyzer flagged, ≥2 signals (Req 12.1, 12.3)
- `legitimate-job-posting.txt` → Low Risk score, Medium or High confidence (Req 12.2)
- `suspicious-link.txt` → Link_Safety_Analyzer flags URL shortener and lookalike domain (Req 12.4)
- `ghost-job-posting.txt` → Ghost_Job_Analyzer detects ≥1 ghost signal (Req 12.5)
- `inconclusive-limited-signal.txt` → All modules Inconclusive, score null, riskLabel "Inconclusive"

### Demo Fixtures

Fixtures live in `src/fixtures/` and serve dual purpose: integration test inputs and pre-loaded demo examples in the UI.

**`src/fixtures/suspicious-recruiter-email.txt`**
```
From: hr.recruiter99@gmail.com
Subject: Urgent: Job Opportunity - $120k/year - Immediate Start

Hi there,

I came across your profile and think you'd be a great fit for a remote Data Entry Specialist role paying $120,000/year. No experience needed — we provide full training.

To get started, please reply with your full name, home address, date of birth, and a copy of your government-issued ID so we can process your application.

This offer expires in 24 hours. Act now!

Best,
John Smith
HR Department
```
Expected: High Risk — free email domain, PII request, unrealistic salary, urgency pressure.

---

**`src/fixtures/suspicious-link.txt`**
```
Please complete your application at: http://bit.ly/apply-now-jobs
Or visit our company portal: http://linkedln.com/jobs/apply
```
Expected: High Risk — URL shortener (bit.ly), lookalike domain (linkedln.com).

---

**`src/fixtures/legitimate-job-posting.txt`**
```
Software Engineer II — Payments Platform
Stripe | San Francisco, CA (Hybrid)

We're looking for a Software Engineer to join our Payments Platform team. You'll work on the core infrastructure that processes billions of dollars in transactions annually.

Responsibilities:
- Design and implement scalable payment processing systems
- Collaborate with product and design teams on new payment features
- Participate in on-call rotation for production systems

Requirements:
- 3+ years of software engineering experience
- Proficiency in Go, Java, or Python
- Experience with distributed systems

Compensation: $160,000–$200,000 base + equity + benefits
Apply at: https://stripe.com/jobs/listing/software-engineer-ii-payments
```
Expected: Low Risk — known company, specific role, legitimate domain, realistic compensation.

---

**`src/fixtures/ghost-job-posting.txt`**
```
Software Developer
A leading technology company

We are always looking for talented software developers to join our growing team. The ideal candidate will have experience with various programming languages and technologies. You will work on exciting projects in a fast-paced environment.

Requirements:
- Experience with software development
- Good communication skills
- Team player

To apply, send your resume to careers@techcompany.com
```
Expected: Moderate/High Risk — no company name, vague description, no specific role details, no compensation, generic language.

---

**`src/fixtures/inconclusive-limited-signal.txt`**
```
Looking for a developer. Good pay. Remote. Email us.
```
Expected: Inconclusive — insufficient signals across all modules, confidence Low, suggestions to provide more detail.

### MVP vs Production Note

The hackathon MVP is client-side only. A production version would:
- Move LLM calls to a secure backend (Node.js/Express or serverless function) to protect the API key
- Add rate limiting and request logging
- Optionally persist anonymized feedback to a database for model improvement
