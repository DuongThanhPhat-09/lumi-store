// Original interface artwork painted onto device displays.
import { canvas } from './kit.js';

const FONT = 'Manrope, "Segoe UI", sans-serif';
const text = (x, s, px, py, size, { weight = 500, color = '#fff', align = 'center', alpha = 1 } = {}) => {
  x.save(); x.globalAlpha = alpha; x.fillStyle = color; x.font = `${weight} ${size}px ${FONT}`; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, px, py); x.restore();
};

export const PALETTES = {
  dawn: ['#1b1d3a', '#5a4fcf', '#f0926b', '#ffd9a8'],
  mist: ['#dfe4ea', '#a8b8c9', '#5f7f9c', '#22384d'],
  dune: ['#f4e3cd', '#e2a878', '#b9583c', '#3c1f24'],
  moss: ['#e6eadb', '#a3b58e', '#4f7260', '#17302b'],
  ink: ['#0d0e14', '#23253a', '#4f46e5', '#a9a4ff'],
  rose: ['#fbe6e0', '#efb3a6', '#c2667a', '#472240'],
};

/** Layered translucent discs over a gradient: the house wallpaper. */
export function wallpaper(x, w, h, name = 'dawn', turn = 0) {
  const [a, b, c, d] = PALETTES[name];
  const g = x.createLinearGradient(0, 0, w * 0.4, h);
  g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const R = Math.max(w, h);
  [[0.95, 0.3, 0.5, c], [0.1, 0.72, 0.52, d], [0.85, 0.95, 0.46, b], [0.3, 1.12, 0.42, c]].forEach(([px, py, r, col], i) => {
    const X = w * (turn ? 1 - px : px), Y = h * py, q = x.createLinearGradient(X - R * r, Y - R * r, X + R * r * 0.5, Y + R * r * 0.6);
    q.addColorStop(0, col); q.addColorStop(1, col + '00');
    x.save(); x.globalAlpha = 0.85 - i * 0.12; x.fillStyle = q; x.beginPath(); x.arc(X, Y, R * r, 0, 7); x.fill(); x.restore();
  });
}

export const phoneScreen = (name, { dark = true, w = 720, h = 1500 } = {}) => canvas(w, h, (x) => {
  wallpaper(x, w, h, name);
  const color = dark ? '#fff' : '#1a1a1c';
  text(x, 'Tuesday 14 May', w / 2, h * 0.135, w * 0.05, { color, alpha: 0.9 });
  text(x, '9:41', w / 2, h * 0.205, w * 0.25, { color, weight: 500 });
  x.fillStyle = '#000'; x.beginPath(); x.arc(w / 2, h * 0.032, w * 0.028, 0, 7); x.fill();
  for (const px of [0.17, 0.83]) { x.fillStyle = dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.12)'; x.beginPath(); x.arc(w * px, h * 0.925, w * 0.068, 0, 7); x.fill(); }
  x.fillStyle = color; x.globalAlpha = 0.8; x.beginPath(); x.roundRect(w * 0.34, h * 0.977, w * 0.32, h * 0.0045, 4); x.fill();
});

export const desktopScreen = (name, { app = false, w = 1600, h = 1000 } = {}) => canvas(w, h, (x) => {
  wallpaper(x, w, h, name, 1);
  if (!app) return;
  const X = w * 0.13, Y = h * 0.13, W = w * 0.74, H = h * 0.72;
  x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 60; x.shadowOffsetY = 24; x.fillStyle = '#fbfbfa'; x.beginPath(); x.roundRect(X, Y, W, H, 14); x.fill(); x.restore();
  x.fillStyle = '#f0f0ee'; x.beginPath(); x.roundRect(X, Y, W * 0.2, H, [14, 0, 0, 14]); x.fill();
  for (let i = 0; i < 7; i++) { x.fillStyle = i === 1 ? '#4f46e5' : '#cfcfcb'; x.beginPath(); x.roundRect(X + W * 0.03, Y + H * (0.12 + i * 0.075), W * (0.08 + (i % 3) * 0.02), 9, 5); x.fill(); }
  x.save(); x.beginPath(); x.roundRect(X + W * 0.23, Y + H * 0.08, W * 0.74, H * 0.44, 8); x.clip(); x.translate(X + W * 0.23, Y + H * 0.08); wallpaper(x, W * 0.74, H * 0.44, name === 'ink' ? 'dune' : 'ink'); x.restore();
  for (let i = 0; i < 3; i++) { x.fillStyle = '#ececea'; x.beginPath(); x.roundRect(X + W * (0.23 + i * 0.2535), Y + H * 0.57, W * 0.233, H * 0.25, 8); x.fill(); }
  for (let i = 0; i < 2; i++) { x.fillStyle = '#d6d6d2'; x.beginPath(); x.roundRect(X + W * 0.23, Y + H * (0.87 + i * 0.045), W * (0.5 - i * 0.16), 9, 5); x.fill(); }
});

export const tabletScreen = () => canvas(1100, 1560, (x, w, h) => {
  x.fillStyle = '#f7f3ec'; x.fillRect(0, 0, w, h);
  const S = [['#e2a878', 0.62, 0.36, 0.27], ['#2f4a3e', 0.36, 0.55, 0.2], ['#4f46e5', 0.66, 0.68, 0.13], ['#b9583c', 0.3, 0.32, 0.09]];
  S.forEach(([c, a, b, r]) => { x.fillStyle = c; x.globalAlpha = 0.92; x.beginPath(); x.arc(w * a, h * b, w * r, 0, 7); x.fill(); });
  x.globalAlpha = 1; x.strokeStyle = '#1f1f22'; x.lineWidth = 5; x.lineCap = 'round';
  for (let i = 0; i < 11; i++) { x.beginPath(); x.moveTo(w * 0.12, h * (0.79 + i * 0.011)); x.bezierCurveTo(w * 0.35, h * (0.74 + i * 0.014), w * 0.6, h * (0.86 + i * 0.006), w * 0.9, h * (0.77 + i * 0.013)); x.stroke(); }
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w * 0.3, h * 0.93, w * 0.4, h * 0.045, 40); x.fill();
  ['#1f1f22', '#b9583c', '#e2a878', '#2f4a3e', '#4f46e5'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(w * (0.36 + i * 0.07), h * 0.9525, 21, 0, 7); x.fill(); });
});

/** Watch face for the squared case: large numerals with activity arcs. */
export const watchSquare = (accent = '#ff8a5c') => canvas(780, 900, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  text(x, '10', w * 0.42, h * 0.3, 330, { weight: 600 });
  text(x, '09', w * 0.42, h * 0.63, 330, { weight: 600, color: accent });
  text(x, 'TUE 14', w * 0.24, h * 0.88, 54, { alpha: 0.75 });
  [[accent, 0.78, 0], ['#8f8aff', 0.6, 1], ['#7fd6b5', 0.45, 2]].forEach(([c, v, i]) => {
    x.lineWidth = 17; x.lineCap = 'round'; const r = 84 - i * 25, cx = w * 0.8, cy = h * 0.835;
    x.strokeStyle = c + '38'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.strokeStyle = c; x.beginPath(); x.arc(cx, cy, r, -1.57, -1.57 + v * 6.28); x.stroke();
  });
});

/** Analogue dial for the round case. */
export const watchRound = (dial = '#14161c', accent = '#ff8a5c', ink = '#fff') => canvas(1000, 1000, (x, w) => {
  const c = w / 2; x.fillStyle = dial; x.fillRect(0, 0, w, w); x.translate(c, c);
  for (let i = 0; i < 60; i++) { x.save(); x.rotate((i * Math.PI) / 30); x.fillStyle = ink; x.globalAlpha = i % 5 ? 0.35 : 1; x.fillRect(i % 5 ? -2 : -5, -c * 0.93, i % 5 ? 4 : 10, i % 5 ? 22 : 62); x.restore(); }
  x.strokeStyle = ink + '44'; x.lineWidth = 5; x.beginPath(); x.arc(0, c * 0.42, c * 0.2, 0, 7); x.stroke();
  x.strokeStyle = accent; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.arc(0, c * 0.42, c * 0.2, -1.57, 2.6); x.stroke();
  text(x, '7.2k', 0, c * 0.425, 54, { color: ink, weight: 600 }); text(x, 'TUE 14', 0, -c * 0.4, 46, { color: ink, alpha: 0.7 });
  const hand = (a, l, t, col) => { x.save(); x.rotate(a); x.fillStyle = col; x.beginPath(); x.roundRect(-t / 2, -l, t, l + 40, t / 2); x.fill(); x.restore(); };
  hand((10.15 / 12) * 6.283, c * 0.5, 26, ink); hand((9 / 60) * 6.283, c * 0.76, 20, ink); hand((36 / 60) * 6.283, c * 0.82, 6, accent);
  x.fillStyle = accent; x.beginPath(); x.arc(0, 0, 20, 0, 7); x.fill();
});

export const bandScreen = (accent) => canvas(420, 900, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  text(x, '10', w / 2, h * 0.24, 230, { weight: 600 }); text(x, '09', w / 2, h * 0.45, 230, { weight: 600 });
  x.lineWidth = 22; x.lineCap = 'round'; x.strokeStyle = '#2b2b30'; x.beginPath(); x.arc(w / 2, h * 0.75, 104, 0, 7); x.stroke(); x.strokeStyle = accent; x.beginPath(); x.arc(w / 2, h * 0.75, 104, -1.57, 2.9); x.stroke();
  text(x, '72', w / 2, h * 0.752, 84, { weight: 600 });
});

export const thermostatScreen = () => canvas(1000, 1000, (x, w) => {
  x.fillStyle = '#0a0a0c'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2);
  for (let i = 0; i <= 60; i++) { x.save(); x.rotate(((i - 30) * 4.6 * Math.PI) / 180); const on = i > 14 && i < 39; x.fillStyle = on ? '#ff9a5f' : '#4b4b52'; x.beginPath(); x.roundRect(-4, -w * 0.43, 8, on ? 58 : 44, 4); x.fill(); x.restore(); }
  text(x, '21°', 14, 0, 290, { weight: 500 }); text(x, 'Heating', 0, -170, 50, { color: '#ff9a5f' }); text(x, 'Living room', 0, 190, 46, { alpha: 0.6 });
});

export const hubScreen = () => canvas(1500, 920, (x, w, h) => {
  wallpaper(x, w, h, 'dune', 1);
  text(x, '8:30', w * 0.06, h * 0.2, 190, { align: 'left', weight: 500, color: '#2b1a1a' });
  text(x, 'Two events today', w * 0.064, h * 0.35, 44, { align: 'left', color: '#2b1a1a', alpha: 0.8 });
  ['Lights', 'Climate', 'Music', 'Door'].forEach((s, i) => {
    const X = w * (0.06 + i * 0.225), Y = h * 0.64, W = w * 0.205, H = h * 0.27;
    x.fillStyle = i === 0 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.55)'; x.beginPath(); x.roundRect(X, Y, W, H, 28); x.fill();
    text(x, s, X + 34, Y + H - 88, 44, { align: 'left', weight: 600, color: '#2b1a1a' }); text(x, ['4 on', '21°', 'Paused', 'Locked'][i], X + 34, Y + H - 40, 36, { align: 'left', color: '#2b1a1a', alpha: 0.65 });
    x.fillStyle = i === 0 ? '#e2894a' : '#2b1a1a'; x.globalAlpha = i === 0 ? 1 : 0.55; x.beginPath(); x.arc(X + 60, Y + 62, 25, 0, 7); x.fill(); x.globalAlpha = 1;
  });
});

export const recordLabel = (accent) => canvas(512, 512, (x, w) => {
  x.fillStyle = accent; x.fillRect(0, 0, w, w); x.fillStyle = '#f4efe6'; x.beginPath(); x.arc(w / 2, w / 2, 150, Math.PI, 0); x.fill();
  text(x, 'SIDE A', w / 2, 350, 40, { weight: 700, color: '#f4efe6' });
});
