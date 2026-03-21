import type {
  ModuleResult,
  ModuleId,
  AnalysisResult,
  ChecklistItem,
  LLMAnalysisResponse,
} from '../types';

// ─── Module weights ───────────────────────────────────────────────────────────

const MODULE_WEIGHTS: Record<ModuleId, number> = {
  scam_analyzer: 0.30,
  ghost_job_analyzer: 0.20,
  recruiter_trust_analyzer: 0.20,
  link_safety_analyzer: 0.15,
  company_credibility_analyzer: 0.15,
};

// Modules whose strong flagging should override a diluted weighted average.
const MAJOR_MODULE_IDS: ModuleId[] = ['scam_analyzer', 'recruiter_trust_analyzer'];
// A major module with score below this threshold triggers the High Risk cap.
const MAJOR_FLAG_THRESHOLD = 40;
// When a major module is strongly flagged, cap the overall score here (→ High Risk).
const MAJOR_FLAG_SCORE_CAP = 35;

// Count of high-severity signals across ALL modules that forces High Risk.
const HIGH_SEVERITY_SIGNAL_FLOOR = 2;
const HIGH_SEVERITY_SCORE_CAP = 35;

// If a major module is flagged AND another major module is inconclusive,
// treat this as high risk — don't let clean minor modules dilute it.
const MAJOR_FLAGGED_WITH_MAJOR_INCONCLUSIVE_CAP = 35;

// Minimum score enforced when a trusted job platform is detected.
// Prevents false-positive High Risk on legitimate postings.
const TRUSTED_PLATFORM_FLOOR = 55; // forces at least "Moderate Risk"

// ─── Trusted job hosting platforms ───────────────────────────────────────────

const TRUSTED_PLATFORM_DOMAINS = new Set([
  'lever.co', 'greenhouse.io', 'workday.com', 'myworkdayjobs.com',
  'icims.com', 'taleo.net', 'smartrecruiters.com', 'jobvite.com',
  'breezy.hr', 'ashbyhq.com', 'rippling.com', 'bamboohr.com',
  'linkedin.com', 'indeed.com', 'glassdoor.com',
]);

/**
 * Returns true if any of the provided URLs belong to a known trusted
 * job-hosting platform.
 */
export function hasTrustedPlatformUrl(urls: string[]): boolean {
  return urls.some((url) => {
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      return TRUSTED_PLATFORM_DOMAINS.has(host) ||
        [...TRUSTED_PLATFORM_DOMAINS].some((d) => host.endsWith('.' + d));
    } catch {
      return false;
    }
  });
}

// ─── Score computation ────────────────────────────────────────────────────────

/**
 * Computes a deterministic weighted average score over conclusive modules only.
 * Returns null when all modules are inconclusive.
 *
 * Override rules (applied in order):
 * 1. Major-module floor: a strongly flagged critical module (score < 40) caps score at 35.
 * 2. Major flagged + major inconclusive: if one major module is flagged and another
 *    major module is inconclusive, cap at 35 (don't let clean minor modules dilute).
 * 3. High-severity signal count: 2+ high-severity signals across any modules caps score at 35.
 * 4. Trusted-platform floor: if trusted URLs are present, score cannot fall
 *    below TRUSTED_PLATFORM_FLOOR (prevents false-positive High Risk).
 *    This floor is NOT applied when rules 1, 2, or 3 triggered.
 */
export function computeScore(
  modules: ModuleResult[],
  trustedPlatformDetected = false
): number | null {
  const conclusive = modules.filter((m) => m.status !== 'inconclusive');
  if (conclusive.length === 0) return null;

  let weightedSum = 0;
  let weightTotal = 0;

  for (const m of conclusive) {
    const w = MODULE_WEIGHTS[m.moduleId];
    weightedSum += (m.moduleScore ?? 0) * w;
    weightTotal += w;
  }

  const raw = weightTotal === 0 ? null : weightedSum / weightTotal;
  if (raw === null) return null;

  // Rule 1: major-module cap (scam/recruiter flagged with score < 40 → High Risk)
  const hasMajorFlag = modules.some(
    (m) =>
      MAJOR_MODULE_IDS.includes(m.moduleId) &&
      m.status === 'flagged' &&
      m.moduleScore !== null &&
      m.moduleScore < MAJOR_FLAG_THRESHOLD
  );

  // Rule 2: major flagged + major inconclusive
  // If scam is flagged and recruiter trust is inconclusive (or vice versa),
  // don't let clean company/link modules dilute the risk.
  // BUT: only apply this when we have actual content to analyze (not url_only).
  // For url_only inputs, link_safety_analyzer is the primary signal.
  const majorFlagged = modules.filter(
    (m) => MAJOR_MODULE_IDS.includes(m.moduleId) && m.status === 'flagged'
  );
  const majorInconclusive = modules.filter(
    (m) => MAJOR_MODULE_IDS.includes(m.moduleId) && m.status === 'inconclusive'
  );
  const hasMajorFlaggedWithMajorInconclusive =
    majorFlagged.length > 0 && majorInconclusive.length > 0;

  // Rule 3: multiple high-severity signals across any module → High Risk
  const highSeverityCount = modules
    .flatMap((m) => m.signals)
    .filter((s) => s.severity === 'high').length;
  const hasHighSeverityOverride = highSeverityCount >= HIGH_SEVERITY_SIGNAL_FLOOR;

  const forceHighRisk =
    hasMajorFlag || hasMajorFlaggedWithMajorInconclusive || hasHighSeverityOverride;
  let score = forceHighRisk
    ? Math.min(
        raw,
        Math.min(
          MAJOR_FLAG_SCORE_CAP,
          HIGH_SEVERITY_SCORE_CAP,
          MAJOR_FLAGGED_WITH_MAJOR_INCONCLUSIVE_CAP
        )
      )
    : raw;

  // Rule 4: trusted-platform floor (don't penalise legitimate postings)
  // Only applies when no High Risk override is active.
  if (trustedPlatformDetected && !forceHighRisk) {
    score = Math.max(score, TRUSTED_PLATFORM_FLOOR);
  }

  return score;
}

// ─── Contradiction guard ──────────────────────────────────────────────────────

/**
 * Checks whether the LLM's top_reasons contradict the computed risk label.
 * Only applies when the score is borderline (between 30–45) to avoid
 * accidentally promoting a legitimately computed High Risk result.
 */
const CLEAN_SIGNAL_PHRASES = [
  'no signs of scam',
  'no scam detected',
  'no red flags',
  'appears legitimate',
  'looks legitimate',
  'no suspicious',
  'no phishing',
];

export function applyContradictionGuard(
  score: number,
  riskLabel: AnalysisResult['riskLabel'],
  topReasons: string[]
): number {
  // Only apply guard in the borderline zone — never promote a clear High Risk
  if (riskLabel !== 'High Risk' || score < 30) return score;

  const reasonsText = topReasons.join(' ').toLowerCase();
  const hasCleanSignal = CLEAN_SIGNAL_PHRASES.some((p) => reasonsText.includes(p));

  // Borderline High Risk (30–39) with clean reasons → floor to Moderate Risk
  if (hasCleanSignal && score >= 30) return Math.max(score, 40);
  return score;
}

// ─── Risk label ───────────────────────────────────────────────────────────────

export function getRiskLabel(score: number | null): AnalysisResult['riskLabel'] {
  if (score === null) return 'Inconclusive';
  if (score >= 70) return 'Low Risk';
  if (score >= 40) return 'Moderate Risk';
  return 'High Risk';
}

// ─── Confidence level ─────────────────────────────────────────────────────────

export function getConfidenceLevel(
  modules: ModuleResult[],
  llmConfidence: string,
  riskLabel: AnalysisResult['riskLabel']
): AnalysisResult['confidenceLevel'] {
  const inconclusive = modules.filter((m) => m.status === 'inconclusive').length;
  const conclusive = modules.filter((m) => m.status !== 'inconclusive');
  const allLow = modules.every((m) => m.confidence === 'low');

  // Rule 1: For Low Risk results (score ≥ 70), if conclusive modules agree (all clean),
  // confidence is HIGH — don't let LLM or inconclusive modules override this
  if (riskLabel === 'Low Risk') {
    const allConclusiveClean = conclusive.every((m) => m.status === 'clean');
    if (allConclusiveClean && conclusive.length >= 3) return 'high';
    // If only 1-2 conclusive modules, drop to medium (not enough data)
    if (allConclusiveClean && conclusive.length >= 1) return 'medium';
  }

  // Rule 2: For High Risk results, if major modules are flagged, confidence is high
  // BUT only if we have enough data (≤1 inconclusive module)
  if (riskLabel === 'High Risk') {
    const majorFlagged = conclusive.filter(
      (m) =>
        (m.moduleId === 'scam_analyzer' || m.moduleId === 'recruiter_trust_analyzer') &&
        m.status === 'flagged'
    );
    // High confidence only if major module flagged AND we have enough data
    if (majorFlagged.length > 0 && conclusive.length >= 3 && inconclusive <= 1) return 'high';
    // If 2+ inconclusive, drop to medium (not enough data to be very sure)
    if (majorFlagged.length > 0 && inconclusive >= 2) return 'medium';
  }

  // Rule 3: 3+ inconclusive or all modules report low confidence → low
  if (inconclusive >= 3 || allLow) return 'low';

  // Rule 4: 1-2 inconclusive or LLM says low → medium
  if (inconclusive >= 1 || llmConfidence === 'low') return 'medium';
  
  // Rule 5: LLM says medium → medium
  if (llmConfidence === 'medium') return 'medium';
  
  // Default: high
  return 'high';
}

// ─── Build full AnalysisResult ────────────────────────────────────────────────

/**
 * Converts a validated LLMAnalysisResponse into a fully scored AnalysisResult.
 * Accepts optional extracted URLs for trusted-platform detection.
 */
export function buildAnalysisResult(
  llmResponse: LLMAnalysisResponse,
  extractedUrls: string[] = []
): AnalysisResult {
  const moduleIds = Object.keys(llmResponse.modules) as ModuleId[];

  const modules: ModuleResult[] = moduleIds.map((id) => {
    const raw = llmResponse.modules[id];
    return {
      moduleId: id,
      status: raw.status,
      moduleScore: raw.module_score,
      confidence: raw.confidence,
      signals: raw.signals.map((s, si) => ({
        id: `${id}_signal_${si}`,
        label: s.label,
        explanation: s.explanation,
        severity: s.severity,
      })),
      inconclusiveReason: raw.inconclusive_reason ?? undefined,
    };
  });

  const trustedPlatform = hasTrustedPlatformUrl(extractedUrls);
  let score = computeScore(modules, trustedPlatform);

  // Apply contradiction guard: align label with reasons
  if (score !== null) {
    const provisionalLabel = getRiskLabel(score);
    score = applyContradictionGuard(score, provisionalLabel, llmResponse.top_reasons);
  }

  const riskLabel = getRiskLabel(score);
  const confidenceLevel = getConfidenceLevel(modules, llmResponse.overall_confidence, riskLabel);

  const evidenceSummary: string[] = modules
    .filter((m) => m.status === 'flagged')
    .flatMap((m) => m.signals.map((s) => s.label))
    .slice(0, 5);

  const checklist: ChecklistItem[] = llmResponse.before_you_apply_checklist.map(
    (item, i) => ({
      id: `checklist_${i}`,
      action: item.action,
      category: item.category as ModuleId | 'general',
      checked: false,
    })
  );

  return {
    score,
    riskLabel,
    confidenceLevel,
    modules,
    evidenceSummary,
    checklist,
    topReasons: llmResponse.top_reasons,
  };
}
