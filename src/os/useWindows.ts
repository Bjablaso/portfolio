import { useReducer } from 'react';

export type AppId = 'projects' | 'browser' | 'vsim' | 'terminal' | 'about' | 'trash';
export interface Win { id: AppId; x: number; y: number; hidden: boolean; max: boolean; arg?: string }

// The array is the stack: the last window is in front, as in the first version's Map.
type Act =
  | { do: 'open'; id: AppId; arg?: string }
  | { do: 'front' | 'close' | 'hide' | 'max'; id: AppId }
  | { do: 'move'; id: AppId; x: number; y: number };

function reduce(stack: Win[], a: Act): Win[] {
  const w = stack.find((x) => x.id === a.id);
  const rest = stack.filter((x) => x.id !== a.id);
  if (a.do === 'open') {
    const n = stack.length;
    const fresh: Win = { id: a.id, x: 8 + ((n * 5) % 24), y: 2 + ((n * 4) % 12), hidden: false, max: false };
    return [...rest, { ...(w ?? fresh), hidden: false, arg: a.arg ?? w?.arg }];
  }
  if (!w) return stack;
  switch (a.do) {
    case 'front': return stack.at(-1) === w ? stack : [...rest, w];
    case 'close': return rest;
    case 'hide': return [{ ...w, hidden: true }, ...rest];
    case 'max': return [...rest, { ...w, max: !w.max }];
    case 'move': return stack.map((x) => (x === w ? { ...w, x: a.x, y: a.y } : x));
  }
}

export const useWindows = (first: AppId) =>
  useReducer(reduce, first, (id) => reduce([], { do: 'open', id }));
