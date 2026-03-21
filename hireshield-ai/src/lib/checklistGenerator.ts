import type { ModuleResult, ChecklistItem, ModuleId } from '../types';

// ─── Default action items per module ─────────────────────────────────────────

const MODULE_ACTIONS: Record<ModuleId, string[]> = {
  scam_analyzer: [
    'Never pay any fees to apply for or start a job',
    'Do not share financial information (bank account, SSN) before an offer letter',
    'Research the company independently before responding',
  ],
  ghost_job_analyzer: [
    'Search for the role on the company\'s official careers page to confirm it is active',
    'Check LinkedIn for recent activity from the hiring team',
    'Reach out to a current employee to verify the position is open',
  ],
  recruiter_trust_analyzer: [
    'Verify the recruiter\'s identity on LinkedIn before engaging',
    'Confirm the recruiter\'s email domain matches the company\'s official domain',
    'Do not provide sensitive personal information until you have verified the recruiter',
  ],
  link_safety_analyzer: [
    'Do not click shortened or suspicious links — navigate directly to the company website',
    'Check the URL carefully for typosquatting (e.g. "linkedln.com" vs "linkedin.com")',
    'Use a link scanner (e.g. VirusTotal) before visiting unfamiliar URLs',
  ],
  company_credibility_analyzer: [
    'Search for the company on LinkedIn, Glassdoor, and Crunchbase',
    'Verify the company has a legitimate website with contact information',
    'Check for reviews on Glassdoor or Indeed',
  ],
};

const GENERAL_ACTIONS: string[] = [
  'Verify the job posting on the company\'s official website',
  'Research the company on LinkedIn and Glassdoor before applying',
  'Trust your instincts — if something feels off, investigate further',
];

// ─── Generator ────────────────────────────────────────────────────────────────

/**
 * Generates a "Before You Apply" checklist based on module results.
 * - Flagged modules → at least one targeted action item per module
 * - No flagged modules (Low Risk) → general best-practice items
 */
export function generateChecklist(modules: ModuleResult[]): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  let idCounter = 0;

  const flaggedModules = modules.filter((m) => m.status === 'flagged');

  if (flaggedModules.length === 0) {
    // Low Risk path: include general best-practice items
    for (const action of GENERAL_ACTIONS) {
      items.push({
        id: `checklist_${idCounter++}`,
        action,
        category: 'general',
        checked: false,
      });
    }
    return items;
  }

  // Add at least one action per flagged module
  for (const module of flaggedModules) {
    const actions = MODULE_ACTIONS[module.moduleId];
    // Include the first action as the primary item
    items.push({
      id: `checklist_${idCounter++}`,
      action: actions[0],
      category: module.moduleId,
      checked: false,
    });
  }

  return items;
}
