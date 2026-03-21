// ─── Module identifiers ───────────────────────────────────────────────────────

export type ModuleId =
  | 'scam_analyzer'
  | 'ghost_job_analyzer'
  | 'recruiter_trust_analyzer'
  | 'link_safety_analyzer'
  | 'company_credibility_analyzer';

export type ModuleStatus = 'clean' | 'flagged' | 'inconclusive';

// ─── Signal ───────────────────────────────────────────────────────────────────

export interface Signal {
  id: string;
  label: string;
  explanation: string;
  severity: 'low' | 'medium' | 'high';
}

// ─── Module result ────────────────────────────────────────────────────────────

export interface ModuleResult {
  moduleId: ModuleId;
  status: ModuleStatus;
  /** 0–100, null when inconclusive */
  moduleScore: number | null;
  confidence: 'low' | 'medium' | 'high';
  signals: Signal[];
  /** Required when status === 'inconclusive' */
  inconclusiveReason?: string;
}

// ─── Checklist ────────────────────────────────────────────────────────────────

export interface ChecklistItem {
  id: string;
  action: string;
  category: ModuleId | 'general';
  checked: boolean;
}

// ─── Analysis result (Scoring Engine output) ──────────────────────────────────

export interface AnalysisResult {
  /** null when all modules are inconclusive */
  score: number | null;
  riskLabel: 'High Risk' | 'Moderate Risk' | 'Low Risk' | 'Inconclusive';
  confidenceLevel: 'low' | 'medium' | 'high';
  modules: ModuleResult[];
  /** Top 3–5 contributing signals */
  evidenceSummary: string[];
  checklist: ChecklistItem[];
  /** LLM-generated top reasons for the final score */
  topReasons: string[];
}

// ─── Feedback ─────────────────────────────────────────────────────────────────

export interface FeedbackSubmission {
  rating: 'correct' | 'incorrect' | 'unsure';
  comment?: string;
  timestamp: number;
  // No input text, no user identity stored
}

// ─── Preprocessor ─────────────────────────────────────────────────────────────

export interface SuspiciousLinkSignal {
  url: string;
  pattern: 'url_shortener' | 'lookalike_domain' | 'mismatched_display' | 'malformed';
  detail: string;
}

export interface PreprocessorOutput {
  /** Input capped at 10,000 chars */
  truncatedInput: string;
  wasTruncated: boolean;
  /** All URLs found in input */
  extractedUrls: string[];
  /** Domain from email address if present */
  emailDomain: string | null;
  /** true if domain is gmail, yahoo, etc. */
  isFreeEmailDomain: boolean;
  suspiciousLinkPatterns: SuspiciousLinkSignal[];
  /** Detected input type for context-aware analysis */
  inputType: 'url_only' | 'job_description' | 'recruiter_email' | 'mixed' | 'linkedin_message';
  /** New detections */
  isTestInput: boolean;
  isNonEnglish: boolean;
  hasPII: boolean;
  piiTypes: string[];
  wellKnownCompany: string | null;
  /** LinkedIn-specific extracted information */
  linkedInInfo?: {
    recruiterName: string | null;
    companyName: string | null;
    jobTitle: string | null;
    connectionDegree: string | null;
  };
  /** Enhanced phishing detection */
  domainSpoofing: {
    isSuspicious: boolean;
    pattern: string;
    detail: string;
  } | null;
  extractedCompany: string | null;
}

// ─── LLM structured output ────────────────────────────────────────────────────

export interface LLMModuleOutput {
  status: 'clean' | 'flagged' | 'inconclusive';
  /** 0–100, null if inconclusive */
  module_score: number | null;
  confidence: 'low' | 'medium' | 'high';
  signals: Array<{
    label: string;
    explanation: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  inconclusive_reason?: string;
}

export interface LLMAnalysisResponse {
  modules: {
    scam_analyzer: LLMModuleOutput;
    ghost_job_analyzer: LLMModuleOutput;
    recruiter_trust_analyzer: LLMModuleOutput;
    link_safety_analyzer: LLMModuleOutput;
    company_credibility_analyzer: LLMModuleOutput;
  };
  /** 3–5 top reasons for the overall assessment */
  top_reasons: string[];
  before_you_apply_checklist: Array<{
    action: string;
    category: string;
  }>;
  overall_confidence: 'low' | 'medium' | 'high';
}
