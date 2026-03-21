import React, { useState } from 'react';
import { colors, radius, font } from '../theme';

type Rating = 'correct' | 'incorrect' | 'unsure';

// In-memory store — no PII, no input text
const feedbackStore: Array<{ rating: Rating; comment: string; ts: number }> = [];

const MAX_COMMENT = 500;

const RATINGS: Array<{ value: Rating; label: string; icon: string }> = [
  { value: 'correct',   label: 'Correct',   icon: '✅' },
  { value: 'incorrect', label: 'Incorrect', icon: '❌' },
  { value: 'unsure',    label: 'Unsure',    icon: '🤔' },
];

const RATING_THEME: Record<Rating, { active: string; border: string }> = {
  correct:   { active: 'rgba(52,211,153,0.15)',  border: 'rgba(52,211,153,0.5)' },
  incorrect: { active: 'rgba(239,68,68,0.15)',   border: 'rgba(239,68,68,0.5)' },
  unsure:    { active: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.45)' },
};

export default function FeedbackForm() {
  const [rating, setRating] = useState<Rating | null>(null);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return;
    feedbackStore.push({ rating, comment: comment.trim(), ts: Date.now() });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div style={styles.successBox} role="status">
        <span style={styles.successIcon}>🎉</span>
        <div>
          <div style={styles.successTitle}>Thanks for your feedback!</div>
          <div style={styles.successSub}>It helps us improve HireShield's accuracy.</div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={styles.container}>
      <div style={styles.heading}>Was this analysis helpful?</div>

      <div style={styles.ratingRow}>
        {RATINGS.map(({ value, label, icon }) => {
          const isActive = rating === value;
          const theme = RATING_THEME[value];
          return (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              style={{
                ...styles.ratingBtn,
                background: isActive ? theme.active : 'transparent',
                borderColor: isActive ? theme.border : colors.borderMedium,
                color: isActive ? colors.textPrimary : colors.textSecondary,
              }}
              aria-pressed={isActive}
            >
              <span style={styles.ratingIcon}>{icon}</span>
              {label}
            </button>
          );
        })}
      </div>

      {rating && (
        <div style={styles.commentSection}>
          <label htmlFor="feedback-comment" style={styles.commentLabel}>
            Any additional comments? <span style={styles.optional}>(optional)</span>
          </label>
          <textarea
            id="feedback-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value.slice(0, MAX_COMMENT))}
            placeholder="Tell us more…"
            rows={3}
            style={styles.textarea}
            aria-label="Feedback comment"
          />
          <div style={styles.charCount}>{comment.length}/{MAX_COMMENT}</div>
        </div>
      )}

      <button
        type="submit"
        disabled={!rating}
        style={{
          ...styles.submitBtn,
          opacity: rating ? 1 : 0.4,
          cursor: rating ? 'pointer' : 'not-allowed',
        }}
      >
        Submit Feedback
      </button>
    </form>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    marginTop: '1.5rem',
    padding: '1.25rem 1.5rem',
    background: colors.bgCard,
    borderRadius: radius.lg,
    border: `1px solid ${colors.borderSubtle}`,
    fontFamily: font.family,
  },
  heading: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: colors.textPrimary,
    marginBottom: '0.875rem',
  },
  ratingRow: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap' as const,
    marginBottom: '0.75rem',
  },
  ratingBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.45rem 1rem',
    borderRadius: radius.pill,
    border: '1.5px solid',
    cursor: 'pointer',
    fontSize: '0.825rem',
    fontWeight: 600,
    fontFamily: font.family,
    transition: 'all 0.15s',
  },
  ratingIcon: {
    fontSize: '0.9rem',
  },
  commentSection: {
    marginBottom: '0.75rem',
  },
  commentLabel: {
    display: 'block',
    fontSize: '0.775rem',
    color: colors.textMuted,
    marginBottom: '0.4rem',
  },
  optional: {
    color: colors.textDim,
    fontWeight: 400,
  },
  textarea: {
    width: '100%',
    padding: '0.65rem 0.85rem',
    background: colors.bgInput,
    border: `1.5px solid ${colors.borderSubtle}`,
    borderRadius: radius.md,
    outline: 'none',
    fontSize: '0.85rem',
    lineHeight: 1.6,
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
    fontFamily: font.family,
    color: colors.textPrimary,
    display: 'block',
  },
  charCount: {
    textAlign: 'right' as const,
    fontSize: '0.7rem',
    color: colors.textDim,
    marginTop: '0.25rem',
  },
  submitBtn: {
    padding: '0.55rem 1.5rem',
    borderRadius: radius.md,
    border: 'none',
    background: colors.purpleGradient,
    color: '#fff',
    fontSize: '0.85rem',
    fontWeight: 700,
    fontFamily: font.family,
    transition: 'opacity 0.2s',
  },
  successBox: {
    marginTop: '1.5rem',
    padding: '1.25rem 1.5rem',
    background: 'rgba(52,211,153,0.07)',
    border: '1px solid rgba(52,211,153,0.25)',
    borderRadius: radius.lg,
    display: 'flex',
    alignItems: 'center',
    gap: '0.875rem',
    fontFamily: font.family,
  },
  successIcon: {
    fontSize: '1.5rem',
    flexShrink: 0,
  },
  successTitle: {
    fontWeight: 700,
    color: colors.lowRiskText,
    fontSize: '0.9rem',
    marginBottom: '0.2rem',
  },
  successSub: {
    fontSize: '0.8rem',
    color: colors.textSecondary,
  },
};
