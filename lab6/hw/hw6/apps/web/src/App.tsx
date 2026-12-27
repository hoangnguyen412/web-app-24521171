import { Activity, ArrowDown, ArrowRight, ClipboardList, Clock3, Radio, Trophy } from 'lucide-react';
import { Stories } from './components/Stories';
import { useSeason } from './hooks/useSeason';
import { club } from './lib/models';
import { relegation, standings } from './lib/standings';
import { completed, losingStreak, outcome } from './lib/streak';

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const results = { W: 'Win', D: 'Draw', L: 'Loss' };

export function App() {
  const { season, error, canSimulate, simulated, simulate, retry } = useSeason();
  const matches = season?.matches ?? [];
  const table = standings(season?.teams ?? [], matches);
  const position = relegation(table);
  const streak = losingStreak(matches);
  const recentForm = completed(matches).slice(0, 5).reverse();
  const zone = position?.zone === 'second-bottom' ? 'At second-bottom'
    : position?.zone === 'below' ? 'Below second-bottom' : 'Above second-bottom';
  const delta = position ? (position.pointsDelta > 0 ? '+' : '') + position.pointsDelta : '—';
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <header className="top"><div className="top-inner">
      <a className="brand" href="#main"><span className="crest"><Trophy size={21} aria-hidden="true" /></span><span>Man Dan FC<small>HW6 matchday tracker</small></span></a>
      <nav aria-label="Dashboard"><a href="#standings">Standings</a><a href="#matches">Results</a><a href="#stories">Stories</a></nav>
      <span className="demo"><Radio size={15} aria-hidden="true" /> Demo season</span>
    </div></header>
    <main id="main" tabIndex={-1}>
      <section className="hero" aria-labelledby="team">
        <div><p className="eyebrow">MATCHDAY TRACKER</p><h1 id="team">Man Dan FC</h1><p>Results, league position and supporter reactions.</p></div>
        <button type="button" className="primary" disabled={!canSimulate || simulated} onClick={simulate}>
          <Activity size={17} aria-hidden="true" /> {simulated ? 'Demo result received' : 'Simulate matchday update'}
        </button>
      </section>
      <p className="source">Fictional season data. The demo update delivers one win with duplicate and out-of-order messages.</p>
      {simulated && <p className="notice" role="status">Demo final received. Match totals and standings updated.</p>}
      {error && <div className="notice" role="alert">{error} <button className="icon retry" onClick={retry}>Retry</button></div>}
      {!season && !error && <p className="notice" role="status">Loading the demo season…</p>}
      {season && <div className="dashboard">
        <div className="main-stack">
          <section className="card metrics" aria-label="Form and league metrics">
            <div><span className="metric-label"><Activity size={17} aria-hidden="true" /> Losing streak</span>
              <strong className={streak ? 'negative' : 'positive'} data-testid="streak">{streak}</strong><p>Consecutive defeats</p></div>
            <div><span className="metric-label"><Trophy size={17} aria-hidden="true" /> League position</span>
              <strong data-testid="position">{position?.position ?? '—'}<small> / {table.length}</small></strong><p>{position ? zone : 'Awaiting standings'}</p></div>
            <div><span className="metric-label"><ArrowDown size={17} aria-hidden="true" /> Points vs. second-bottom</span>
              <strong data-testid="delta">{delta}<small> pts</small></strong><p>{position?.target.name ?? 'Awaiting standings'}</p></div>
          </section>
          <section className="card" id="matches" aria-labelledby="results-title">
            <header className="panel-head"><div><h2 id="results-title">Match history</h2><p>Most recent fixtures first</p></div><ClipboardList size={22} aria-hidden="true" /></header>
            {matches.length ? <ul className="results">
              {matches.map((match) => <li key={match.id}>
                <time dateTime={match.at}>{date.format(new Date(match.at))}</time>
                <strong>{season.teams.find(({ id }) => id === match.opponent)?.name ?? 'Opponent'}</strong>
                {match.status === 'final' ? <><span className="score">{match.goals}–{match.against}</span>
                  <span className={'result ' + outcome(match)}>{results[outcome(match)]}</span></>
                  : <span className="scheduled"><Clock3 size={14} aria-hidden="true" />{match.status}</span>}
              </li>)}
            </ul> : <p className="empty">No matches have been recorded.</p>}
          </section>
          <Stories />
        </div>
        <div className="side-stack">
          <section className="card" id="standings" aria-labelledby="standings-title">
            <header className="panel-head"><div><h2 id="standings-title">League standings</h2><p>Ordered by points and goal difference</p></div><Trophy size={22} aria-hidden="true" /></header>
            <table aria-label="League standings"><thead><tr><th scope="col">Pos</th><th scope="col">Club</th><th scope="col">GD</th><th scope="col">Pts</th></tr></thead>
              <tbody>{table.map((team) => <tr key={team.id} className={team.id === club ? 'club-row' : ''}>
                <td>{team.position}</td><th scope="row">{team.name}</th><td>{team.gd}</td><td>{team.points}</td>
              </tr>)}</tbody></table>
            {position && <p className="table-note"><ArrowRight size={15} aria-hidden="true" />Second-bottom reference: {position.target.name}</p>}
          </section>
          <section className="card" aria-labelledby="form-title">
            <header className="panel-head"><div><h2 id="form-title">Recent form</h2><p>Last five finished matches · oldest first</p></div></header>
            {recentForm.length ? <ol className="form-chart" aria-label="Form chart">
              {recentForm.map((match) => <li key={match.id} aria-label={date.format(new Date(match.at)) + ' ' + results[outcome(match)]}>
                <div className={'bar ' + outcome(match)}>{outcome(match)}</div><time dateTime={match.at}>{date.format(new Date(match.at))}</time>
              </li>)}
            </ol> : <p className="empty">Form will appear after the first final result.</p>}
          </section>
        </div>
      </div>}
    </main>
  </>;
}
