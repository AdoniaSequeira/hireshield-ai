import React, { useEffect } from 'react';
import { colors, radius, font } from '../theme';

interface Props {
  onClose: () => void;
}

const STEPS = [
  { icon: '🛑', text: 'Stop communication immediately — do not share any more personal information.' },
  { icon: '📢', text: 'Report the scam to the FTC (reportfraud.ftc.gov) or the job platform where you found it.' },
  { icon: '🏦', text: 'Monitor your bank accounts and financial activity for unusual transactions.' },
  { icon: '🔑', text: 'Change passwords if any credentials were shared, especially email or banking.' },
  { icon: '🧾', text: 'Keep records — screenshots, emails, and messages may help with any report.' },
];

export default function AlreadyScammedModal({ onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div style={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="If you've been scammed">
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={styles.closeBtn} aria-label="Close">✕</button>

        <div style={styles.header}>
          <span style={styles.headerIcon}>🆘</span>
          <h2 style={styles.title}>If You've Been Scammed — What to Do</h2>
        </div>

        <ol style={styles.stepList}>
          {STEPS.map((step, i) => (
            <li key={i} style={styles.stepItem}>
              <span style={styles.stepIcon}>{step.icon}</span>
              <span style={styles.stepText}>{step.text}</span>
            </li>
          ))}
        </ol>

        <p style={styles.closing}>
          You're not alone — scams are increasingly common. HireShield helps prevent future ones.
        </p>

        <button onClick={onClose} style={styles.doneBtn}>Got it</button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: 'fixed' as const,
    inset: 0,
    background: 'rgba(0,0,0,0.7)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '1rem',
    animation: 'fadeIn 0.2s ease both',
  },
  modal: {
    background: '#13131f',
    border: '1.5px solid rgba(139,92,246,0.25)',
    borderRadius: radius.lg,
    padding: '2rem',
    maxWidth: 480,
    width: '100%',
    boxShadow: '0 8px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(139,92,246,0.1)',
    position: 'relative' as const,
    animation: 'fadeInUp 0.25s ease both',
    fontFamily: font.family,
  },
  closeBtn: {
    position: 'absolute' as const,
    top: '1rem',
    right: '1rem',
    background: 'none',
    border: 'none',
    color: colors.textDim,
    fontSize: '1rem',
    cursor: 'pointer',
    padding: '0.25rem 0.4rem',
    borderRadius: radius.sm,
    fontFamily: font.family,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    marginBottom: '1.5rem',
  },
  headerIcon: {
    fontSize: '1.5rem',
  },
  title: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: colors.textPrimary,
    margin: 0,
    lineHeight: 1.3,
  },
  stepList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.85rem',
    marginBottom: '1.5rem',
  },
  stepItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
  },
  stepIcon: {
    fontSize: '1.1rem',
    flexShrink: 0,
    marginTop: '0.05rem',
  },
  stepText: {
    fontSize: '0.875rem',
    color: colors.textSecondary,
    lineHeight: 1.6,
  },
  closing: {
    fontSize: '0.8rem',
    color: colors.textDim,
    fontStyle: 'italic',
    textAlign: 'center' as const,
    marginBottom: '1.5rem',
    lineHeight: 1.6,
    borderTop: `1px solid ${colors.borderSubtle}`,
    paddingTop: '1rem',
  },
  doneBtn: {
    width: '100%',
    padding: '0.7rem',
    borderRadius: radius.md,
    border: `1.5px solid rgba(139,92,246,0.35)`,
    background: 'rgba(109,40,217,0.15)',
    color: colors.purpleBright,
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: font.family,
    transition: 'background 0.15s, border-color 0.15s',
  },
};
