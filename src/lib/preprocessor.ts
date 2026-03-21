import type { PreprocessorOutput, SuspiciousLinkSignal } from '../types';

const MAX_INPUT_LENGTH = 10_000;

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com',
  'icloud.com', 'protonmail.com', 'mail.com', 'yandex.com', 'gmx.com',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'ow.ly', 'buff.ly',
  'goo.gl', 'short.io', 'rb.gy',
]);

// Suspicious TLDs often used in scams
const SUSPICIOUS_TLDS = new Set([
  '.tk', '.ml', '.ga', '.cf', '.gq', // Free TLDs
  '.xyz', '.top', '.work', '.click', '.link',
  '.download', '.stream', '.loan', '.win',
]);

// Well-known companies that should not be flagged
const WELL_KNOWN_COMPANIES = new Set([
  'google', 'microsoft', 'apple', 'amazon', 'meta', 'facebook',
  'netflix', 'spotify', 'adobe', 'salesforce', 'oracle', 'ibm',
  'intel', 'nvidia', 'tesla', 'spacex', 'twitter', 'linkedin',
  'github', 'stripe', 'airbnb', 'uber', 'lyft', 'doordash',
  'walmart', 'target', 'costco', 'starbucks', 'mcdonalds',
  'jpmorgan', 'goldman sachs', 'morgan stanley', 'citigroup',
  'bank of america', 'wells fargo', 'deloitte', 'pwc', 'ey', 'kpmg',
]);

// Common test phrases
const TEST_PHRASES = new Set([
  'test', 'testing', 'hello', 'hello world', 'test test',
  'testing 123', 'asdf', 'qwerty', '123', '123456',
]);

// PII patterns
const SSN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/;
// More specific phone regex to avoid matching timestamps like "9:54 AM"
const PHONE_REGEX = /\b(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}(?!\s*[AP]M)\b/;
const ADDRESS_REGEX = /\b\d+\s+[A-Z][a-z]+\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Way)\b/i;

// Known legitimate domains whose lookalikes are common phishing targets
const KNOWN_DOMAINS = [
  'linkedin', 'google', 'microsoft', 'apple', 'amazon', 'facebook',
  'twitter', 'instagram', 'github', 'stripe', 'paypal', 'indeed',
  'glassdoor', 'monster', 'ziprecruiter',
];

// Common corporate domain patterns that are often spoofed
const CORPORATE_DOMAINS = new Set([
  'accenture.com', 'deloitte.com', 'pwc.com', 'ey.com', 'kpmg.com',
  'mckinsey.com', 'bcg.com', 'bain.com', 'jpmorgan.com', 'goldmansachs.com',
  'morganstanley.com', 'citi.com', 'bankofamerica.com', 'wellsfargo.com',
  'tesla.com', 'spacex.com', 'netflix.com', 'spotify.com', 'uber.com',
  'lyft.com', 'airbnb.com', 'doordash.com', 'salesforce.com', 'oracle.com',
  'ibm.com', 'intel.com', 'nvidia.com', 'adobe.com', 'zoom.us',
]);

// Suspicious domain suffixes often used in recruitment phishing
const PHISHING_DOMAIN_SUFFIXES = [
  '_hiring', '-hiring', '_recruitment', '-recruitment', '_careers', '-careers',
  '_jobs', '-jobs', '_hr', '-hr', '_talent', '-talent', '_recruiting', '-recruiting',
  'hiring', 'recruitment', 'careers', 'jobs', 'hr', 'talent', 'recruiting',
];

/**
 * Truncates input to MAX_INPUT_LENGTH characters.
 */
export function truncateInput(input: string): { text: string; wasTruncated: boolean } {
  if (input.length <= MAX_INPUT_LENGTH) {
    return { text: input, wasTruncated: false };
  }
  return { text: input.slice(0, MAX_INPUT_LENGTH), wasTruncated: true };
}

/**
 * Extracts all unique URLs from a string using a regex.
 */
export function extractUrls(input: string): string[] {
  const urlRegex = /https?:\/\/[^\s<>"')\]]+/gi;
  const matches = input.match(urlRegex) ?? [];
  // Deduplicate while preserving order
  return [...new Set(matches)];
}

/**
 * Extracts the domain from an email address found in the text.
 * Returns the first email domain found, or null.
 */
export function parseEmailDomain(input: string): string | null {
  const emailRegex = /[a-zA-Z0-9._%+\-]+@([a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/;
  const match = input.match(emailRegex);
  return match ? match[1].toLowerCase() : null;
}

/**
 * Returns true if the domain is a known free/personal email provider.
 */
export function isFreeEmailDomain(domain: string): boolean {
  return FREE_EMAIL_DOMAINS.has(domain.toLowerCase());
}

/**
 * Checks a list of URLs for suspicious patterns (shorteners, lookalike domains, suspicious TLDs).
 */
export function detectSuspiciousLinkPatterns(urls: string[]): SuspiciousLinkSignal[] {
  const signals: SuspiciousLinkSignal[] = [];

  for (const url of urls) {
    let hostname: string;
    try {
      hostname = new URL(url).hostname.toLowerCase();
    } catch {
      signals.push({
        url,
        pattern: 'malformed',
        detail: 'URL could not be parsed',
      });
      continue;
    }

    // Strip leading www.
    const bare = hostname.replace(/^www\./, '');

    // Check for URL shorteners
    if (URL_SHORTENERS.has(bare)) {
      signals.push({
        url,
        pattern: 'url_shortener',
        detail: `${bare} is a known URL shortener that hides the real destination`,
      });
      continue;
    }

    // Check for suspicious TLDs
    const hasSuspiciousTLD = Array.from(SUSPICIOUS_TLDS).some((tld) => bare.endsWith(tld));
    if (hasSuspiciousTLD) {
      signals.push({
        url,
        pattern: 'lookalike_domain',
        detail: `Domain uses a TLD commonly associated with scams or temporary sites`,
      });
    }

    // Check for very long domains (often used in phishing)
    if (bare.length > 40) {
      signals.push({
        url,
        pattern: 'lookalike_domain',
        detail: `Unusually long domain name (${bare.length} characters) may indicate phishing`,
      });
    }

    // Check for excessive hyphens or numbers (common in scam domains)
    const hyphenCount = (bare.match(/-/g) || []).length;
    const digitCount = (bare.match(/\d/g) || []).length;
    if (hyphenCount >= 3 || digitCount >= 4) {
      signals.push({
        url,
        pattern: 'lookalike_domain',
        detail: `Domain contains excessive hyphens or numbers, which is unusual for legitimate companies`,
      });
    }

    // Lookalike domain check: hostname contains a known brand name but isn't
    // the exact domain (e.g. "linkedln.com" vs "linkedin.com")
    for (const brand of KNOWN_DOMAINS) {
      const isExact = bare === `${brand}.com` || bare.endsWith(`.${brand}.com`);
      const containsBrand =
        bare.includes(brand) ||
        // Simple Levenshtein-free typo check: remove one char and compare
        _isTyposquatOf(bare, brand);

      if (!isExact && containsBrand) {
        signals.push({
          url,
          pattern: 'lookalike_domain',
          detail: `"${bare}" resembles the legitimate domain "${brand}.com" and may be a phishing site`,
        });
        break;
      }
    }
  }

  return signals;
}

/**
 * Returns true if `hostname` looks like a typosquat of `brand`.
 * Handles: single deletion, single substitution, single insertion.
 */
function _isTyposquatOf(hostname: string, brand: string): boolean {
  const base = hostname.split('.')[0];
  if (Math.abs(base.length - brand.length) > 2) return false;

  // Single deletion: remove one char from base → brand
  if (base.length === brand.length + 1) {
    for (let i = 0; i < base.length; i++) {
      if (base.slice(0, i) + base.slice(i + 1) === brand) return true;
    }
  }

  // Single insertion: remove one char from brand → base
  if (brand.length === base.length + 1) {
    for (let i = 0; i < brand.length; i++) {
      if (brand.slice(0, i) + brand.slice(i + 1) === base) return true;
    }
  }

  // Single substitution: same length, one char differs
  if (base.length === brand.length) {
    let diffs = 0;
    for (let i = 0; i < base.length; i++) {
      if (base[i] !== brand[i]) diffs++;
    }
    if (diffs === 1) return true;
  }

  return false;
}

/**
 * Detects sophisticated domain spoofing patterns in recruitment emails
 */
export function detectDomainSpoofing(emailDomain: string, companyName: string | null): {
  isSuspicious: boolean;
  pattern: string;
  detail: string;
} | null {
  if (!emailDomain) return null;
  
  const domain = emailDomain.toLowerCase();
  
  // Pattern 1: Personal email domains (gmail, yahoo) for corporate recruiters
  if (FREE_EMAIL_DOMAINS.has(domain)) {
    return {
      isSuspicious: true,
      pattern: 'personal_email_domain',
      detail: `Recruiter using personal email (${domain}) instead of corporate domain - legitimate recruiters typically use company email addresses`
    };
  }
  
  // Pattern 2: Domain with suspicious recruitment-related suffixes
  for (const suffix of PHISHING_DOMAIN_SUFFIXES) {
    if (domain.includes(suffix)) {
      // Check if it's a subdomain pattern like "company-hiring.com" or "company_careers.org"
      const baseDomain = domain.replace(new RegExp(`[_-]?${suffix}[_-]?`), '');
      if (baseDomain !== domain) {
        return {
          isSuspicious: true,
          pattern: 'recruitment_domain_spoofing',
          detail: `Domain "${domain}" uses recruitment-related suffix "${suffix}" which may indicate spoofing of legitimate company domain`
        };
      }
    }
  }
  
  // Pattern 3: Near-miss of known corporate domains
  for (const corpDomain of CORPORATE_DOMAINS) {
    const corpBase = corpDomain.split('.')[0];
    const domainBase = domain.split('.')[0];
    
    // Check for variations like "acmecorp-hiring" vs "acmecorp"
    if (domainBase.includes(corpBase) && domainBase !== corpBase) {
      return {
        isSuspicious: true,
        pattern: 'corporate_domain_variation',
        detail: `Domain "${domain}" appears to be a variation of legitimate corporate domain "${corpDomain}" - verify authenticity`
      };
    }
  }
  
  // Pattern 4: Company name mismatch with domain
  if (companyName) {
    const cleanCompanyName = companyName.toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[^a-z0-9]/g, '');
    const domainBase = domain.split('.')[0].replace(/[^a-z0-9]/g, '');
    
    // If company name is mentioned but domain doesn't match at all
    if (cleanCompanyName.length > 3 && !domainBase.includes(cleanCompanyName) && !cleanCompanyName.includes(domainBase)) {
      return {
        isSuspicious: true,
        pattern: 'company_domain_mismatch',
        detail: `Email domain "${domain}" doesn't match mentioned company "${companyName}" - verify sender authenticity`
      };
    }
  }
  
  return null;
}

/**
 * Extracts company name from email content for domain verification
 */
export function extractCompanyName(input: string): string | null {
  // Look for common patterns where company names appear
  const patterns = [
    /from\s+([A-Z][a-zA-Z\s&]+?)(?:\s+(?:Inc|Corp|LLC|Ltd|Company))?[.\s]/i,
    /at\s+([A-Z][a-zA-Z\s&]+?)(?:\s+(?:Inc|Corp|LLC|Ltd|Company))?[.\s]/i,
    /([A-Z][a-zA-Z\s&]+?)(?:\s+(?:Inc|Corp|LLC|Ltd|Company))?\s+(?:is\s+)?(?:hiring|recruiting|looking\s+for)/i,
    /position\s+at\s+([A-Z][a-zA-Z\s&]+?)(?:\s+(?:Inc|Corp|LLC|Ltd|Company))?[.\s]/i,
  ];
  
  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match && match[1]) {
      const company = match[1].trim();
      // Filter out common false positives
      if (company.length > 2 && !['The', 'Our', 'This', 'Your', 'We', 'I'].includes(company)) {
        return company;
      }
    }
  }
  
  return null;
}
export function isTestInput(input: string): boolean {
  const trimmed = input.trim().toLowerCase();
  
  // Check against known test phrases
  if (TEST_PHRASES.has(trimmed)) return true;
  
  // Check for repeated characters (e.g., "hghgh", "asdfasdf")
  if (/^(.)\1{4,}$/.test(trimmed)) return true;
  
  // Check for keyboard patterns (e.g., "qwertyuiop", "asdfghjkl")
  const keyboardPatterns = ['qwerty', 'asdfgh', 'zxcvbn', '123456', 'abcdef'];
  if (keyboardPatterns.some(pattern => trimmed.includes(pattern) && trimmed.length < 20)) return true;
  
  // Check for very short gibberish (< 10 chars, no spaces, no vowels pattern)
  if (trimmed.length < 10 && !trimmed.includes(' ') && !/[aeiou]{2}/i.test(trimmed)) {
    return true;
  }
  
  return false;
}

/**
 * Detects if input contains PII (Personally Identifiable Information)
 */
export function detectPII(input: string): { hasPII: boolean; types: string[] } {
  const types: string[] = [];
  
  if (SSN_REGEX.test(input)) types.push('Social Security Number');
  if (PHONE_REGEX.test(input)) types.push('Phone Number');
  if (ADDRESS_REGEX.test(input)) types.push('Street Address');
  
  // Credit card pattern (basic check)
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(input)) {
    types.push('Credit Card Number');
  }
  
  return { hasPII: types.length > 0, types };
}

/**
 * Detects if input is primarily non-English
 */
export function isNonEnglish(input: string): boolean {
  const trimmed = input.trim();
  
  // If input is very short, can't reliably detect
  if (trimmed.length < 50) return false;
  
  // Count non-ASCII characters
  const nonAsciiCount = (trimmed.match(/[^\x00-\x7F]/g) || []).length;
  const nonAsciiRatio = nonAsciiCount / trimmed.length;
  
  // If more than 30% non-ASCII, likely non-English
  if (nonAsciiRatio > 0.3) return true;
  
  // Check for common non-English character sets
  const hasCyrillic = /[\u0400-\u04FF]/.test(trimmed);
  const hasCJK = /[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]/.test(trimmed);
  const hasArabic = /[\u0600-\u06FF]/.test(trimmed);
  
  return hasCyrillic || hasCJK || hasArabic;
}

/**
 * Checks if input mentions a well-known company
 */
export function containsWellKnownCompany(input: string): string | null {
  const lowerInput = input.toLowerCase();
  
  for (const company of WELL_KNOWN_COMPANIES) {
    // Use word boundaries to avoid false matches
    const regex = new RegExp(`\\b${company}\\b`, 'i');
    if (regex.test(lowerInput)) {
      return company;
    }
  }
  
  return null;
}

/**
 * Detects if input is a LinkedIn message based on common patterns
 */
function isLinkedInMessage(input: string): boolean {
  const linkedinPatterns = [
    /\b(linkedin|connection|degree connection)\b/i,
    /\b(view.*profile|sent.*message)\b/i,
    /\b(career advisor|placement specialist|recruiter)\b/i,
    /\b(connecting talent|empowering career)\b/i,
    /\b(reaching out.*opportunity|interested.*position)\b/i,
    /\b(he\/him|she\/her|they\/them)\b/i, // LinkedIn pronouns
    /\b\d+(st|nd|rd|th)\s+degree\s+connection\b/i,
  ];
  
  return linkedinPatterns.some(pattern => pattern.test(input));
}

/**
 * Detects the primary input type based on content characteristics.
 */
export function detectInputType(
  input: string,
  extractedUrls: string[],
  emailDomain: string | null
): PreprocessorOutput['inputType'] {
  const trimmed = input.trim();
  const lowerInput = trimmed.toLowerCase();

  // Pure URL input: entire input is a single URL
  if (/^https?:\/\/\S+$/i.test(trimmed)) return 'url_only';

  // LinkedIn message: contains LinkedIn-specific patterns
  if (isLinkedInMessage(lowerInput)) return 'linkedin_message';

  // Recruiter email: has email address and email-like structure
  if (emailDomain && /\b(subject|from|dear|regards|sincerely|hi\s+there)\b/i.test(trimmed)) {
    return 'recruiter_email';
  }

  // Mixed: has both URLs and substantial text
  if (extractedUrls.length > 0 && trimmed.length > 200) return 'mixed';

  // Default: plain job description text
  return 'job_description';
}

/**
 * Extracts LinkedIn-specific information from the message
 */
export function extractLinkedInInfo(input: string): {
  recruiterName: string | null;
  companyName: string | null;
  jobTitle: string | null;
  connectionDegree: string | null;
} {
  // Extract recruiter name (usually appears at the beginning or in signature)
  const nameMatch = input.match(/^([A-Z][a-z]+ [A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s*\(/);
  const recruiterName = nameMatch ? nameMatch[1] : null;
  
  // Extract company name (look for @ symbol or common patterns)
  const companyPatterns = [
    /@\s*([^|\n]+?)(?:\s*\||$)/,
    /\|\s*([^@\n]+?)\s*@/,
    /empowering career growth @\s*([^\n]+)/i,
    /connecting talent.*@\s*([^\n]+)/i,
  ];
  
  let companyName = null;
  for (const pattern of companyPatterns) {
    const match = input.match(pattern);
    if (match) {
      companyName = match[1].trim();
      break;
    }
  }
  
  // Extract job title from the message content
  const jobTitlePatterns = [
    /opportunity in ([^.\n]+)/i,
    /position.*?([a-z\s]+(?:engineer|developer|analyst|manager|specialist|coordinator))/i,
    /role.*?([a-z\s]+(?:engineer|developer|analyst|manager|specialist|coordinator))/i,
  ];
  
  let jobTitle = null;
  for (const pattern of jobTitlePatterns) {
    const match = input.match(pattern);
    if (match) {
      jobTitle = match[1].trim();
      break;
    }
  }
  
  // Extract connection degree
  const degreeMatch = input.match(/(\d+(?:st|nd|rd|th)\s+degree\s+connection)/i);
  const connectionDegree = degreeMatch ? degreeMatch[1] : null;
  
  return {
    recruiterName,
    companyName,
    jobTitle,
    connectionDegree,
  };
}

/**
 * Main preprocessor — composes all deterministic checks and returns
 * structured signals to inject into the LLM prompt.
 */
export function preprocess(input: string): PreprocessorOutput {
  // Step 1: Basic sanitization - trim and normalize whitespace
  let sanitizedInput = input.trim();
  // Normalize line breaks and collapse multiple spaces
  sanitizedInput = sanitizedInput.replace(/\r\n/g, '\n').replace(/\s+/g, ' ');
  
  const { text: truncatedInput, wasTruncated } = truncateInput(sanitizedInput);
  const extractedUrls = extractUrls(truncatedInput);
  const emailDomain = parseEmailDomain(truncatedInput);
  const freeEmail = emailDomain ? isFreeEmailDomain(emailDomain) : false;
  const suspiciousLinkPatterns = detectSuspiciousLinkPatterns(extractedUrls);
  const inputType = detectInputType(truncatedInput, extractedUrls, emailDomain);
  
  // New detections
  const testInput = isTestInput(truncatedInput);
  const nonEnglish = isNonEnglish(truncatedInput);
  const { hasPII, types: piiTypes } = detectPII(truncatedInput);
  const wellKnownCompany = containsWellKnownCompany(truncatedInput);

  // Enhanced domain spoofing detection
  const extractedCompany = extractCompanyName(truncatedInput);
  const domainSpoofing = emailDomain ? detectDomainSpoofing(emailDomain, extractedCompany) : null;

  // LinkedIn-specific extraction
  const linkedInInfo = inputType === 'linkedin_message' 
    ? extractLinkedInInfo(truncatedInput)
    : undefined;

  return {
    truncatedInput,
    wasTruncated,
    extractedUrls,
    emailDomain,
    isFreeEmailDomain: freeEmail,
    suspiciousLinkPatterns,
    inputType,
    isTestInput: testInput,
    isNonEnglish: nonEnglish,
    hasPII,
    piiTypes,
    wellKnownCompany,
    linkedInInfo,
    domainSpoofing,
    extractedCompany,
  };
}
