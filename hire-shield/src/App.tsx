import React, { useState } from 'react';
import InputForm from './components/InputForm';
import ResultsView from './components/ResultsView';
import ErrorCard from './components/ErrorCard';
import { analyzeInput } from './lib/orchestrator';
import type { AnalysisResult } from './types';
import { colors, font } from './theme';

type AppState = 'idle' | 'loading' | 'results' | 'error';

export default function App() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(input: string) {
    setAppState('loading');
    setResult(null);
    setErrorMessage('');
    try {
      const analysisResult = await analyzeInput(input);
      setResult(analysisResult);
      setAppState('results');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Analysis failed. Please try again.';
      setErrorMessage(msg);
      setAppState('error');
    }
  }

  function handleReset() {
    setAppState('idle');
    setResult(null);
    setErrorMessage('');
  }

  if (appState === 'results' && result) {
    return (
      <div style={styles.root}>
        <ResultsView result={result} onReset={handleReset} />
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* Animated background orbs */}
      <div style={styles.orb1} />
      <div style={styles.orb2} />
      <div style={styles.orb3} />

      <div style={styles.pageLayout}>
        {/* Central card */}
        <div style={styles.card}>
          {appState === 'error' && (
            <div style={styles.errorWrap}>
              <ErrorCard message={errorMessage} onRetry={handleReset} />
            </div>
          )}

          <InputForm onSubmit={handleSubmit} isLoading={appState === 'loading'} />

          {appState === 'loading' && (
            <div role="status" aria-live="polite" style={styles.loadingBanner}>
              <span style={styles.loadingDot} />
              👻 Kiro is analyzing your opportunity<span className="loading-dots" /> usually takes 5–10 seconds
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: '100vh',
    background: `radial-gradient(ellipse at 50% 0%, #130a2e 0%, #07070f 55%, #07070f 100%)`,
    fontFamily: font.family,
    position: 'relative',
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute',
    top: -180,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 800,
    height: 800,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(109,40,217,0.22) 0%, rgba(109,40,217,0.06) 45%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'orbFloat 8s ease-in-out infinite',
  },
  orb2: {
    position: 'absolute',
    bottom: -250,
    right: -150,
    width: 600,
    height: 600,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(91,33,182,0.16) 0%, transparent 65%)',
    pointerEvents: 'none',
    animation: 'orbFloat2 11s ease-in-out infinite',
  },
  orb3: {
    position: 'absolute',
    top: '40%',
    left: -200,
    width: 400,
    height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
    animation: 'orbFloat 14s ease-in-out infinite reverse',
  },
  pageLayout: {
    position: 'relative',
    zIndex: 1,
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2rem 1rem 4rem',
  },
  card: {
    width: '100%',
    maxWidth: 960,
    background: 'rgba(13, 13, 25, 0.75)',
    border: '1px solid rgba(109, 40, 217, 0.25)',
    borderRadius: 20,
    boxShadow: '0 0 0 1px rgba(109,40,217,0.12), 0 8px 60px rgba(0,0,0,0.6), 0 0 80px rgba(109,40,217,0.1)',
    backdropFilter: 'blur(12px)',
    paddingBottom: '0.5rem',
  },
  loadingBanner: {
    margin: '0 2rem',
    padding: '0.85rem 1.5rem',
    background: colors.infoBg,
    border: `1px solid ${colors.infoBorder}`,
    borderRadius: 10,
    color: colors.infoText,
    fontSize: '0.875rem',
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.6rem',
  },
  loadingDot: {
    display: 'inline-block',
    width: 9,
    height: 9,
    borderRadius: '50%',
    background: colors.purple,
    boxShadow: `0 0 10px ${colors.purple}`,
    animation: 'pulse 1.4s ease-in-out infinite',
  },
  errorWrap: {
    margin: '1.5rem 2rem 0',
  },
};
