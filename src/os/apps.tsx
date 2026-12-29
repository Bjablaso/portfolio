import { useEffect, useRef, useState } from 'react';
import { ABOUT, JOB, LANGUAGES, LINKS, PROJECTS, SCHOOL, TOOLS } from '../content';
import { calm } from '../rig';
import { battle, ROSTER } from './battle';
import type { Turn } from './battle';
import type { AppId } from './useWindows';

export type Open = (id: AppId, arg?: string) => void;
interface AppProps { open: Open; leave: () => void; arg?: string }

function Finder({ open }: AppProps) {
  const [at, setAt] = useState<'Projects' | 'Experience' | 'Education'>('Projects');
  return (
    <div className="finder">
      <nav aria-label="Folders">
        {(['Projects', 'Experience', 'Education'] as const).map((f) => (
          <button key={f} aria-current={at === f || undefined} onClick={() => setAt(f)}>{f}</button>
        ))}
      </nav>
      <div className="files">
        {at === 'Projects' && PROJECTS.map((p) => (
          <button key={p.id} className="file" onClick={() => open('browser', p.id)}>
            <b>{p.title}</b><span>{p.line}</span><em>{p.tags.join(', ')}</em>
          </button>
        ))}
        {at === 'Experience' && (
          <div className="text"><h3>{JOB.company}</h3><p>{JOB.role}<br />{JOB.dates}</p><ul>{JOB.did.map((x) => <li key={x}>{x}</li>)}</ul></div>
        )}
        {at === 'Education' && (
          <div className="text"><h3>{SCHOOL.name}</h3><p>{SCHOOL.degree}<br />{SCHOOL.faculty}<br />{SCHOOL.date}</p></div>
        )}
      </div>
    </div>
  );
}

function Browser({ open, arg }: AppProps) {
  const p = PROJECTS.find((x) => x.id === arg) ?? PROJECTS[0];
  return (
    <div className="browser">
      <div className="tabs" role="tablist">
        {PROJECTS.map((x) => (
          <button key={x.id} role="tab" aria-selected={x === p} onClick={() => open('browser', x.id)}>{x.title}</button>
        ))}
      </div>
      <p className="url">{p.url ? p.url.replace('https://', '') : 'No public repository yet'}</p>
      <div className="text">
        <h3>{p.title}</h3>
        <p className="lead">{p.line}</p>
        <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
        <p>{p.tags.join(', ')}</p>
        <p className="row">
          {p.play && <button className="btn" onClick={() => open('vsim')}>Play a battle</button>}
          {p.url && <a className="btn line" href={p.url} target="_blank" rel="noreferrer">Open on GitHub</a>}
        </p>
      </div>
    </div>
  );
}

function VSim() {
  const [pick, setPick] = useState<[number, number]>([0, 1]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [shown, setShown] = useState(0);
  const end = useRef<HTMLLIElement>(null);
  const [one, two] = [ROSTER[pick[0]], ROSTER[pick[1]]];
  const now = turns[shown - 1];
  const busy = shown < turns.length;

  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setShown((n) => n + 1), calm() ? 0 : 480);
    return () => clearTimeout(t);
  }, [busy, shown]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [shown]);

  const choose = (side: 0 | 1, i: number) => {
    const next: [number, number] = [...pick];
    if (next[side ? 0 : 1] === i) next[side ? 0 : 1] = pick[side]; // picked the rival: swap
    next[side] = i;
    setPick(next); setTurns([]); setShown(0);
  };
  const side = (s: typeof one, n: 0 | 1, left: number) => (
    <div className="fighter">
      <label htmlFor={`pick-${n}`}>{n ? 'Google’s side' : 'Apple’s side'}</label>
      <select id={`pick-${n}`} value={pick[n]} disabled={busy} onChange={(e) => choose(n, +e.target.value)}>
        {ROSTER.map((r, i) => <option key={r.name} value={i}>{r.name}</option>)}
      </select>
      <div className="health"><i style={{ width: `${Math.min(100, Math.max(0, (left / s.revenue) * 100))}%` }} /></div>
      <p>Revenue ${Math.max(0, left).toLocaleString('en-US')}<br />Hits for ${s.attack.toLocaleString('en-US')}<br />{s.type}, {s.share}% share</p>
    </div>
  );
  return (
    <div className="vsim">
      <div className="ring">{side(one, 0, now?.a ?? one.revenue)}{side(two, 1, now?.b ?? two.revenue)}</div>
      <p className="row">
        <button className="btn" disabled={busy} onClick={() => { setTurns(battle(one, two)); setShown(1); }}>
          {busy ? 'Battling…' : turns.length ? 'Battle again' : 'Start the battle'}
        </button>
        <span>Revenue is health. Net income is attack.</span>
      </p>
      <ol aria-live="polite">
        {turns.slice(0, shown).map((t, i) => <li key={i} ref={i === shown - 1 ? end : undefined} className={t.end ? 'won' : ''}>{t.text}</li>)}
        {!turns.length && <li>Fourth quarter: competitive battles. The rules come straight from my Java version.</li>}
      </ol>
    </div>
  );
}

function Terminal({ open, leave }: AppProps) {
  const [lines, setLines] = useState<{ me?: boolean; text: string }[]>([{ text: 'Type help and press Enter.' }]);
  const [cmd, setCmd] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const end = useRef<HTMLInputElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [lines]);

  const run = (raw: string) => {
    const [name, ...rest] = raw.trim().toLowerCase().split(/\s+/);
    const say = (text: string) => setLines((l) => [...l, { me: true, text: raw }, ...(text ? [{ text }] : [])]);
    const cmds: Record<string, () => void> = {
      help: () => say('whoami    who I am\nskills    what I use\nls        list projects\nopen X    open a project, e.g. open portfolio\nbattle    play SiliconVSim\ncontact   where to find me\nclear     wipe the screen\nexit      stand up'),
      whoami: () => say(ABOUT.join('\n')),
      skills: () => say([...LANGUAGES, ...TOOLS].join(', ')),
      ls: () => say(PROJECTS.map((p) => `${p.id.padEnd(13)}${p.line}`).join('\n')),
      open: () => {
        const p = PROJECTS.find((x) => x.id === rest[0]);
        say(p ? `Opening ${p.title}` : `No project called ${rest[0] ?? '(nothing)'}. Try ls.`);
        if (p) open('browser', p.id);
      },
      battle: () => { say('Opening SiliconVSim'); open('vsim'); },
      contact: () => say(LINKS.map((l) => `${l.name.padEnd(11)}${l.url}`).join('\n')),
      clear: () => setLines([]),
      exit: leave,
    };
    if (!name) return;
    setPast((p) => [...p, raw]); setAt(past.length + 1);
    if (Object.hasOwn(cmds, name)) cmds[name](); else say(`${name}: command not found. Try help.`);
  };
  return (
    <form className="term" onSubmit={(e) => { e.preventDefault(); run(cmd); setCmd(''); }}>
      <div aria-live="polite">{lines.map((l, i) => <pre key={i} className={l.me ? 'me' : ''}>{l.text}</pre>)}</div>
      <label className="prompt">
        <span aria-hidden="true">$</span>
        <input id="term-input" ref={end} aria-label="Command" autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            const n = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
            setAt(n); setCmd(past[n] ?? '');
          }} />
      </label>
    </form>
  );
}

const About = () => (
  <div className="text">
    <h3>Hello, I’m Brandon</h3>
    {ABOUT.map((p) => <p key={p}>{p}</p>)}
    <ul>{LINKS.map((l) => <li key={l.name}><a href={l.url} target="_blank" rel="noreferrer">{l.name}</a></li>)}</ul>
  </div>
);

const Trash = () => (
  <div className="text">
    <h3>Things I threw out of this site</h3>
    <table><tbody>
      {[['workstation.glb', '149.3 MB'], ['Triangles in the speaker', '1,479,542'], ['Triangles in the mouse', '527,665'], ['Triangles in this very bin', '192,880'], ['Click to open screen', '1']].map(([a, b]) => (
        <tr key={a}><td>{a}</td><td>{b}</td></tr>
      ))}
    </tbody></table>
  </div>
);

export const APPS: Record<AppId, { title: string; size: [number, number]; view: (p: AppProps) => React.ReactNode }> = {
  projects: { title: 'Projects', size: [720, 440], view: (p) => <Finder {...p} /> },
  browser: { title: 'Browser', size: [740, 470], view: (p) => <Browser {...p} /> },
  vsim: { title: 'SiliconVSim', size: [660, 500], view: () => <VSim /> },
  terminal: { title: 'Terminal', size: [620, 380], view: (p) => <Terminal {...p} /> },
  about: { title: 'My story', size: [520, 400], view: () => <About /> },
  trash: { title: 'Trash', size: [480, 340], view: () => <Trash /> },
};
