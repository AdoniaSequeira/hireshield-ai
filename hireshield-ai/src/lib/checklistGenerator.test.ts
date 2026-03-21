import { describe, it, expect } from 'vitest';
import { generateChecklist } from './checklistGenerator';
import type { ModuleResult } from '../types';

function makeModule(
  moduleId: ModuleResult['moduleId'],
  status: ModuleResult['status']
): ModuleResult {
  return {
    moduleId,
    status,
    moduleScore: status === 'inconclusive' ? null : status === 'flagged' ? 20 : 85,
    confidence: 'medium',
    signals:
      status === 'flagged'
        ? [{ id: 's1', label: 'Test signal', explanation: 'x', severity: 'low' }]
        : [],
    inconclusiveReason: status === 'inconclusive' ? 'Not enough info' : undefined,
  };
}

describe('generateChecklist', () => {
  it('returns general items when no modules are flagged', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'clean'),
      makeModule('ghost_job_analyzer', 'clean'),
      makeModule('recruiter_trust_analyzer', 'clean'),
      makeModule('link_safety_analyzer', 'clean'),
      makeModule('company_credibility_analyzer', 'clean'),
    ];
    const checklist = generateChecklist(modules);
    expect(checklist.length).toBeGreaterThan(0);
    expect(checklist.every((item) => item.category === 'general')).toBe(true);
  });

  it('returns at least one item per flagged module', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged'),
      makeModule('ghost_job_analyzer', 'flagged'),
      makeModule('recruiter_trust_analyzer', 'clean'),
      makeModule('link_safety_analyzer', 'clean'),
      makeModule('company_credibility_analyzer', 'clean'),
    ];
    const checklist = generateChecklist(modules);
    const categories = checklist.map((i) => i.category);
    expect(categories).toContain('scam_analyzer');
    expect(categories).toContain('ghost_job_analyzer');
  });

  it('all items have checked: false', () => {
    const modules: ModuleResult[] = [makeModule('scam_analyzer', 'flagged')];
    const checklist = generateChecklist(modules);
    expect(checklist.every((i) => i.checked === false)).toBe(true);
  });

  it('all items have unique ids', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged'),
      makeModule('link_safety_analyzer', 'flagged'),
    ];
    const checklist = generateChecklist(modules);
    const ids = checklist.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('inconclusive modules do not produce checklist items', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'inconclusive'),
      makeModule('ghost_job_analyzer', 'clean'),
      makeModule('recruiter_trust_analyzer', 'clean'),
      makeModule('link_safety_analyzer', 'clean'),
      makeModule('company_credibility_analyzer', 'clean'),
    ];
    const checklist = generateChecklist(modules);
    // No flagged modules → general items only, no scam_analyzer category
    expect(checklist.every((i) => i.category === 'general')).toBe(true);
  });

  it('returns non-empty checklist for all-flagged modules', () => {
    const modules: ModuleResult[] = [
      makeModule('scam_analyzer', 'flagged'),
      makeModule('ghost_job_analyzer', 'flagged'),
      makeModule('recruiter_trust_analyzer', 'flagged'),
      makeModule('link_safety_analyzer', 'flagged'),
      makeModule('company_credibility_analyzer', 'flagged'),
    ];
    const checklist = generateChecklist(modules);
    expect(checklist.length).toBe(5);
  });
});
