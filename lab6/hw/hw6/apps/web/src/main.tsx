import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '@sentry/react';
import { initObservability, traceSampleRate } from './lib/observability';
import { App } from './App';
import './style.css';

initObservability(import.meta.env.VITE_SENTRY_DSN, location.origin,
  traceSampleRate(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE, import.meta.env.PROD));
const root = document.getElementById('root');
if (!root) throw new Error('Missing dashboard root.');
createRoot(root).render(<StrictMode><ErrorBoundary fallback={<main><h1>Dashboard unavailable</h1><p>Reload to try again.</p></main>}><App /></ErrorBoundary></StrictMode>);
