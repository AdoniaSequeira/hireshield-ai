import React from 'react';
import type { AnalysisResult } from '../types';
import { colors, radius, font } from '../theme';

interface ScoreBadgeProps {
  score: number | null;
  riskLabel: AnalysisResult['riskLabel'];
  reliabilityLevel: AnalysisResult['confidenceLevel'];
}

const RISK_THEME = {
  'High Risk': {
    bg: 'linear-gradient(160deg, #2a0a0a 0%, #1a0808 100%)',
    border: '#991b1b',
    text: '#fca5a5',
    glow: 'rgba(239,68,68,0.35)',
    outerGlow: 'rgba(239,68,68,0.15)',
    icon: '🔴',
  },
  'Moderate Risk': {
    bg: 'linear-gradient(160deg, #1e1200 0%, #150f00 100%)',
    border: '#92400e',
    text: '#fcd34d',
    glow: 'rgba(251,191,36,0.3)',
    outerGlow: 'rgba(251,191,36,0.1)',
    icon: '🟡',
  },
  'Low Risk': {
    bg: 'linear-gradient(160deg, #071f12 0%, #051510 100%)',
    border: '#166534',
    text: '#6ee7b7',
    glow: 'rgba(52,211,153,0.3)',
    outerGlow: 'rgba(52,211,153,0.1)',
    icon: '🟢',
  },
  'Inconclusive': {
    bg: 'linear-gradient(160deg, #111120 0%, #0e0e1a 100%)',
    border: '#2e2e48',
    text: '#9ca3af',
    glow: 'rgba(156,163,175,0.15)',
    outerGlow: 'rgba(156,163,175,0.05)',
    icon: '⚪',
  },
};

const RELIABILITY_LABEL = {
  high:   { label: "We're very sure about this",   dot: colors.lowRiskText },
  medium: { label: "We're fairly sure about this", dot: colors.moderateText },
  low:    { label: "We're not very sure about this", dot: colors.textMuted },
};

export default function ScoreBadge({ score, riskLabel, reliabilityLevel }: ScoreBadgeProps) {
  const theme = RISK_THEME[riskLabel];
  const reliability = RELIABILITY_LABEL[reliabilityLevel];

  return (
    <div style={{
      ...styles.outer,
      boxShadow: `0 0 80px ${theme.outerGlow}`,
    }}>
      <div style={{
        ...styles.container,
        background: theme.bg,
        borderColor: theme.border,
        boxShadow: `0 0 40px ${theme.glow}, 0 0 0 1px ${theme.border}, inset 0 1px 0 rgba(255,255,255,0.06)`,
      }}>
        <div style={styles.iconRow}>{theme.icon}</div>
        <div style={{ ...styles.scoreNumber, color: theme.text }}>
          {score !== null ? Math.round(score) : '—'}
        </div>
        <div style={{ ...styles.riskLabel, color: theme.text }}>{riskLabel}</div>
        <div style={styles.divider} />
        <div style={styles.confidenceRow}>
          <span style={{ ...styles.confDot, background: reliability.dot }} />
          <span style={styles.confLabel}>{reliability.label}</span>
        </div>
        <div style={styles.scoreSubtext}>Opportunity Credibility Score</div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  outer: {
    borderRadius: radius.xl + 8,
    padding: 4,
  },
  container: {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2.25rem 3rem',
    borderRadius: radius.xl,
    border: '1.5px solid',
    minWidth: 220,
    textAlign: 'center',
    fontFamily: font.family,
    transition: 'box-shadow 0.3s',
  },
  iconRow: {
    fontSize: '1.75rem',
    marginBottom: '0.6rem',
  },
  scoreNumber: {
    fontSize: '5.5rem',
    fontWeight: 900,
    lineHeight: 1,
    letterSpacing: '-0.05em',
  },
  riskLabel: {
    fontSize: '1.05rem',
    fontWeight: 800,
    marginTop: '0.6rem',
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
  },
  divider: {
    width: '100%',
    height: 1,
    background: 'rgba(255,255,255,0.08)',
    margin: '1rem 0 0.75rem',
  },
  confidenceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem',
  },
  confDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    flexShrink: 0,
  },
  confLabel: {
    fontSize: '0.78rem',
    color: colors.textSecondary,
    fontWeight: 600,
  },
  scoreSubtext: {
    fontSize: '0.65rem',
    color: colors.textDim,
    marginTop: '0.35rem',
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
  },
};
