import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ABOUT, EMAIL, INTRO, JOB, LANGUAGES, LINKS, PROJECTS, REBUILD, RESUME_URL, SCHOOL, TOOLS } from './content';
import { calm, GLIDE, region, rig, STACKED } from './rig';
import { SPOTS, STOPS } from './scene/stops';
import { useClock } from './useClock';

const Scene = lazy(() => import('./scene/Scene'));
const Desktop = lazy(() => import('./os/Desktop'));

const NAV = [
  ['work', 'Work'], ['skills', 'Skills'], ['experience', 'Experience'],
  ['education', 'Education'], ['build', 'How it’s built'], ['contact', 'Contact'],
];

// Skip straight to a section: fade the words out, move the page while they are hidden, fade them in.
// Scrolling past everything in between would swing the camera through every stop on the way.
let leaving = 0;
const go = (id: string) => {
  const root = document.documentElement;
  clearTimeout(leaving);
  const land = () => {
    history.scrollRestoration = 'auto'; // main.tsx turns it off after a refresh; Back needs it
    if (location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView();
    else location.hash = id;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('leaving')));
  };
  if (calm()) return land();
  root.classList.add('leaving');
  leaving = window.setTimeout(land, 140);
};

const follow = (e: React.MouseEvent) => {
  const link = (e.target as Element).closest('a[href^="#"]');
  if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  go(link.getAttribute('href')!.slice(1));
};

const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** No WebGL, or the model failed to load: keep the still picture and carry on. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

function Clock() {
  const now = useClock();
  return <time>{now ? now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ' '}</time>;
}

const Links = () => (
  <ul className="links">
    {EMAIL && <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>}
    {LINKS.map((l) => <li key={l.name}><a href={l.url} target="_blank" rel="noreferrer">{l.name}</a></li>)}
  </ul>
);

export function App() {
  const [scene, setScene] = useState<'wait' | 'load' | 'live'>('wait');
  const [here, setHere] = useState('home');
  const [seated, setSeated] = useState(false);
  const [os, setOs] = useState<string | null>(null);
  const back = useRef<HTMLElement | null>(null);

  // Scroll position -> which stop the camera is at, and the colour of the room.
  useEffect(() => {
    const sections = STOPS.map((s) => document.getElementById(s.id)!);
    const rooms = STOPS.map((s) => hex(s.room));
    let landed = 0;
    const read = () => {
      const h = innerHeight;
      let f = 0;
      sections.forEach((el, i) => { if (i) f += smooth((h * 0.88 - el.getBoundingClientRect().top) / (h * 0.62)); });
      const i = Math.min(Math.floor(f), rooms.length - 2);
      const rgb = rooms[i].map((c, k) => Math.round(c + (rooms[i + 1][k] - c) * (f - i)));
      const root = document.documentElement;
      // A whole stop in one scroll event is a jump (a link, or the back button), not scrolling.
      if (Math.abs(f - rig.goal) > 0.9) {
        rig.jump = true;
        root.classList.add('glide');
        clearTimeout(landed);
        landed = window.setTimeout(() => root.classList.remove('glide'), GLIDE * 1000);
      }
      root.style.setProperty('--room', `rgb(${rgb})`);
      root.style.setProperty('--away', String(Math.max(0, 1 - f * 4)));
      root.classList.toggle('night', f > rooms.length - 1.5);
      if (f !== rig.goal) { rig.goal = f; if (f > 0.2) rig.yaw = 0; rig.wake(); }
      setHere(STOPS[Math.round(f)].id);
    };
    const place = () => {
      const r = region(innerWidth, innerHeight);
      const s = document.documentElement.style;
      for (const k of ['x', 'y', 'w', 'h'] as const) s.setProperty(`--${k}`, `${r[k]}px`);
      read();
    };
    place();
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', place);
    return () => { removeEventListener('scroll', read); removeEventListener('resize', place); };
  }, []);

  // The 3D is an extra: wait until the page has painted and the browser is idle.
  useEffect(() => {
    const start = () => setScene('load');
    if (!('requestIdleCallback' in window)) { const t = setTimeout(start, 300); return () => clearTimeout(t); }
    const id = requestIdleCallback(start, { timeout: 1500 });
    return () => cancelIdleCallback(id);
  }, []);

  // Drag anywhere on the scene to look around.
  const drag = (e: React.PointerEvent) => {
    if (rig.goal > 0.2 || seated) return;
    const [x, yaw] = [e.clientX, rig.yaw];
    const move = (m: PointerEvent) => { rig.yaw = Math.max(-0.75, Math.min(1.1, yaw - (m.clientX - x) * 0.006)); rig.wake(); };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  };

  const live = scene === 'live';
  const sit = useCallback((app = 'finder') => {
    back.current = document.activeElement as HTMLElement;
    setSeated(true);
    void import('./os/Desktop');
    const open = () => { clearTimeout(late); setOs((o) => o ?? app); };
    const late = setTimeout(open, live && !calm() ? 2600 : 60);
    rig.arrived = open;
    rig.seat = 1;
    rig.wake();
  }, [live]);

  const stand = useCallback(() => {
    setOs(null);
    setSeated(false);
    rig.seat = 0;
    rig.wake();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('seated', seated);
    if (!seated) back.current?.focus({ preventScroll: true });
  }, [seated]);

  return (
    <>
      <div className="stage" aria-hidden="true">
        <div className={`poster${live ? ' gone' : ''}`} />
        <div className={`scene${live ? ' live' : ''}`} onPointerDown={drag}>
          {scene !== 'wait' && (
            <Quiet>
              <Suspense fallback={null}>
                <Scene go={go} sit={sit} onReady={() => setScene('live')} />
              </Suspense>
            </Quiet>
          )}
        </div>
      </div>

      <div className="wall" aria-hidden="true" />

      <div className="page" inert={seated} onClick={follow}>
        <header>
          <a className="strip me" href="#home">Brandon Jablasone <Clock /></a>
          <nav aria-label="Sections">
            {NAV.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={here === id || undefined}>{label}</a>)}
          </nav>
          <button className="btn" onClick={() => sit()}>Sit at my desk</button>
        </header>

        <div className={`spots${live && here === 'home' ? ' on' : ''}`} aria-hidden="true">
          {SPOTS.map((s) => (
            <button key={s.to} id={`spot-${s.to}`} tabIndex={-1} onClick={() => go(s.to)}><span className="strip">{s.label}</span></button>
          ))}
        </div>

        <main>
          <section id="home">
            <div className="panel">
              <h1>Brandon Jablasone</h1>
              <p className="lead">{INTRO}</p>
              <p className="row">
                <a className="btn" href="#work">See my work</a>
                {RESUME_URL && <a className="btn line" href={RESUME_URL}>Résumé</a>}
                {LINKS.slice(0, 2).map((l) => <a key={l.name} className="btn line" href={l.url} target="_blank" rel="noreferrer">{l.name}</a>)}
              </p>
              <p className="hint">{live ? 'Drag the room to look around. Click anything on the desk.' : 'Scroll to walk around the desk.'}</p>
            </div>
          </section>

          <section id="work">
            <div className="panel">
              <h2>Three things I’ve built</h2>
              {PROJECTS.map((p) => (
                <article key={p.id}>
                  <h3>{p.title}</h3>
                  <p>{p.line}</p>
                  <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p className="tags">{p.tags.join(', ')}</p>
                  {(p.play || p.url) && (
                    <p className="row">
                      {p.play && <button className="btn" onClick={() => sit('vsim')}>Play a battle</button>}
                      {p.url && <a className="btn line" href={p.url} target="_blank" rel="noreferrer">Read the code</a>}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section id="skills">
            <div className="panel">
              <h2>What I type all day</h2>
              {ABOUT.map((p) => <p key={p}>{p}</p>)}
              <h3>Languages</h3>
              <ul className="keys">{LANGUAGES.map((k) => <li key={k}>{k}</li>)}</ul>
              <h3>Tools and libraries</h3>
              <ul className="keys">{TOOLS.map((k) => <li key={k}>{k}</li>)}</ul>
            </div>
          </section>

          <section id="experience">
            <div className="panel">
              <h2>{JOB.company}</h2>
              <p className="lead">{JOB.role}<br />{JOB.dates}</p>
              <ul className="big">{JOB.did.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </section>

          <section id="education">
            <div className="panel">
              <h2>{SCHOOL.name}</h2>
              <p className="lead">{SCHOOL.degree}<br />{SCHOOL.faculty}</p>
              <dl>
                <div><dt>Graduated</dt><dd>{SCHOOL.date}</dd></div>
                <div><dt>Working on now</dt><dd>{SCHOOL.now}</dd></div>
                <div><dt>Up next</dt><dd>{SCHOOL.next}</dd></div>
              </dl>
            </div>
          </section>

          <section id="build">
            <div className="panel">
              <h2>I made this desk 99% lighter</h2>
              <p>The first version of this site made you wait for a 149 MB model. More than half of its triangles were in one small Bluetooth speaker.</p>
              {REBUILD.map((r) => (
                <figure key={r.what}>
                  <figcaption>{r.what}</figcaption>
                  <div className="bar"><i style={{ width: '100%' }} /><b>{r.before.toLocaleString('en-US')}{r.unit}</b><span>before</span></div>
                  <div className="bar now"><i style={{ width: `${(r.after / r.before) * 100}%` }} /><b style={{ marginLeft: `${(r.after / r.before) * 100}%` }}>{r.after}{r.unit}</b><span>now</span></div>
                </figure>
              ))}
              <p>The words arrive as plain HTML, the desk loads behind them, and the renderer sleeps until something moves.</p>
            </div>
          </section>

          <section id="contact">
            <div className="panel">
              <h2>I’m looking for my next team</h2>
              <p className="lead">If you’re hiring software engineers, I’d like to hear from you.</p>
              <Links />
              <p className="row">
                <button className="btn" onClick={() => sit()}>Sit at my desk</button>
                <a className="btn line" href="#home">Back to the morning</a>
              </p>
            </div>
          </section>
        </main>
      </div>

      {os !== null && (
        <Suspense fallback={null}>
          <Desktop first={os} onLeave={stand} full={typeof innerWidth === 'number' && innerWidth < STACKED} />
        </Suspense>
      )}
    </>
  );
}
