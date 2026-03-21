import { describe, it, expect } from 'vitest';
import {
  computeScore,
  getRiskLabel,
  getConfidenceLevel,
  buildAnalysisResult,
} from './scoringEngine';
import type { ModuleResult, LLMAnalysisResponse } from '../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeModule(
  moduleId: ModuleResult['moduleId'],
  status: ModuleResult['status'],
  moduleScore: number | null,
  confidence: ModuleResult['confidence'] = 'high'
): ModuleResult {
  return {
    moduleId,
    status,
    moduleScore,
    confidence,
    signals: status === 'flagged' ? [{ id: 's1', label: 'Test', explanation: 'x', severity: 'low' }] : [],
    inconclusiveReason: status === 'inconclusive' ? 'Not enough info' : undefined,
  };
}

// ─── computeScore ─────────────────────────────────────────────────────────────

describe('computeScore', () => {
  it('returns null when all modules are inconclusive', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'inconclusive', null),
      makeModule('ghost_job_analyzer', 'inconclusive', null),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null),
      makeModule('link_safety_analyzer', 'inconclusive', null),
      makeModule('company_credibility_analyzer', 'inconclusive', null),
    ];
    expect(computeScore(modules)).toBeNull();
  });

  it('computes weighted average for all-conclusive modules', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'clean', 100),
      makeModule('ghost_job_analyzer', 'clean', 100),
      makeModule('recruiter_trust_analyzer', 'clean', 100),
      makeModule('link_safety_analyzer', 'clean', 100),
      makeModule('company_credibility_analyzer', 'clean', 100),
    ];
    expect(computeScore(modules)).toBe(100);
  });

  it('excludes inconclusive modules from denominator', () => {
    // Only scam_analyzer (weight 0.30) is conclusive with score 80
    // Expected: 80 * 0.30 / 0.30 = 80
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'clean', 80),
      makeModule('ghost_job_analyzer', 'inconclusive', null),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null),
      makeModule('link_safety_analyzer', 'inconclusive', null),
      makeModule('company_credibility_analyzer', 'inconclusive', null),
    ];
    expect(computeScore(modules)).toBeCloseTo(80);
  });

  it('caps score at 35 when 2+ high-severity signals are present across modules', () => {
    // Two high-severity signals from different modules — even if scores are moderate
    const modules: ModuleResult[] = [
      {
        moduleId: 'scam_analyzer',
        status: 'flagged',
        moduleScore: 45,
        confidence: 'high',
        signals: [
          { id: 's1', label: 'Upfront payment request', explanation: 'Asks for fee', severity: 'high' },
          { id: 's2', label: 'PII request', explanation: 'Asks for SSN', severity: 'high' },
        ],
      },
      makeModule('ghost_job_analyzer', 'clean', 80),
      makeModule('recruiter_trust_analyzer', 'clean', 80),
      makeModule('link_safety_analyzer', 'clean', 80),
      makeModule('company_credibility_analyzer', 'clean', 80),
    ];
    const score = computeScore(modules)!;
    expect(score).toBeLessThanOrEqual(35);
    expect(getRiskLabel(score)).toBe('High Risk');
  });

  it('does NOT cap when only 1 high-severity signal is present', () => {
    const modules: ModuleResult[] = [
      {
        moduleId: 'scam_analyzer',
        status: 'flagged',
        moduleScore: 55,
        confidence: 'high',
        signals: [
          { id: 's1', label: 'Urgency pressure', explanation: 'Apply today', severity: 'high' },
        ],
      },
      makeModule('ghost_job_analyzer', 'clean', 80),
      makeModule('recruiter_trust_analyzer', 'clean', 80),
      makeModule('link_safety_analyzer', 'clean', 80),
      makeModule('company_credibility_analyzer', 'clean', 80),
    ];
    const score = computeScore(modules)!;
    // 55*0.30 + 80*0.70 = 16.5 + 56 = 72.5 — no cap
    expect(score).toBeGreaterThan(35);
  });

  it('score is between 0 and 100 for mixed inputs', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 10),
      makeModule('ghost_job_analyzer', 'clean', 90),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null),
      makeModule('link_safety_analyzer', 'clean', 70),
      makeModule('company_credibility_analyzer', 'clean', 80),
    ];
    const score = computeScore(modules)!;
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('caps score at 35 when a major module is flagged AND another major module is inconclusive', () => {
    // scam_analyzer flagged, recruiter_trust_analyzer inconclusive
    // Even if other modules are clean, this is High Risk
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 25),
      makeModule('ghost_job_analyzer', 'clean', 85),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null),
      makeModule('link_safety_analyzer', 'clean', 90),
      makeModule('company_credibility_analyzer', 'clean', 90),
    ];
    const score = computeScore(modules)!;
    expect(score).toBeLessThanOrEqual(35);
    expect(getRiskLabel(score)).toBe('High Risk');
  });

  it('does NOT cap when major module is flagged but other major module is clean', () => {
    // scam_analyzer flagged but recruiter_trust_analyzer is clean (not inconclusive)
    // This means we have positive evidence of trust, so weighted average applies
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 50),
      makeModule('ghost_job_analyzer', 'clean', 85),
      makeModule('recruiter_trust_analyzer', 'clean', 85),
      makeModule('link_safety_analyzer', 'clean', 90),
      makeModule('company_credibility_analyzer', 'clean', 90),
    ];
    const score = computeScore(modules)!;
    // 50*0.30 + 85*0.20 + 85*0.20 + 90*0.15 + 90*0.15
    // = 15 + 17 + 17 + 13.5 + 13.5 = 76 — no cap
    expect(score).toBeGreaterThan(35);
  });

  it('caps score at 35 when a major module is strongly flagged (score < 40)', () => {
    // scam_analyzer flagged with score 10 — other modules are clean/high
    // Without cap: weighted avg would be well above 35
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 10),
      makeModule('ghost_job_analyzer', 'clean', 90),
      makeModule('recruiter_trust_analyzer', 'clean', 90),
      makeModule('link_safety_analyzer', 'clean', 90),
      makeModule('company_credibility_analyzer', 'clean', 90),
    ];
    const score = computeScore(modules)!;
    expect(score).toBeLessThanOrEqual(35);
  });

  it('does NOT cap when major module score is >= 40', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 45),
      makeModule('ghost_job_analyzer', 'clean', 90),
      makeModule('recruiter_trust_analyzer', 'clean', 90),
      makeModule('link_safety_analyzer', 'clean', 90),
      makeModule('company_credibility_analyzer', 'clean', 90),
    ];
    const score = computeScore(modules)!;
    // 45*0.30 + 90*0.70 = 13.5 + 63 = 76.5 — above 35, no cap
    expect(score).toBeGreaterThan(35);
  });
});

// ─── getRiskLabel ─────────────────────────────────────────────────────────────

describe('getRiskLabel', () => {
  it('returns Inconclusive for null score', () => {
    expect(getRiskLabel(null)).toBe('Inconclusive');
  });

  it('returns High Risk for score < 40', () => {
    expect(getRiskLabel(0)).toBe('High Risk');
    expect(getRiskLabel(39)).toBe('High Risk');
  });

  it('returns Moderate Risk for score 40–69', () => {
    expect(getRiskLabel(40)).toBe('Moderate Risk');
    expect(getRiskLabel(69)).toBe('Moderate Risk');
  });

  it('returns Low Risk for score >= 70', () => {
    expect(getRiskLabel(70)).toBe('Low Risk');
    expect(getRiskLabel(100)).toBe('Low Risk');
  });
});

// ─── getConfidenceLevel ───────────────────────────────────────────────────────

describe('getConfidenceLevel', () => {
  it('returns low when 3+ modules are inconclusive', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'inconclusive', null, 'high'),
      makeModule('ghost_job_analyzer', 'inconclusive', null, 'high'),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null, 'high'),
      makeModule('link_safety_analyzer', 'clean', 80, 'high'),
      makeModule('company_credibility_analyzer', 'clean', 80, 'high'),
    ];
    expect(getConfidenceLevel(modules, 'high', 'Inconclusive')).toBe('low');
  });

  it('returns high for Low Risk when all conclusive modules are clean (even with 1-2 inconclusive)', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'clean', 90, 'high'),
      makeModule('ghost_job_analyzer', 'inconclusive', null, 'high'),
      makeModule('recruiter_trust_analyzer', 'clean', 85, 'high'),
      makeModule('link_safety_analyzer', 'clean', 80, 'high'),
      makeModule('company_credibility_analyzer', 'clean', 80, 'high'),
    ];
    expect(getConfidenceLevel(modules, 'high', 'Low Risk')).toBe('high');
  });

  it('returns high for High Risk when major module is flagged (even with 1 inconclusive)', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 15, 'high'),
      makeModule('ghost_job_analyzer', 'clean', 80, 'high'),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null, 'high'),
      makeModule('link_safety_analyzer', 'clean', 80, 'high'),
      makeModule('company_credibility_analyzer', 'clean', 80, 'high'),
    ];
    expect(getConfidenceLevel(modules, 'high', 'High Risk')).toBe('high');
  });

  it('returns medium for High Risk when major module is flagged but 2+ inconclusive', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 15, 'high'),
      makeModule('ghost_job_analyzer', 'flagged', 20, 'high'),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null, 'high'),
      makeModule('link_safety_analyzer', 'inconclusive', null, 'high'),
      makeModule('company_credibility_analyzer', 'flagged', 25, 'high'),
    ];
    expect(getConfidenceLevel(modules, 'high', 'High Risk')).toBe('medium');
  });

  it('returns medium when 1-2 modules are inconclusive and result is Moderate Risk', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged', 50, 'high'),
      makeModule('ghost_job_analyzer', 'clean', 80, 'high'),
      makeModule('recruiter_trust_analyzer', 'inconclusive', null, 'high'),
      makeModule('link_safety_analyzer', 'clean', 80, 'high'),
      makeModule('company_credibility_analyzer', 'clean', 80, 'high'),
    ];
    expect(getConfidenceLevel(modules, 'high', 'Moderate Risk')).toBe('medium');
  });

  it('returns high when all conclusive and llm says high', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'clean', 80, 'high'),
      makeModule('ghost_job_analyzer', 'clean', 80, 'high'),
      makeModule('recruiter_trust_analyzer', 'clean', 80, 'high'),
      makeModule('link_safety_analyzer', 'clean', 80, 'high'),
      makeModule('company_credibility_analyzer', 'clean', 80, 'high'),
    ];
    expect(getConfidenceLevel(modules, 'high', 'Low Risk')).toBe('high');
  });
});

// ─── buildAnalysisResult ──────────────────────────────────────────────────────

const validLLMResponse: LLMAnalysisResponse = {
  modules: {
    scam_analyzer: {
      status: 'flagged',
      module_score: 15,
      confidence: 'high',
      signals: [{ label: 'PII request', explanation: 'Asks for ID', severity: 'high' }],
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
      inconclusive_reason: 'No recruiter info',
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
  top_reasons: ['Requests government ID'],
  before_you_apply_checklist: [
    { action: 'Verify company on LinkedIn', category: 'company_credibility_analyzer' },
  ],
  overall_confidence: 'medium',
};

describe('buildAnalysisResult', () => {
  it('produces a valid AnalysisResult', () => {
    const result = buildAnalysisResult(validLLMResponse);
    expect(result.modules).toHaveLength(5);
    expect(result.topReasons).toEqual(['Requests government ID']);
    expect(result.checklist).toHaveLength(1);
    expect(result.checklist[0].checked).toBe(false);
  });

  it('score is within 0–100', () => {
    const result = buildAnalysisResult(validLLMResponse);
    expect(result.score).not.toBeNull();
    expect(result.score!).toBeGreaterThanOrEqual(0);
    expect(result.score!).toBeLessThanOrEqual(100);
  });

  it('riskLabel matches score thresholds', () => {
    const result = buildAnalysisResult(validLLMResponse);
    // scam_analyzer is flagged with score 15 (< 30) → major-flag cap applies → High Risk
    expect(result.riskLabel).toBe('High Risk');
  });

  it('evidenceSummary contains labels from flagged modules', () => {
    const result = buildAnalysisResult(validLLMResponse);
    expect(result.evidenceSummary).toContain('PII request');
  });

  it('inconclusive module has inconclusiveReason set', () => {
    const result = buildAnalysisResult(validLLMResponse);
    const recruiter = result.modules.find((m) => m.moduleId === 'recruiter_trust_analyzer')!;
    expect(recruiter.inconclusiveReason).toBe('No recruiter info');
  });
});
