// Shared, non-React state between the page (scroll, buttons) and the 3D scene.
export const rig = {
  goal: 0, // which stop the scroll position is asking for, fractional between stops
  seat: 0, // 1 = sitting at the monitor
  yaw: 0, // drag to look around
  wake: () => {}, // ask the renderer for a frame
  arrived: () => {}, // called once the camera reaches the monitor
};

export const STACKED = 900; // below this the scene sits above the text
export const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// The part of the window the subject should sit in.
export function region(w: number, h: number) {
  return w < STACKED
    ? { x: 0, y: 64, w, h: h * 0.5 - 72 }
    : { x: w * 0.46, y: 64, w: w * 0.54, h: h - 88 };
}
