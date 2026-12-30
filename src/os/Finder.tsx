import { useState } from 'react';
import { APPS } from './apps';
import type { AppProps } from './apps';
import type { AppId } from './useWindows';

type Place = 'Recents' | 'Applications' | 'Desktop';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const Draw = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" {...line}><path d={d} /></svg>;
const PLACES: Record<Place, string> = {
  Recents: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2',
  Applications: 'M5 20L12 4l7 16M8 14h12M3 14h1',
  Desktop: 'M3 5h18v12H3zM9 21h6',
};

const all = () => (Object.keys(APPS) as AppId[]).filter((id) => id !== 'finder');

export function Finder({ open, recent }: AppProps) {
  const [trail, setTrail] = useState<Place[]>(['Applications']);
  const [at, setAt] = useState(0);
  const [rows, setRows] = useState(false);
  const [picked, setPicked] = useState<AppId | null>(null);
  const [query, setQuery] = useState('');
  const place = trail[at];

  const visit = (p: Place) => {
    if (p !== place) { setTrail([...trail.slice(0, at + 1), p]); setAt(at + 1); }
    setPicked(null); setQuery('');
  };
  const source: Record<Place, AppId[]> = {
    Recents: recent.filter((id) => id !== 'finder'),
    Applications: all().sort((a, b) => APPS[a].title.localeCompare(APPS[b].title)),
    Desktop: ['about'],
  };
  const q = query.trim().toLowerCase();
  const list = (q ? source.Applications : source[place]).filter((id) => APPS[id].title.toLowerCase().includes(q));

  // Click selects and double-click opens, like a Mac. Enter and taps open straight away.
  const click = (e: React.MouseEvent, id: AppId) => {
    setPicked(id);
    if (e.detail === 0 || matchMedia('(pointer: coarse)').matches) open(id);
  };
  const row = (p: Place) => (
    <button key={p} aria-current={(!q && p === place) || undefined} onClick={() => visit(p)}><Draw d={PLACES[p]} />{p}</button>
  );

  return (
    <div className="finder">
      <nav aria-label="Finder sidebar">
        {row('Recents')}
        <p>Favorites</p>
        {row('Applications')}
        {row('Desktop')}
      </nav>
      <div className="pane">
        <div className="bartop">
          <button aria-label="Back" disabled={!at} onClick={() => { setAt(at - 1); setPicked(null); }}><Draw d="M15 5l-7 7 7 7" /></button>
          <button aria-label="Forward" disabled={at === trail.length - 1} onClick={() => { setAt(at + 1); setPicked(null); }}><Draw d="M9 5l7 7-7 7" /></button>
          <b>{q ? 'Searching' : place}</b>
          <button aria-label="Show as icons" aria-pressed={!rows} onClick={() => setRows(false)}><Draw d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></button>
          <button aria-label="Show as list" aria-pressed={rows} onClick={() => setRows(true)}><Draw d="M4 6h16M4 12h16M4 18h16" /></button>
          <input id="finder-search" type="search" aria-label="Search applications" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && list[0]) open(list[0]); }} />
        </div>
        <ul className={`apps${rows ? ' rows' : ''}`}>
          {list.map((id) => (
            <li key={id}>
              <button aria-pressed={picked === id} onClick={(e) => click(e, id)} onDoubleClick={() => open(id)}>
                <span className="icon-box">{APPS[id].icon}</span><span>{APPS[id].title}</span><i>{APPS[id].kind}</i>
              </button>
            </li>
          ))}
          {!list.length && <li className="none">{q ? 'No app with that name.' : 'Apps you open will show up here.'}</li>}
        </ul>
        <p className="count">{list.length} {list.length === 1 ? 'item' : 'items'}</p>
      </div>
    </div>
  );
}
