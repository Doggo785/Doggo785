// Génère les visuels « Blueprint » du profil : titres de section, cartes projets, carte stats.
// La carte stats lit l'API publique de GitHub ; en Action, GITHUB_TOKEN évite la limite de débit.
// Usage : node scripts/gen.mjs [dossier_sortie]   (par défaut ./assets)
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = process.argv[2] || "assets";
const USER = "Doggo785";
mkdirSync(OUT, { recursive: true });

const C = { bg: "#0a1830", bg2: "#0d1f3d", line: "#8fb3e8", text: "#eef4ff", soft: "#d6e4ff" };
const EMBER = ["#370617", "#6a040f", "#9d0208", "#d00000", "#dc2f02", "#e85d04", "#f48c06", "#faa307", "#ffba08"];
const FONT = "'JetBrains Mono','SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const grid = (w, h) => `
  <defs>
    <pattern id="g" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#7fa6e0" stroke-opacity=".07"/></pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="${C.bg}"/><rect width="${w}" height="${h}" fill="url(#g)"/>`;

// Titre de section : numéro, intitulé, filet avec repères.
function section(n, title) {
  const w = 1280, h = 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
  ${grid(w, h)}
  <g font-family="${FONT}">
    <text x="18" y="34" font-size="13" fill="${C.line}" letter-spacing=".12em">${n}</text>
    <text x="60" y="34" font-size="22" font-weight="700" fill="${C.text}" letter-spacing=".04em">${esc(title)}</text>
  </g>
  <path d="M${76 + title.length * 14} 29H1262" stroke="${C.line}" stroke-opacity=".45"/>
  <path d="M1262 22v14M${76 + title.length * 14} 25v8" stroke="${C.line}" stroke-opacity=".6"/>
  <rect x="60" y="44" width="28" height="3" fill="${EMBER[6]}"/>
</svg>`;
}

// Carte projet : cadre de plan, tag, titre, 2 lignes, pile technique.
function card({ tag, title, lines, stack, status }) {
  const w = 620, h = 200;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}: ${esc(lines.join(" "))}">
  ${grid(w, h)}
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${C.line}" stroke-opacity=".55"/>
  <path d="M.5 14V.5H14M${w - 14} .5H${w - .5}V14M.5 ${h - 14}V${h - .5}H14M${w - 14} ${h - .5}H${w - .5}V${h - 14}" fill="none" stroke="${C.soft}" stroke-width="2"/>
  <g font-family="${FONT}">
    <text x="24" y="36" font-size="11" fill="${C.line}" letter-spacing=".14em">${esc(tag)}</text>
    <text x="${w - 24}" y="36" font-size="11" fill="${status.hot ? EMBER[7] : C.line}" text-anchor="end" letter-spacing=".1em">${esc(status.text)}</text>
    <text x="24" y="76" font-size="28" font-weight="700" fill="${C.text}">${esc(title)}</text>
    ${lines.map((l, i) => `<text x="24" y="${110 + i * 22}" font-size="14" fill="${C.soft}">${esc(l)}</text>`).join("\n    ")}
    <path d="M24 152.5H${w - 24}" stroke="${C.line}" stroke-opacity=".3"/>
    <text x="24" y="178" font-size="12" fill="${C.line}" letter-spacing=".06em">${esc(stack)}</text>
  </g>
</svg>`;
}

// Carte stats : chiffres + barre des langages (octets, hors forks), barre en rampe Braise.
// evoe : base reprise d'un autre projet (Kotlin surtout), pas mon code ; le repo du profil n'a pas de code.
const SKIP = new Set([USER, "evoe", "gladix"]);
const MARKUP = new Set(["HTML", "CSS", "SCSS", "Blade", "Dockerfile", "Makefile", "Batchfile"]); // Du balisage, pas du code : il écraserait la barre.
async function stats() {
  const headers = { "User-Agent": USER, Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const get = async (u) => { const r = await fetch(u, { headers }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
  const repos = (await get(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`)).filter((r) => !r.fork && !SKIP.has(r.name));
  const langs = {};
  for (const r of repos) for (const [k, v] of Object.entries(await get(r.languages_url))) if (!MARKUP.has(k)) langs[k] = (langs[k] || 0) + v;
  const total = Object.values(langs).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const stars = repos.reduce((a, r) => a + r.stargazers_count, 0);
  const since = new Date((await get(`https://api.github.com/users/${USER}`)).created_at).getFullYear();
  const w = 1280, h = 170, bx = 420, bw = 836;
  const ramp = [EMBER[8], EMBER[7], EMBER[6], EMBER[5], EMBER[3], EMBER[2]];
  let x = bx;
  const bars = top.map(([k, v], i) => { const ww = Math.max(4, Math.round((v / total) * bw)); const s = `<rect x="${x}" y="60" width="${ww}" height="12" fill="${ramp[i]}"/>`; x += ww; return s; }).join("");
  const legend = top.map(([k, v], i) => `<g transform="translate(${bx + (i % 3) * 280} ${102 + Math.floor(i / 3) * 26})"><rect width="10" height="10" y="-9" fill="${ramp[i]}"/><text x="18" font-size="13" fill="${C.soft}">${esc(k)} <tspan fill="${C.line}">${((v / total) * 100).toFixed(1)}%</tspan></text></g>`).join("");
  const fig = (y, label, val) => `<text x="24" y="${y}" font-size="11" fill="${C.line}" letter-spacing=".14em">${label}</text><text x="250" y="${y}" font-size="15" fill="${C.text}" text-anchor="end" font-weight="700">${val}</text>`;
  const day = new Date().toISOString().slice(0, 10);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="GitHub stats for ${USER}">
  ${grid(w, h)}
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${C.line}" stroke-opacity=".55"/>
  <g font-family="${FONT}">
    ${fig(48, "OWN REPOS", repos.length)}
    ${fig(80, "STARS", stars)}
    ${fig(112, "ON GITHUB SINCE", since)}
    ${fig(144, "LANGUAGES", Object.keys(langs).length)}
    <path d="M290 24V146" stroke="${C.line}" stroke-opacity=".3"/>
    <text x="${bx}" y="44" font-size="11" fill="${C.line}" letter-spacing=".14em">LANGUAGES · BY CODE SIZE · MARKUP AND FORKS EXCLUDED</text>
    <rect x="${bx}" y="60" width="${bw}" height="12" fill="none" stroke="${C.line}" stroke-opacity=".3"/>
    ${bars}
    ${legend}
    <text x="${w - 24}" y="${h - 14}" font-size="10" fill="${C.line}" fill-opacity=".6" text-anchor="end">AUTO-GENERATED ${day}</text>
  </g>
</svg>`;
}

const SECTIONS = [["01", "ABOUT"], ["02", "PROJECTS"], ["03", "STACK"], ["04", "NUMBERS"], ["05", "CONTACT"]];
for (const [n, t] of SECTIONS) writeFileSync(`${OUT}/h-${t.toLowerCase()}.svg`, section(n, t));

const CARDS = {
  listfm: { tag: "PERSONAL · MAINTAINED", status: { text: "● LIVE", hot: true }, title: "ListFM", lines: ["Turns a Last.fm listening history into playlists,", "with automations that rebuild them on a schedule."], stack: "FASTAPI · REACT · POSTGRESQL · DOCKER" },
  homelab: { tag: "PERSONAL · INFRA", status: { text: "~30 CONTAINERS" }, title: "homelab", lines: ["The Debian server I run at home: reverse proxy,", "VPN isolation, backups, monitoring and alerts."], stack: "DEBIAN · DOCKER · CADDY · CLOUDFLARE · UPTIME KUMA" },
  easysave: { tag: "SCHOOL · TEAM PROJECT", status: { text: "CESI" }, title: "EasySave", lines: ["Desktop backup tool: full and differential jobs run", "in parallel, AES-256 encryption, TCP log server."], stack: "C# · .NET 10 · AVALONIA · MVVM" },
  monstage: { tag: "SCHOOL · TEAM PROJECT", status: { text: "CESI" }, title: "MonStage", lines: ["Internship search platform: offers, applications,", "wishlists and role-based access for 3 user types."], stack: "PHP 8.2 · LARAVEL 12 · MYSQL" },
};
for (const [k, v] of Object.entries(CARDS)) writeFileSync(`${OUT}/card-${k}.svg`, card(v));

writeFileSync(`${OUT}/stats.svg`, await stats());
console.log("ok");
