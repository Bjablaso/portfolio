// Canvas-drawn textures: the whiteboard and the sleeping monitor.
import { CanvasTexture, SRGBColorSpace } from 'three';

const texture = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export async function whiteboard() {
  await document.fonts.load('60px "Patrick Hand"').catch(() => undefined);
  return texture(1500, 920, (c) => {
    c.fillStyle = '#f7f7f3';
    c.fillRect(0, 0, 1500, 920);
    c.lineCap = c.lineJoin = 'round';
    const pen = (color: string, w = 7) => { c.strokeStyle = c.fillStyle = color; c.lineWidth = w; };
    const say = (s: string, x: number, y: number, size: number, tilt = 0) => {
      c.save(); c.translate(x, y); c.rotate(tilt); c.font = `${size}px "Patrick Hand", cursive`; c.fillText(s, 0, 0); c.restore();
    };
    const line = (...p: number[]) => {
      c.beginPath(); c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]);
      c.stroke();
    };
    const box = (x: number, y: number, w: number, h: number) => {
      c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + w, y + 5); c.lineTo(x + w - 5, y + h); c.lineTo(x, y + h - 4); c.closePath(); c.stroke();
    };
    const head = (x: number, y: number, a: number) => {
      for (const d of [2.6, -2.6]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 * Math.cos(a + d), y + 30 * Math.sin(a + d)); c.stroke(); }
    };
    pen('#1b1b1f');
    say('Make the desk load fast', 80, 125, 92, -0.012);
    line(80, 150, 420, 138, 800, 146);

    say('149 MB', 90, 330, 130, -0.03);
    pen('#d8402f', 11);
    line(75, 305, 260, 270, 455, 285);
    line(80, 325, 280, 300, 460, 262);
    pen('#1b1b1f');
    line(500, 285, 590, 240, 680, 275); head(680, 275, 0.45);
    pen('#1f7a4d', 9);
    say('1.3 MB', 725, 335, 150, 0.01);
    c.beginPath(); c.ellipse(910, 285, 235, 105, -0.03, 0, 7); c.stroke();

    // The culprit: one Bluetooth speaker.
    pen('#1b1b1f', 6);
    c.beginPath(); c.roundRect(1215, 195, 200, 92, 42); c.stroke();
    c.beginPath(); c.ellipse(1240, 241, 15, 40, 0, 0, 7); c.stroke();
    line(1290, 215, 1290, 240, 1290, 268); line(1330, 215, 1330, 240, 1330, 268); line(1370, 215, 1370, 240, 1370, 268);
    say('1.49M triangles?!', 1160, 345, 48, -0.02);

    pen('#1d4fb8', 7);
    const y = 520;
    [['words first', 'plain HTML'], ['then the desk', 'behind the text'], ['draw on demand', 'idle = 0 frames']].forEach(([a, b], i) => {
      const x = 90 + i * 470;
      box(x, y, 370, 170);
      say(a, x + 26, y + 78, 56);
      say(b, x + 28, y + 136, 46);
      if (i < 2) { line(x + 385, y + 85, x + 420, y + 70, x + 455, y + 85); head(x + 455, y + 85, 0.3); }
    });

    pen('#1b1b1f', 6);
    say('to do:', 90, 830, 60);
    ['find the slow part', 'fix the slow part', 'measure again'].forEach((s, i) => {
      const x = 270 + i * 410;
      c.strokeRect(x, 795, 38, 38);
      say(s, x + 56, 830, 50);
      pen('#1f7a4d', 9); line(x + 6, 812, x + 14, 826, x + 18, 828); line(x + 18, 828, x + 30, 800, x + 48, 782); pen('#1b1b1f', 6);
    });
  });
}

export async function sleepingScreen(wallpaper: string) {
  const img = new Image();
  img.src = wallpaper;
  await img.decode().catch(() => undefined);
  return texture(1480, 801, (c) => {
    c.fillStyle = '#5a4468';
    c.fillRect(0, 0, 1480, 801);
    if (img.width) c.drawImage(img, 0, -62, 1480, 925);
    c.fillStyle = '#1b1422b0';
    c.fillRect(0, 0, 1480, 40);
    c.fillStyle = '#fff';
    c.font = '600 21px "Archivo Variable", sans-serif';
    c.fillText('Brandon Jablasone', 24, 27);
    c.textAlign = 'center';
    c.beginPath(); c.fillStyle = '#fff'; c.roundRect(560, 366, 360, 76, 6); c.fill();
    c.fillStyle = '#111';
    c.font = 'italic 700 34px "Archivo Variable", sans-serif';
    c.fillText('Click to sit down', 740, 416);
  });
}
