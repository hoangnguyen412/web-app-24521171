import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '@sentry/react';
import { initObservability } from './lib/observability';
import { App } from './App';
import './style.css';

initObservability(import.meta.env.VITE_SENTRY_DSN, location.origin);
const root = document.getElementById('root');
if (!root) throw new Error('Missing dashboard root.');
createRoot(root).render(<StrictMode><ErrorBoundary fallback={<main><h1>Dashboard unavailable</h1><p>Reload to try again.</p></main>}><App /></ErrorBoundary></StrictMode>);
