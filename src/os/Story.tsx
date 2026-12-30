import { useCallback, useEffect, useRef, useState } from 'react';
import { LINKS, STORY } from '../content';
import { calm } from '../rig';

const ink = '#15141a';
const ART: Record<string, React.ReactNode> = {
  wave: <><rect x="62" y="18" width="176" height="126" rx="12" fill="#fff" stroke={ink} strokeWidth="8" /><rect x="80" y="36" width="140" height="84" rx="4" fill="#7b3ff2" /><path d="M118 60v14M182 60v14M116 88q34 26 68 0" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M132 148h36l8 34h-52z" fill={ink} /><path d="M96 184h108" stroke={ink} strokeWidth="10" strokeLinecap="round" /><path d="M250 46l26-20M256 78l32-2M50 46L24 26M44 78l-32-2" stroke={ink} strokeWidth="8" strokeLinecap="round" /></>,
  desert: <><circle cx="205" cy="70" r="48" fill="#f6cf5b" /><path d="M0 160l70-60 46 34 60-52 124 78v40H0z" fill="#a8452a" /><path d="M0 170q150-34 300 0v30H0z" fill="#d9663f" /><path d="M86 184V74a14 14 0 0128 0v110zM86 142H66a12 12 0 01-12-12v-22a9 9 0 0118 0v16h14zM114 126h14v-22a9 9 0 0118 0v28a12 12 0 01-12 12h-20z" fill="#1f7a4d" /></>,
  code: <><rect x="50" y="24" width="200" height="128" rx="10" fill={ink} /><rect x="60" y="34" width="180" height="108" fill="#4b3a73" /><path d="M118 64l-28 24 28 24M182 64l28 24-28 24M162 56l-24 64" stroke="#f6cf5b" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M26 156h248l-14 20H40z" fill="#fff" /></>,
  cap: <><path d="M150 34L20 88l130 54 130-54z" fill={ink} /><path d="M78 118v44q72 40 144 0v-44l-72 30z" fill="#4b3a73" /><path d="M150 88l104 18v44" stroke="#f6cf5b" strokeWidth="7" fill="none" /><path d="M244 148h20l5 34h-30z" fill="#f6cf5b" /></>,
  desk: <><rect x="92" y="10" width="136" height="84" rx="7" fill={ink} /><rect x="100" y="18" width="120" height="68" fill="#f0895f" /><path d="M100 86V66l30-24 26 26 22-16 42 34z" fill="#4b3a73" /><path d="M150 94h20l6 26h-32z" fill="#fff" /><path d="M20 120h260v16H20zM34 136h16v58H34zM250 136h16v58h-16z" fill={ink} /><rect x="42" y="92" width="38" height="12" fill="#fff" /><rect x="38" y="106" width="44" height="14" fill="#d8331f" /><path d="M252 120V84M264 120V92" stroke="#f6cf5b" strokeWidth="7" strokeLinecap="round" /></>,
  road: <><circle cx="150" cy="84" r="52" fill="#f6cf5b" /><path d="M0 104q80-46 150-8t150-10v114H0z" fill="#2459c4" /><path d="M140 100h20l70 100H70z" fill={ink} /><path d="M150 108v12M150 132v18M150 164v28" stroke="#fff" strokeWidth="6" /></>,
};

const W = 600;
const at = (i: number) => 24 + (i * (W - 48)) / (STORY.length - 1);
const ROAD = `M${at(0)} 62` + STORY.slice(1).map((_, i) => {
  const [a, b, up] = [at(i), at(i + 1), i % 2 ? 40 : -34];
  return ` C${a + (b - a) * 0.35} ${62 + up} ${a + (b - a) * 0.65} ${62 + up} ${b} 62`;
}).join('');

export function Story() {
  const stops = useRef<HTMLDivElement>(null);
  const road = useRef<SVGPathElement>(null);
  const pin = useRef<SVGGElement>(null);
  const [here, setHere] = useState(0);

  const drive = useCallback(() => {
    const [box, path] = [stops.current, road.current];
    if (!box || !path) return;
    const t = box.scrollLeft / Math.max(1, box.scrollWidth - box.clientWidth);
    const p = path.getPointAtLength(path.getTotalLength() * t);
    pin.current?.setAttribute('transform', `translate(${p.x} ${p.y})`);
    setHere(Math.round(t * (STORY.length - 1)));
  }, []);
  useEffect(drive, [drive]);

  const go = (i: number) => {
    const box = stops.current!;
    box.scrollTo({ left: i * box.clientWidth, behavior: calm() ? 'auto' : 'smooth' });
  };

  return (
    <div className="story" onKeyDown={(e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) { e.preventDefault(); go(Math.max(0, Math.min(STORY.length - 1, here + step))); }
    }}>
      <div className="stops" ref={stops} onScroll={drive} tabIndex={0} role="group" aria-label="My story, scroll sideways">
        {STORY.map((s) => (
          <section key={s.title} style={{ background: s.color }}>
            <div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {s.links && <ul>{LINKS.map((l) => <li key={l.name}><a className="btn" href={l.url} target="_blank" rel="noreferrer">{l.name}</a></li>)}</ul>}
            </div>
            <svg viewBox="0 0 300 200" aria-hidden="true">{ART[s.art]}</svg>
          </section>
        ))}
      </div>
      <div className="trip">
        <button aria-label="Previous stop" disabled={!here} onClick={() => go(here - 1)}>←</button>
        <svg viewBox={`0 0 ${W} 104`} aria-hidden="true">
          <path ref={road} d={ROAD} fill="none" stroke={ink} strokeWidth="15" strokeLinecap="round" />
          <path d={ROAD} fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="9 9" />
          {STORY.map((s, i) => <circle key={s.title} cx={at(i)} cy="62" r="11" fill="#fff" stroke={ink} strokeWidth="5" onClick={() => go(i)} />)}
          <g ref={pin} transform={`translate(${at(0)} 62)`}><path d="M0 0C-7-15-19-22-19-36a19 19 0 0138 0C19-22 7-15 0 0z" fill="#7b3ff2" stroke="#fff" strokeWidth="3" /><circle cy="-36" r="7" fill="#fff" /></g>
        </svg>
        <button aria-label="Next stop" disabled={here === STORY.length - 1} onClick={() => go(here + 1)}>→</button>
      </div>
    </div>
  );
}
