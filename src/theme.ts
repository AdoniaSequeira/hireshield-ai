// ─── HireShield Design Tokens ─────────────────────────────────────────────────

export const colors = {
  // Backgrounds
  bgBase:      '#07070f',
  bgSurface:   '#0e0e1a',
  bgCard:      '#13131f',
  bgCardHover: '#1c1c2e',
  bgInput:     '#0c0c18',

  // Borders
  borderSubtle:  '#1e1e30',
  borderMedium:  '#2e2e48',
  borderPurple:  '#6d28d9',
  borderGlow:    '#7c3aed',
  borderStrong:  '#3d2a6e',

  // Purple accent
  purple:        '#7c3aed',
  purpleLight:   '#a78bfa',
  purpleBright:  '#c4b5fd',
  purpleDim:     '#4c1d95',
  purpleGlow:    'rgba(124, 58, 237, 0.3)',
  purpleGlow2:   'rgba(124, 58, 237, 0.5)',
  purpleGradient:'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',

  // Text
  textPrimary:   '#f1f0ff',
  textSecondary: '#a0a0b8',
  textMuted:     '#6b7280',
  textDim:       '#4b5563',

  // Risk colors (dark-theme tuned)
  highRiskBg:     '#1a0808',
  highRiskBorder: '#991b1b',
  highRiskText:   '#fca5a5',

  moderateBg:     '#150f00',
  moderateBorder: '#92400e',
  moderateText:   '#fcd34d',

  lowRiskBg:      '#051510',
  lowRiskBorder:  '#166534',
  lowRiskText:    '#6ee7b7',

  inconclusiveBg:     '#0e0e1a',
  inconclusiveBorder: '#2e2e48',
  inconclusiveText:   '#9ca3af',

  // Severity
  severityHigh:   '#f87171',
  severityMedium: '#fbbf24',
  severityLow:    '#34d399',

  // States
  infoBg:     '#080f20',
  infoBorder: '#1e3a5f',
  infoText:   '#93c5fd',

  errorBg:     '#1a0808',
  errorBorder: '#991b1b',
  errorText:   '#fca5a5',

  warningBg:     '#150f00',
  warningBorder: '#92400e',
  warningText:   '#fcd34d',
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 999,
};

export const font = {
  family: "'Inter', 'SF Pro Display', system-ui, sans-serif",
  mono:   "'JetBrains Mono', 'Fira Code', monospace",
};
