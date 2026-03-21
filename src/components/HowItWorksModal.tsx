import React, { useEffect } from 'react';
import { colors, radius, font } from '../theme';

interface HowItWorksModalProps {
  onClose: () => void;
}

const STEPS = [
  {
    n: '1',
    text: 'Paste a job posting, recruiter email, or suspicious link into the input area.',
  },
  {
    n: '2',
    text: 'HireShield checks for scam patterns, recruiter trustworthiness, link safety, ghost job indicators, and company credibility.',
  },
  {
    n: '3',
    text: 'AI analyzes the opportunity and generates an Opportunity Credibility Score from 0–100.',
  },
  {
    n: '4',
    text: 'Review the detailed analysis, risk indicators, and a personalized checklist of things to verify before applying.',
  },
];

export default function HowItWorksModal({ onClose }: HowItWorksModalProps) {
  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div style={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-label="How HireShield Works">
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.titleRow}>
            <span style={styles.titleIcon}>🛡️</span>
            <span style={styles.title}>Quick Guide</span>
          </div>
          <button type="button" onClick={onClose} style={styles.closeBtn} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Steps */}
        <ol style={styles.stepList}>
          {STEPS.map((step) => (
            <li key={step.n} style={styles.stepItem}>
              <span style={styles.stepNumber}>{step.n}</span>
              <span style={styles.stepText}>{step.text}</span>
            </li>
          ))}
        </ol>

        {/* Divider */}
        <div style={styles.divider} />

        {/* Note */}
        <div style={styles.note}>
          <span style={styles.noteIcon}>ℹ️</span>
          <span style={styles.noteText}>
            HireShield combines automated pattern detection with advanced AI analysis. 
            Your data is processed securely and never stored.
          </span>
        </div>

        {/* Footer CTA */}
        <button type="button" onClick={onClose} style={styles.gotItBtn}>
          Got it
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed' as const,
    inset: 0,
    background: 'rgba(0,0,0,0.65)',
    backdropFilter: 'blur(4px)',
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
  },
  modal: {
    width: '100%',
    maxWidth: 480,
    background: 'rgba(16,14,28,0.97)',
    border: '1.5px solid rgba(109,40,217,0.35)',
    borderRadius: radius.xl,
    boxShadow: '0 0 60px rgba(109,40,217,0.2), 0 20px 60px rgba(0,0,0,0.7)',
    padding: '1.75rem',
    fontFamily: font.family,
    animation: 'fadeInUp 0.25s ease both',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1.5rem',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  titleIcon: {
    fontSize: '1.25rem',
    filter: 'drop-shadow(0 0 6px rgba(139,92,246,0.6))',
  },
  title: {
    fontSize: '1.05rem',
    fontWeight: 800,
    color: colors.textPrimary,
    letterSpacing: '-0.02em',
  },
  closeBtn: {
    background: 'rgba(255,255,255,0.05)',
    border: `1px solid ${colors.borderMedium}`,
    borderRadius: radius.sm,
    color: colors.textMuted,
    fontSize: '0.8rem',
    width: 28,
    height: 28,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: font.family,
    transition: 'background 0.15s, color 0.15s',
    flexShrink: 0,
  },
  stepList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  stepItem: {
    display: 'flex',
    gap: '0.875rem',
    alignItems: 'flex-start',
  },
  stepNumber: {
    flexShrink: 0,
    width: 26,
    height: 26,
    borderRadius: '50%',
    background: 'rgba(109,40,217,0.2)',
    border: '1.5px solid rgba(139,92,246,0.4)',
    color: colors.purpleBright,
    fontSize: '0.75rem',
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '0.05rem',
  },
  stepText: {
    fontSize: '0.875rem',
    color: colors.textSecondary,
    lineHeight: 1.65,
  },
  divider: {
    height: 1,
    background: colors.borderSubtle,
    margin: '1.25rem 0',
  },
  note: {
    display: 'flex',
    gap: '0.6rem',
    alignItems: 'flex-start',
    padding: '0.75rem 1rem',
    background: 'rgba(109,40,217,0.07)',
    border: `1px solid rgba(109,40,217,0.2)`,
    borderRadius: radius.md,
    marginBottom: '1.25rem',
  },
  noteIcon: {
    fontSize: '0.875rem',
    flexShrink: 0,
    marginTop: '0.05rem',
  },
  noteText: {
    fontSize: '0.8rem',
    color: colors.textSecondary,
    lineHeight: 1.6,
  },
  gotItBtn: {
    width: '100%',
    padding: '0.65rem',
    borderRadius: radius.md,
    border: `1.5px solid rgba(139,92,246,0.4)`,
    background: 'rgba(109,40,217,0.12)',
    color: colors.purpleBright,
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: font.family,
    transition: 'background 0.15s',
  },
};
