/* The room: a small isometric world. Every marked object opens a project. */
const Room = (() => {
const R = ROOM, T = 32, $ = s => document.querySelector(s);
const world = $('#world'), stage = $('#stage'), cv = $('#room'), ctx = cv.getContext('2d'), tag = $('#tag');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(i); i.src = src; });
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
cv.width = R.BW; cv.height = R.BH; ctx.imageSmoothingEnabled = false;

/* a critically damped spring: smooth, never overshoots into jitter */
const spring = (v, w = 9) => ({ v, t: v, s: 0, w, step(dt) { const a = -2 * this.w * this.s - this.w * this.w * (this.v - this.t); this.s += a * dt; this.v += this.s * dt; return this.v; }, snap(x) { this.v = this.t = x; this.s = 0; } });

let atlas, sky = {}, alpha, night = spring(0, 5), lampOn = true, light, neon, paused = false;
const GAMES = new Set(['play', 'fishing', 'zoomies']);   // the sign and the two machines: LED arrows point at them, so they get no gold marker
const hour = new Date().getHours(), isNight = hour < 6 || hour >= 18, skyKey = hour < 6 || hour >= 20 ? 'night' : hour >= 17 || hour < 8 ? 'dusk' : 'day';
const P = (x, y, z = 0) => [x - y - R.X0, (x + y) / 2 - z - R.Y0];

/* ---------- objects ---------- */
const items = R.items.map(i => { const [x0, x1, y0, y1, z0, z1] = i.box; const [px, py] = P(i.ax, i.ay, i.z); return { ...i, box: { x0, x1, y0, y1, z0, z1 }, px: Math.round(px), py: Math.round(py) }; });
const groups = {}; items.forEach(i => { if (i.go) (groups[i.go] ||= []).push(i); });
const spot = {}, lift = {};
for (const [k, g] of Object.entries(groups)) {
  let a = 1e9, b = -1e9, t = 1e9, u = -1e9;
  for (const i of g) { const [, , w, h, ox, oy] = i.frames[0]; a = Math.min(a, i.px + ox); b = Math.max(b, i.px + ox + w); t = Math.min(t, i.py + oy); u = Math.max(u, i.py + oy + h); }
  spot[k] = { x: (a + b) / 2, top: t, y: (t + u) / 2, l: a, r: b, b: u }; const m = g.find(i => i.mark), f = m && m.frames[0]; Object.assign(spot[k], m ? { mx: m.px + f[4] + f[2] / 2, mt: m.py + f[5] } : { mx: spot[k].x, mt: t }); lift[k] = spring(0, 22);
}
const sil = new Map();
function silhouette(f) {
  const k = f.join(); if (sil.has(k)) return sil.get(k);
  const c = mk(f[2], f[3]), g = c.getContext('2d'); g.drawImage(atlas, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff1b8'; g.fillRect(0, 0, f[2], f[3]); sil.set(k, c); return c;
}

/* ---------- floor grid and paths ---------- */
const solid = new Uint8Array(R.RW * R.RD), at = (x, y) => y * R.RW + x, free = (x, y) => x >= 0 && y >= 0 && x < R.RW && y < R.RD && !solid[at(x, y)];
items.forEach(i => { if (!i.rug) { const [x, y, w, d] = i.tiles; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) solid[at(x + a, y + b)] = 1; } });
/* low walls between the rooms: nobody steps over them */
const shut = new Set((R.low || []).flatMap(([o, x, y]) => { const a = o === 'x' ? [x, y - 1] : [x - 1, y]; return [at(...a) + '>' + at(x, y), at(x, y) + '>' + at(...a)]; }));
const step = (x, y, dx, dy) => free(x + dx, y + dy) && !shut.has(at(x, y) + '>' + at(x + dx, y + dy));
function path(x, y, tx, ty) {
  const from = new Map([[at(x, y), -1]]), q = [[x, y]]; let best = [x, y], bd = 1e9;
  while (q.length) {
    const [cx, cy] = q.shift(), d = Math.hypot(cx - tx, cy - ty); if (d < bd) { bd = d; best = [cx, cy]; } if (!d) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = cx + dx, ny = cy + dy; if (!free(nx, ny) || from.has(at(nx, ny)) || (dx && dy ? !step(cx, cy, dx, 0) || !step(cx, cy, 0, dy) || !step(cx + dx, cy, 0, dy) || !step(cx, cy + dy, dx, 0) : !step(cx, cy, dx, dy))) continue; from.set(at(nx, ny), at(cx, cy)); q.push([nx, ny]);
    }
  }
  const out = []; let k = at(...best); while (k >= 0 && from.get(k) !== -1) { out.unshift([(k % R.RW + .5) * T, ((k / R.RW | 0) + .5) * T]); k = from.get(k); } return out;
}

/* ---------- people and cats ---------- */
const mob = (set, x, y, o) => Object.assign({ set, x: (x + .5) * T, y: (y + .5) * T, dir: 0, path: [], mode: 'sit', t: 0, wait: 1 + Math.random() * 3, hop: 0, sp: 40, hearts: 0 }, o);
const me = mob(R.me, 4, 4, { me: true, sp: 74, mode: 'stand', wait: 9 });
const cats = [mob(R.cats.orange, 1, 6, { name: 'Rolly', mode: 'sleep', wait: 9 }), mob(R.cats.gray, 11, 3, { name: 'Polly', follow: true }), mob(R.cats.brown, 4, 3, { name: 'Olly' })];
cats.forEach((c, i) => { c.beat = [.34, .3, .34][i]; c.sp = [21, 20, 19][i]; });
const PACE = { walk: .065, run: .065, sit: .16, sleep: 1.3 };
const mobs = [me, ...cats];
const tileOf = m => [clamp(m.x / T | 0, 0, R.RW - 1), clamp(m.y / T | 0, 0, R.RD - 1)];
const send = (m, x, y) => { m.path = path(...tileOf(m), x, y); if (m.path.length) m.mode = 'walk'; };
const anywhere = () => { for (let i = 0; i < 40; i++) { const x = Math.random() * R.RW | 0, y = Math.random() * R.RD | 0; if (free(x, y)) return [x, y]; } return [4, 4]; };
let zoom5 = 0;
function zoomies(s = 7) { zoom5 = s; cats.forEach(c => { c.path = []; c.wait = 0; }); }
/* a cat stops when it comes up to me */
const closing = (m, o, near) => { const [tx, ty] = m.path[0], d = Math.hypot(tx - m.x, ty - m.y) || 1, q = Math.hypot(o.x - m.x, o.y - m.y); return q < near && Math.hypot(o.x - m.x - (tx - m.x) / d * 3, o.y - m.y - (ty - m.y) / d * 3) < q; };
/* I never get stuck behind a cat: whoever is in my way gets up and trots aside */
function dodge(c) {
  if (c.scoot > 0) return; const [cx, cy] = tileOf(c), way = [[me.x, me.y], ...me.path]; let best = null, bs = -1e9;
  for (let x = cx - 2; x <= cx + 2; x++) for (let y = cy - 2; y <= cy + 2; y++) {
    if (!free(x, y) || (x === cx && y === cy)) continue; const p = path(cx, cy, x, y), e = p[p.length - 1]; if (!e || (e[0] / T | 0) !== x || (e[1] / T | 0) !== y) continue;
    const X = e[0], Y = e[1]; let near = 1e9; way.forEach(([ax, ay], i) => { const [bx, by] = way[i + 1] || [ax, ay], L = Math.hypot(bx - ax, by - ay) || 1, k = clamp(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L / L, 0, 1); near = Math.min(near, Math.hypot(ax + (bx - ax) * k - X, ay + (by - ay) * k - Y)); });
    const v = Math.min(near, 44) - p.length * 7 - (cats.some(o => o !== c && Math.hypot(o.x - X, o.y - Y) < 26) ? 20 : 0); if (v > bs) { bs = v; best = p; }
  }
  c.scoot = 1.4; if (best) { c.path = best; c.mode = 'walk'; c.t = 0; }
}
function inTheWay(m, dt) {
  if (m.me) { cats.forEach(c => { if (closing(me, c, 58)) dodge(c); }); return false; }
  if (m.scoot > 0) return false;
  if (!closing(m, me, 36)) return false; m.path = []; m.mode = 'sit'; m.wait = 1.5 + Math.random() * 3; return true;
}
function stepMob(m, dt) {
  m.t += dt; if (m.hop > 0) m.hop = Math.max(0, m.hop - dt * 2.4); if (m.hearts > 0) m.hearts -= dt; if (m.scoot > 0) m.scoot -= dt;
  const mad = zoom5 > 0 && !m.me;
  if (m.path.length) {
    if (inTheWay(m, dt)) return;
    const [tx, ty] = m.path[0], dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), s = (mad || m.scoot > 0 ? 110 : m.sp) * dt;
    if (d <= s) { m.x = tx; m.y = ty; m.path.shift(); if (!m.path.length) { m.mode = m.me ? 'stand' : 'sit'; m.wait = m.me ? 8 + Math.random() * 8 : 2 + Math.random() * 7; if (m.face != null) { m.dir = m.face; m.face = null; } } }
    else { m.x += dx / d * s; m.y += dy / d * s; m.dir = Math.abs(dx) > Math.abs(dy) + .01 ? (dx > 0 ? 3 : 1) : (dy > 0 ? 0 : 2); m.mode = 'walk'; }
    return;
  }
  m.wait -= dt; if (m.wait > 0) return;
  if (mad) return send(m, ...anywhere());
  if (m.me) { if (!open) send(m, ...anywhere()); m.wait = 9; return; }
  if (m.mode === 'sit' && Math.random() < .6) { m.mode = Math.random() < .55 ? 'sleep' : 'trick'; m.wait = m.mode === 'sleep' ? 8 + Math.random() * 10 : 5.4; m.t = 0; return; }
  if (m.follow && Math.random() < .6) { const [x, y] = tileOf(me); return send(m, clamp(x + (Math.random() < .5 ? 1 : -1), 0, R.RW - 1), y); }
  send(m, ...anywhere()); m.wait = 2;
}

/* ---------- the yard: four seasons, by the month in Michigan (add ?season=fall to the address to see another) ---------- */
const month = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Detroit', month: 'numeric' }).format(new Date()), SEASONS = ['winter', 'spring', 'summer', 'fall'];
const asked = new URLSearchParams(location.search).get('season'), season = SEASONS.includes(asked) ? asked : SEASONS[Math.floor(month % 12 / 3)];
const YW = 1224, YH = 672, YX = 264, YY = 43, yard = $('#yard'), front = $('#front'), yg = yard.getContext('2d'), fg = front.getContext('2d'), land = {};   // YX, YY: where the room sits on the lawn
const FEET = { winter: [[53, 109], [22, 57]], spring: [[45, 108], [25, 26]], summer: [[45, 108], [25, 59]], fall: [[45, 108], [38, 31]] }[season];
yard.width = front.width = YW; yard.height = front.height = YH; let yardAt = '';
const onLawn = (x, y) => [YX - R.X0 + (x - y) * T, YY - R.Y0 + (x + y) * T / 2 + 16];
function drawYard() {
  const n = clamp(night.v, 0, 1), near = W / 2 + home.x - (R.BW / 2 + 90) * base < 0, floorY = (($('#dock').offsetTop - 6 - H / 2 - home.y) / base) + YY + R.BH / 2, key = n.toFixed(2) + near + Math.round(floorY) + base; if (key === yardAt || !land.ground) return; yardAt = key;
  const spots = near ? [[8.3, 12.3], [10.2, 11.2]] : [[1, 11.8], [6.8, 11]];
  yg.clearRect(0, 0, YW, YH); yg.drawImage(land.ground, 0, 0); fg.clearRect(0, 0, YW, YH);
  spots.forEach((q, i) => { const [x, y0] = onLawn(...q), y = y0 - clamp(y0 - floorY, 0, i ? 36 : 14), im = i ? land.thing : land.tree; if (!i) { sway.x = Math.round(x); sway.y = Math.round(y); }   // kept clear of the project bar
    if (!im) return; yg.fillStyle = season === 'winter' ? 'rgba(96,120,176,.28)' : 'rgba(30,40,50,.24)'; for (let k = -4; k <= 4; k++) { const w = Math.round((i ? 22 : 30) * Math.sqrt(1 - (k / 4.6) ** 2)); yg.fillRect(Math.round(x) - w, Math.round(y) + k, w * 2, 1); } fg.drawImage(im, Math.round(x) - FEET[i][0], Math.round(y) - FEET[i][1]); });
  if (n > .01) for (const g of [yg, fg]) {
    g.globalAlpha = n; g.globalCompositeOperation = 'multiply'; const keep = mk(YW, YH), k = keep.getContext('2d'); k.drawImage(g.canvas, 0, 0); g.fillStyle = season === 'winter' ? '#8f95cf' : '#7f84c0'; g.fillRect(0, 0, YW, YH);
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(keep, 0, 0); g.globalCompositeOperation = 'source-atop';
    // warm light from the open side of the room
    for (const [x, y] of [[3, 9.6], [9.5, 9.8], [14.7, 5]]) { const [a, b] = onLawn(x, y); g.save(); g.translate(a, b); g.scale(1, .5); const q = g.createRadialGradient(0, 0, 0, 0, 0, 130); q.addColorStop(0, `rgba(255,196,120,${(g === yg ? .3 : .07) * n})`); q.addColorStop(1, 'rgba(255,196,120,0)'); g.fillStyle = q; g.fillRect(-130, -130, 260, 260); g.restore(); }
    g.globalCompositeOperation = 'source-over';
  }
}

/* ---------- the swing on the front tree: point at it or tap it and it swings. Only for fun, so it has no marker ---------- */
const sw = $('#sway'), sg = sw.getContext('2d'), SX = 12, SY = 58, sway = { x: 0, y: 0, a: 0, v: 0, on: false, snow: season === 'winter', bits: [], was: '' };   // SX, SY: the foot of the tree inside this little canvas
sw.width = 62; sw.height = 64;
function push() { if (calm.matches) return; sway.v += (sway.v || 1) >= 0 ? 2.1 : -2.1; if (sway.snow) { sway.snow = false; for (let i = 0; i < 9; i++) sway.bits.push({ x: SX + 13 + i * 1.6, y: SY - 17 - i * .8, vx: (Math.random() - .3) * 16, vy: -8 - Math.random() * 12 }); } }
function drawSwing(dt) {
  if (!land.tree) return; if (sway.on && Math.abs(sway.a) < .02 && Math.abs(sway.v) < 1.5) sway.v += sway.v < 0 ? -.5 : .5;
  sway.v += (-15 * Math.sin(sway.a) - sway.v * (sway.on ? .4 : 1)) * dt; sway.a = clamp(sway.a + sway.v * dt, -.62, .62); if (Math.abs(sway.v) < .01 && Math.abs(sway.a) < .003) sway.a = sway.v = 0;
  const n = clamp(night.v, 0, 1), L = 29, d = Math.sin(sway.a) * L, up = L * (1 - Math.cos(sway.a)), dx = Math.round(d * .9), dy = Math.round(d * .45 - up), key = [dx, dy, n.toFixed(2), sway.snow, sway.x, sway.y, base].join(); if (key === sway.was && !sway.bits.length) return; sway.was = key;
  sw.style.cssText = `left:${(sway.x - SX - YX) * base}px;top:${(sway.y - SY - YY) * base}px;width:${sw.width * base}px;height:${sw.height * base}px`;
  const tint = c => { const q = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgb(${q.map((v, i) => Math.round(v * (1 - n * [.46, .44, .2][i])))})`; }, dot = (x, y, c) => { sg.fillStyle = c; sg.fillRect(Math.round(x), Math.round(y), 1, 1); };
  sg.clearRect(0, 0, sw.width, sw.height); sg.fillStyle = season === 'winter' ? 'rgba(96,120,176,.3)' : 'rgba(30,40,50,.26)'; for (let k = -2; k <= 2; k++) { const w = Math.round(9 * Math.sqrt(1 - (k / 2.7) ** 2)); sg.fillRect(SX + 20 + dx - w, SY - 9 + Math.round(dx / 2) + k, w * 2, 1); }
  const rope = tint('#a87b48'), dark = tint('#6b4630'), wood = tint('#c48a52'), wood2 = tint('#8a5636'), line = tint('#4a2c22'), clip = season === 'winter' ? -99 : -40;
  const cord = (ax, ay) => { for (let k = 0; k <= L; k++) { const t = k / L, y = ay + (L + dy) * t; if (y > clip) dot(SX + ax + dx * t, SY + y, k % 3 ? rope : dark); } };
  cord(25, -50.5); const seat = (x, y) => { for (let i = -2; i <= 13; i++) { const px = x + i, py = Math.round(y - i * .5); for (let k = 0; k < 5; k++) dot(px + k, py + (k >> 1), k === 0 || i === -2 || i === 13 ? line : sway.snow && k > 0 && k < 4 && i > -1 && i < 12 ? tint(k === 3 || i === 11 ? '#c9d6ee' : '#fbfdff') : (i + k) % 5 ? wood : wood2); dot(px + 4, py + 3, wood2); dot(px + 3, py + 3, wood2); dot(px + 4, py + 4, line); } for (let k = 0; k < 5; k++) dot(x - 2 + k, y + 2 + (k >> 1), line); };
  seat(SX + 12 + dx, Math.round(SY - 16 + dy)); cord(14, -45); if (season === 'winter') for (const [ax, ay] of [[14, -45], [25, -50]]) { sg.fillStyle = dark; sg.fillRect(SX + ax - 1, SY + ay - 1, 3, 2); }
  sway.bits = sway.bits.filter(b => b.y < SY); for (const b of sway.bits) { b.vy += 70 * dt; b.x += b.vx * dt; b.y += b.vy * dt; dot(b.x, b.y, tint('#ffffff')); }
}
sw.addEventListener('pointerenter', () => { sway.on = true; push(); }); sw.addEventListener('pointerleave', () => { sway.on = false; }); sw.addEventListener('click', push);

/* ---------- draw order (same rule as the game) ---------- */
const cmp = (A, B) => { const e = .01; if (A.x1 <= B.x0 + e) return -1; if (B.x1 <= A.x0 + e) return 1; if (A.y1 <= B.y0 + e) return -1; if (B.y1 <= A.y0 + e) return 1; if (A.z1 <= B.z0 + e) return -1; if (B.z1 <= A.z0 + e) return 1; return A.x0 + A.x1 + A.y0 + A.y1 < B.x0 + B.x1 + B.y0 + B.y1 ? -1 : 1; };
const sb = b => [b.x0 - b.y1, b.x1 - b.y0, (b.x0 + b.y0) / 2 - b.z1, (b.x1 + b.y1) / 2 - b.z0];
function order(L) {
  for (const d of L) { d.sb = sb(d.box); d.beh = []; d.vis = 0; }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.sb[1] <= b.sb[0] || b.sb[1] <= a.sb[0] || a.sb[3] <= b.sb[2] || b.sb[3] <= a.sb[2]) continue; cmp(a.box, b.box) < 0 ? b.beh.push(a) : a.beh.push(b); }
  const out = [], go = d => { if (d.vis) return; d.vis = 1; d.beh.forEach(go); out.push(d); }; [...L].sort((a, b) => a.box.x0 + a.box.y0 - b.box.x0 - b.box.y0).forEach(go); return out;
}
const rugs = items.filter(i => i.rug), solids = items.filter(i => !i.rug);
let drawn = [], hot = null, open = null, hotCat = null;

function drawFrame(now) {
  ctx.drawImage(sky[skyKey], 0, 0); if (land.cap) ctx.drawImage(land.cap, 0, 0);
  for (const i of rugs) { const [x, y, w, h, ox, oy] = i.frames[0]; ctx.drawImage(atlas, x, y, w, h, i.px + ox, i.py + oy, w, h); }
  for (const m of mobs) { const r = m.me ? 7 : 8; m.box = { x0: m.x - r, x1: m.x + r, y0: m.y - r, y1: m.y + r, z0: 0, z1: m.me ? 46 : 26 }; }
  drawn = [];
  for (const d of order([...solids, ...mobs])) {
    if (d.set) {
      const md = d.mode === 'walk' && !d.me && (zoom5 > 0 || d.scoot > 0) ? 'run' : d.mode, fr = d.set[md + d.dir] || d.set[(d.me ? 'stand' : 'sit') + d.dir], f = fr[Math.floor(d.t / (d.me ? .13 : PACE[md] || d.beat)) % fr.length], [px, py] = P(d.x, d.y, Math.sin(d.hop * Math.PI) * 14);
      const X = Math.round(px) + f[4], Y = Math.round(py) + f[5]; ctx.fillStyle = 'rgba(58,34,48,.22)'; const s = d.me ? 10 : 15; ctx.fillRect(Math.round(px) - s, Math.round((d.x + d.y) / 2 - R.Y0) - 2, s * 2, 4); ctx.fillRect(Math.round(px) - s + 3, Math.round((d.x + d.y) / 2 - R.Y0) - 3, s * 2 - 6, 6);
      if (hotCat === d) halo(f, X, Y); ctx.drawImage(atlas, f[0], f[1], f[2], f[3], X, Y, f[2], f[3]); drawn.push({ m: d, f, X, Y });
      if (d.hearts > 0) heart(px, py - 38 - (2 - d.hearts) * 8);
    } else {
      const f = d.frames[d.frames.length > 1 ? Math.floor(now / 240) % d.frames.length : 0], up = d.go && !d.led ? Math.round(lift[d.go].v) : 0, X = d.px + f[4], Y = d.py + f[5] - up;
      if (d.go && (hot === d.go || open === d.go)) halo(f, X, Y); ctx.drawImage(atlas, f[0], f[1], f[2], f[3], X, Y, f[2], f[3]); drawn.push({ i: d, f, X, Y });
    }
  }
  if (night.v > .01 && light) { ctx.globalAlpha = clamp(night.v, 0, 1); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(light, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  leds(now);
  // markers
  if (!open) for (const k in spot) { if (hot === k || k === 'about' || GAMES.has(k)) continue; const s = spot[k], y = Math.round(s.mt - 13 + (calm.matches ? 0 : Math.sin(now / 420 + s.x) * 2)); gem(Math.round(s.mx), y); }
}
/* the LED sign and arrows shine on top of the evening light, and glow on the wall and the carpet */
function leds(now) {
  if (!neon) return; const n = clamp(night.v, 0, 1), beat = calm.matches ? 1 : .94 + Math.sin(now / 700) * .06;
  if (n > .01) { ctx.globalAlpha = n; for (const d of drawn) if (d.i?.led) ctx.drawImage(atlas, d.f[0], d.f[1], d.f[2], d.f[3], d.X, d.Y, d.f[2], d.f[3]); }
  ctx.globalAlpha = (.2 + n * .5) * beat; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(neon, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}
function halo(f, X, Y) { const s = silhouette(f); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.drawImage(s, X + a, Y + b); }
function gem(x, y) { const row = (w, dy, c) => { ctx.fillStyle = c; ctx.fillRect(x - w, y + dy, w * 2 + 1, 1); }; row(1, -1, '#3a2230'); row(2, 0, '#3a2230'); row(3, 1, '#3a2230'); row(4, 2, '#3a2230'); row(4, 3, '#3a2230'); row(3, 4, '#3a2230'); row(2, 5, '#3a2230'); row(1, 6, '#3a2230'); row(0, 7, '#3a2230'); row(0, 0, '#fff1b8'); row(1, 1, '#ffe08a'); row(2, 2, '#f7c14a'); row(2, 3, '#f7c14a'); row(1, 4, '#e89a3c'); row(0, 5, '#e89a3c'); }
function heart(x, y) { x = Math.round(x) - 3; y = Math.round(y); ctx.fillStyle = '#e8607a'; for (const [a, b, w] of [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]]) ctx.fillRect(x + a, y + b, w, 1); }

function makeLight() {
  light = mk(R.BW, R.BH); const mask = mk(R.BW, R.BH), g = light.getContext('2d'), mg = mask.getContext('2d'); g.drawImage(sky[skyKey], 0, 0); if (land.cap) g.drawImage(land.cap, 0, 0); items.forEach(i => { const f = i.frames[0]; g.drawImage(atlas, f[0], f[1], f[2], f[3], i.px + f[4], i.py + f[5], f[2], f[3]); });
  mg.drawImage(light, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#aaa6d6'; g.fillRect(0, 0, R.BW, R.BH); g.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, c, sq = .62) => { g.save(); g.translate(x, y); g.scale(1, sq); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
  const lamp = items.find(i => i.lamp), s = spot, gx = items.find(i => i.id === 'p_sign').ax;
  if (lampOn) { const x = lamp.px, y = lamp.py; glow(x, y - 44, 60, 'rgba(255,214,140,1)', 1); glow(x - 30, y + 10, 210, 'rgba(255,190,120,.62)'); }
  glow(s.retrospect.x + 6, s.retrospect.y + 6, 96, 'rgba(255,190,140,.7)'); glow(s['report-builder'].x + 20, s['report-builder'].y, 84, 'rgba(150,200,255,.6)'); glow(s.recipeat.x, s.recipeat.y, 70, 'rgba(210,255,200,.5)', 1);
  glow(s['nfc-linkerage'].x, s['nfc-linkerage'].top + 14, 62, 'rgba(110,230,255,.8)'); glow(s['trend-newsletter'].x - 10, s['trend-newsletter'].top + 22, 44, 'rgba(120,240,220,.6)'); glow(s.mobicare.r + 6, s.mobicare.b - 8, 58, 'rgba(255,230,160,.6)'); glow(s.fleet.r + 6, s.fleet.b - 10, 66, 'rgba(255,230,160,.6)'); 
  glow(...P(gx + 32, 0, 98), 60, 'rgba(255,190,220,.8)', .8); glow(...P(gx + 96, 0, 98), 60, 'rgba(190,255,245,.8)', .8); glow(s.fishing.x, s.fishing.y + 14, 52, 'rgba(255,214,170,.75)', 1); glow(s.zoomies.x - 6, s.zoomies.y + 6, 66, 'rgba(255,206,170,.8)', 1); glow(...P(gx + 2, 0, 56), 46, 'rgba(255,150,205,.7)', 1.5); glow(...P(gx + 126, 0, 56), 46, 'rgba(130,240,225,.7)', 1.5);
  // the coloured part of the LED light, added on its own
  neon = mk(R.BW, R.BH); { const g = neon.getContext('2d'), beam = (x, y, r, c, sq) => { g.save(); g.translate(x, y); g.scale(1, sq); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
    g.globalCompositeOperation = 'lighter'; beam(...P(gx + 30, 0, 98), 46, 'rgba(255,90,170,.6)', .8); beam(...P(gx + 86, 0, 98), 54, 'rgba(60,220,205,.5)', .8); beam(...P(gx + 37, 0, 76), 26, 'rgba(255,180,70,.55)', 1); beam(...P(gx + 87, 0, 76), 26, 'rgba(255,180,70,.55)', 1); beam(...P(gx + 2, 0, 60), 34, 'rgba(255,90,170,.35)', 1.6); beam(...P(gx + 126, 0, 60), 34, 'rgba(60,220,205,.35)', 1.6); beam(...P(gx + 38, 2.4 * T), 84, 'rgba(255,90,170,.3)', .5); beam(...P(gx + 96, 2.6 * T), 84, 'rgba(60,220,205,.26)', .5);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); }
  // keep the light inside the room
  g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0);
}

/* ---------- camera ---------- */
let W = 1, H = 1, base = 2, drag = null, panLimit = 0, visible = true;
const cam = { x: spring(0, 7), y: spring(0, 7), z: spring(1, 7) };
const phone = () => W < 760;
function home() { cam.x.t = home.x; cam.y.t = home.y; cam.z.t = 1; }
function layout(first) {
  W = world.clientWidth; H = world.clientHeight; 
  const lo = $('#dock').offsetTop, hi = $('#intro').offsetTop + $('#intro').offsetHeight; world.style.setProperty('--dk', H - lo + 'px');
  base = phone() ? clamp(Math.min((lo - hi) * 1.08 / R.BH, W * 1.5 / R.BW), .85, 1.7) : clamp(Math.min((W - 40) / R.BW, (lo - 6) / (R.BH - 26)), 1, 3.5); base = Math.round(base * 20) / 20;
  cv.style.width = R.BW * base + 'px'; cv.style.height = R.BH * base + 'px';
  for (const c of [yard, front]) { c.style.width = YW * base + 'px'; c.style.height = YH * base + 'px'; c.style.left = -YX * base + 'px'; c.style.top = -YY * base + 'px'; }
  home.x = phone() ? clamp(W / 2 - 208, -28, 0) : W > 900 ? clamp($('#intro').offsetLeft + $('#intro').offsetWidth - 40 - (W - R.BW * base) / 2, 0, Math.max(0, (W - R.BW * base) / 2 + R.BW * base * .06)) : 0; home.y = phone() ? (lo + hi) / 2 - H / 2 : (lo - H) / 2 + 8 * base - 4; panLimit = Math.max(0, (R.BW * base - W) / 2 + 30);
  if (first) { cam.x.snap(home.x); cam.y.snap(home.y); if (!calm.matches) { cam.z.snap(.86); } cam.z.t = 1; cam.x.t = home.x; cam.y.t = home.y; } else if (open) focusOn(open); else home();
}
function focusOn(k) {
  const s = spot[k], z = phone() ? 1.65 : clamp(2 - (s.r - s.l) / 420, 1.45, 1.85), ox = (s.x - R.BW / 2) * base * z, oy = (s.y - R.BH / 2) * base * z;
  cam.z.t = z; cam.x.t = (phone() ? 0 : -Math.min(230, W * .17)) - ox; cam.y.t = (phone() ? $('#card').offsetTop / 2 - H / 2 : -10) - oy;
}
const toRoom = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * R.BW, (e.clientY - b.top) / b.height * R.BH]; };
function pick(x, y, near) {
  // the marker itself is a target too
  if (!open) for (const k in spot) if (!GAMES.has(k) && Math.abs(x - spot[k].mx) <= 9 && Math.abs(y - spot[k].mt + 10) <= 10) return { i: groups[k][0] };
  for (let i = drawn.length - 1; i >= 0; i--) { const d = drawn[i], px = x - d.X | 0, py = y - d.Y | 0; if (px < 0 || py < 0 || px >= d.f[2] || py >= d.f[3]) continue; if (alpha[((d.f[1] + py) * atlas.width + d.f[0] + px)] > 40) return d; }
  if (near) { let best = null, bd = 18; for (const k in spot) { const s = spot[k], d = Math.hypot(Math.max(s.l - x, 0, x - s.r), Math.max(s.top - y, 0, y - s.b)); if (d < bd) { bd = d; best = k; } } if (best) return { i: groups[best][0] }; }
  return null;
}
function placeTag() {
  const k = hot; if (!k || open) { tag.classList.remove('on'); return; }
  const low = GAMES.has(k), s = spot[k], b = cv.getBoundingClientRect(), w = world.getBoundingClientRect(), x = b.left - w.left + s.x / R.BW * b.width, y = b.top - w.top + (low ? (k === 'play' ? spot.zoomies : s).b + 6 : s.top - 6) / R.BH * b.height;   // under the machines, so the label never covers the sign
  tag.style.transform = `translate(${clamp(x, 110, W - 110)}px,${Math.max(y, 60)}px) translate(-50%,${low ? 0 : -100}%)`; tag.classList.add('on');
}
function setHot(k) { if (hot === k) return; if (hot && lift[hot]) lift[hot].t = 0; hot = k; if (k) { lift[k].t = 4; tag.innerHTML = Room.label(k); } Room.onHot?.(k); }

/* ---------- frame ---------- */
let last = 0, sleepAt = 0;
function tick(now) {
  requestAnimationFrame(tick); if (paused || !visible || !atlas) { last = now; return; }
  let dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; if (dt <= 0) return;
  for (let k = 0, n = Math.ceil(dt / .017), q = dt / n; k < n; k++) { cam.x.step(q); cam.y.step(q); cam.z.step(q); night.step(q); for (const g in lift) lift[g].step(q); }
  if (zoom5 > 0) zoom5 -= dt;
  if (!calm.matches) mobs.forEach(m => stepMob(m, dt)); else mobs.forEach(m => { if (m.path.length) { [m.x, m.y] = m.path.pop(); m.path = []; m.mode = m.me ? 'stand' : 'sit'; } });
  drawFrame(calm.matches ? 0 : now); drawYard(); drawSwing(dt); petals(dt, now);
  stage.style.transform = `translate(-50%,-50%) translate3d(${cam.x.v.toFixed(2)}px,${cam.y.v.toFixed(2)}px,0) scale(${cam.z.v.toFixed(4)})`; placeTag();
}

/* ---------- in the air: snow, cherry petals, a little fluff or fireflies, leaves. None of it falls inside the room ---------- */
const air = $('#air'), ag = air.getContext('2d'), wind = { x: -999, y: 0, vx: 0, vy: 0 }; let ps = [];
const PETAL = [[[0, 0, 2], [0, 1, 3], [1, 2, 2]], [[1, 0, 2], [0, 1, 3], [0, 2, 2]], [[0, 0, 3], [0, 1, 3]], [[1, 0, 1], [0, 1, 3], [1, 2, 1]]];
const LEAVES = [[[2, 0, 1], [1, 1, 3], [0, 2, 5], [1, 3, 3], [2, 4, 1]], [[1, 0, 3], [0, 1, 5], [1, 2, 3], [3, 3, 1]], [[0, 1, 5], [1, 2, 3]], [[1, 0, 1], [0, 1, 3], [0, 2, 5], [2, 3, 2]]];
const FLAKE = [[[1, 0, 1], [0, 1, 3], [1, 2, 1]]], DOT = [[[0, 0, 1]]];
const AIR = {
  winter: { n: 190, few: 96, sway: 11, drift: -7, v: [22, 34], c: ['#ffffff', '#ffffff', '#eaf1ff'], make: () => Math.random() < .36 ? [FLAKE, 2] : [DOT, 2 + (Math.random() * 3 | 0)] },
  spring: { n: 46, few: 24, sway: 16, drift: -12, v: [17, 16], c: ['#f6b3c2', '#f3a0b2', '#f9c9d4', '#ec8ea6'], make: () => [PETAL, 2 + (Math.random() * 2 | 0)] },
  summer: { n: 12, few: 7, sway: 20, drift: -8, v: [5, 6], c: ['#ffffff', '#fdf6d8'], make: () => [FLAKE, 2] },
  fall: { n: 38, few: 22, sway: 30, drift: -16, v: [24, 20], c: ['#c0602c', '#d97a34', '#ec9a45', '#c44f3c', '#eac052', '#a83a34'], make: () => [LEAVES, 2 + (Math.random() * 1.5 | 0)] }
}[season];
function newBit(any) { const [f, k] = AIR.make(); return { f, s: k, x: Math.random() * W * 1.1, y: any ? Math.random() * H : -14, vx: 0, vy: 0, t: Math.random() * 9, g: AIR.v[0] + Math.random() * AIR.v[1], c: AIR.c[Math.random() * AIR.c.length | 0] }; }
/* the room's outline on screen: things pass behind the house, not through it */
function indoors(x, y, b) { const u = (x - b.x) / b.k, v = (y - b.y) / b.k; if (u < 3 || u > R.BW - 3) return false; const a = u + R.X0, top = Math.abs(a) / 2 - R.Y0 - 114, low = a < (R.RW - R.RD) * T ? R.RD * T + a / 2 : R.RW * T - a / 2; return v > top && v < low - R.Y0 + 14; }
function petals(dt) {
  if (air.width !== W || air.height !== H) { air.width = W; air.height = H; } ag.clearRect(0, 0, W, H); if (calm.matches) return;
  const n = phone() ? AIR.few : AIR.n; while (ps.length < n) ps.push(newBit(true)); if (ps.length > n) ps.length = n; wind.vx *= .92; wind.vy *= .92;
  const k = base * cam.z.v, b = { k, x: W / 2 + cam.x.v - R.BW * k / 2, y: H / 2 + cam.y.v - R.BH * k / 2 }, glow = season === 'summer' && night.v > .5;
  for (const p of ps) {
    p.t += dt; const dx = p.x - wind.x, dy = p.y - wind.y, d = Math.hypot(dx, dy); if (d < 130) { const f = (1 - d / 130) * 9 * dt; p.vx += wind.vx * f; p.vy += wind.vy * f; }
    p.vx += (Math.sin(p.t * 1.3) * AIR.sway + AIR.drift - p.vx) * dt * 1.4; p.vy += (p.g * (glow ? Math.sin(p.t * .7) : 1) - p.vy) * dt * 1.4; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > H + 14 || p.y < -30 || p.x < -30 || p.x > W + 60) Object.assign(p, newBit());
    if (indoors(p.x, p.y, b)) continue;
    if (glow) { const q = Math.max(0, Math.sin(p.t * 1.9)); ag.fillStyle = `rgba(255,232,120,${(q * .28).toFixed(2)})`; ag.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 4, 11, 11); ag.fillStyle = `rgba(255,246,180,${q.toFixed(2)})`; ag.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); continue; }
    ag.fillStyle = p.c; for (const [a, c, w] of p.f[Math.floor(p.t * 3) % p.f.length]) ag.fillRect(Math.round(p.x) + a * p.s, Math.round(p.y) + c * p.s, w * p.s, p.s);
  }
}

/* ---------- input ---------- */
world.addEventListener('pointermove', e => {
  const b = world.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (wind.x > -900) { wind.vx = clamp((x - wind.x) * 22, -900, 900); wind.vy = clamp((y - wind.y) * 22, -900, 900); } wind.x = x; wind.y = y;
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) > 7) { drag.on = true; } if (drag.on && !open) { cam.x.t = clamp(drag.cx + dx, home.x - panLimit - 80, home.x + panLimit + 80); if (!phone()) cam.y.t = clamp(drag.cy + dy, home.y - 90, home.y + 90); cam.x.v += (cam.x.t - cam.x.v) * .5; } return; }
  if (e.pointerType === 'touch' || !alpha || e.target !== cv) { if (e.target !== cv && e.pointerType === 'mouse' && !e.target.closest?.('[data-slot]')) setHot(null); return; }
  const d = pick(...toRoom(e)); hotCat = d?.m && !d.m.me ? d.m : null; setHot(open ? null : d?.i?.go || null); cv.style.cursor = d?.i?.go || hotCat || d?.i?.lamp ? 'var(--cur)' : open ? 'default' : 'grab';
});
world.addEventListener('pointerleave', () => { setHot(null); hotCat = null; wind.x = -999; });
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: cam.x.t, cy: cam.y.t, on: false }; });
addEventListener('pointerup', () => { setTimeout(() => drag = null); });
addEventListener('pointercancel', () => drag = null);
cv.addEventListener('click', e => {
  if (drag?.on) return; const p = toRoom(e), d = pick(...p, e.pointerType === 'touch');
  if (d?.m && !d.m.me) { d.m.hop = 1; d.m.hearts = 2; if (d.m.mode === 'sleep') d.m.mode = 'sit'; d.m.pets = (d.m.pets || 0) + 1; if (d.m.pets % 3 === 0) zoomies(); return; }
  if (d?.m?.me) { me.path = []; me.mode = 'wave'; me.dir = 0; me.wait = 2.4; setTimeout(() => { if (me.mode === 'wave') me.mode = 'stand'; }, 1700); return; }
  if (d?.i?.lamp) return api.lights();
  if (d?.i?.go) return Room.onPick?.(d.i.go);
  if (open) return Room.onPick?.(null);
  const sx = p[0] + R.X0, sy = p[1] + R.Y0, x = (sy * 2 + sx) / 2 / T | 0, y = (sy * 2 - sx) / 2 / T | 0; if (x >= 0 && y >= 0 && x < R.RW && y < R.RD) send(me, x, y);
});
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(world);
addEventListener('resize', () => layout());

const api = {
  spot, zoomies, cats, me, season, month,
  pause: v => { paused = v; },
  walk: (x, y) => { me.wait = 9; send(me, x, y); },
  open(k) {
    open = k; setHot(null); if (!k) return home();
    focusOn(k); const i = groups[k][0], [x, y, w, d] = i.tiles; let best = null, bd = 1e9;
    for (let a = x - 1; a <= x + w; a++) for (let b = y - 1; b <= y + d; b++) if (free(a, b)) { const q = Math.hypot(a - x - w / 2 + .5 - .4, b - y - d / 2 + .5 - .4) - (a >= x + w || b >= y + d ? .6 : 0); if (q < bd) { bd = q; best = [a, b]; } }
    if (best) { me.face = best[0] >= x + w ? 1 : best[1] >= y + d ? 2 : best[0] < x ? 3 : 0; send(me, ...best); if (!me.path.length) me.dir = me.face; }
  },
  hot: k => setHot(k && !open ? k : null),
  lights(on) { const n = on ?? night.t < .5; night.t = n ? 1 : 0; world.classList.toggle('night', n); Room.onLight?.(n); },
  thumb(k, c) { const s = spot[k], w = s.r - s.l, h = s.b - s.top, z = Math.min(1, c.width / w, c.height / h), g = c.getContext('2d'); g.imageSmoothingEnabled = z < 1; g.setTransform(z, 0, 0, z, (c.width - w * z) / 2 - s.l * z, (c.height - h * z) / 2 - s.top * z); for (const i of order([...groups[k]])) { const f = i.frames[0]; g.drawImage(atlas, f[0], f[1], f[2], f[3], i.px + f[4], i.py + f[5], f[2], f[3]); } },
  sprite: (g, f) => g.drawImage(atlas, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]),
  layout, home
};
const yardArt = ['', '-tree', '-thing', ...(season === 'winter' ? ['-cap'] : [])].map(k => load(`img/room/yard-${season}${k}.webp`));
api.ready = Promise.all([load('img/room/room-atlas.png'), load(`img/room/room-${skyKey}.png`), ...yardArt]).then(([a, b, ground, tree, thing, cap]) => {
  const ok = i => i?.naturalWidth ? i : null; Object.assign(land, { ground: ok(ground), tree: ok(tree), thing: ok(thing), cap: ok(cap) });
  atlas = a; sky[skyKey] = b; const c = mk(a.width, a.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a, 0, 0); alpha = new Uint8Array(a.width * a.height).fill(255); try { const d = g.getImageData(0, 0, a.width, a.height).data; for (let i = 0; i < alpha.length; i++) alpha[i] = d[i * 4 + 3]; } catch (e) { /* no pixel access here: fall back to box hits */ }
  makeLight(); layout(true); if (isNight) { night.snap(1); world.classList.add('night'); Room.onLight?.(true); } requestAnimationFrame(tick); world.classList.add('ready');
});
return api;
})();
