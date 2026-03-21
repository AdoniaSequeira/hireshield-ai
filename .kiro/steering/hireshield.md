# HireShield Steering Guide

## Communication Rules

- Never make definitive claims. Use cautious, probabilistic language:
  - ✅ "risk signals detected" / "potential red flags" / "this may indicate"
  - ❌ "this is a scam" / "this job is fake" / "do not apply"
- Keep all user-facing explanations short, structured, and jargon-free.
- When confidence is low, say so clearly rather than guessing.
- Module summaries should lead with the verdict, then the reasoning.

## System Behavior Rules

- All analyzer outputs must conform to the shared Zod schema in `src/lib/schema.ts`. Never return partial or unvalidated output.
- Always provide fallback values when signals are insufficient — use `inconclusive` verdicts rather than omitting fields.
- Scoring must remain consistent: if a major module (scam or recruiter trust) is strongly flagged, the overall score must reflect that. No contradictory results.
- Prefer explainability over complexity. A clear, simple explanation is more valuable than a sophisticated one that users can't act on.
- Sanitize all input through `src/lib/preprocessor.ts` before passing to any analyzer.

## Product Philosophy

HireShield is a decision-support tool, not a final authority. It helps users spot risk — it does not make decisions for them. Every output should reinforce user trust, clarity, and safety.
