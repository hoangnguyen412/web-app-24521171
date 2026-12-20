import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './style.css';

const container = document.getElementById('root');
if (!container) throw new Error('Missing application mount point.');
const root = createRoot(container);

try {
  if (import.meta.env.MODE === 'hw1-demo') {
    const [{ demoAuth }, { demoFeed, demoArtwork }] = await Promise.all([
      import('./lib/demoAuth'), import('./lib/demoFeed'),
    ]);
    root.render(<StrictMode><App auth={demoAuth()} client={demoFeed()} demo artwork={demoArtwork} /></StrictMode>);
  } else {
    const [{ firebaseAuth }, { apiFeed }, { withRealtime }] = await Promise.all([
      import('./lib/auth'), import('./lib/api'), import('./lib/pusher'),
    ]);
    root.render(<StrictMode><App auth={firebaseAuth()} client={withRealtime(apiFeed)} demo={false} /></StrictMode>);
  }
} catch {
  root.render(<main className="empty-state"><h1>Archive setup required</h1>
    <p>Configure the production environment and rebuild the web app.</p></main>);
}
