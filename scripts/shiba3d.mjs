// Shiba en pixel art avec du volume : la scène est faite d'ellipsoïdes et de chaînes de sphères,
// éclairée en haut à gauche, puis ramenée à la palette Braise de ListFM avec le même dither de Bayer.
// Contour sélectif sombre, reflets dans les yeux. Animé : queue, clignement, respiration, braises.
// Usage : node shiba3d.mjs DESIGN(sit|bust|loaf) SCALE FRAMES > out.rgba   (taille imprimée sur stderr)
const DESIGN = process.argv[2] || "sit", SCALE = +(process.argv[3] || 6), FRAMES = +(process.argv[4] || 48);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const RAMP = {
  fur: ["#6a040f", "#9d0208", "#dc2f02", "#e85d04", "#f48c06", "#faa307", "#ffba08"].map(hex),
  cream: ["#a8826a", "#d2b08e", "#ecd6b8", "#fff1dc", "#fffaf2"].map(hex),
  dark: ["#03071e", "#0d1430", "#1c2240"].map(hex),
};
const OUTLINE = hex("#370617"), BG = hex("#0a1830"), WHITE = [255, 255, 255];
const L = (() => { const v = [-0.5, -0.62, 0.6]; const n = Math.hypot(...v); return v.map((x) => x / n); })();
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const ell = (c, r, mat, extra = {}) => ({ kind: "e", c, r, mat, ...extra });
function chain(a, b, ra, rb, mat, n = 10) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = i / n; out.push(ell(a.map((v, k) => v + (b[k] - v) * t), Array(3).fill(ra + (rb - ra) * t), mat)); }
  return out;
}
function arc(center, R, a0, a1, r0, r1, mat, n = 14, plane = "xy") {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + (a1 - a0) * t;
    const p = plane === "xy" ? [center[0] + R * Math.cos(a), center[1] + R * Math.sin(a), center[2]] : [center[0] + R * Math.cos(a), center[1], center[2] + R * Math.sin(a)];
    out.push(ell(p, Array(3).fill(r0 + (r1 - r0) * t), mat));
  }
  return out;
}

// ---------- scènes ----------
function sceneSit(f) {
  const breathe = 1 + 0.025 * Math.sin((2 * Math.PI * f) / FRAMES * 2);
  const wag = 0.35 * Math.sin((2 * Math.PI * f) / 12);
  const blink = f % 24 === 20 || f % 24 === 21;
  const S = [];
  // queue enroulée derrière, à droite
  S.push(...arc([43, 33, -7], 5.2, -2.6 + wag, 2.4 + wag, 3.6, 2.4, "fur", 16));
  S.push(ell([43 + 5.2 * Math.cos(2.4 + wag), 33 + 5.2 * Math.sin(2.4 + wag), -6], [2.4, 2.4, 2.4], "cream"));
  S.push(ell([28, 39, 0], [13.5, 13 * breathe, 10], "fur")); // corps
  S.push(ell([18, 45, -1], [8.5, 8.5, 8], "fur"), ell([38, 45, -1], [8.5, 8.5, 8], "fur")); // cuisses
  S.push(ell([28, 37, 6], [8, 10 * breathe, 6], "cream")); // poitrail
  S.push(...chain([24, 37, 7], [24, 50, 8], 3.3, 3, "cream", 10), ...chain([32, 37, 7], [32, 50, 8], 3.3, 3, "cream", 10)); // pattes avant
  S.push(ell([23.6, 51.5, 9], [3.8, 2.2, 3], "cream"), ell([32.4, 51.5, 9], [3.8, 2.2, 3], "cream"));
  S.push(ell([14, 52, 2], [4.5, 2.2, 3], "cream"), ell([42, 52, 2], [4.5, 2.2, 3], "cream")); // pattes arrière
  // tête
  S.push(...chain([19.5, 12, 1], [16, 2.5, -1], 5, 1.2, "fur", 12), ...chain([36.5, 12, 1], [40, 2.5, -1], 5, 1.2, "fur", 12));
  S.push(...chain([20, 11.5, 3.6], [17, 5, 1.6], 2.8, 0.7, "cream", 10), ...chain([36, 11.5, 3.6], [39, 5, 1.6], 2.8, 0.7, "cream", 10));
  S.push(ell([28, 20, 3], [13.5, 11.5, 10], "fur"));
  S.push(ell([20.5, 25, 8.5], [6.2, 5, 5], "cream"), ell([35.5, 25, 8.5], [6.2, 5, 5], "cream")); // joues urajiro
  S.push(ell([28, 25.5, 11], [6.6, 4.8, 5.6], "cream")); // museau
  S.push(ell([28, 22.6, 15.6], [2.4, 1.6, 1.4], "dark")); // truffe
  S.push(ell([22, 19, 13], [2.1, blink ? 0.5 : 2.5, 1.2], "dark"), ell([34, 19, 13], [2.1, blink ? 0.5 : 2.5, 1.2], "dark"));
  S.push(ell([22, 14.6, 11.6], [1.5, 1, 1], "cream"), ell([34, 14.6, 11.6], [1.5, 1, 1], "cream")); // sourcils
  const marks = [
    { p: [28, 24], c: "dark" }, { p: [28, 25], c: "dark" }, { p: [27, 26], c: "dark" }, { p: [29, 26], c: "dark" }, { p: [26, 25], c: "dark" }, { p: [30, 25], c: "dark" },
  ];
  if (!blink) marks.push({ p: [21, 17], c: "white" }, { p: [33, 17], c: "white" });
  else for (const x of [20, 21, 22, 23, 33, 34, 35, 36]) marks.push({ p: [x, 19], c: "dark" }); // paupières fermées
  // Version resserrée : tout est rapproché de l'axe (x) sauf les yeux, la truffe et la bouche.
  const K = 0.78, sq = (x) => 28 + (x - 28) * K;
  for (const e of S) { e.c = [sq(e.c[0]), e.c[1], e.c[2]]; if (e.mat !== "dark") e.r = [e.r[0] * K, e.r[1], e.r[2]]; }
  for (const m of marks) m.p = [Math.round(sq(m.p[0] + 0.5) - 0.5), m.p[1]];
  for (const e of S) e.c[0] -= 6; for (const m of marks) m.p[0] -= 6; // recentrage dans une grille plus étroite
  return { S, marks, W: 44, H: 58, embersFrom: [[34, 26], [11, 3], [31, 3], [6, 40]] };
}

function sceneBust(f) {
  // tête de trois quarts (tournée vers la droite), plus grande, oreilles qui bougent
  const flick = f % 32 >= 28 ? 1 : 0, blink = f % 24 === 20 || f % 24 === 21;
  const S = [];
  S.push(ell([28, 46, -2], [15, 10, 9], "fur"), ell([31, 44, 5], [9, 8, 6], "cream")); // cou + poitrail
  S.push(...chain([17, 16, -1], [12, 3 - flick, -3], 6.5, 1.3, "fur", 12), ...chain([35, 14, -2], [39 + flick, 1, -4], 6.5, 1.3, "fur", 12));
  S.push(...chain([17.6, 15, 2.4], [13.5, 6 - flick, 0.4], 3.5, 0.8, "cream", 10), ...chain([35.5, 13.5, 1.6], [38.5 + flick, 5, -0.4], 3.5, 0.8, "cream", 10));
  S.push(ell([27, 26, 3], [16, 14, 12], "fur"));
  S.push(ell([22, 32, 9], [7, 6, 6], "cream"), ell([38, 31, 7], [6.5, 6, 6], "cream"));
  S.push(ell([32, 32.5, 12], [7.6, 5.4, 6.6], "cream")); // museau décalé = trois quarts
  S.push(ell([34.5, 29.4, 18.2], [2.8, 1.9, 1.4], "dark"));
  S.push(ell([22, 23.5, 15.5], [2.3, blink ? 0.5 : 2.7, 1.2], "dark"), ell([38, 22, 15.5], [2.1, blink ? 0.5 : 2.6, 1.2], "dark"));
  S.push(ell([21.5, 18.8, 15], [1.8, 1.1, 1], "cream"), ell([38, 17.4, 15], [1.6, 1.1, 1], "cream"));
  const marks = [{ p: [34, 31], c: "dark" }, { p: [34, 32], c: "dark" }, { p: [33, 33], c: "dark" }, { p: [35, 33], c: "dark" }, { p: [32, 32], c: "dark" }, { p: [36, 32], c: "dark" }];
  if (!blink) marks.push({ p: [21, 22], c: "white" }, { p: [37, 21], c: "white" });
  return { S, marks, W: 56, H: 58, embersFrom: [[12, 3], [40, 1], [50, 30], [6, 40]] };
}

function sceneLoaf(f) {
  // « shiba loaf » : couché en pain, de profil vers la gauche, queue enroulée sur le dos
  const breathe = 1 + 0.03 * Math.sin((2 * Math.PI * f) / FRAMES * 2), wag = 0.25 * Math.sin((2 * Math.PI * f) / 12);
  const blink = f % 24 === 20 || f % 24 === 21;
  const S = [];
  S.push(ell([34, 40, 0], [18, 10 * breathe, 10], "fur")); // corps
  S.push(ell([30, 45, 6], [12, 5, 5], "cream")); // ventre/patte
  S.push(ell([14, 47, 6], [7, 2.6, 3], "cream"), ell([20, 48, 8], [5, 2.2, 3], "cream")); // pattes avant
  S.push(ell([47, 46, 4], [6, 4, 5], "fur"), ell([46, 49, 7], [5, 2, 3], "cream")); // patte arrière
  S.push(...arc([44, 27, 1], 5.5, 0.4 + wag, 5.4 + wag, 3.4, 2.2, "fur", 18));
  S.push(ell([44 + 5.5 * Math.cos(5.4 + wag), 27 + 5.5 * Math.sin(5.4 + wag), 2], [2.2, 2.2, 2.2], "cream"));
  S.push(...chain([17, 21, 0], [15, 10, -1], 4.6, 1.1, "fur", 12), ...chain([25, 21, -2], [26, 10, -3], 4.4, 1.1, "fur", 12));
  S.push(...chain([16.6, 20, 2.4], [15.3, 13, 0.8], 2.5, 0.6, "cream", 10));
  S.push(ell([19, 29, 3], [11, 9.5, 9], "fur")); // tête
  S.push(ell([11, 33, 7], [6, 4.2, 5], "cream"), ell([17, 34, 8], [6, 4, 5], "cream")); // museau + joue
  S.push(ell([6.4, 31, 9.5], [2, 1.6, 1.4], "dark"));
  S.push(ell([14, 27, 10.4], [1.6, blink ? 0.4 : 1.9, 1.2], "dark"), ell([14.5, 23.8, 10.6], [1.4, 1, 1], "cream"));
  const marks = [{ p: [7, 33], c: "dark" }, { p: [8, 34], c: "dark" }, { p: [9, 34], c: "dark" }, { p: [10, 33], c: "dark" }];
  if (!blink) marks.push({ p: [13, 26], c: "white" });
  return { S, marks, W: 64, H: 58, embersFrom: [[44, 18], [15, 8], [26, 8], [58, 36]] };
}

const SCENES = { sit: sceneSit, bust: sceneBust, loaf: sceneLoaf };

function render(f) {
  const { S, marks, W, H, embersFrom } = SCENES[DESIGN](f);
  const zb = new Float32Array(W * H).fill(-1e9), col = Array(W * H).fill(null), mat = Array(W * H).fill(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x + 0.5, py = y + 0.5;
    for (const e of S) {
      const dx = (px - e.c[0]) / e.r[0], dy = (py - e.c[1]) / e.r[1], d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const dz = Math.sqrt(1 - d2), z = e.c[2] + e.r[2] * dz;
      if (z <= zb[y * W + x]) continue;
      zb[y * W + x] = z;
      let n = [dx / e.r[0], dy / e.r[1], dz / e.r[2]]; const nl = Math.hypot(...n); n = n.map((v) => v / nl);
      const lam = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      const rim = Math.pow(1 - n[2], 3) * 0.25;
      mat[y * W + x] = e.mat; col[y * W + x] = Math.min(1, 0.18 + 0.82 * lam + rim);
    }
  }
  const out = Array(W * H).fill(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!mat[i]) continue;
    // contour : un voisin vide, ou un saut de profondeur net (patte devant le corps)
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([ox, oy]) => { const xx = x + ox, yy = y + oy; return xx < 0 || yy < 0 || xx >= W || yy >= H ? -1 : yy * W + xx; });
    const edge = nb.some((j) => j < 0 || !mat[j]);
    const step = nb.some((j) => j >= 0 && mat[j] && zb[j] < zb[i] - 4.5 && mat[i] !== "dark");
    const ramp = RAMP[mat[i]];
    if (edge && mat[i] !== "dark") { out[i] = col[i] > 0.75 && mat[i] === "cream" ? RAMP.cream[1] : OUTLINE; continue; }
    let t = Math.floor(col[i] * (ramp.length - 1) + 0.55 * B4[(y % 4) * 4 + (x % 4)] + 0.2);
    if (step) t -= 1;
    out[i] = ramp[Math.max(0, Math.min(ramp.length - 1, t))];
  }
  for (const m of marks) { const [x, y] = m.p; if (mat[y * W + x]) out[y * W + x] = m.c === "white" ? WHITE : RAMP.dark[0]; }
  // braises qui montent
  embersFrom.forEach(([x0, y0], k) => {
    const t = (f + k * 7) % 16; if (t > 9) return;
    const x = x0 + ((k + Math.floor(t / 3)) % 2), y = y0 - t;
    if (y >= 0 && x >= 0 && x < W && !out[y * W + x]) out[y * W + x] = RAMP.fur[t < 3 ? 6 : t < 6 ? 4 : 2];
  });
  return { out, W, H };
}

let size;
for (let f = 0; f < FRAMES; f++) {
  const { out, W, H } = render(f); size = [W * SCALE, H * SCALE];
  const buf = Buffer.alloc(W * SCALE * H * SCALE * 4);
  for (let y = 0; y < H * SCALE; y++) for (let x = 0; x < W * SCALE; x++) {
    const c = out[Math.floor(y / SCALE) * W + Math.floor(x / SCALE)] || BG; const o = (y * W * SCALE + x) * 4;
    buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; buf[o + 3] = 255;
  }
  process.stdout.write(buf);
}
process.stderr.write(`${size[0]}x${size[1]}\n`);
