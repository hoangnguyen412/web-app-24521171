import { useState } from "react";

export function ContextPanel() {
  const [paused, setPaused] = useState(false);
  return (
    <aside
      className="context-panel"
      aria-label="Case context and reading guide"
    >
      <section>
        <span className="intro-label">THE COMMUNITY ARCHIVE</span>
        <h1>
          More context.
          <br />
          Better questions.
        </h1>
        <p>
          #JusticeForHimassTanVuu
          <br />A telemetry reels interface for reviewing clips with their
          context intact.
        </p>
      </section>
      <section>
        <h2>01 / Case context</h2>
        <div className="timeline">
          <strong>23 SEPTEMBER 2026</strong>
          <p>
            Dân trí reported KRAFTON’s announcement of permanent bans for Himass
            and TanVuu.
          </p>
        </div>
        <a
          href="https://dantri.com.vn/the-thao/phan-ung-cua-game-thu-himass-va-tanvuu-sau-khi-bi-khoa-tai-khoan-vinh-vien-20260923180745560.htm"
          target="_blank"
          rel="noreferrer"
        >
          Read reporting ↗
        </a>
        <p>
          Reporting is context, not a verified server log. The demo makes no
          finding about the dispute.
        </p>
      </section>
      <section>
        <h2>02 / Read the signal</h2>
        <ul className="legend">
          <li>
            <i /> NOMINAL · ≥ 59.4 fps
          </li>
          <li>
            <i /> MARGINAL · 55 to &lt; 59.4 fps
          </li>
          <li>
            <i /> DESYNC · &lt; 55 fps
          </li>
        </ul>
        <p>
          Assignment labels classify fps. They do not establish actual
          audio/video synchronization.
        </p>
        <div className="ticker-wrap">
          <div className={`ticker ${paused ? "paused" : ""}`}>
            DEMO FOOTAGE / SYNTHETIC TELEMETRY / KEEP THE CONTEXT / DEMO FOOTAGE
            / SYNTHETIC TELEMETRY / KEEP THE CONTEXT /{" "}
          </div>
        </div>
        <button
          className="ticker-control"
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? "Resume marquee" : "Pause marquee"}
        </button>
      </section>
      <p>
        LAB 05 · HOMEWORK 01
        <br />
        Frontend demonstration / Slide 30
      </p>
    </aside>
  );
}
