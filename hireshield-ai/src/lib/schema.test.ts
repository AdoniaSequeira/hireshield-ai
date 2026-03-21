import { describe, it, expect } from 'vitest';
import { parseAnalysisResponse } from './schema';

// A minimal valid LLM response fixture
const validResponse = {
  modules: {
    scam_analyzer: {
      status: 'flagged',
      module_score: 20,
      confidence: 'high',
      signals: [{ label: 'PII request', explanation: 'Asks for ID', severity: 'high' }],
      inconclusive_reason: undefined,
    },
    ghost_job_analyzer: {
      status: 'clean',
      module_score: 85,
      confidence: 'medium',
      signals: [],
    },
    recruiter_trust_analyzer: {
      status: 'inconclusive',
      module_score: null,
      confidence: 'low',
      signals: [],
      inconclusive_reason: 'No recruiter info found',
    },
    link_safety_analyzer: {
      status: 'clean',
      module_score: 90,
      confidence: 'high',
      signals: [],
    },
    company_credibility_analyzer: {
      status: 'clean',
      module_score: 80,
      confidence: 'medium',
      signals: [],
    },
  },
  top_reasons: ['Requests government ID', 'Uses free email domain'],
  before_you_apply_checklist: [
    { action: 'Verify company on LinkedIn', category: 'company_credibility_analyzer' },
  ],
  overall_confidence: 'medium',
};

describe('parseAnalysisResponse', () => {
  it('accepts a valid response', () => {
    const result = parseAnalysisResponse(validResponse);
    expect(result.modules.scam_analyzer.status).toBe('flagged');
    expect(result.overall_confidence).toBe('medium');
  });

  it('accepts inconclusive module with null score', () => {
    const result = parseAnalysisResponse(validResponse);
    expect(result.modules.recruiter_trust_analyzer.module_score).toBeNull();
  });

  it('throws on missing required field', () => {
    const bad = { ...validResponse, overall_confidence: undefined };
    expect(() => parseAnalysisResponse(bad)).toThrow();
  });

  it('throws on invalid status value', () => {
    const bad = {
      ...validResponse,
      modules: {
        ...validResponse.modules,
        scam_analyzer: { ...validResponse.modules.scam_analyzer, status: 'unknown' },
      },
    };
    expect(() => parseAnalysisResponse(bad)).toThrow();
  });

  it('throws on module_score out of range', () => {
    const bad = {
      ...validResponse,
      modules: {
        ...validResponse.modules,
        scam_analyzer: { ...validResponse.modules.scam_analyzer, module_score: 150 },
      },
    };
    expect(() => parseAnalysisResponse(bad)).toThrow();
  });

  it('throws on invalid confidence value', () => {
    const bad = { ...validResponse, overall_confidence: 'very_high' };
    expect(() => parseAnalysisResponse(bad)).toThrow();
  });

  it('throws when modules object is missing', () => {
    expect(() => parseAnalysisResponse({ overall_confidence: 'low' })).toThrow();
  });

  it('round-trips: parse → serialize → re-parse produces same result', () => {
    const first = parseAnalysisResponse(validResponse);
    const serialized = JSON.parse(JSON.stringify(first));
    const second = parseAnalysisResponse(serialized);
    expect(second.modules.scam_analyzer.status).toBe(first.modules.scam_analyzer.status);
    expect(second.overall_confidence).toBe(first.overall_confidence);
  });
});
