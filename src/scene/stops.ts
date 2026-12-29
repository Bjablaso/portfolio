type V3 = [number, number, number];
export interface Stop {
  id: string;
  at: V3; // what the camera looks at
  from: V3; // where it stands
  fit: [number, number]; // width and height, in desk units, that must stay in view
  chair: number; // how far the chair is rolled back
  light: number; // 1 day, 0 night
  room: string;
}

// One stop per section, in page order. The room colours follow the wallpaper's sunset.
export const STOPS: Stop[] = [
  { id: 'home', at: [-2, 21, 0], from: [-68, 57, 124], fit: [88, 94], chair: 0, light: 1, room: '#f6cf5b' },
  { id: 'work', at: [1.6, 25.5, -10], from: [-20, 31, 44], fit: [33, 25], chair: 42, light: 1, room: '#f0895f' },
  { id: 'skills', at: [1.5, 11.8, 3.6], from: [15, 42, 36], fit: [30, 17], chair: 42, light: 1, room: '#eca7b3' },
  { id: 'experience', at: [-19.6, 14, 1.4], from: [-50, 36, 38], fit: [22, 17], chair: 10, light: 1, room: '#bba8dc' },
  { id: 'education', at: [-24.8, 12.4, 7.6], from: [-36, 27, 36], fit: [17, 12], chair: 10, light: 1, room: '#86a9dd' },
  { id: 'build', at: [0, 49.4, -24], from: [-14, 47, 42], fit: [41, 28], chair: 0, light: 0.9, room: '#7cc3c4' },
  { id: 'contact', at: [-1, 21, 2], from: [52, 44, 128], fit: [88, 78], chair: 0, light: 0, room: '#191622' },
];

export const SCREEN = { x: [-9.76, 13.06], y: [20.94, 33.29], z: -10.1 } as const;
const W = SCREEN.x[1] - SCREEN.x[0];
const H = SCREEN.y[1] - SCREEN.y[0];
export const SEAT_MARGIN = 1.1;
export const SCREEN_ASPECT = W / H;
export const SEAT: Stop = {
  id: 'seat',
  at: [(SCREEN.x[0] + SCREEN.x[1]) / 2, (SCREEN.y[0] + SCREEN.y[1]) / 2, SCREEN.z],
  from: [(SCREEN.x[0] + SCREEN.x[1]) / 2, (SCREEN.y[0] + SCREEN.y[1]) / 2, 62],
  fit: [W * SEAT_MARGIN, H * SEAT_MARGIN],
  chair: 60,
  light: 1,
  room: '#f0895f',
};

// Labels pinned to objects on the first screen.
export const SPOTS: { to: string; label: string; p: V3 }[] = [
  { to: 'build', label: 'How it’s built', p: [17, 61, -24] },
  { to: 'work', label: 'Work', p: [13.5, 32, -9] },
  { to: 'skills', label: 'Skills', p: [18, 12, 6] },
  { to: 'experience', label: 'Experience', p: [-24, 18, -2] },
  { to: 'education', label: 'Education', p: [-31, 11.5, 11] },
];
