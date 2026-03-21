import React, { useState } from 'react';
import { colors, radius, font } from '../theme';
import HowItWorksModal from './HowItWorksModal';
import AlreadyScammedModal from './AlreadyScammedModal';

interface InputFormProps {
  onSubmit: (input: string) => void;
  isLoading: boolean;
}

const DEMO_EXAMPLES = [
  {
    label: '🚨 Scam Email',
    placeholder: `Paste the full email here…

⚠️ Privacy Notice: Remove personal details (SSN, phone numbers, home addresses) before analyzing

Include:
• Subject line
• Sender's email address (e.g., from: recruiter@company.com)
• Complete message body
• Any links or attachments mentioned

Example: "Subject: Urgent Job Offer | From: hr@amazon-jobs.net | Dear candidate, you've been selected..."`,
  },
  {
    label: '🔗 Phishing Link',
    placeholder: `Paste the suspicious link here…

⚠️ Privacy Notice: Remove personal details (SSN, phone numbers, home addresses) before analyzing

Include:
• The complete URL (e.g., http://bit.ly/job-offer-2024)
• Any context about where you found it

Example: "http://bit.ly/apply-now-jobs" or "https://amaz0n-careers.com/apply"`,
  },
  {
    label: '✅ Verify Posting',
    placeholder: `Paste the job posting here…

⚠️ Privacy Notice: Remove personal details (SSN, phone numbers, home addresses) before analyzing

Include:
• Job title and company name
• Full job description and responsibilities
• Required qualifications and skills
• Salary range (if provided)
• Application link or contact info

Example: "Software Engineer at Google | $150k-$200k | Requirements: 3+ years Python..."`,
  },
  {
    label: '💳 Training Scam',
    placeholder: `Paste the job offer or training program message here…

⚠️ Privacy Notice: Remove personal details (SSN, phone numbers, home addresses) before analyzing

Include:
• Job title and promised salary/earnings
• Training, certification, or equipment fee amount
• Payment method and deadline/urgency
• What the fee supposedly covers (training materials, certification, background check, etc.)
• Any guarantees (job placement, refunds, earnings promises)
• Company or program name
• Payment links or instructions

Example: "Work from home as Data Entry Specialist - $45/hour! Complete our certified training for $399. Payment due in 24 hours. Guaranteed job placement after completion..."`,
  },
  {
    label: '💼 LinkedIn Message',
    placeholder: `Paste the LinkedIn message or InMail here…

⚠️ Privacy Notice: Remove personal details (SSN, phone numbers, home addresses) before analyzing

Include:
• Sender's name and title (if visible)
• Complete message content
• Company name (if mentioned)
• Any links or contact information

Example: "Hi, I found your profile and have a great opportunity. Email me at jobs@company.co..."`,
  },
  {
    label: '👻 Ghost Job',
    placeholder: `Paste the job posting here…

⚠️ Privacy Notice: Remove personal details (SSN, phone numbers, home addresses) before analyzing

Include:
• Complete job description
• Company information (or lack thereof)
• Requirements and qualifications
• Any vague or generic language

Example: "Seeking talented developer for exciting opportunity at leading tech company..."`,
  },
];

const MAX_LENGTH = 10_000;
const MIN_WARN_LENGTH = 20;
const URL_REGEX = /^https?:\/\//i;

export default function InputForm({ onSubmit, isLoading }: InputFormProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [truncated, setTruncated] = useState(false);
  const [focused, setFocused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showScammed, setShowScammed] = useState(false);
  const [placeholder, setPlaceholder] = useState(`Paste the full content here…

⚠️ Privacy Notice: Remove personal details (SSN, phone numbers, home addresses) before analyzing

For emails: Include subject, sender email, and full message body
For job postings: Include company name, job title, description, and requirements
For links: Paste the URL directly

The more details you provide, the more accurate the analysis.`);

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const raw = e.target.value;
    if (raw.length > MAX_LENGTH) {
      setValue(raw.slice(0, MAX_LENGTH));
      setTruncated(true);
    } else {
      setValue(raw);
      setTruncated(false);
    }
    setError('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError('👋 Please paste some content above to get started — we\'re here to help you stay safe!');
      return;
    }
    setError('');
    onSubmit(trimmed);
  }

  function loadDemo(examplePlaceholder: string) {
    setPlaceholder(examplePlaceholder);
    setValue('');
    setTruncated(false);
    setError('');
  }

  const trimmed = value.trim();
  const isUrl = URL_REGEX.test(trimmed);
  const showShortWarning = trimmed.length > 0 && trimmed.length < MIN_WARN_LENGTH && !isUrl;

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      {showHelp && <HowItWorksModal onClose={() => setShowHelp(false)} />}
      {showScammed && <AlreadyScammedModal onClose={() => setShowScammed(false)} />}

      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.glowRing} aria-hidden="true" />
        <div style={styles.shieldWrap}>
          <span style={styles.shieldIcon}>🛡️</span>
        </div>
        <div style={styles.titleRow}>
          <span style={styles.logoText}>HireShield</span>
          <span style={styles.aiBadge}>AI</span>
        </div>
        <p style={styles.tagline}>
          Detect job scams, ghost listings, phishing links, and fake recruiters — before you apply.
        </p>
        <div style={styles.kiroBadge} className="kiro-badge-glow">
          <span style={styles.kiroBolt}>⚡</span>
          <span style={styles.kiroText}>Powered by Kiro AI</span>
        </div>
        <div style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            style={styles.quickGuideBtn}
            className="quick-guide-btn"
          >
            ⚡ Quick Guide
          </button>
          <button
            type="button"
            onClick={() => setShowScammed(true)}
            style={styles.scammedBtn}
          >
            🆘 Already scammed?
          </button>
        </div>
      </div>

      {/* 1. Example chips */}
      <div style={styles.demoSection}>
        <div style={styles.chipGroup}>
          {DEMO_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => loadDemo(ex.placeholder)}
              style={styles.chip}
              className="chip-btn"
              disabled={isLoading}
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Textarea */}
      <div style={{
        ...styles.textareaWrapper,
        marginTop: '0.75rem',
        borderColor: error
          ? colors.errorBorder
          : focused
          ? colors.borderGlow
          : colors.borderMedium,
        boxShadow: focused
          ? `0 0 0 3px rgba(124,58,237,0.2), 0 2px 20px rgba(0,0,0,0.4)`
          : '0 2px 12px rgba(0,0,0,0.3)',
      }}>
        <textarea
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          rows={10}
          style={styles.textarea}
          disabled={isLoading}
          aria-label="Job posting or recruiter email input"
        />
      </div>

      {/* Char count */}
      <div style={styles.charCount}>
        {value.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
      </div>

      {/* Banners */}
      {truncated && (
        <div role="alert" style={{ ...styles.banner, ...styles.warningBanner }} className="validation-banner">
          ⚠️ Input truncated to {MAX_LENGTH.toLocaleString()} characters.
        </div>
      )}
      {showShortWarning && (
        <div role="alert" style={{ ...styles.banner, ...styles.warningBanner }} className="validation-banner">
          💡 A bit more detail would help us give you a better analysis — the more info, the more accurate!
        </div>
      )}
      {error && (
        <div id="input-error" role="alert" style={{ ...styles.banner, ...styles.errorBannerInline }} className="validation-banner">
          {error}
        </div>
      )}

      {/* 4. Analyze button */}
      <button
        type="submit"
        disabled={isLoading}
        className="submit-btn"
        style={{
          ...styles.submitBtn,
          opacity: isLoading ? 0.65 : 1,
          cursor: isLoading ? 'not-allowed' : 'pointer',
        }}
      >
        {isLoading ? (
          <span style={styles.btnInner}>
            <span style={styles.spinner} className="spinner-border" />
            👻 Kiro is analyzing<span className="loading-dots" />
          </span>
        ) : (
          <span style={styles.btnInner}>
            🔍 Analyze Opportunity
          </span>
        )}
      </button>

      {/* Footer */}
      <div style={styles.footer}>
        <p style={styles.footerPrivacy}>
          🔒 Your input is processed securely using AI and is not stored. No account required.
        </p>
        <div style={styles.footerMeta}>
          <span>⚡ Powered by AWS Kiro AI</span>
          <span style={styles.footerDot}>·</span>
          <span>© 2026 Adonia Sequeira</span>
        </div>
      </div>
    </form>
  );
}

const styles: Record<string, React.CSSProperties> = {
  form: {
    padding: '2.5rem 2.5rem 1.5rem',
    fontFamily: font.family,
  },

  /* ── Hero ── */
  hero: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    position: 'relative' as const,
    paddingTop: '1rem',
  },
  glowRing: {
    position: 'absolute' as const,
    top: '0',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 220,
    height: 220,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(109,40,217,0.28) 0%, rgba(109,40,217,0.08) 50%, transparent 75%)',
    pointerEvents: 'none' as const,
    animation: 'ghostPulse 4s ease-in-out infinite',
    zIndex: 0,
  },
  shieldWrap: {
    position: 'relative' as const,
    zIndex: 1,
    display: 'inline-block',
    marginBottom: '0.5rem',
    filter: 'drop-shadow(0 0 18px rgba(139,92,246,0.7))',
  },
  shieldIcon: {
    fontSize: '3.5rem',
    display: 'block',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    marginBottom: '0.75rem',
    position: 'relative' as const,
    zIndex: 1,
  },
  logoText: {
    fontSize: '2.75rem',
    fontWeight: 900,
    color: colors.textPrimary,
    letterSpacing: '-0.04em',
    lineHeight: 1,
  },
  aiBadge: {
    fontSize: '0.7rem',
    fontWeight: 800,
    color: colors.purpleBright,
    background: 'rgba(124,58,237,0.2)',
    border: `1.5px solid rgba(139,92,246,0.5)`,
    borderRadius: radius.pill,
    padding: '0.2rem 0.55rem',
    letterSpacing: '0.1em',
    alignSelf: 'flex-start',
    marginTop: '0.5rem',
  },
  tagline: {
    color: colors.textSecondary,
    fontSize: '1.05rem',
    lineHeight: 1.65,
    maxWidth: 500,
    margin: '0 auto 1rem',
    position: 'relative' as const,
    zIndex: 1,
  },
  kiroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.45rem 1.1rem',
    background: 'rgba(109,40,217,0.15)',
    border: '1.5px solid rgba(139,92,246,0.5)',
    borderRadius: radius.pill,
    boxShadow: '0 0 16px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
    position: 'relative' as const,
    zIndex: 1,
  },
  kiroBolt: {
    fontSize: '0.9rem',
  },
  kiroText: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: colors.purpleBright,
    letterSpacing: '0.04em',
  },

  /* ── Demo chips ── */
  demoSection: {
    marginBottom: '0.75rem',
  },
  demoRowHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.55rem',
  },
  demoLabel: {
    fontSize: '0.7rem',
    fontWeight: 700,
    color: colors.textSecondary,
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
  },
  quickGuideBtn: {
    background: 'linear-gradient(135deg, rgba(109,40,217,0.25) 0%, rgba(139,92,246,0.15) 100%)',
    border: `1.5px solid rgba(139,92,246,0.55)`,
    borderRadius: radius.pill,
    color: colors.purpleBright,
    fontSize: '0.78rem',
    fontWeight: 700,
    padding: '0.4rem 1.1rem',
    cursor: 'pointer',
    fontFamily: font.family,
    letterSpacing: '0.04em',
    boxShadow: '0 0 12px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
    transition: 'box-shadow 0.2s, border-color 0.2s, background 0.2s',
  },
  scammedBtn: {
    background: 'linear-gradient(135deg, rgba(109,40,217,0.25) 0%, rgba(139,92,246,0.15) 100%)',
    border: `1.5px solid rgba(139,92,246,0.55)`,
    borderRadius: radius.pill,
    color: colors.purpleBright,
    fontSize: '0.78rem',
    fontWeight: 700,
    padding: '0.4rem 1.1rem',
    cursor: 'pointer',
    fontFamily: font.family,
    letterSpacing: '0.04em',
    boxShadow: '0 0 12px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
    transition: 'box-shadow 0.2s, border-color 0.2s, background 0.2s',
  },
  chipGroup: {
    display: 'flex',
    flexWrap: 'nowrap' as const,
    gap: '0.4rem',
    marginBottom: '0',
  },
  chip: {
    fontSize: '0.8rem',
    padding: '0.3rem 1rem',
    borderRadius: radius.pill,
    border: `1px solid ${colors.borderMedium}`,
    background: 'transparent',
    cursor: 'pointer',
    color: colors.purpleBright,
    fontWeight: 600,
    transition: 'all 0.18s',
    fontFamily: font.family,
    flexShrink: 0,
    whiteSpace: 'nowrap' as const,
  },

  /* ── Textarea ── */
  textareaWrapper: {
    borderRadius: radius.md,
    border: '1.5px solid',
    overflow: 'hidden',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },
  textarea: {
    width: '100%',
    padding: '1rem 1.1rem',
    background: colors.bgInput,
    border: 'none',
    outline: 'none',
    fontSize: '0.9rem',
    lineHeight: 1.75,
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
    fontFamily: font.family,
    color: colors.textPrimary,
    display: 'block',
  },
  charCount: {
    textAlign: 'right' as const,
    fontSize: '0.72rem',
    color: colors.textDim,
    marginTop: '0.35rem',
    marginBottom: '0.6rem',
  },

  /* ── Banners ── */
  banner: {
    padding: '0.85rem 1.2rem',
    borderRadius: radius.md,
    fontSize: '0.85rem',
    marginBottom: '0.75rem',
    lineHeight: 1.6,
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    transition: 'all 0.2s ease',
  },
  warningBanner: {
    background: 'linear-gradient(135deg, rgba(251,191,36,0.08) 0%, rgba(251,191,36,0.04) 100%)',
    border: `1.5px solid rgba(251,191,36,0.3)`,
    color: colors.textPrimary,
    backdropFilter: 'blur(8px)',
  },
  errorBannerInline: {
    background: 'linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(239,68,68,0.04) 100%)',
    border: `1.5px solid rgba(239,68,68,0.3)`,
    color: colors.textPrimary,
    backdropFilter: 'blur(8px)',
  },

  /* ── Submit button ── */
  submitBtn: {
    marginTop: '0.5rem',
    width: '100%',
    padding: '1rem',
    borderRadius: radius.md,
    border: 'none',
    background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 60%, #5b21b6 100%)',
    color: '#fff',
    fontSize: '1.05rem',
    fontWeight: 800,
    fontFamily: font.family,
    letterSpacing: '0.01em',
    boxShadow: '0 4px 28px rgba(109,40,217,0.5), 0 1px 0 rgba(255,255,255,0.1) inset',
    transition: 'opacity 0.2s, box-shadow 0.2s, filter 0.2s, transform 0.15s',
  },
  btnInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.55rem',
  },
  spinner: {
    display: 'inline-block',
    width: 16,
    height: 16,
    border: '2.5px solid rgba(255,255,255,0.25)',
    borderTopColor: '#fff',
    borderRadius: '50%',
  },

  /* ── Footer ── */
  footer: {
    marginTop: '2rem',
    paddingTop: '1.25rem',
    borderTop: `1px solid ${colors.borderSubtle}`,
    textAlign: 'center' as const,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  footerPrivacy: {
    fontSize: '0.78rem',
    color: colors.textSecondary,
    lineHeight: 1.6,
    margin: 0,
  },
  footerMeta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap' as const,
    gap: '0.4rem',
    fontSize: '0.72rem',
    color: colors.purpleBright,
    fontWeight: 600,
    letterSpacing: '0.02em',
    lineHeight: 1.6,
  },
  footerDot: {
    opacity: 0.4,
  },
};
