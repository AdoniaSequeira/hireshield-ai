import React, { useState } from 'react';
import type { ModuleResult } from '../types';
import { colors, radius, font } from '../theme';

interface ModuleCardProps {
  module: ModuleResult;
}

const MODULE_META: Record<ModuleResult['moduleId'], { label: string; icon: string }> = {
  scam_analyzer:               { label: 'Scam Pattern Analyzer',   icon: '🚨' },
  ghost_job_analyzer:          { label: 'Ghost Job Analyzer',       icon: '👻' },
  recruiter_trust_analyzer:    { label: 'Recruiter Trust Analyzer', icon: '🕵️' },
  link_safety_analyzer:        { label: 'Link Safety Analyzer',     icon: '🔗' },
  company_credibility_analyzer:{ label: 'Company Presence & Credibility', icon: '🏢' },
};

const STATUS_THEME = {
  clean:        { color: colors.lowRiskText,    bg: 'rgba(52,211,153,0.08)',  border: 'rgba(52,211,153,0.2)',  label: 'Clean' },
  flagged:      { color: colors.highRiskText,   bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.2)',   label: 'Flagged' },
  inconclusive: { color: colors.inconclusiveText, bg: 'rgba(156,163,175,0.06)', border: 'rgba(156,163,175,0.15)', label: 'Inconclusive' },
};

const SEVERITY_THEME = {
  high:   { color: colors.severityHigh,   bg: 'rgba(248,113,113,0.1)',  border: 'rgba(248,113,113,0.3)' },
  medium: { color: colors.severityMedium, bg: 'rgba(251,191,36,0.1)',   border: 'rgba(251,191,36,0.3)' },
  low:    { color: colors.severityLow,    bg: 'rgba(52,211,153,0.1)',   border: 'rgba(52,211,153,0.3)' },
};

// ─── Ghost Job Education (shown inside ghost_job_analyzer card when flagged) ─

function GhostJobEducation() {
  return (
    <div style={ghostJobStyles.wrapper}>
      <div style={ghostJobStyles.header}>
        <span style={ghostJobStyles.icon}>💡</span>
        <span style={ghostJobStyles.title}>What are ghost jobs?</span>
      </div>
      <p style={ghostJobStyles.description}>
        Ghost jobs are real postings from real companies, but the company has no intention of actually hiring. 
        They're used to collect resumes, test the market, or make the company appear to be growing.
      </p>
      
      <div style={ghostJobStyles.section}>
        <div style={ghostJobStyles.sectionTitle}>Red flags to watch for:</div>
        <ul style={ghostJobStyles.list}>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>🚩</span>
            <span>Vague job description with generic buzzwords ("rockstar", "fast-paced", "exciting")</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>🚩</span>
            <span>No specific tech stack, tools, or systems mentioned</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>🚩</span>
            <span>Missing salary range or compensation details</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>🚩</span>
            <span>Overly broad experience range (e.g., "3-10 years")</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>🚩</span>
            <span>No team size, reporting structure, or hiring manager mentioned</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>🚩</span>
            <span>Generic company description ("leading tech company" without naming it)</span>
          </li>
        </ul>
      </div>
      
      <div style={ghostJobStyles.section}>
        <div style={ghostJobStyles.sectionTitle}>How to verify manually:</div>
        <ul style={ghostJobStyles.list}>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>•</span>
            <span>Check the company's official career page — is this job listed there?</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>•</span>
            <span>Search LinkedIn for people with this title at the company — is the team growing?</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>•</span>
            <span>Look for the hiring manager on LinkedIn — are they posting about hiring?</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>•</span>
            <span>Check Glassdoor reviews for mentions of "fake postings" or "interviews that go nowhere"</span>
          </li>
          <li style={ghostJobStyles.listItem}>
            <span style={ghostJobStyles.bullet}>•</span>
            <span>Apply and gauge response time — ghost jobs often have no response or auto-rejections</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

const ghostJobStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    marginTop: '0.75rem',
    marginBottom: '0.75rem',
    padding: '1rem',
    background: 'rgba(139,92,246,0.05)',
    border: '1px solid rgba(139,92,246,0.2)',
    borderRadius: 8,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
  },
  icon: {
    fontSize: '1rem',
  },
  title: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: colors.textPrimary,
  },
  description: {
    fontSize: '0.8rem',
    color: colors.textSecondary,
    lineHeight: 1.6,
    marginBottom: '0.75rem',
  },
  section: {
    marginTop: '0.75rem',
  },
  sectionTitle: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: colors.textPrimary,
    marginBottom: '0.5rem',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  listItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.5rem',
    fontSize: '0.8rem',
    color: colors.textSecondary,
    lineHeight: 1.5,
  },
  bullet: {
    color: colors.purpleBright,
    fontWeight: 700,
    flexShrink: 0,
  },
};

// ─── Company Presence Summary (shown inside company_credibility_analyzer card) ─

function CompanyPresenceSummary({ module }: { module: ModuleResult }) {
  // Derive presence indicators from signal labels and explanations (case-insensitive)
  const allSignalText = module.signals
    .flatMap((s) => [s.label, s.explanation])
    .join(' ')
    .toLowerCase();
  
  const inconclusiveText = (module.inconclusiveReason ?? '').toLowerCase();
  const allText = allSignalText + ' ' + inconclusiveText;

  const isInsufficient = module.status === 'inconclusive';

  let finalCompanyName: boolean;
  let finalDomain: boolean;
  let hasEmailSignal: boolean;
  let emailMatch: boolean;

  // For flagged modules, indicators should show FALSE (✗) when risk signals are present
  // Only show TRUE (✓) when module is clean
  if (module.status === 'flagged') {
    // Check for negative signals that indicate problems
    const hasCompanyIssue =
      allText.includes('no company') ||
      allText.includes('missing company') ||
      allText.includes('vague employer') ||
      allText.includes('unidentifiable') ||
      allText.includes('impersonat') ||
      allText.includes('fake') ||
      allText.includes('fraudulent') ||
      allText.includes('suspicious') ||
      allText.includes('mismatch') ||
      allText.includes('not official') ||
      allText.includes('unofficial');

    const hasDomainIssue =
      allText.includes('no website') ||
      allText.includes('missing website') ||
      allText.includes('no domain') ||
      allText.includes('missing domain') ||
      allText.includes('suspicious domain') ||
      allText.includes('suspicious url') ||
      allText.includes('suspicious link') ||
      allText.includes('fraudulent') ||
      allText.includes('fake domain') ||
      allText.includes('mismatch') ||
      allText.includes('not official') ||
      allText.includes('unofficial');

    const hasEmailIssue =
      allText.includes('email') &&
      (allText.includes('mismatch') ||
       allText.includes('not official') ||
       allText.includes('unofficial') ||
       allText.includes('suspicious') ||
       allText.includes('fake') ||
       allText.includes('fraudulent') ||
       allText.includes('does not match') ||
       allText.includes('not from'));

    // When flagged, show ✗ for any detected issues
    finalCompanyName = !hasCompanyIssue;
    finalDomain = !hasDomainIssue;
    hasEmailSignal = allText.includes('email');
    emailMatch = hasEmailSignal ? !hasEmailIssue : false;
  } else if (module.status === 'clean') {
    // When clean, show ✓ for all indicators
    finalCompanyName = true;
    finalDomain = true;
    hasEmailSignal = allText.includes('email');
    emailMatch = hasEmailSignal;
  } else {
    // Inconclusive - won't show indicators anyway
    finalCompanyName = false;
    finalDomain = false;
    hasEmailSignal = false;
    emailMatch = false;
  }

  const summaryMsg = isInsufficient
    ? 'Insufficient company information to make a determination.'
    : module.status === 'flagged'
    ? 'Limited company presence detected — proceed with caution.'
    : 'Company appears identifiable and consistent.';

  const summaryColor = isInsufficient
    ? colors.textMuted
    : module.status === 'flagged'
    ? colors.moderateText
    : colors.lowRiskText;

  const summaryBg = isInsufficient
    ? 'rgba(156,163,175,0.05)'
    : module.status === 'flagged'
    ? 'rgba(251,191,36,0.06)'
    : 'rgba(52,211,153,0.06)';

  const summaryBorder = isInsufficient
    ? 'rgba(156,163,175,0.15)'
    : module.status === 'flagged'
    ? 'rgba(251,191,36,0.2)'
    : 'rgba(52,211,153,0.2)';

  return (
    <div style={companyStyles.wrapper}>
      {/* Description */}
      <p style={companyStyles.description}>
        We analyzed whether the company behind this opportunity appears identifiable and consistent.
      </p>

      {/* Summary verdict */}
      <div style={{ ...companyStyles.summaryBanner, background: summaryBg, borderColor: summaryBorder, color: summaryColor }}>
        {isInsufficient ? '⚠️' : module.status === 'flagged' ? '⚠️' : '✅'} {summaryMsg}
      </div>

      {/* Presence indicators */}
      {!isInsufficient && (
        <div style={companyStyles.indicators}>
          <PresenceIndicator label="Company name detected" value={finalCompanyName} />
          <PresenceIndicator label="Website / domain present" value={finalDomain} />
          <PresenceIndicator label="Email domain matches company" value={emailMatch} neutral={!hasEmailSignal} />
        </div>
      )}
    </div>
  );
}

function PresenceIndicator({ label, value, neutral }: { label: string; value: boolean; neutral?: boolean }) {
  const icon = neutral ? '—' : value ? '✓' : '✗';
  const color = neutral ? colors.textDim : value ? colors.lowRiskText : colors.highRiskText;
  const bg = neutral ? 'rgba(156,163,175,0.06)' : value ? 'rgba(52,211,153,0.08)' : 'rgba(239,68,68,0.08)';
  const border = neutral ? 'rgba(156,163,175,0.15)' : value ? 'rgba(52,211,153,0.2)' : 'rgba(239,68,68,0.2)';

  return (
    <div style={{ ...companyStyles.indicator, background: bg, borderColor: border }}>
      <span style={{ ...companyStyles.indicatorIcon, color }}>{icon}</span>
      <span style={companyStyles.indicatorLabel}>{label}</span>
    </div>
  );
}

const companyStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    marginTop: '0.75rem',
    marginBottom: '0.5rem',
  },
  description: {
    fontSize: '0.8rem',
    color: colors.textSecondary,
    lineHeight: 1.6,
    marginBottom: '0.75rem',
  },
  summaryBanner: {
    padding: '0.6rem 0.9rem',
    borderRadius: 8,
    border: '1px solid',
    fontSize: '0.825rem',
    fontWeight: 600,
    marginBottom: '0.75rem',
    lineHeight: 1.5,
  },
  indicators: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.4rem',
    marginBottom: '0.5rem',
  },
  indicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    padding: '0.45rem 0.75rem',
    borderRadius: 6,
    border: '1px solid',
  },
  indicatorIcon: {
    fontSize: '0.85rem',
    fontWeight: 800,
    width: 16,
    textAlign: 'center' as const,
    flexShrink: 0,
  },
  indicatorLabel: {
    fontSize: '0.8rem',
    color: colors.textSecondary,
  },
};

export default function ModuleCard({ module }: ModuleCardProps) {
  const [expanded, setExpanded] = useState(module.status === 'flagged');
  const meta = MODULE_META[module.moduleId];
  const statusTheme = STATUS_THEME[module.status];

  return (
    <div style={{
      ...styles.card,
      borderColor: expanded ? colors.borderMedium : colors.borderSubtle,
    }}
      className="module-card"
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        style={styles.header}
        aria-expanded={expanded}
      >
        <span style={styles.moduleIcon}>{meta.icon}</span>
        <span style={styles.moduleName}>{meta.label}</span>

        <span style={{
          ...styles.statusPill,
          color: statusTheme.color,
          background: statusTheme.bg,
          border: `1px solid ${statusTheme.border}`,
        }}>
          {statusTheme.label}
        </span>

        {module.moduleScore !== null && (
          <span style={styles.moduleScore}>{Math.round(module.moduleScore)}</span>
        )}
        <span style={styles.chevron}>{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div style={styles.body}>
          {/* Company module: summary line + presence indicators */}
          {module.moduleId === 'company_credibility_analyzer' && (
            <CompanyPresenceSummary module={module} />
          )}

          {/* Ghost job module: education section */}
          {module.moduleId === 'ghost_job_analyzer' && module.status === 'flagged' && (
            <GhostJobEducation />
          )}

          {module.status === 'inconclusive' && module.inconclusiveReason && (
            <div style={styles.inconclusiveBox}>
              <span style={styles.inconclusiveIcon}>ℹ️</span>
              <span style={styles.inconclusiveText}>{module.inconclusiveReason}</span>
            </div>
          )}

          {module.signals.length > 0 ? (
            <ul style={styles.signalList}>
              {module.signals.map((signal) => {
                const sev = SEVERITY_THEME[signal.severity];
                // Only show severity badge for flagged modules (risk signals)
                // Clean modules shouldn't show severity on positive confirmations
                const showSeverity = module.status === 'flagged';
                
                return (
                  <li key={signal.id} style={styles.signalItem}>
                    {showSeverity && (
                      <span style={{
                        ...styles.severityBadge,
                        color: sev.color,
                        background: sev.bg,
                        border: `1px solid ${sev.border}`,
                      }}>
                        {signal.severity.toUpperCase()}
                      </span>
                    )}
                    <div style={styles.signalContent}>
                      <div style={styles.signalLabel}>{signal.label}</div>
                      <div style={styles.signalExplanation}>{signal.explanation}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : module.status === 'clean' ? (
            <p style={styles.cleanMsg}>✓ No suspicious signals detected.</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: colors.bgCard,
    border: '1px solid',
    borderRadius: radius.md,
    marginBottom: '0.65rem',
    overflow: 'hidden',
    transition: 'border-color 0.2s, background 0.2s, box-shadow 0.2s',
    fontFamily: font.family,
    boxShadow: '0 2px 12px rgba(0,0,0,0.35)',
  },
  header: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    padding: '0.85rem 1rem',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: '0.9rem',
    fontFamily: font.family,
  },
  moduleIcon: {
    fontSize: '1rem',
    flexShrink: 0,
  },
  moduleName: {
    flex: 1,
    fontWeight: 600,
    color: colors.textPrimary,
    fontSize: '0.875rem',
  },
  statusPill: {
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '0.2rem 0.55rem',
    borderRadius: radius.pill,
    letterSpacing: '0.04em',
    textTransform: 'uppercase' as const,
    flexShrink: 0,
  },
  moduleScore: {
    fontSize: '0.8rem',
    color: colors.textMuted,
    fontWeight: 600,
    flexShrink: 0,
  },
  chevron: {
    fontSize: '0.6rem',
    color: colors.textDim,
    flexShrink: 0,
  },
  body: {
    padding: '0 1rem 0.85rem',
    borderTop: `1px solid ${colors.borderSubtle}`,
  },
  inconclusiveBox: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'flex-start',
    padding: '0.6rem 0.75rem',
    background: 'rgba(156,163,175,0.05)',
    borderRadius: radius.sm,
    marginTop: '0.6rem',
    marginBottom: '0.25rem',
  },
  inconclusiveIcon: {
    flexShrink: 0,
    fontSize: '0.875rem',
  },
  inconclusiveText: {
    fontSize: '0.825rem',
    color: colors.textSecondary,
    lineHeight: 1.5,
  },
  signalList: {
    listStyle: 'none',
    padding: 0,
    margin: '0.6rem 0 0',
  },
  signalItem: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'flex-start',
    padding: '0.6rem 0',
    borderBottom: `1px solid ${colors.borderSubtle}`,
  },
  severityBadge: {
    fontSize: '0.6rem',
    fontWeight: 800,
    padding: '0.2rem 0.45rem',
    borderRadius: radius.sm,
    flexShrink: 0,
    marginTop: '0.15rem',
    letterSpacing: '0.05em',
  },
  signalContent: {
    flex: 1,
  },
  signalLabel: {
    fontWeight: 600,
    fontSize: '0.85rem',
    color: colors.textPrimary,
    marginBottom: '0.2rem',
  },
  signalExplanation: {
    fontSize: '0.8rem',
    color: colors.textSecondary,
    lineHeight: 1.55,
  },
  cleanMsg: {
    fontSize: '0.825rem',
    color: colors.lowRiskText,
    margin: '0.6rem 0 0',
    opacity: 0.8,
  },
};
