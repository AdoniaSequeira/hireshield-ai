import React, { useState } from 'react';
import { colors, radius, font } from '../theme';

interface ErrorCardProps {
  message: string;
  onRetry: () => void;
}

/** Classifies a raw error message into a user-friendly title + explanation. */
function classifyError(message: string): { title: string; explanation: string } {
  const lower = message.toLowerCase();

  if (
    lower.includes('zod') ||
    lower.includes('invalid_type') ||
    lower.includes('validation') ||
    lower.includes('parse') ||
    lower.includes('json') ||
    lower.includes('unexpected token') ||
    lower.includes('schema')
  ) {
    return {
      title: "We couldn't complete the analysis",
      explanation:
        'The AI response could not be processed correctly. This is usually a temporary issue — please try again.',
    };
  }

  if (lower.includes('timed out') || lower.includes('timeout') || lower.includes('abort')) {
    return {
      title: 'Analysis timed out',
      explanation:
        'The request took too long to complete. Please check your connection and try again.',
    };
  }

  if (lower.includes('api key') || lower.includes('unauthorized') || lower.includes('401')) {
    return {
      title: 'API key issue',
      explanation:
        'There was a problem authenticating with the AI service. Please check your API key configuration.',
    };
  }

  if (lower.includes('rate limit') || lower.includes('429')) {
    return {
      title: 'Too many requests',
      explanation: 'The AI service is temporarily busy. Please wait a moment and try again.',
    };
  }

  return {
    title: "We couldn't complete the analysis",
    explanation: 'Something went wrong while analyzing your input. Please try again.',
  };
}

export default function ErrorCard({ message, onRetry }: ErrorCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const { title, explanation } = classifyError(message);

  return (
    <div style={styles.card} role="alert">
      <div style={styles.iconRow}>
        <span style={styles.icon}>⚠️</span>
        <div style={styles.textBlock}>
          <div style={styles.title}>{title}</div>
          <div style={styles.explanation}>{explanation}</div>
        </div>
      </div>

      <div style={styles.actions}>
        <button type="button" onClick={onRetry} style={styles.retryBtn}>
          ↺ Try again
        </button>
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          style={styles.detailsToggle}
        >
          {showDetails ? 'Hide details ▲' : 'Technical details ▼'}
        </button>
      </div>

      {showDetails && (
        <div style={styles.detailsBox}>
          <code style={styles.detailsText}>{message}</code>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: 'rgba(30, 8, 8, 0.85)',
    border: '1px solid rgba(153, 27, 27, 0.6)',
    borderRadius: radius.lg,
    padding: '1.25rem 1.5rem',
    boxShadow: '0 0 30px rgba(239,68,68,0.1), 0 4px 20px rgba(0,0,0,0.4)',
    fontFamily: font.family,
  },
  iconRow: {
    display: 'flex',
    gap: '0.875rem',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  icon: {
    fontSize: '1.4rem',
    flexShrink: 0,
    marginTop: '0.05rem',
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: '0.975rem',
    fontWeight: 700,
    color: colors.highRiskText,
    marginBottom: '0.35rem',
  },
  explanation: {
    fontSize: '0.85rem',
    color: colors.textSecondary,
    lineHeight: 1.6,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  retryBtn: {
    padding: '0.5rem 1.25rem',
    borderRadius: radius.md,
    border: '1px solid rgba(153,27,27,0.6)',
    background: 'rgba(239,68,68,0.15)',
    color: colors.highRiskText,
    fontSize: '0.875rem',
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: font.family,
    transition: 'background 0.15s',
  },
  detailsToggle: {
    background: 'none',
    border: 'none',
    color: colors.textDim,
    fontSize: '0.775rem',
    cursor: 'pointer',
    fontFamily: font.family,
    padding: 0,
  },
  detailsBox: {
    marginTop: '0.875rem',
    padding: '0.75rem 1rem',
    background: 'rgba(0,0,0,0.35)',
    borderRadius: radius.sm,
    border: `1px solid ${colors.borderSubtle}`,
    overflowX: 'auto' as const,
  },
  detailsText: {
    fontSize: '0.72rem',
    color: colors.textMuted,
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    whiteSpace: 'pre-wrap' as const,
    wordBreak: 'break-all' as const,
  },
};
