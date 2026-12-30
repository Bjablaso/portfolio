import { useEffect, useRef, useState } from 'react';
import chrome from '../assets/chrome.svg';
import finder from '../assets/finder.svg';
import story from '../assets/story.webp';
import { ABOUT, LANGUAGES, LINKS, PROJECTS, TOOLS } from '../content';
import { Finder } from './Finder';
import { Story } from './Story';
import { VSim } from './VSim';
import type { AppId } from './useWindows';

export type Open = (id: AppId, arg?: string) => void;
export interface AppProps { open: Open; leave: () => void; arg?: string; recent: AppId[] }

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
      <div className="hero" style={{ background: p.color }}>
        <h3>{p.title}</h3>
        <p className="lead">{p.line}</p>
      </div>
      <div className="text">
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

const Trash = () => (
  <div className="trash">
    <h3>Things I threw out of this site</h3>
    <table><tbody>
      {[['workstation.glb', '149.3 MB'], ['Triangles in the speaker', '1,479,542'], ['Triangles in the mouse', '527,665'], ['Triangles in this very bin', '192,880'], ['Click to open screen', '1']].map(([a, b]) => (
        <tr key={a}><td>{a}</td><td>{b}</td></tr>
      ))}
    </tbody></table>
  </div>
);

const tile = (fill: string, path: React.ReactNode) => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill={fill} />{path}</svg>
);
const pen = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

interface App { title: string; kind: string; size: [number, number]; icon: React.ReactNode; view: (p: AppProps) => React.ReactNode }

// To add an app: put its id in AppId (useWindows.ts) and one entry here.
// The dock, Finder and search all read this list.
export const APPS: Record<AppId, App> = {
  finder: { title: 'Finder', kind: 'System', size: [760, 470], icon: <img src={finder} alt="" />, view: (p) => <Finder {...p} /> },
  browser: { title: 'Browser', kind: 'Projects', size: [740, 530], icon: <img src={chrome} alt="" className="round" />, view: (p) => <Browser {...p} /> },
  vsim: {
    title: 'SiliconVSim', kind: 'Game', size: [700, 520], view: () => <VSim />,
    icon: tile('#c9401f', <><path d="M10 38V23h11v15z" fill="#fff" /><path d="M27 38V10h11v28z" fill="#f6cf5b" /></>),
  },
  terminal: {
    title: 'Terminal', kind: 'Developer', size: [620, 380], view: (p) => <Terminal {...p} />,
    icon: tile('#474353', <path d="M12 16l8 7-8 7M24 32h12" stroke="#fff" strokeWidth="3.4" {...pen} />),
  },
  about: { title: 'My story', kind: 'Story', size: [700, 470], icon: <img src={story} alt="" className="white" />, view: () => <Story /> },
  trash: {
    title: 'Trash', kind: 'System', size: [480, 360], view: () => <Trash />,
    icon: tile('#d9dbe2', <path d="M14 16h20l-2.5 21h-15zM12 12h24M21 21v11M27 21v11" stroke="#3b3d47" strokeWidth="2.8" {...pen} />),
  },
};
