import { z } from 'zod';
import type { LLMAnalysisResponse } from '../types';

// ─── Shared enums ─────────────────────────────────────────────────────────────

const statusSchema = z.enum(['clean', 'flagged', 'inconclusive']);
const confidenceSchema = z.enum(['low', 'medium', 'high']);
const severitySchema = z.enum(['low', 'medium', 'high']);

// ─── Per-module output ────────────────────────────────────────────────────────

const llmModuleOutputSchema = z.object({
  status: statusSchema,
  module_score: z.number().min(0).max(100).nullable(),
  confidence: confidenceSchema,
  signals: z.array(
    z.object({
      label: z.string(),
      explanation: z.string(),
      severity: severitySchema,
    })
  ),
  inconclusive_reason: z.string().nullish(),
});

// ─── Full LLM response ────────────────────────────────────────────────────────

export const llmAnalysisResponseSchema = z.object({
  modules: z.object({
    scam_analyzer: llmModuleOutputSchema,
    ghost_job_analyzer: llmModuleOutputSchema,
    recruiter_trust_analyzer: llmModuleOutputSchema,
    link_safety_analyzer: llmModuleOutputSchema,
    company_credibility_analyzer: llmModuleOutputSchema,
  }),
  top_reasons: z.array(z.string()),
  before_you_apply_checklist: z.array(
    z.object({
      action: z.string(),
      category: z.string(),
    })
  ),
  overall_confidence: confidenceSchema,
});

// ─── Parser ───────────────────────────────────────────────────────────────────

/**
 * Validates raw LLM output against the schema.
 * Throws a ZodError if validation fails.
 */
export function parseAnalysisResponse(raw: unknown): LLMAnalysisResponse {
  return llmAnalysisResponseSchema.parse(raw) as LLMAnalysisResponse;
}
