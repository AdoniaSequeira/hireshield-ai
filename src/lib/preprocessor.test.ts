import { describe, it, expect } from 'vitest';
import {
  truncateInput,
  extractUrls,
  parseEmailDomain,
  isFreeEmailDomain,
  detectSuspiciousLinkPatterns,
  preprocess,
} from './preprocessor';

describe('truncateInput', () => {
  it('returns input unchanged when under limit', () => {
    const result = truncateInput('hello');
    expect(result.text).toBe('hello');
    expect(result.wasTruncated).toBe(false);
  });

  it('truncates to exactly 10,000 chars', () => {
    const long = 'a'.repeat(15_000);
    const result = truncateInput(long);
    expect(result.text.length).toBe(10_000);
    expect(result.wasTruncated).toBe(true);
  });

  it('does not truncate at exactly 10,000 chars', () => {
    const exact = 'b'.repeat(10_000);
    const result = truncateInput(exact);
    expect(result.wasTruncated).toBe(false);
  });
});

describe('extractUrls', () => {
  it('extracts a single URL', () => {
    const urls = extractUrls('Apply at https://stripe.com/jobs');
    expect(urls).toEqual(['https://stripe.com/jobs']);
  });

  it('extracts multiple URLs', () => {
    const urls = extractUrls('Visit https://a.com and https://b.com');
    expect(urls).toHaveLength(2);
  });

  it('deduplicates identical URLs', () => {
    const urls = extractUrls('https://a.com https://a.com');
    expect(urls).toHaveLength(1);
  });

  it('returns empty array when no URLs present', () => {
    expect(extractUrls('no links here')).toEqual([]);
  });
});

describe('parseEmailDomain', () => {
  it('extracts domain from email', () => {
    expect(parseEmailDomain('Contact hr@company.com for info')).toBe('company.com');
  });

  it('returns null when no email present', () => {
    expect(parseEmailDomain('no email here')).toBeNull();
  });

  it('lowercases the domain', () => {
    expect(parseEmailDomain('From: HR@Gmail.COM')).toBe('gmail.com');
  });
});

describe('isFreeEmailDomain', () => {
  it('returns true for gmail.com', () => {
    expect(isFreeEmailDomain('gmail.com')).toBe(true);
  });

  it('returns true for yahoo.com', () => {
    expect(isFreeEmailDomain('yahoo.com')).toBe(true);
  });

  it('returns false for a corporate domain', () => {
    expect(isFreeEmailDomain('stripe.com')).toBe(false);
  });

  it('is case-insensitive', () => {
    expect(isFreeEmailDomain('Gmail.COM')).toBe(true);
  });
});

describe('detectSuspiciousLinkPatterns', () => {
  it('flags a known URL shortener', () => {
    const signals = detectSuspiciousLinkPatterns(['http://bit.ly/apply-now']);
    expect(signals).toHaveLength(1);
    expect(signals[0].pattern).toBe('url_shortener');
  });

  it('flags a lookalike domain (typosquat)', () => {
    const signals = detectSuspiciousLinkPatterns(['http://linkedln.com/jobs']);
    expect(signals).toHaveLength(1);
    expect(signals[0].pattern).toBe('lookalike_domain');
  });

  it('does not flag a legitimate domain', () => {
    const signals = detectSuspiciousLinkPatterns(['https://stripe.com/jobs']);
    expect(signals).toHaveLength(0);
  });

  it('flags a malformed URL', () => {
    const signals = detectSuspiciousLinkPatterns(['http://']);
    expect(signals[0].pattern).toBe('malformed');
  });
});

describe('preprocess', () => {
  it('composes all signals correctly for a suspicious recruiter email', () => {
    const input = `From: hr.recruiter99@gmail.com
Apply at: http://bit.ly/apply-now`;
    const result = preprocess(input);
    expect(result.emailDomain).toBe('gmail.com');
    expect(result.isFreeEmailDomain).toBe(true);
    expect(result.extractedUrls).toContain('http://bit.ly/apply-now');
    expect(result.suspiciousLinkPatterns[0].pattern).toBe('url_shortener');
    expect(result.wasTruncated).toBe(false);
  });

  it('sets wasTruncated when input exceeds 10,000 chars', () => {
    const result = preprocess('x'.repeat(12_000));
    expect(result.wasTruncated).toBe(true);
    expect(result.truncatedInput.length).toBe(10_000);
  });
});
