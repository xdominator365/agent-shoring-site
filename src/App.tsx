import { useEffect, useRef, useState } from "react";
import { Contact } from "./Contact";
import { FaqAccordion } from "./components/faq-accordion";
import { NumberRoll } from "./components/number-roll";
import { Slider } from "./components/slider";
import { choice, dataRules, faqs, needsYes, pricing, profiles, samples, services, site, steps, strengths } from "./content";
import type { Harbour } from "./scene/harbour";

const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

function Voyage() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const harbour = useRef<Harbour | null>(null);
  const [dock, setDock] = useState(0);
  const [approved, setApproved] = useState({ 1: false, 2: false });
  const [live, setLive] = useState(false);

  useEffect(() => {
    let gone = false;
    let cleanup = () => {};
    const start = async () => {
      const { createHarbour } = await import("./scene/harbour");
      if (gone || !root.current || !canvas.current) return;
      const scene = createHarbour(canvas.current, {
        reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onDock: setDock,
      });
      harbour.current = scene;
      scene.setDock(0);
      const stops = [...root.current.querySelectorAll<HTMLElement>("[data-stop]")];
      // The stop is where the middle of the window sits between the middles of two stops.
      const onScroll = () => {
        const middle = window.innerHeight / 2;
        const centres = stops.map((el) => {
          const r = el.getBoundingClientRect();
          return r.top + r.height / 2;
        });
        let next = centres.findIndex((c) => c > middle);
        if (next === -1) next = centres.length;
        if (next === 0) return scene.setStop(0);
        if (next === centres.length) return scene.setStop(centres.length - 1);
        scene.setStop(next - 1 + (middle - centres[next - 1]) / (centres[next] - centres[next - 1]));
      };
      const seen = new IntersectionObserver(([e]) => scene.setActive(e.isIntersecting));
      seen.observe(root.current);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      onScroll();
      setLive(true);
      cleanup = () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        seen.disconnect();
        scene.dispose();
      };
    };
    // Without WebGL the still picture of the model stays in place.
    start().catch((e) => console.warn("3D model not available", e));
    return () => {
      gone = true;
      cleanup();
    };
  }, []);

  useEffect(() => harbour.current?.setDock(dock), [dock, live]);

  const approve = (gate: 1 | 2) => {
    setApproved((a) => ({ ...a, [gate]: !a[gate] }));
    harbour.current?.setApproved(gate, !approved[gate]);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (dock + move + services.length) % services.length;
    setDock(next);
    document.getElementById(`dock-${next}`)?.focus({ preventScroll: true });
  };

  return (
    <div className="voyage" ref={root}>
      <div className="track">
        <div className="stage">
          <img src="./harbour.jpg" alt="" className="still" fetchPriority="high" />
          <canvas ref={canvas} className={live ? "is-live" : ""} aria-hidden="true" />
        </div>
      </div>

      <section className="hero" data-stop>
        <div className="container">
          <h1>AI does the work. Harshit approves it.</h1>
          <p className="lead">Automation, software, data and cloud work at a fixed price, checked by a senior engineer.</p>
          <div className="actions">
            <a className="button" href="#contact">Discuss a job</a>
            <a className="button is-quiet" href="#how">Follow a job through</a>
          </div>
        </div>
      </section>

      <div id="how">
        <h2 className="visually-hidden">How a job moves</h2>
        {steps.map((step) => (
          <section className="step" data-stop key={step.title}>
            <div className="container">
              <div className={step.gate ? "panel is-gate" : "panel"}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                {step.gate && (
                  <button type="button" className="button is-dark" aria-pressed={approved[step.gate]} onClick={() => approve(step.gate!)}>
                    {approved[step.gate] ? "Close the gate" : "Open the gate"}
                  </button>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="docks" id="services" data-stop>
        <div className="container">
          <div className="panel">
            <h2>Seven docks, seven specialists</h2>
            <div className="dock-list" role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKey}>
              {services.map((s, i) => (
                <button key={s.name} id={`dock-${i}`} type="button" role="tab" aria-selected={i === dock} aria-controls="dock-detail" tabIndex={i === dock ? 0 : -1} onClick={() => setDock(i)}>
                  {s.name}
                </button>
              ))}
            </div>
            <div className="dock-detail" id="dock-detail" role="tabpanel" aria-labelledby={`dock-${dock}`}>
              <p><strong>A job we take:</strong> {services[dock].job}</p>
              <p className="tools">{services[dock].tools}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Why() {
  return (
    <section className="why" id="why">
      <div className="container">
        <h2>When to use AI yourself, and when to hire us</h2>
        <p className="lead">We use Claude too. You pay us for a finished result that someone has checked.</p>
        <div className="choice">
          {choice.map((c) => (
            <article key={c.title}>
              <h3>{c.title}</h3>
              <dl>
                {c.rows.map(([term, text]) => (
                  <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Prices() {
  const [hours, setHours] = useState(10);
  const { founding, standard, foundingOpen, foundingHours } = pricing;
  return (
    <section className="prices" id="prices">
      <div className="container">
        <div className="prices-head">
          <h2>A fair price, and you can discuss it</h2>
          <p className="lead">Agent work has one fixed price, agreed before we start. You pay by the hour only for hours Harshit really works, such as calls, training and hands-on work.</p>
        </div>
        <div className="rates">
          {foundingOpen && (
            <div className="rate is-founding">
              <p className="figure">${founding}</p>
              <h3>Founding rate per hour</h3>
              <p>For our first 5 clients, because we are new. It covers your first project, up to {foundingHours} hours or 60 days. Your quote shows the exact day and time the offer ends.</p>
            </div>
          )}
          <div className="rate">
            <p className="figure">${standard}</p>
            <h3>Standard rate per hour</h3>
            <p>For everyone after that.</p>
          </div>
        </div>
        <div className="talk">
          <div className="estimate">
            <h3>Work out Harshit’s hours</h3>
            <Slider label="Hours of Harshit's time" min={1} max={foundingHours} value={hours} onValueChange={([v]) => setHours(v)} format={(v) => `${v} h`} />
            <dl>
              <div><dt>Hours</dt><dd><NumberRoll value={hours} locales="en-US" /></dd></div>
              {foundingOpen && <div><dt>Founding</dt><dd><NumberRoll value={hours * founding} format={usd} locales="en-US" /></dd></div>}
              <div><dt>Standard</dt><dd><NumberRoll value={hours * standard} format={usd} locales="en-US" /></dd></div>
            </dl>
          </div>
          <div className="budget">
            <h3>Over your budget?</h3>
            <p>Tell us the number you have. We can make the job smaller or split it into parts, and we will say so if it still does not fit.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Safety() {
  return (
    <section className="safety" id="safety">
      <div className="container">
        <h2>No agent can do these alone</h2>
        <ul className="needs-yes">
          {needsYes.map((n) => <li key={n}>{n}</li>)}
        </ul>
        <p className="lead">Each one needs a clear yes from Harshit, every time.</p>
        <div className="data-rules">
          {dataRules.map((r) => (
            <div key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Owner() {
  return (
    <section className="owner" id="owner">
      <div className="container">
        <img src="./harshit.jpg" alt="Harshit Yadav" width="800" height="800" loading="lazy" />
        <div>
          <h2>Your job is in experienced hands</h2>
          <p className="lead">Harshit Yadav is a senior engineer with more than 4 years of experience, over 3 of them at Accenture. AI brings the speed. Harshit brings the judgment, and answers for every result.</p>
          <a className="button is-quiet" href={site.portfolio} target="_blank" rel="noreferrer">See Harshit’s portfolio</a>
        </div>
        <div className="strengths">
          <h3>Proven on real systems</h3>
          <dl>
            {strengths.map((s) => (
              <div key={s.area}>
                <dt>{s.area}</dt>
                <dd>{s.proof} {s.link && <a href={s.link.href} target="_blank" rel="noreferrer">{s.link.text}</a>}</dd>
              </div>
            ))}
          </dl>
          <p>These results are from Harshit’s own jobs and projects, not from Agent-shoring clients.</p>
        </div>
      </div>
    </section>
  );
}

function Profiles() {
  return (
    <section className="profiles" id="profiles">
      <div className="container">
        <h2>Find Harshit where you already hire</h2>
        <p className="lead">Open a profile to see the work and get in touch.</p>
        <ul>
          {profiles.map((p) => (
            <li key={p.name}>
              <a className="crate" href={p.href} target="_blank" rel="noreferrer">
                <span className="crate-body">
                  <span className="crate-top" aria-hidden="true" />
                  <span className="crate-end" aria-hidden="true" />
                  <span className="crate-front">
                    <strong>{p.name}</strong>
                    <span className="crate-offer">{p.offer}</span>
                    <span>{p.detail}</span>
                    <span className="crate-go">Open {p.name} profile</span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="work" id="work">
      <div className="container">
        {samples.length ? (
          <>
            <h2>Sample projects</h2>
            <p className="lead">We are new and have no client stories yet. Until a client agrees to share one, we show practice work and say so.</p>
            <ul className="samples">
              {samples.map((s) => (
                <li key={s.title}>
                  <div>
                    <h3>Sample project: {s.title}</h3>
                    <p>{s.about}</p>
                    <p>{s.lesson}</p>
                  </div>
                  <table>
                    <thead><tr><th scope="col">What we did</th><th scope="col">What happened</th></tr></thead>
                    <tbody>
                      {s.tests.map(([did, got]) => <tr key={did}><td>{did}</td><td>{got}</td></tr>)}
                    </tbody>
                  </table>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h2>We have no client stories yet, and we will not invent any</h2>
            <p className="lead">We are new. Sample projects will appear here first, each one marked as a sample. Client work will follow only when a client agrees.</p>
          </>
        )}
      </div>
    </section>
  );
}

export function App() {
  return (
    <>
      <header className="top">
        <nav aria-label="Main">
          <a className="wordmark" href="#top">Agent-shoring</a>
          <a href="#how">How it works</a>
          <a href="#services">Services</a>
          <a href="#why">Why us</a>
          <a href="#owner">Owner</a>
          <a href="#prices">Prices</a>
          <a href="#safety">Safety</a>
        </nav>
      </header>
      <main id="top">
        <Voyage />
        <Why />
        <Owner />
        <Profiles />
        <Prices />
        <Safety />
        <Work />
        <section className="questions" id="questions">
          <div className="container">
            <h2>Fair questions to ask us</h2>
            <FaqAccordion items={faqs} defaultOpen={[0]} />
          </div>
        </section>
        <Contact />
      </main>
      <footer>
        <div className="container">
          <p>Agent-shoring is run by Harshit Yadav from New Delhi, India.</p>
          <a href={site.portfolio} target="_blank" rel="noreferrer">Portfolio</a>
          {profiles.map((p) => <a key={p.name} href={p.href} target="_blank" rel="noreferrer">{p.name}</a>)}
          <a href="#top">Back to top</a>
        </div>
      </footer>
    </>
  );
}
