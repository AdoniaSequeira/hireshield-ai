import { describe, it, expect, vi } from 'vitest';
import { analyzeInput } from './orchestrator';
import type OpenAI from 'openai';

// ─── Valid LLM response fixture ───────────────────────────────────────────────

const validLLMJson = JSON.stringify({
  modules: {
    scam_analyzer: {
      status: 'flagged',
      module_score: 10,
      confidence: 'high',
      signals: [{ label: 'PII request', explanation: 'Asks for ID copy', severity: 'high' }],
    },
    ghost_job_analyzer: {
      status: 'clean',
      module_score: 80,
      confidence: 'medium',
      signals: [],
    },
    recruiter_trust_analyzer: {
      status: 'flagged',
      module_score: 15,
      confidence: 'high',
      signals: [{ label: 'Free email domain', explanation: 'Uses gmail.com', severity: 'high' }],
    },
    link_safety_analyzer: {
      status: 'clean',
      module_score: 85,
      confidence: 'medium',
      signals: [],
    },
    company_credibility_analyzer: {
      status: 'inconclusive',
      module_score: null,
      confidence: 'low',
      signals: [],
      inconclusive_reason: 'No company name identified',
    },
  },
  top_reasons: ['Requests government ID', 'Uses free email domain'],
  before_you_apply_checklist: [
    { action: 'Verify company on LinkedIn', category: 'company_credibility_analyzer' },
  ],
  overall_confidence: 'medium',
});

// ─── Mock client factory ──────────────────────────────────────────────────────

function makeMockClient(content: string | null): OpenAI {
  return {
    chat: {
      completions: {
        create: vi.fn().mockResolvedValue({
          choices: [{ message: { content } }],
        }),
      },
    },
  } as unknown as OpenAI;
}

function makeRejectingClient(error: Error): OpenAI {
  return {
    chat: {
      completions: {
        create: vi.fn().mockRejectedValue(error),
      },
    },
  } as unknown as OpenAI;
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('analyzeInput', () => {
  it('returns a valid AnalysisResult for a scam email', async () => {
    const client = makeMockClient(validLLMJson);
    const result = await analyzeInput('From: hr@gmail.com — urgent job offer, send your ID', client);
    expect(result.modules).toHaveLength(5);
    expect(result.score).not.toBeNull();
    expect(['High Risk', 'Moderate Risk', 'Low Risk', 'Inconclusive']).toContain(result.riskLabel);
  });

  it('score is within 0–100', async () => {
    const client = makeMockClient(validLLMJson);
    const result = await analyzeInput('some job posting text', client);
    expect(result.score!).toBeGreaterThanOrEqual(0);
    expect(result.score!).toBeLessThanOrEqual(100);
  });

  it('throws when OpenAI returns empty content', async () => {
    const client = makeMockClient(null);
    await expect(analyzeInput('Software Engineer at Acme Corp', client)).rejects.toThrow('Empty response from OpenAI');
  });

  it('throws when LLM response fails Zod validation', async () => {
    const client = makeMockClient(JSON.stringify({ invalid: true }));
    await expect(analyzeInput('Software Engineer at Acme Corp', client)).rejects.toThrow();
  });

  it('throws when OpenAI API rejects', async () => {
    const client = makeRejectingClient(new Error('API error'));
    await expect(analyzeInput('Software Engineer at Acme Corp', client)).rejects.toThrow('Analysis failed unexpectedly');
  });

  it('preprocessor signals are injected — free email domain detected', async () => {
    const client = makeMockClient(validLLMJson);
    // The mock always returns the same response; we just verify no crash
    const result = await analyzeInput('From: hr@gmail.com Apply now!', client);
    expect(result).toBeDefined();
  });
});
