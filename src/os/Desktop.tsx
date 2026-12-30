import { useEffect, useRef, useState } from 'react';
import wallpaper from '../assets/wallpaper.webp';
import { useClock } from '../useClock';
import { SCREEN_ASPECT, SEAT_MARGIN } from '../scene/stops';
import { APPS } from './apps';
import { useWindows } from './useWindows';
import type { AppId, Win } from './useWindows';

const IDS = Object.keys(APPS) as AppId[];
const isApp = (s: string): s is AppId => (IDS as string[]).includes(s);

export default function Desktop({ first, onLeave, full }: { first: string; onLeave: () => void; full: boolean }) {
  const [stack, act] = useWindows(isApp(first) ? first : 'finder');
  const [query, setQuery] = useState<string | null>(null);
  const [recent, setRecent] = useState<AppId[]>(isApp(first) ? [first] : []);
  const now = useClock();
  const desk = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const front = stack.at(-1);
  const active = front && !front.hidden ? front.id : null;
  const open = (id: AppId, arg?: string) => { setRecent((r) => [id, ...r.filter((x) => x !== id)]); act({ do: 'open', id, arg }); setQuery(null); };
  const found = query === null ? [] : IDS.filter((i) => APPS[i].title.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => { root.current?.focus(); }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (query !== null) setQuery(null); else onLeave(); }
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setQuery(''); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [query, onLeave]);

  const grab = (e: React.PointerEvent<HTMLElement>, w: Win) => {
    if (w.max || full || (e.target as HTMLElement).closest('button')) return;
    const el = e.currentTarget;
    const box = desk.current!.getBoundingClientRect();
    const win = el.parentElement!.getBoundingClientRect();
    const [dx, dy] = [e.clientX - win.left, e.clientY - win.top];
    el.setPointerCapture(e.pointerId);
    const move = (m: PointerEvent) => {
      const x = Math.max(80 - win.width, Math.min(box.width - 80, m.clientX - box.left - dx));
      const y = Math.max(0, Math.min(box.height - 60, m.clientY - box.top - dy));
      act({ do: 'move', id: w.id, x: (x / box.width) * 100, y: (y / box.height) * 100 });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('lostpointercapture', () => el.removeEventListener('pointermove', move), { once: true });
  };

  return (
    <div
      className={`os${full ? ' full' : ''}`} ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Brandon’s computer"
      style={{ '--ratio': SCREEN_ASPECT, '--margin': SEAT_MARGIN, backgroundImage: `url(${wallpaper})` } as React.CSSProperties}
    >
      <div className="menubar">
        <b>{active ? APPS[active].title : 'Brandon’s desk'}</b>
        <button onClick={() => setQuery(query === null ? '' : null)} aria-expanded={query !== null}>Search</button>
        <time>{now?.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</time>
        <button className="leave" onClick={onLeave}>Stand up</button>
      </div>

      <div className="desk" ref={desk}>
        <button className="icon" onClick={() => open('about')}>{APPS.about.icon}My story</button>
        {IDS.map((id) => {
          const z = stack.findIndex((w) => w.id === id);
          const w = stack[z];
          if (!w || w.hidden) return null;
          const { title, size, view } = APPS[id];
          return (
            <section
              key={id} data-app={id} aria-label={title} onPointerDown={() => act({ do: 'front', id })}
              className={`win${w.max || full ? ' max' : ''}${id === active ? ' front' : ''}`}
              style={{ left: `${w.x}%`, top: `${w.y}%`, zIndex: z + 1, width: size[0], height: size[1] }}
            >
              <header onPointerDown={(e) => grab(e, w)} onDoubleClick={() => act({ do: 'max', id })}>
                <button className="c" aria-label={`Close ${title}`} onClick={() => act({ do: 'close', id })} />
                <button className="m" aria-label={`Minimise ${title}`} onClick={() => act({ do: 'hide', id })} />
                {!full && <button className="z" aria-label={`Resize ${title}`} onClick={() => act({ do: 'max', id })} />}
                <span>{title}</span>
              </header>
              <div className="body">{view({ open, leave: onLeave, arg: w.arg, recent })}</div>
            </section>
          );
        })}
        {query !== null && (
          <form className="search" onSubmit={(e) => { e.preventDefault(); if (found[0]) open(found[0]); }}>
            <input id="os-search" autoFocus aria-label="Search apps" placeholder="Open an app" value={query} onChange={(e) => setQuery(e.target.value)} />
            {found.map((id) => <button type="button" key={id} onClick={() => open(id)}>{APPS[id].icon}{APPS[id].title}</button>)}
            {!found.length && <p>No app with that name.</p>}
          </form>
        )}
      </div>

      <nav className="dock" aria-label="Apps">
        {IDS.map((id) => (
          <button key={id} aria-label={APPS[id].title} title={APPS[id].title} onClick={() => open(id)} className={stack.some((w) => w.id === id) ? 'on' : ''}>{APPS[id].icon}</button>
        ))}
      </nav>
    </div>
  );
}
