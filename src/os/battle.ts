// A browser rewrite of the fourth-quarter battle in SiliconVSim (Battle.java, RunSimulation.java).
// It does not run the Java, and leaves out the other three quarters. The rules kept:
// net income is attack, revenue is health, one swing in ten misses, and the winner
// takes 100 XP, $5,000 and 10 points of market share.

export interface Startup { name: string; type: string; attack: number; revenue: number; share: number }

const s = (name: string, type: string, attack: number, revenue: number, share: number): Startup => ({ name, type, attack, revenue, share });

export const ROSTER: Startup[] = [
  s('iCloud Services', 'Operating systems', 15000, 70000, 20),
  s('Google Ads', 'Social media', 13000, 80000, 18),
  s('FinBank', 'Fintech', 15000, 55000, 18),
  s('CloudSpace', 'Operating systems', 12000, 60000, 20),
  s('HealthTrack', 'Healthcare', 17000, 75000, 22),
  s('MediaStream', 'Social media', 14000, 50000, 15),
  s('HomeConnect', 'Real estate', 10000, 40000, 12),
  s('AdFusion', 'Healthcare', 16000, 65000, 19),
  s('EcoPower', 'Fintech', 20000, 90000, 25),
  s('AutoAI', 'Real estate', 13000, 70000, 21),
  s('ShopEase', 'Social media', 11000, 45000, 14),
  s('FitTech', 'Healthcare', 15000, 50000, 18),
];

export interface Turn { text: string; a: number; b: number; end?: boolean }

export function battle(one: Startup, two: Startup, roll = Math.random): Turn[] {
  const log: Turn[] = [];
  let [a, b] = [one.revenue, two.revenue];
  const hits = () => roll() <= 0.9;
  const usd = (n: number) => `$${Math.max(0, n).toLocaleString('en-US')}`;
  const win = (w: Startup, first: boolean) => {
    if (first) a += 5000; else b += 5000;
    log.push({ text: `${w.name} wins: +100 XP, +$5,000 revenue, market share up to ${w.share + 10}%.`, a, b, end: true });
  };
  for (;;) {
    if (hits()) { b -= one.attack; log.push({ text: `${one.name} attacks. ${two.name} falls to ${usd(b)}.`, a, b }); }
    else log.push({ text: `${one.name}’s attack missed.`, a, b });
    if (b <= 0) { win(one, true); return log; }
    if (hits()) { a -= two.attack; log.push({ text: `${two.name} attacks. ${one.name} falls to ${usd(a)}.`, a, b }); }
    else log.push({ text: `${two.name}’s attack missed.`, a, b });
    if (a <= 0) { win(two, false); return log; }
  }
}
