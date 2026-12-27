import { useState } from 'react';
import { ChevronLeft, ChevronRight, MessageSquareQuote } from 'lucide-react';

const reactions = [
  { title: 'The away end', name: 'Supporters’ corner', quote: 'The score hurt, but the away end kept singing until the final whistle.' },
  { title: 'After the whistle', name: 'Matchday notebook', quote: 'The next match is a chance to put the recent run behind us.' },
  { title: 'Looking ahead', name: 'Saturday regulars', quote: 'A compact shape and a little patience could make a difference next week.' },
];

export function Stories() {
  const [active, setActive] = useState(0);
  const story = reactions[active] ?? reactions[0]!;
  return <section id="stories" className="card stories" aria-labelledby="stories-title">
    <header className="panel-head">
      <div><h2 id="stories-title">Fan reaction stories</h2><p>Fictional post-match reactions</p></div>
      <div className="controls">
        <button className="icon" aria-label="Previous story" disabled={active === 0} onClick={() => setActive(active - 1)}><ChevronLeft aria-hidden="true" /></button>
        <button className="icon" aria-label="Next story" disabled={active === reactions.length - 1} onClick={() => setActive(active + 1)}><ChevronRight aria-hidden="true" /></button>
      </div>
    </header>
    <div className="story" aria-live="polite">
      <MessageSquareQuote aria-hidden="true" />
      <div><h3>{story.title}</h3><blockquote>{story.quote}</blockquote><p>{story.name} · {active + 1} of {reactions.length}</p></div>
    </div>
  </section>;
}
