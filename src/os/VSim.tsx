import { useEffect, useRef, useState } from 'react';
import { calm } from '../rig';
import { battle, ROSTER } from './battle';
import type { Turn } from './battle';

const FLOORS = 10;

export function VSim() {
  const [pick, setPick] = useState<[number, number]>([0, 1]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [shown, setShown] = useState(0);
  const end = useRef<HTMLLIElement>(null);
  const teams = [ROSTER[pick[0]], ROSTER[pick[1]]];
  const now = turns[shown - 1];
  const before = turns[shown - 2];
  const busy = shown < turns.length;

  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setShown((n) => n + 1), calm() ? 0 : 520);
    return () => clearTimeout(t);
  }, [busy, shown]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [shown]);

  const choose = (side: 0 | 1, i: number) => {
    const other = side ? 0 : 1;
    const next: [number, number] = [...pick];
    if (next[other] === i) next[other] = pick[side]; // picked the rival: swap
    next[side] = i;
    setPick(next); setTurns([]); setShown(0);
  };

  const side = (n: 0 | 1) => {
    const team = teams[n];
    const read = (t?: Turn) => (t ? (n ? t.b : t.a) : team.revenue);
    const left = Math.max(0, read(now));
    const hit = !!now && !now.end && read(now) < read(before);
    const lit = Math.min(FLOORS, Math.ceil((left / team.revenue) * FLOORS));
    return (
      <div key={`${n}${hit ? shown : ''}`} className={`side${n ? ' two' : ''}${hit ? ' hit' : ''}${left === 0 ? ' lost' : ''}`}>
        <div className="info">
          <label htmlFor={`pick-${n}`}>{n ? 'Google’s side' : 'Apple’s side'}</label>
          <select id={`pick-${n}`} value={pick[n]} disabled={busy} onChange={(e) => choose(n, +e.target.value)}>
            {ROSTER.map((r, i) => <option key={r.name} value={i}>{r.name}</option>)}
          </select>
          <big>${left.toLocaleString('en-US')}</big>
          <p>revenue left<br />Hits for ${team.attack.toLocaleString('en-US')}<br />{team.type}, {team.share}% share</p>
        </div>
        <div className="tower" aria-hidden="true">{Array.from({ length: FLOORS }, (_, i) => <i key={i} className={FLOORS - i <= lit ? 'lit' : ''} />)}</div>
      </div>
    );
  };

  return (
    <div className="vsim">
      <div className="ring">
        {side(0)}{side(1)}
        <button className="versus" disabled={busy} onClick={() => { setTurns(battle(teams[0], teams[1])); setShown(1); }}>
          {busy ? 'Battling…' : turns.length ? 'Battle again' : 'Start the battle'}
        </button>
      </div>
      <ol aria-live="polite">
        {turns.slice(0, shown).map((t, i) => (
          <li key={i} ref={i === shown - 1 ? end : undefined} className={t.end ? 'won' : t.text.startsWith(teams[0].name) ? 'a' : 'b'}>{t.text}</li>
        ))}
        {!turns.length && <li>It’s the fourth quarter: competitive battles. Revenue is health and net income is attack. This is a browser version of the battle in my Java project.</li>}
      </ol>
    </div>
  );
}
