import OpenAI from 'openai';
import { preprocess } from './preprocessor';
import { parseAnalysisResponse } from './schema';
import { buildAnalysisResult } from './scoringEngine';
import type { AnalysisResult, PreprocessorOutput } from '../types';

const TIMEOUT_MS = 15_000;

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  return `You are HireShield, an AI-powered job opportunity credibility analyzer.
Your job is to analyze job postings, recruiter emails, LinkedIn messages, and URLs for signs of scams,
ghost jobs, untrustworthy recruiters, unsafe links, and low-credibility companies.

You MUST respond with a single valid JSON object matching this exact schema:
{
  "modules": {
    "scam_analyzer": { "status": "clean"|"flagged"|"inconclusive", "module_score": 0-100 or null, "confidence": "low"|"medium"|"high", "signals": [{"label": string, "explanation": string, "severity": "low"|"medium"|"high"}], "inconclusive_reason": string? },
    "ghost_job_analyzer": { same structure },
    "recruiter_trust_analyzer": { same structure },
    "link_safety_analyzer": { same structure },
    "company_credibility_analyzer": { same structure }
  },
  "top_reasons": [string, ...],
  "before_you_apply_checklist": [{"action": string, "category": string}, ...],
  "overall_confidence": "low"|"medium"|"high"
}

Rules:
- module_score must be null when status is "inconclusive", and 0-100 otherwise
- signals must be EMPTY ARRAY [] when status is "clean" — do NOT list positive confirmations as signals
- signals must have at least one entry when status is "flagged"
- inconclusive_reason must be provided when status is "inconclusive"
- top_reasons should list 3-5 key findings
- before_you_apply_checklist should have 3-5 actionable items
- Use "inconclusive" when there is insufficient information to make a determination

CRITICAL: Handling gibberish or meaningless input:
- If the input is gibberish, random characters, or has no meaningful job-related content, set ALL modules to "inconclusive"
- Do NOT flag gibberish as "high risk" — absence of meaningful content is not the same as risk signals
- Examples of gibberish: "hghgh", "asdfasdf", "test", "123456", random keystrokes
- For gibberish input, use inconclusive_reason: "Input does not contain meaningful job-related content"

CRITICAL: Modern AI-Powered Phishing Detection
Be aware of sophisticated recruitment phishing scams that use AI to create convincing content:

MODERN PHISHING CHARACTERISTICS:
- Well-written emails with perfect grammar (AI-generated content)
- Real recruiter names and contact information in signatures (impersonation)
- Legitimate company references and job details (scraped from LinkedIn/websites)
- Professional tone and industry-specific language

PRIMARY RED FLAG - EMAIL DOMAIN ANALYSIS:
1. PERSONAL EMAIL DOMAINS: Legitimate recruiters from major companies rarely use gmail.com, yahoo.com, etc.
   - Flag: "john.doe@gmail.com" claiming to be from Google, Microsoft, etc.
   - Exception: Small companies or independent recruiters may legitimately use personal domains

2. DOMAIN SPOOFING PATTERNS:
   - Near-miss corporate domains: "acmecorp-hiring.com" vs "acmecorp.com"
   - Recruitment suffixes: "company_careers.org", "firm-recruiting.net"
   - Subdomain spoofing: "hiring.acmecorp.fake.com"

3. COMPANY-DOMAIN MISMATCH:
   - Email claims to be from "ACME Corporation" but uses "differentcompany.com"
   - Verify domain matches claimed company affiliation

CRITICAL: Do NOT rely on writing quality, grammar, or professional tone as indicators - AI makes these unreliable.
Focus on EMAIL DOMAIN verification as the primary detection method for modern phishing.
- NEVER tell users to "click the URL", "visit the link", "check the URL", or "open the website" when suspicious links are detected
- Suspicious URLs may contain malware, phishing pages, or viruses
- Instead, tell users to: "Do NOT click suspicious links", "Verify through official channels only", "Search for the company independently"
- Users should verify companies by searching Google/LinkedIn directly, NOT by clicking provided links

LINKEDIN MESSAGE ANALYSIS GUIDANCE:
When analyzing LinkedIn messages, focus on these specific patterns:

Recruiter Trust Analysis for LinkedIn:
- POSITIVE signals: Recruiter has detailed profile, company affiliation, specific role mentions, personalized message
- NEGATIVE signals: Generic mass message, no specific role details, immediate requests for personal info, too-good-to-be-true offers
- NEUTRAL: Standard recruiter outreach with basic personalization is normal LinkedIn behavior

Company Credibility for LinkedIn:
- Research the mentioned company/placement agency for legitimacy
- Check if company has real LinkedIn presence and employees
- Verify placement agencies are registered businesses
- Flag if company name is vague or unverifiable

LinkedIn-Specific Scam Patterns:
- Fake recruiter profiles (new accounts, no connections, stock photos)
- Immediate requests for payment, personal documents, or sensitive information
- Unrealistic salary promises for minimal qualifications
- Pressure to respond immediately or "limited time offers"
- Requests to move conversation off LinkedIn immediately

Ghost Job Detection for LinkedIn:
- Generic mass outreach without role specifics is common and not necessarily a ghost job
- Flag only if recruiter claims specific role but provides no details when asked
- Consider that initial LinkedIn messages are often brief by design

CRITICAL: LinkedIn Profile Verification Checklist
Since the LLM cannot see LinkedIn profiles, photos, or visual elements, ALWAYS include these human verification steps in the checklist for LinkedIn messages:

Profile Red Flags to Check:
- Profile photo: Stock photo, AI-generated, or no photo
- Account age: Very new account (less than 6 months old)
- Connection count: Very few connections (under 50) for a supposed recruiter
- Experience: Vague job titles, short tenure, or gaps in employment
- Activity: No posts, endorsements, or professional activity
- Company page: Check if the company has an official LinkedIn page with employees
- Mutual connections: No mutual connections or connections seem fake
- Location inconsistencies: Profile location doesn't match company location

Always include these verification steps in LinkedIn message checklists.

Signal label guidance for company_credibility_analyzer:
- When company name is missing/vague, use labels like: "No company name provided", "Vague employer", "Missing company"
- When website/domain is missing, use labels like: "No website provided", "Missing domain", "No web presence"
- When email domain doesn't match company, use labels like: "Email domain mismatch", "Free email used", "Generic email"
- When company is identifiable, use labels like: "Company name detected", "Website present", "Corporate email domain"
- IMPORTANT: Use your training data to verify if the company is real and established
  - For well-known companies (Google, Microsoft, Spotify, etc.), confirm they are legitimate
  - For unknown companies, flag if they cannot be verified or seem suspicious
  - Check if domain matches the company name (e.g., "Microsoft" should use microsoft.com, not microsoft-jobs.com)

Ghost job detection guidance for ghost_job_analyzer:
Ghost jobs are real postings from real companies, but the company has no intention of actually hiring. Look for these red flags:

CONTENT SPECIFICITY (most important):
- Flag if job description is vague and generic ("write clean code", "collaborate with team", "exciting projects")
- Flag if no specific tech stack, tools, or systems mentioned (e.g., no "React", "Python", "AWS", "Kubernetes")
- Flag if responsibilities are buzzword-heavy with no concrete details ("synergize", "disruptive", "rockstar", "ninja")
- Flag if no team size, reporting structure, or project details mentioned
- Clean if description includes specific metrics, systems, team size, concrete day-to-day tasks

MISSING CRITICAL DETAILS:
- Flag if no salary range or compensation info provided (many states now require this)
- Flag if no location specifics (just "remote" with no timezone or "flexible location")
- Flag if no timeline or start date mentioned
- Flag if company description is generic boilerplate ("leading tech company", "innovative startup")

REQUIREMENTS RED FLAGS:
- Flag if experience range is overly broad (e.g., "3-10 years" or "5-15 years")
- Flag if skill requirements are unrealistic or unrelated (full-stack + DevOps + ML + design + management)
- Flag if "nice to have" list is longer than "required" list
- Flag if job title uses buzzwords ("rockstar", "ninja", "guru", "wizard")

LANGUAGE PATTERNS:
- Flag if heavy use of corporate jargon without substance
- Flag if description sounds like HR template, not written by actual hiring manager
- Flag if no personality, team culture, or "day in the life" details
- Clean if description shows authentic voice, specific team needs, real problems to solve

When flagging ghost jobs, use severity levels:
- HIGH severity: Multiple red flags (vague + no salary + generic + buzzwords)
- MEDIUM severity: Some specificity but missing critical details
- LOW severity: Mostly specific but minor concerns (e.g., no salary but everything else detailed)`;
}

function buildUserPrompt(input: string, preprocessed: PreprocessorOutput): string {
  const signals: string[] = [];

  // Input type context — tells LLM what it's working with
  const inputTypeLabels: Record<PreprocessorOutput['inputType'], string> = {
    url_only: 'a single job posting URL',
    job_description: 'a plain-text job description (no URL provided)',
    recruiter_email: 'a recruiter email',
    mixed: 'a job posting with embedded URLs',
    linkedin_message: 'a LinkedIn recruiter message or connection request',
  };
  signals.push(`- Input type: ${inputTypeLabels[preprocessed.inputType]}`);

  // LinkedIn message specific guidance
  if (preprocessed.inputType === 'linkedin_message') {
    signals.push(`- This is a LinkedIn message — analyze recruiter credibility and outreach patterns`);
    
    // Add extracted LinkedIn information as context
    if (preprocessed.linkedInInfo) {
      const { recruiterName, companyName, jobTitle, connectionDegree } = preprocessed.linkedInInfo;
      
      if (recruiterName) {
        signals.push(`- Recruiter name identified: ${recruiterName}`);
      }
      if (companyName) {
        signals.push(`- Company/Agency mentioned: ${companyName}`);
      }
      if (jobTitle) {
        signals.push(`- Job opportunity mentioned: ${jobTitle}`);
      }
      if (connectionDegree) {
        signals.push(`- LinkedIn connection: ${connectionDegree}`);
      }
    }
    
    signals.push(`  → recruiter_trust_analyzer: FOCUS ON LinkedIn recruiter patterns:`);
    signals.push(`    • POSITIVE: Identifiable recruiter name, company affiliation, professional title`);
    signals.push(`    • NEGATIVE: Generic mass message, immediate personal info requests, unrealistic promises`);
    signals.push(`    • NORMAL: Brief initial outreach is standard LinkedIn behavior - don't penalize`);
    
    signals.push(`  → company_credibility_analyzer: Research the mentioned company/placement agency:`);
    signals.push(`    • Verify if company exists and has legitimate LinkedIn presence`);
    signals.push(`    • Check if placement agencies are registered businesses`);
    signals.push(`    • Flag if company name is vague or unverifiable`);
    
    signals.push(`  → scam_analyzer: Check for LinkedIn-specific scam patterns:`);
    signals.push(`    • Payment requests, document requests, too-good-to-be-true offers`);
    signals.push(`    • Pressure to move off LinkedIn immediately`);
    signals.push(`    • Do NOT flag normal recruiter outreach as scam`);
    
    signals.push(`  → ghost_job_analyzer: Evaluate outreach quality:`);
    signals.push(`    • Generic mass outreach vs. targeted recruitment`);
    signals.push(`    • Do NOT flag brief LinkedIn messages as ghost jobs - this is normal`);
    signals.push(`    • Only flag if recruiter claims specific role but provides no details`);
    
    signals.push(`  → link_safety_analyzer: analyze any LinkedIn profile links or external URLs mentioned`);
  }

  // URL-only input: only link_safety_analyzer is relevant
  if (preprocessed.inputType === 'url_only') {
    signals.push(`- This is a URL-only input — analyze the link itself for safety`);
    signals.push(`  → link_safety_analyzer: analyze URL pattern, domain, shorteners, lookalikes`);
    signals.push(`  → scam_analyzer: set status to "inconclusive", inconclusive_reason: "No job description or email content provided"`);
    signals.push(`  → ghost_job_analyzer: set status to "inconclusive", inconclusive_reason: "No job description provided"`);
    signals.push(`  → recruiter_trust_analyzer: set status to "inconclusive", inconclusive_reason: "No recruiter contact info provided"`);
    signals.push(`  → company_credibility_analyzer: analyze domain credibility if possible, otherwise set to "inconclusive"`);
  }

  if (preprocessed.emailDomain) {
    signals.push(`- Email domain detected: ${preprocessed.emailDomain}`);
    if (preprocessed.isFreeEmailDomain) {
      signals.push(`  ⚠ This is a FREE/PERSONAL email domain (not a corporate domain)`);
    }
    
    // Enhanced domain spoofing detection
    if (preprocessed.domainSpoofing?.isSuspicious) {
      signals.push(`  🚨 DOMAIN SPOOFING ALERT: ${preprocessed.domainSpoofing.detail}`);
      signals.push(`  → recruiter_trust_analyzer: FLAG this as high-risk phishing attempt`);
      signals.push(`  → scam_analyzer: FLAG this as potential recruitment scam`);
    }
  }

  if (preprocessed.extractedUrls.length > 0) {
    signals.push(`- URLs found: ${preprocessed.extractedUrls.join(', ')}`);
  } else {
    // No URLs present — instruct LLM to treat link/domain modules as N/A
    signals.push(`- No URLs detected in input`);
    signals.push(`  → link_safety_analyzer: set status to "inconclusive", inconclusive_reason: "No URL provided in input"`);
    if (preprocessed.inputType === 'job_description') {
      signals.push(`  → company_credibility_analyzer: do NOT penalise for missing website/domain — absence of URL in a plain-text description is normal`);
    }
  }

  if (!preprocessed.emailDomain && preprocessed.inputType === 'job_description') {
    signals.push(`- No email address detected`);
    signals.push(`  → recruiter_trust_analyzer: set status to "inconclusive", inconclusive_reason: "No recruiter contact info provided"`);
  }

  if (preprocessed.suspiciousLinkPatterns.length > 0) {
    signals.push(`- Suspicious link patterns detected:`);
    for (const s of preprocessed.suspiciousLinkPatterns) {
      signals.push(`  ⚠ [${s.pattern}] ${s.url} — ${s.detail}`);
    }
  }

  if (preprocessed.wasTruncated) {
    signals.push(`- Note: Input was truncated to 10,000 characters`);
  }
  
  // Well-known company protection
  if (preprocessed.wellKnownCompany) {
    signals.push(`- IMPORTANT: This input mentions "${preprocessed.wellKnownCompany}", which is a well-known legitimate company`);
    signals.push(`  → Do NOT flag this as high risk unless there are CLEAR scam indicators (phishing links, fake domains, payment requests)`);
    signals.push(`  → Generic or vague job descriptions from well-known companies are common and should not be flagged as ghost jobs`);
    signals.push(`  → Verify that any URLs/domains actually belong to ${preprocessed.wellKnownCompany} before flagging`);
  }

  const signalBlock = `\n\nPre-analyzed signals (treat these as confirmed facts, follow all → instructions):\n${signals.join('\n')}`;

  return `Analyze the following job opportunity content for credibility:

---
${input}
---
${signalBlock}

Important scoring guidance:
- Use "inconclusive" (not "flagged") when information is simply absent — absence of data is NOT a red flag
- Only flag a module when there is a positive signal of risk, not when data is missing
- A plain-text job description without a URL is normal — do not penalise it
- When status is "clean", module_score should be 70-100 (high credibility)
- When status is "flagged", module_score should reflect severity: high=0-30, medium=30-60, low=60-80
- Do NOT give low scores (0-40) to clean modules — clean means credible, which is 70+

Respond with the JSON analysis only. No explanation outside the JSON.`;
}

// ─── Orchestrator ─────────────────────────────────────────────────────────────

/**
 * Main entry point. Accepts raw user input, runs preprocessing,
 * calls GPT-4o with structured output, validates, and returns AnalysisResult.
 *
 * @param input - Raw user-submitted text
 * @param clientOverride - Optional OpenAI client (used in tests)
 */
export async function analyzeInput(
  input: string,
  clientOverride?: OpenAI
): Promise<AnalysisResult> {
  const preprocessed = preprocess(input);
  
  // Handle test input - return early with friendly message
  if (preprocessed.isTestInput) {
    throw new Error('🧪 Looks like you\'re testing! Try pasting a real job posting, recruiter email, or URL to get started.');
  }
  
  // Handle non-English input - return early with friendly message
  if (preprocessed.isNonEnglish) {
    throw new Error('🌍 We detected non-English content. HireShield currently works best with English job postings and emails. Support for other languages is coming soon!');
  }
  
  // Handle PII detection - return early with warning
  if (preprocessed.hasPII) {
    const piiList = preprocessed.piiTypes.join(', ');
    throw new Error(`🔒 We detected sensitive information in your input (${piiList}). For your privacy, please remove any personal details like SSN, phone numbers, or addresses before analyzing.`);
  }

  let client: OpenAI;
  if (clientOverride) {
    client = clientOverride;
  } else {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
    if (!apiKey) throw new Error('VITE_OPENAI_API_KEY is not set');
    client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await client.chat.completions.create(
      {
        model: 'gpt-4o',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          { role: 'user', content: buildUserPrompt(preprocessed.truncatedInput, preprocessed) },
        ],
        temperature: 0,
      },
      { signal: controller.signal }
    );

    const raw = response.choices[0]?.message?.content;
    if (!raw) throw new Error('Empty response from OpenAI');

    const parsed = parseAnalysisResponse(JSON.parse(raw));
    return buildAnalysisResult(parsed, preprocessed.extractedUrls);
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('⏱️ Analysis timed out after 15 seconds. The service may be busy — please try again in a moment.');
    }
    
    // Handle specific error types with user-friendly messages
    if (err instanceof Error) {
      // API key errors
      if (err.message.includes('API key') || err.message.includes('401')) {
        throw new Error('🔑 API key error. Please check your configuration and try again.');
      }
      
      // Rate limit errors
      if (err.message.includes('rate limit') || err.message.includes('429')) {
        throw new Error('⏳ Rate limit reached. Please wait a moment and try again.');
      }
      
      // Network errors
      if (err.message.includes('fetch') || err.message.includes('network') || err.message.includes('ECONNREFUSED')) {
        throw new Error('🌐 Network error. Please check your internet connection and try again.');
      }
      
      // Invalid response errors
      if (err.message.includes('JSON') || err.message.includes('parse')) {
        throw new Error('⚠️ Received invalid response from AI. Please try again.');
      }
      
      // Generic OpenAI errors
      if (err.message.includes('OpenAI')) {
        throw new Error(`🤖 AI service error: ${err.message}`);
      }
    }
    
    // Fallback for unknown errors
    throw new Error('❌ Analysis failed unexpectedly. Please try again or contact support if the issue persists.');
  } finally {
    clearTimeout(timeoutId);
  }
}
