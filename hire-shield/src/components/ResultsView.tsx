import React, { useState } from 'react';
import type { AnalysisResult } from '../types';
import ScoreBadge from './ScoreBadge';
import ModuleCard from './ModuleCard';
import Checklist from './Checklist';
import FeedbackForm from './FeedbackForm';
import ErrorCard from './ErrorCard';
import { colors, radius, font } from '../theme';

interface ResultsViewProps {
  result: AnalysisResult;
  onReset: () => void;
  error?: string;
}

export default function ResultsView({ result, onReset, error }: ResultsViewProps) {
  const isAllInconclusive = result.riskLabel === 'Inconclusive';
  const isHighRisk = result.riskLabel === 'High Risk';
  const [showSafetySteps, setShowSafetySteps] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Detect payment/training scam by checking signal labels
  const allSignalText = result.modules
    .flatMap((m) => m.signals.map((s) => s.label.toLowerCase()))
    .join(' ');
  const isPaymentScam =
    allSignalText.includes('payment') ||
    allSignalText.includes('fee') ||
    allSignalText.includes('training') ||
    allSignalText.includes('upfront') ||
    allSignalText.includes('money');

  function copyResultsAsText() {
    const text = formatResultsAsText(result);
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }).catch(() => {
      alert('Failed to copy to clipboard');
    });
  }

  function formatResultsAsText(result: AnalysisResult): string {
    let text = '🛡️ HireShield Analysis Results\n';
    text += '═'.repeat(50) + '\n\n';
    
    text += `📊 Opportunity Credibility Score: ${result.score ?? 'N/A'}/100\n`;
    text += `🏷️  Risk Level: ${result.riskLabel}\n`;
    text += `🎯 Reliability: ${result.confidenceLevel.toUpperCase()}\n\n`;
    
    if (result.topReasons.length > 0) {
      text += '🔍 Key Findings:\n';
      result.topReasons.forEach((reason, i) => {
        text += `  ${i + 1}. ${reason}\n`;
      });
      text += '\n';
    }
    
    text += '📋 Module Analysis:\n';
    text += '─'.repeat(50) + '\n';
    result.modules.forEach((module) => {
      const moduleNames: Record<string, string> = {
        scam_analyzer: 'Scam Detection',
        ghost_job_analyzer: 'Ghost Job Detection',
        recruiter_trust_analyzer: 'Recruiter Trust',
        link_safety_analyzer: 'Link Safety',
        company_credibility_analyzer: 'Company Credibility',
      };
      
      text += `\n${moduleNames[module.moduleId] || module.moduleId}\n`;
      text += `Status: ${module.status.toUpperCase()}`;
      if (module.moduleScore !== null) {
        text += ` (Score: ${module.moduleScore}/100)`;
      }
      text += `\n`;
      
      if (module.signals.length > 0) {
        text += 'Signals:\n';
        module.signals.forEach((signal) => {
          text += `  • [${signal.severity.toUpperCase()}] ${signal.label}\n`;
          text += `    ${signal.explanation}\n`;
        });
      }
      
      if (module.inconclusiveReason) {
        text += `Reason: ${module.inconclusiveReason}\n`;
      }
    });
    
    if (result.checklist.length > 0) {
      text += '\n' + '─'.repeat(50) + '\n';
      text += '\n✅ Before You Apply Checklist:\n';
      result.checklist.forEach((item, i) => {
        text += `  ${i + 1}. ${item.action}\n`;
      });
    }
    
    text += '\n' + '═'.repeat(50) + '\n';
    text += '⚡ Powered by HireShield AI\n';
    text += '🔒 Analysis performed securely - no data stored\n';
    
    return text;
  }

  return (
    <div style={styles.container} className="results-fadein">
      {/* Nav bar */}
      <div style={styles.navbar}>
        <div style={styles.navBrand}>
          <span>🛡️</span>
          <span style={styles.navTitle}>HireShield</span>
          <span style={styles.navBadge}>AI</span>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          <button 
            type="button" 
            onClick={copyResultsAsText} 
            style={styles.copyBtn} 
            className="copy-btn"
            title="Copy results as text"
          >
            {copySuccess ? '✓ Copied!' : '📋 Copy Results'}
          </button>
          <button type="button" onClick={onReset} style={styles.resetBtn} className="reset-btn">
            ← New Analysis
          </button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Error banner */}
        {error && (
          <div style={{ marginBottom: '1.5rem' }}>
            <ErrorCard message={error} onRetry={onReset} />
          </div>
        )}

        {/* Score hero */}
        <div style={styles.scoreSection}>
          <ScoreBadge score={result.score} riskLabel={result.riskLabel} reliabilityLevel={result.confidenceLevel} />
        </div>

        {/* Consistency note: flagged critical module overriding a diluted score */}
        {result.riskLabel === 'High Risk' &&
          result.modules.some((m) => m.status === 'flagged' && m.moduleScore !== null && m.moduleScore < 40) && (
          <div style={styles.consistencyNote}>
            ⚠️ One or more critical modules were strongly flagged — the overall score reflects this regardless of other clean results.
          </div>
        )}

        {/* High-risk safety section */}
        {isHighRisk && (
          <div style={styles.highRiskCard}>
            <div style={styles.highRiskHeader}>
              <div>
                <div style={styles.highRiskTitle}>🚨 High Risk Detected</div>
                <div style={styles.highRiskSubtitle}>
                  {result.confidenceLevel === 'high'
                    ? 'This opportunity shows strong risk signals — proceed with caution.'
                    : 'This opportunity shows potential risk signals — exercise caution and verify details.'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSafetySteps(v => !v)}
                style={styles.highRiskToggle}
              >
                {showSafetySteps ? 'Hide steps ▲' : 'View recommended next steps ▼'}
              </button>
            </div>
            {showSafetySteps && (
              <div style={styles.highRiskSteps}>
                {isPaymentScam && result.confidenceLevel === 'high' ? (
                  // Payment/training scam detected → payment-specific steps
                  <>
                    {[
                      { icon: '🚫', text: 'Do NOT pay any upfront fees for training, equipment, certifications, or background checks.' },
                      { icon: '💰', text: 'If you already paid, request a refund immediately and dispute the charges with your bank or credit card company.' },
                      { icon: '📢', text: 'Report the scam to the FTC (reportfraud.ftc.gov) and the job platform where you found it.' },
                      { icon: '✅', text: 'Legitimate employers provide free training and never ask for upfront payment.' },
                      { icon: '🧾', text: 'Keep all payment records, receipts, and communications as evidence.' },
                    ].map((step, i) => (
                      <div key={i} style={styles.highRiskStep}>
                        <span style={styles.highRiskStepIcon}>{step.icon}</span>
                        <span style={styles.highRiskStepText}>{step.text}</span>
                      </div>
                    ))}
                    <p style={styles.highRiskClosing}>
                      Stay safe — HireShield helps you catch these early.
                    </p>
                  </>
                ) : result.confidenceLevel === 'high' ? (
                  // High confidence = confirmed scam signals → strong action steps
                  <>
                    {[
                      { icon: '🛑', text: 'Stop communication immediately — do not share any more personal information.' },
                      { icon: '📢', text: 'Report the scam to the FTC (reportfraud.ftc.gov) or the job platform where you found it.' },
                      { icon: '🏦', text: 'Monitor your bank accounts and financial activity for unusual transactions.' },
                      { icon: '🔑', text: 'Change passwords if any credentials were shared, especially email or banking.' },
                      { icon: '🧾', text: 'Keep records — screenshots, emails, and messages may help with any report.' },
                    ].map((step, i) => (
                      <div key={i} style={styles.highRiskStep}>
                        <span style={styles.highRiskStepIcon}>{step.icon}</span>
                        <span style={styles.highRiskStepText}>{step.text}</span>
                      </div>
                    ))}
                    <p style={styles.highRiskClosing}>
                      Stay safe — HireShield helps you catch these early.
                    </p>
                  </>
                ) : (
                  // Medium/low confidence = suspicious but not confirmed → cautious steps
                  <>
                    {[
                      { icon: '⚠️', text: 'Do not share personal information, ID documents, or payment details until you verify the opportunity.' },
                      { icon: '🔍', text: 'Research the company independently — check their official website, LinkedIn page, and reviews.' },
                      { icon: '📧', text: 'Verify the recruiter\'s identity by contacting the company directly through their official channels.' },
                      { icon: '🚩', text: 'Be cautious of vague job descriptions, missing company details, or requests for upfront payment.' },
                      { icon: '💬', text: 'Ask specific questions about the role, team, and company to gauge legitimacy.' },
                    ].map((step, i) => (
                      <div key={i} style={styles.highRiskStep}>
                        <span style={styles.highRiskStepIcon}>{step.icon}</span>
                        <span style={styles.highRiskStepText}>{step.text}</span>
                      </div>
                    ))}
                    <p style={styles.highRiskClosing}>
                      Trust your instincts — if something feels off, it probably is.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* All-inconclusive guidance */}
        {isAllInconclusive && (
          <div style={styles.inconclusiveBox}>
            <div style={styles.inconclusiveTitle}>⚠️ Insufficient information for a determination</div>
            <p style={styles.inconclusiveBody}>To improve the analysis, try providing:</p>
            <ul style={styles.inconclusiveList}>
              <li>The full job posting including company name and role details</li>
              <li>The complete recruiter email with sender address</li>
              <li>Any URLs mentioned in the posting or email</li>
            </ul>
          </div>
        )}

        {/* Module results */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>Module Analysis</span>
            <span style={styles.sectionCount}>{result.modules.length} modules</span>
          </div>
          {result.modules.map((module) => (
            <ModuleCard key={module.moduleId} module={module} />
          ))}
        </div>

        {/* Checklist */}
        {result.checklist.length > 0 && (
          <Checklist items={result.checklist} topReasons={result.topReasons} />
        )}

        {/* Feedback */}
        <FeedbackForm />

        {/* Secondary CTA */}
        <div style={styles.secondaryCta}>
          <button type="button" onClick={onReset} style={styles.secondaryCtaBtn} className="reset-btn">
            ← Analyze Another Opportunity
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: `radial-gradient(ellipse at 50% 0%, #130a2e 0%, #07070f 55%, #07070f 100%)`,
    fontFamily: font.family,
  },
  navbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1rem 2rem',
    borderBottom: `1px solid ${colors.borderMedium}`,
    background: 'rgba(13,13,25,0.85)',
    backdropFilter: 'blur(12px)',
    position: 'sticky' as const,
    top: 0,
    zIndex: 10,
  },
  navBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '1.1rem',
  },
  navTitle: {
    fontWeight: 800,
    color: colors.textPrimary,
    letterSpacing: '-0.02em',
  },
  navBadge: {
    fontSize: '0.6rem',
    fontWeight: 700,
    color: colors.purpleLight,
    background: 'rgba(124,58,237,0.15)',
    border: `1px solid ${colors.borderPurple}`,
    borderRadius: radius.pill,
    padding: '0.15rem 0.45rem',
    letterSpacing: '0.08em',
  },
  resetBtn: {
    background: 'rgba(124,58,237,0.1)',
    border: `1.5px solid rgba(139,92,246,0.4)`,
    borderRadius: radius.md,
    padding: '0.45rem 1.1rem',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: colors.purpleLight,
    fontFamily: font.family,
    transition: 'background 0.2s, border-color 0.2s, color 0.2s',
  },
  copyBtn: {
    background: 'rgba(124,58,237,0.1)',
    border: `1.5px solid rgba(139,92,246,0.4)`,
    borderRadius: radius.md,
    padding: '0.45rem 1.1rem',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: colors.purpleLight,
    fontFamily: font.family,
    transition: 'background 0.2s, border-color 0.2s, color 0.2s',
  },
  content: {
    maxWidth: 720,
    margin: '0 auto',
    padding: '2rem 1.5rem 4rem',
  },
  scoreSection: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '2.5rem',
    paddingTop: '0.5rem',
  },
  inconclusiveBox: {
    padding: '1.25rem 1.5rem',
    background: colors.warningBg,
    border: `1px solid ${colors.warningBorder}`,
    borderRadius: radius.lg,
    marginBottom: '1.5rem',
  },
  inconclusiveTitle: {
    fontWeight: 700,
    color: colors.warningText,
    marginBottom: '0.5rem',
    fontSize: '0.9rem',
  },
  inconclusiveBody: {
    color: colors.textSecondary,
    fontSize: '0.85rem',
    margin: '0 0 0.4rem',
  },
  inconclusiveList: {
    color: colors.textSecondary,
    fontSize: '0.85rem',
    paddingLeft: '1.25rem',
    margin: 0,
    lineHeight: 1.7,
  },
  section: {
    marginBottom: '0.5rem',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
  },
  sectionTitle: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: colors.textMuted,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
  },
  sectionCount: {
    fontSize: '0.75rem',
    color: colors.textDim,
  },
  consistencyNote: {
    fontSize: '0.8rem',
    color: colors.warningText,
    background: colors.warningBg,
    border: `1px solid ${colors.warningBorder}`,
    borderRadius: radius.md,
    padding: '0.65rem 1rem',
    marginBottom: '1.25rem',
    lineHeight: 1.55,
  },
  secondaryCta: {
    marginTop: '2rem',
    display: 'flex',
    justifyContent: 'center',
  },
  secondaryCtaBtn: {
    padding: '0.65rem 1.75rem',
    borderRadius: radius.md,
    border: `1.5px solid rgba(139,92,246,0.35)`,
    background: 'rgba(124,58,237,0.08)',
    color: colors.purpleLight,
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: font.family,
    transition: 'background 0.2s, border-color 0.2s',
  },

  /* ── High-risk safety card ── */
  highRiskCard: {
    background: 'rgba(109,40,217,0.08)',
    border: `1.5px solid rgba(139,92,246,0.35)`,
    borderRadius: radius.lg,
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem',
  },
  highRiskHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '1rem',
    flexWrap: 'wrap' as const,
  },
  highRiskTitle: {
    fontSize: '1rem',
    fontWeight: 800,
    color: colors.textPrimary,
    marginBottom: '0.25rem',
  },
  highRiskSubtitle: {
    fontSize: '0.82rem',
    color: colors.textSecondary,
    lineHeight: 1.5,
  },
  highRiskToggle: {
    background: 'rgba(109,40,217,0.15)',
    border: `1px solid rgba(139,92,246,0.4)`,
    borderRadius: radius.pill,
    color: colors.purpleBright,
    fontSize: '0.72rem',
    fontWeight: 700,
    padding: '0.3rem 0.85rem',
    cursor: 'pointer',
    fontFamily: font.family,
    whiteSpace: 'nowrap' as const,
    flexShrink: 0,
    transition: 'background 0.15s',
  },
  highRiskSteps: {
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: `1px solid rgba(139,92,246,0.2)`,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.75rem',
  },
  highRiskStep: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.65rem',
  },
  highRiskStepIcon: {
    fontSize: '1rem',
    flexShrink: 0,
    marginTop: '0.05rem',
  },
  highRiskStepText: {
    fontSize: '0.85rem',
    color: colors.textSecondary,
    lineHeight: 1.6,
  },
  highRiskClosing: {
    fontSize: '0.78rem',
    color: colors.textDim,
    fontStyle: 'italic',
    marginTop: '0.5rem',
    lineHeight: 1.6,
  },
};
