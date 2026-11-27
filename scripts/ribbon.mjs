// Port CPU du shader de ruban de ListFM (frontend/src/lib/pixelRibbon.js, chemin hors Dashboard :
// pas de track, pas de zones calmes, pas de trous, pas de travail en fond). Même formule, même dither b8,
// même rampe Braise. Sort des images RGBA brutes sur stdout (pour ffmpeg).
// Usage : node ribbon.mjs W H frames fps heat [angle off loose] > out.rgba
// ROT=0 : pas de rotation ni de dérive verticale (ruban droit). WAVE : part des ondulations le long du ruban (1 = site).
const [W = 240, H = 40, FRAMES = 1, FPS = 12, HEAT = 2, ANGLE = 0, OFF = 0, LOOSE = 1, T0 = 0, SPEED = 1, LOOP = 0, ROT = 1, WAVE = 1] = process.argv.slice(2).map(Number);
const PAL = ["#370617", "#6a040f", "#9d0208", "#d00000", "#dc2f02", "#e85d04", "#f48c06", "#faa307", "#ffba08"].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const ramp = [PAL[0], PAL[1], PAL[2 + HEAT], PAL[3 + HEAT]];
const hot = [PAL[7], PAL[8]];
const COLS = [0.07, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.14, 0.13, 0.12]; // scène « auth »
const EDGE = 0.15;
const fract = (x) => x - Math.floor(x);
const b2 = (x, y) => { x = Math.floor(x); y = Math.floor(y); return fract(x / 2 + y * y * 0.75); };
const b4 = (x, y) => b2(0.5 * x, 0.5 * y) * 0.25 + b2(x, y);
const b8 = (x, y) => b4(0.5 * x, 0.5 * y) * 0.25 + b2(x, y);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const asp = W / H;
const buf = Buffer.alloc(W * H * 4);
for (let f = 0; f < FRAMES; f++) {
  // LOOP>0 : le temps fait un aller-retour doux (sinus) sur LOOP secondes, pour une boucle sans saut.
  const time = LOOP > 0 ? T0 + LOOP * 0.5 * (1 - Math.cos((2 * Math.PI * f) / FRAMES)) : T0 + (f / FPS) * SPEED;
  const t = time, w = time, loose = LOOSE;
  const th = ANGLE + ROT * loose * 0.22 * Math.sin(w * 0.09);
  const cs = Math.cos(th), sn = Math.sin(th);
  buf.fill(0);
  for (let cy = 0; cy < H; cy++) {
    for (let cx = 0; cx < W; cx++) {
      const ux = (cx + 0.5) / W, uy = (cy + 0.5) / H;
      const vx = (ux - 0.5) * asp, vy = uy - 0.5;
      const qx = cs * vx + sn * vy, qy = -sn * vx + cs * vy; // mat2 GLSL (colonnes)
      const s = Math.min(1, Math.max(0, qx / asp + 0.5));
      const xs = s * 11; const i = Math.min(10, Math.max(0, Math.floor(xs)));
      let hw = COLS[i] + (COLS[i + 1] - COLS[i]) * ss(0, 1, xs - i);
      hw += loose * 0.012 * (Math.sin(s * 9 + t * 0.5) * 0.5 + Math.sin(s * 17 - t * 0.35 + 1.3) * 0.25);
      const c = OFF + loose * (ROT * 0.2 * Math.sin(w * 0.13) + WAVE * (0.09 * Math.sin(qx * 3 + w * 0.21) + 0.045 * Math.sin(qx * 7 - w * 0.31)));
      const v = Math.min(1, Math.max(0, (hw - Math.abs(qy - c)) / EDGE));
      const idx = Math.floor(v * 4 + b8(cx, cy));
      if (idx < 1) continue;
      const tone = Math.min(idx, 6) - 1;
      const col = tone < 4 ? ramp[tone] : hot[tone - 4];
      const o = ((H - 1 - cy) * W + cx) * 4; // GL : y vers le haut
      buf[o] = col[0]; buf[o + 1] = col[1]; buf[o + 2] = col[2]; buf[o + 3] = 255;
    }
  }
  process.stdout.write(Buffer.from(buf));
}
