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

let atlas, kit, kitL, kitA, things, sky = {}, alpha, night = spring(0, 5), lampOn = true, light, neon, paused = false;
const GAMES = new Set(['play', 'fishing', 'zoomies']);   // the sign and the two machines: LED arrows point at them, so they get no gold marker
const hour = new Date().getHours(), isNight = hour < 6 || hour >= 18, skyKey = hour < 6 || hour >= 20 ? 'night' : hour >= 17 || hour < 8 ? 'dusk' : 'day';
const P = (x, y, z = 0) => [x - y - R.X0, (x + y) / 2 - z - R.Y0];

/* the garage lies lower than the house, on the ground. Three steps lead down to it. How high is the floor here? */
const PIT = R.pit, STEP = R.steps, inPit = (x, y) => !!PIT && x >= PIT[0] * T && y >= PIT[1] * T && x < (PIT[0] + PIT[2]) * T && y < (PIT[1] + PIT[3]) * T;
const floorAt = (x, y) => !inPit(x, y) ? 0 : (y / T | 0) === STEP[1] ? -PIT[4] * clamp((x - STEP[0] * T + 4) / (T * .62), 0, 1) : -PIT[4];
const on = (m, up = 0) => P(m.x, m.y, (m.z || 0) + floorAt(m.x, m.y) + up);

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
function silhouette(f, src = atlas, id = '') {
  const k = id + f.join(); if (sil.has(k)) return sil.get(k);
  const c = mk(f[2], f[3]), g = c.getContext('2d'); g.drawImage(src, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff1b8'; g.fillRect(0, 0, f[2], f[3]); sil.set(k, c); return c;
}

/* ---------- floor grid and paths ---------- */
const solid = new Uint8Array(R.RW * R.RD), at = (x, y) => y * R.RW + x, free = (x, y) => x >= 0 && y >= 0 && x < R.RW && y < R.RD && !solid[at(x, y)];
items.forEach(i => { if (!i.rug) { const [x, y, w, d] = i.tiles; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) solid[at(x + a, y + b)] = 1; } });
/* low walls between the rooms: nobody steps over them */
const shut = new Set((R.low || []).flatMap(([o, x, y]) => { const a = o === 'x' ? [x, y - 1] : [x - 1, y]; return [at(...a) + '>' + at(x, y), at(x, y) + '>' + at(...a)]; }));
const step = (x, y, dx, dy) => free(x + dx, y + dy) && !shut.has(at(x, y) + '>' + at(x + dx, y + dy));
function path(x, y, tx, ty, around) {
  const from = new Map([[at(x, y), -1]]), q = [[x, y]]; let best = [x, y], bd = 1e9;
  while (q.length) {
    const [cx, cy] = q.shift(), d = Math.hypot(cx - tx, cy - ty); if (d < bd) { bd = d; best = [cx, cy]; } if (!d) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = cx + dx, ny = cy + dy; if (!free(nx, ny) || from.has(at(nx, ny)) || around?.has(at(nx, ny)) || (dx && dy ? !step(cx, cy, dx, 0) || !step(cx, cy, 0, dy) || !step(cx + dx, cy, 0, dy) || !step(cx, cy + dy, dx, 0) : !step(cx, cy, dx, dy))) continue; from.set(at(nx, ny), at(cx, cy)); q.push([nx, ny]);
    }
  }
  const out = []; let k = at(...best); while (k >= 0 && from.get(k) !== -1) { out.unshift([(k % R.RW + .5) * T, ((k / R.RW | 0) + .5) * T]); k = from.get(k); } out.d = bd; return out;
}

/* ---------- people and cats ---------- */
const mob = (set, x, y, o) => Object.assign({ set, x: (x + .5) * T, y: (y + .5) * T, dir: 0, path: [], mode: 'sit', t: 0, wait: 1 + Math.random() * 3, sp: 40 }, o);
const me = mob(R.me, 4, 4, { me: true, mode: 'stand', wait: 9, dir: 2, to: 2, ph: .2, go: 0, tq: 0, ux: 0, uy: 0 });   // dir and to: which way I face, in eighths of a turn, starting toward +x
const gait = R.me.walks.easy;
const cats = [[1, 6], [11, 3], [4, 3]].map(([x, y], i) => mob(null, x, y, { cat: i, name: ['Rolly', 'Polly', 'Olly'][i], sp: [21, 20, 19][i], z: 0, ph: 0, dir: [3, 1, 3][i] }));
const mobs = [me, ...cats];
const tileOf = m => [clamp(m.x / T | 0, 0, R.RW - 1), clamp(m.y / T | 0, 0, R.RD - 1)], gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* I walk around a cat that sits in my way. Where there is no way around, I take a small step aside (see aside) */
function send(m, x, y) {
  const from = tileOf(m); m.goal = [x, y]; m.path = path(...from, x, y);
  if (m.me) { const sit = new Set(cats.filter(c => !c.path.length).map(c => at(...tileOf(c)))); sit.delete(at(...from)); if (m.path.some(([a, b]) => sit.has(at(a / T | 0, b / T | 0)))) { const p = path(...from, x, y, sit); if (p.d <= m.path.d + 1.5 && p.length <= m.path.length + 9) m.path = p; } }
  if (m.path.length) m.mode = 'walk'; else if (m.me) { if (m.mode === 'walk') m.mode = 'stand'; if (m.face != null) { m.to = m.face; m.face = null; } }
}
const anywhere = () => { for (let i = 0; i < 40; i++) { const x = Math.random() * R.RW | 0, y = Math.random() * R.RD | 0; if (free(x, y)) return [x, y]; } return [4, 4]; };
/* on my own I only stroll a few steps away */
const nearby = m => { const [x, y] = tileOf(m); for (let i = 0; i < 40; i++) { const p = anywhere(), d = Math.hypot(p[0] - x, p[1] - y); if (d >= 2 && d <= 5) return p; } return anywhere(); };
/* a cat stops when it comes up to me */
const closing = (m, o, near) => { const [tx, ty] = m.path[0], d = Math.hypot(tx - m.x, ty - m.y) || 1, q = Math.hypot(o.x - m.x, o.y - m.y); return q < near && Math.hypot(o.x - m.x - (tx - m.x) / d * 3, o.y - m.y - (ty - m.y) / d * 3) < q; };
function aside(dt) {
  let ox = 0, oy = 0;
  if (me.path.length) { const [tx, ty] = me.path[0], d = Math.hypot(tx - me.x, ty - me.y) || 1, ux = (tx - me.x) / d, uy = (ty - me.y) / d; for (const c of cats) { const dx = c.x - me.x, dy = c.y - me.y, ahead = dx * ux + dy * uy, off = dx * -uy + dy * ux; if (ahead < -16 || ahead > 34 || Math.abs(off) > 17) continue; const s = off > 0 ? -1 : 1, by = 18 - Math.abs(off), ok = s => { const X = me.x - uy * s * by, Y = me.y + ux * s * by; return free(X / T | 0, Y / T | 0) && inPit(X, Y) === inPit(me.x, me.y); }, k = ok(s) ? s : -s; ox = -uy * k * by; oy = ux * k * by; } }
  const v = Math.min(1, dt * 7); me.ox = (me.ox || 0) + (ox - (me.ox || 0)) * v; me.oy = (me.oy || 0) + (oy - (me.oy || 0)) * v;
}
function walk(m, dt, speed) {
  const [tx, ty] = m.path[0], dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), s = speed * dt;
  if (d <= s) { m.x = tx; m.y = ty; m.path.shift(); return !m.path.length; }
  m.x += dx / d * s; m.y += dy / d * s; if (!m.me) m.dir = Math.abs(dx) > Math.abs(dy) + .01 ? (dx > 0 ? 3 : 1) : (dy > 0 ? 0 : 2); return false;
}
/* my steps follow the distance I cover, so my feet stay where they land. I set off and stop gently, hurry a little when it's far, and turn through the ways in between */
function stepMe(m, dt) {
  m.t += dt; aside(dt); m.tq -= dt; if (m.dir !== m.to && m.tq <= 0) { m.dir = (m.dir + ((m.to - m.dir + 8) % 8 > 4 ? 7 : 1)) % 8; m.tq = .06; }
  if (m.path.length) {
    const n = m.path.length, x = m.x, y = m.y, [ex, ey] = m.path[n - 1], left = n > 1 ? 99 : Math.hypot(ex - x, ey - y), want = left < 9 ? .6 : n > 6 ? 1.25 : 1; m.go += clamp(want - m.go, -dt * 3, dt * 3);
    const there = walk(m, dt, gait.pace * Math.max(.25, m.go)), dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy); m.ph = (m.ph + d / gait.step) % 1; if (d > .01) { m.ux = dx / d; m.uy = dy / d; } if (d > .01) m.to = (Math.round(Math.atan2(dy, dx) / Math.PI * 4) + 8) % 8;
    if (there) { m.mode = 'stand'; m.go = 0; m.ph = .2; m.wait = 8 + Math.random() * 8; if (m.face != null) { m.to = m.face; m.face = null; } }
    else if (m.path.length < n && m.path.length > 1 && m.goal && m.path.some(([a, b]) => cats.some(c => !c.path.length && Math.abs(c.x - a) < 12 && Math.abs(c.y - b) < 12))) send(m, ...m.goal);   // a cat has sat down on my way since I set off
    return;
  }
  m.wait -= dt; if (m.wait > 0) return; if (!open) send(m, ...nearby(m)); m.wait = 9;
}

/* ---------- the cats decide for themselves (see cats.js). They never leave because I come near ---------- */
const { ACT, R: rnd, any } = Cats, puffs = [], RUN = 84, BED = items.find(i => i.id === 'catbed')?.tiles, NEXT = BED && [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => [BED[0] + a, BED[1] + b]).find(([a, b]) => free(a, b)), toy = { x: 0, y: 0, vx: 0, vy: 0, q: 0 }; [toy.x, toy.y] = any([[4, 4], [6, 6], [7, 3]]).map(v => (v + .5) * T);
const love = (x, y) => puffs.push({ x, y, t: 0 }), mid = v => (v + .5) * T, room = (x, y, m, near = 30) => mobs.every(o => o === m || Math.hypot((o.path.length ? o.path[o.path.length - 1][0] : o.x) - x, (o.path.length ? o.path[o.path.length - 1][1] : o.y) - y) > near);
const tile = (m, lo, hi) => { for (let i = 0; i < 60; i++) { const [x, y] = anywhere(), d = Math.hypot(mid(x) - m.x, mid(y) - m.y) / T; if (d >= lo && d <= hi && room(mid(x), mid(y), m)) return [x, y]; } return null; };
const go = (x, y, v, fine) => ({ go: [x, y], v, fine }), to = (X, Y, v) => go(X / T | 0, Y / T | 0, v, [X, Y]), inside = (X, Y) => free(Math.floor(X / T), Math.floor(Y / T)) && !inPit(X, Y), right = m => m.dir > 1;
let busy = null;
cats.forEach((m, i) => {
  const c = m.mind = Cats.make(null, i, {}); c.m = m; const turn = o => { m.dir = o.x - o.y > m.x - m.y ? 3 : 1; };
  c.home = {
    bed: () => BED && Math.random() < [.75, .25, .25][i] && cats.every(o => o === m || Math.hypot(o.x - mid(BED[0]), o.y - mid(BED[1])) > 40) ? [{ go: NEXT, v: 1 }, { go: NEXT, v: .8, fine: [mid(BED[0]), mid(BED[1])], bed: 1 }] : [],
    wander() { if (i === 1 && Math.random() < .4 && gap(m, me) > 90 && !me.path.length) return c.home.visit(); const a = tile(m, 1.5, 6.5); if (!a) return null; const p = [go(...a, any([.85, 1, 1, 1.3]))]; if (Math.random() < .45) p.push(any([ACT.sniff, ACT.stand])()); return p; },
    visit() { const [x, y] = tileOf(me), a = any([[[1, 0], [0, 1]], [[0, 1], [1, 0]], [[-1, 0], [1, 0]]]).map(([a, b]) => [x + a, y + b]).find(([a, b]) => free(a, b) && room(mid(a), mid(b), m, 24)); return a ? [go(...a, 1.2), () => turn(me), ACT.sit(rnd(3, 6))] : null; },   // Polly likes to come and sit with me
    zoom() { const a = gap(m, me) > 130 && tile(m, 4, 12); return a ? [{ go: a, run: 1 }, ACT.stand(.5), ACT.look()] : null; },
    greet() {
      if (busy) return null; const b = any(cats.filter(o => o !== m && o.mind.a && !o.mind.a.zz && o.z < 2 && !o.mind.hold)); if (!b) return null; const s = any([[1, -1], [-1, 1]]).find(s => inside(b.x + s * 19, b.y - s * 19) && room(b.x + s * 19, b.y - s * 19, m, 22)); if (!s) return null;
      busy = c; b.mind.hold = true; b.mind.plan = b.mind.plan.filter(q => typeof q !== 'function' && q.go == null); const done = () => { b.mind.hold = false; busy = null; };
      return [to(b.x + s * 19, b.y - s * 19, any([1, 1.3])), () => {
        if (gap(m, b) > 44) { done(); return; } turn(b); if (b.mind.a?.zz) { c.plan = [ACT.stand(.8), ACT.loaf(rnd(5, 8)), done]; return; }
        b.mind.plan = [{ len: rnd(2, 2.6), look: m, f: () => 14 }, any([ACT.wash, ACT.loaf, ACT.sit])()]; Cats.next(b.mind); const [ax, ay] = on(m), [bx, by] = on(b); setTimeout(() => love((ax + bx) / 2, (ay + by) / 2 - 34), 500); c.plan = [ACT.stand(1.9), any([ACT.sit, ACT.loaf, ACT.wash])(), done];
      }];
    },
    play(hits = 2 + (Math.random() * 3 | 0)) {                                                      // creeps up on the toy, bats it across the floor and goes after it
      if (busy) return null; const K = ([50, 49, 45][i] + 3 - 28) / 2, open_ = s => { let n = 0; while (n < 5 && inside(toy.x + s * n * 14, toy.y - s * n * 14)) n++; return n; }, side = () => { const o = [1, -1].filter(s => inside(toy.x - s * K, toy.y + s * K) && open_(s) > 1).sort((a, b) => open_(b) - open_(a) + (Math.random() - .5)); return o[0] || 0; }; if (!side()) return null; busy = c;
      const hit = n => () => { const s = n && side(); if (!s) { busy = null; c.plan = [any([ACT.sit, ACT.loaf, ACT.wash])()]; return; } c.plan = [{ ...to(toy.x - s * K, toy.y + s * K), run: 1 }, () => { m.dir = s > 0 ? 3 : 1; if (Math.hypot(toy.x - m.x, toy.y - m.y) > K * 1.42 + 12) { c.plan = [hit(n)]; return; } c.plan = [ACT.bat(), ACT.stand(rnd(.2, .7)), hit(n - 1)]; setTimeout(() => { const v = rnd(48, 82); toy.vx = s * v; toy.vy = -s * v + rnd(-14, 14); }, 130); }]; };
      const s = side(); return [to(toy.x - s * K, toy.y + s * K, 1), () => { m.dir = s > 0 ? 3 : 1; }, ACT.crouch(), hit(hits)];
    }
  };
});
cats.forEach(m => { const c = m.mind; c.all = cats.map(o => o.mind); const k = [['loaf', 'yawn', 'stretch'], ['wash', 'roll', 'look'], ['wave', 'look']][c.i], q = any(k); c.past = [q]; Cats.begin(c, ACT[q]()); c.plan = [ACT.sit(rnd(1, 4))]; });
function stepCat(m, dt) {
  const c = m.mind, d = gap(m, me); c.near = d < 66 ? (c.met = (c.met || 0) + dt) < 20 ? 1 : 0 : (c.met = 0);                       // while I'm close by, a cat stays where it is
  if (m.path.length) {
    if (!m.run && closing(m, me, 34)) { m.path = []; if (busy === c) { cats.forEach(o => { o.mind.hold = false; }); busy = null; } c.plan = [ACT.sit(rnd(2, 5))]; Cats.next(c); }
    else { const v = m.run ? RUN : m.sp * (c.go.v || 1); m.ph += dt * (m.run ? 14 : v * .6); if (walk(m, dt, v)) Cats.next(c); }
  } else if (c.a) Cats.rest(c, dt);
  for (let n = 0; !c.a && !m.path.length && n < 9; n++) { const g = c.go; m.path = path(...tileOf(m), ...g.go); m.run = !!g.run; const e = m.path[m.path.length - 1]; if (e && ((e[0] / T | 0) !== g.go[0] || (e[1] / T | 0) !== g.go[1])) m.path = []; else if (g.fine) { if (e && !g.bed) m.path.pop(); m.path.push([...g.fine]); } if (!m.path.length) Cats.next(c); else if (g.fine && Math.hypot(m.path[0][0] - m.x, m.path[0][1] - m.y) < .5 && m.path.length < 2) { m.path = []; Cats.next(c); } }
  const inBed = BED && Math.hypot(m.x - mid(BED[0]), m.y - mid(BED[1])) < 17; m.z += clamp((inBed ? 9 : 0) - m.z, -60 * dt, 60 * dt);
}
/* the drawing for this moment. A sitting cat looks up at me when I walk by, and follows the toy */
function pose(m) {
  if (calm.matches) return [51, 14, 38][m.cat]; const c = m.mind; if (!c.a) return m.run ? 8 + (m.ph | 0) % 6 : (m.ph | 0) % 8; const f = c.a.f(c.t), toyOn = Math.hypot(toy.vx, toy.vy) > 14 && Math.hypot(toy.x - m.x, toy.y - m.y) < 170 && busy !== c, o = c.a.look || (toyOn ? toy : me.path.length && gap(m, me) < 74 ? me : null);
  return o && f >= 14 && f < 21 ? (o.x - o.y > m.x - m.y) === right(m) ? 41 : 43 : f;
}
function stepToy(dt) {
  if (me.path.length && Math.hypot(me.x - toy.x, me.y - toy.y) < 12 && Math.hypot(toy.vx, toy.vy) < 20) { const [tx, ty] = me.path[0], d = Math.hypot(tx - me.x, ty - me.y) || 1; toy.vx = (tx - me.x) / d * 90 + rnd(-20, 20); toy.vy = (ty - me.y) / d * 90 + rnd(-20, 20); }
  if (!toy.vx && !toy.vy) return; const x = toy.x + toy.vx * dt, y = toy.y + toy.vy * dt, pad = 5, ok = (x, y) => inside(x - pad, y - pad) && inside(x + pad, y - pad) && inside(x - pad, y + pad) && inside(x + pad, y + pad) && !inPit(x + pad, y + pad);
  if (ok(x, toy.y)) toy.x = x; else toy.vx *= -.55; if (ok(toy.x, y)) toy.y = y; else toy.vy *= -.55; const k = Math.exp(-1.35 * dt); toy.q += (toy.vx - toy.vy) * dt / 7; toy.vx *= k; toy.vy *= k; if (Math.hypot(toy.vx, toy.vy) < 5) toy.vx = toy.vy = 0;
}
/* pet a cat: a heart, then its own answer. Every third time they all get the zoomies */
function pet(m) {
  const c = m.mind, [x, y] = on(m); love(x, y - 36); m.pets = (m.pets || 0) + 1; if (busy === c || c.hold) return; if (m.pets % 3 === 0) return zoomies();
  m.path = []; c.plan = c.a?.zz ? [ACT.yawn(), ACT.stretch(), ACT.sit()] : [[ACT.knead, ACT.roll, ACT.wave][c.i](), ACT.sit()]; Cats.next(c);
}
function zoomies() { cats.forEach(m => { const c = m.mind; if (busy === c || c.hold) return; m.path = []; c.plan = [1, 2, 3].map(() => ({ go: anywhere(), run: 1 })).concat(ACT.stand(.6), ACT.sit()); Cats.next(c); }); }

/* ---------- the yard: four seasons, by the month in Michigan (add ?season=fall to the address to see another) ---------- */
const month = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Detroit', month: 'numeric' }).format(new Date()), SEASONS = ['winter', 'spring', 'summer', 'fall'];
const asked = new URLSearchParams(location.search).get('season'), season = SEASONS.includes(asked) ? asked : SEASONS[Math.floor(month % 12 / 3)];
const YW = 1224, YH = 672, YX = 232, YY = 43, yard = $('#yard'), front = $('#front'), yg = yard.getContext('2d'), fg = front.getContext('2d'), land = {};   // YX, YY: where the room sits on the lawn
const FEET = { winter: [[53, 109], [22, 57]], spring: [[45, 108], [25, 26]], summer: [[45, 108], [25, 59]], fall: [[45, 108], [38, 31]] }[season];
yard.width = front.width = YW; yard.height = front.height = YH; let yardAt = '';
const onLawn = (x, y) => [YX - R.X0 + (x - y) * T, YY - R.Y0 + (x + y) * T / 2 + 16];
function drawYard() {
  const n = clamp(night.v, 0, 1), near = W / 2 + home.x - (R.BW / 2 + 90) * base < 0, floorY = (($('#dock').offsetTop - 6 - H / 2 - home.yard) / base) + YY + R.BH / 2, key = n.toFixed(2) + near + Math.round(floorY) + base; if (key === yardAt || !land.ground) return; yardAt = key;
  const spots = near ? [[-.6, 12.8], [8.2, 12.9]] : [[-.6, 12.8], [5.6, 12.6]];
  yg.clearRect(0, 0, YW, YH); yg.drawImage(land.ground, 0, 0); fg.clearRect(0, 0, YW, YH);
  spots.forEach((q, i) => { const [x, y0] = onLawn(...q), y = y0 - clamp(y0 - floorY, 0, i ? 36 : 14), im = i ? land.thing : land.tree; if (!i) { sway.x = Math.round(x); sway.y = Math.round(y); }   // kept clear of the project bar
    if (!im) return; yg.fillStyle = season === 'winter' ? 'rgba(96,120,176,.28)' : 'rgba(30,40,50,.24)'; for (let k = -4; k <= 4; k++) { const w = Math.round((i ? 22 : 30) * Math.sqrt(1 - (k / 4.6) ** 2)); yg.fillRect(Math.round(x) - w, Math.round(y) + k, w * 2, 1); } fg.drawImage(im, Math.round(x) - FEET[i][0], Math.round(y) - FEET[i][1]); });
  if (n > .01) for (const g of [yg, fg]) {
    g.globalAlpha = n; g.globalCompositeOperation = 'multiply'; const keep = mk(YW, YH), k = keep.getContext('2d'); k.drawImage(g.canvas, 0, 0); g.fillStyle = season === 'winter' ? '#8f95cf' : '#7f84c0'; g.fillRect(0, 0, YW, YH);
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(keep, 0, 0); g.globalCompositeOperation = 'source-atop';
    // warm light from the open side of the room
    for (const [x, y] of [[2.6, 11.7], [6.4, 11.8], [12.7, 3.4]]) { const [a, b] = onLawn(x, y); g.save(); g.translate(a, b); g.scale(1, .5); const q = g.createRadialGradient(0, 0, 0, 0, 0, 130); q.addColorStop(0, `rgba(255,196,120,${(g === yg ? .3 : .07) * n})`); q.addColorStop(1, 'rgba(255,196,120,0)'); g.fillStyle = q; g.fillRect(-130, -130, 260, 260); g.restore(); }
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
  fanLight(now, 0);
  for (const m of mobs) { const r = m.me ? 7 : 8, x = m.x + (m.ox || 0), y = m.y + (m.oy || 0), z = (m.z > 2 ? 17 : 0) + floorAt(m.x, m.y); m.box = { x0: x - r, x1: x + r, y0: y - r, y1: y + r, z0: z, z1: z + (m.me ? 46 : 26) }; }
  if (things) toy.box = { x0: toy.x - 4, x1: toy.x + 4, y0: toy.y - 4, y1: toy.y + 4, z0: 0, z1: 9 };
  drawn = [];
  for (const d of order(things ? [...solids, ...mobs, toy] : [...solids, ...mobs])) {
    if (d === toy) { const [px, py] = P(toy.x, toy.y), X = Math.round(px) - 6, Y = Math.round(py) - 9, n = ((Math.floor(toy.q) % 4) + 4) % 4; ctx.fillStyle = 'rgba(58,34,48,.22)'; ctx.fillRect(X + 1, Y + 10, 10, 3); ctx.drawImage(things, n * 12, SEASONS.indexOf(season) * 12, 12, 12, X, Y, 12, 12); drawn.push({ toy: 1, f: [0, 0, 12, 12], X, Y }); continue; }
    if (d.path) {
      const st = d.me && d.path.length ? (d.ph * gait.f[0].length % 1) * gait.step / gait.f[0].length : 0;   // I move one drawing at a time, so a foot on the floor stays on its spot
      const gx = d.x + (d.ox || 0) - (st && st * d.ux), gy = d.y + (d.oy || 0) - (st && st * d.uy), low = floorAt(d.x, d.y), [px, py] = P(gx, gy, (d.z || 0) + low), f = d.me ? (d.mode === 'wave' ? d.set.wave[Math.floor(d.t / .13) % 2] : d.path.length ? gait.f[d.dir][Math.floor(d.ph * gait.f[0].length) % gait.f[0].length] : d.set.still[d.dir]) : [pose(d) * 56, d.cat * 42, 56, 42, -28, -34], src = d.me ? atlas : right(d) ? kit : kitL;
      const X = Math.round(px) + f[4], Y = Math.round(py) + f[5]; if (!(d.z > 2)) { ctx.fillStyle = 'rgba(58,34,48,.22)'; const s = d.me ? 10 : 15; ctx.fillRect(Math.round(px) - s, Math.round((gx + gy) / 2 - low - R.Y0) - 2, s * 2, 4); ctx.fillRect(Math.round(px) - s + 3, Math.round((gx + gy) / 2 - low - R.Y0) - 3, s * 2 - 6, 6); }
      if (hotCat === d) halo(f, X, Y, src, right(d) ? 'r' : 'l'); ctx.drawImage(src, f[0], f[1], f[2], f[3], X, Y, f[2], f[3]); drawn.push({ m: d, f, X, Y });
    } else {
      const f = d.frames[d.frames.length > 1 ? Math.floor(now / (d.ms || 240)) % d.frames.length : 0], up = d.go && !d.led ? Math.round(lift[d.go].v) : 0, X = d.px + f[4], Y = d.py + f[5] - up;
      if (d.go && (hot === d.go || open === d.go)) halo(f, X, Y); ctx.drawImage(atlas, f[0], f[1], f[2], f[3], X, Y, f[2], f[3]); drawn.push({ i: d, f, X, Y });
    }
  }
  if (night.v > .01 && light) { ctx.globalAlpha = clamp(night.v, 0, 1); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(light, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  leds(now); fanLight(now, 1);
  for (const q of puffs) heart(q.x, q.y - q.t * 9); for (const m of cats) if (m.mind.a?.zz) { const [px, py] = on(m); for (const o of [0, 1.6]) { const t = (m.mind.t + o) % 3.2 / 3.2; if (m.mind.t + .01 > o) zee(px + (right(m) ? -13 : 9) + t * 5, py - 21 - t * 13, t); } }
  // markers
  if (!open) for (const k in spot) { if (hot === k || k === 'about' || GAMES.has(k)) continue; const s = spot[k], y = Math.round(s.mt - 13 + (calm.matches ? 0 : Math.sin(now / 420 + s.x) * 2)); gem(Math.round(s.mx), y); }
}
/* the ceiling fan: its blades pass slowly over the rug as a faint shadow, and its lamp glows, by day too */
const FAN = items.find(i => i.id === 'p_fan'), BULB = 76, shade = [];
if (FAN) for (let n = 0; n < FAN.frames.length; n++) {
  const c = mk(100, 52), g = c.getContext('2d'), a0 = n / FAN.frames.length * Math.PI / 2 + .12; g.fillStyle = '#3a2230';
  for (let py = 0; py < 52; py++) for (let px = 0; px < 100; px++) { const sx = px - 50, sy = (py - 26) * 2, X = (sy + sx) / 2, Y = (sy - sx) / 2; for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2, u = X * Math.cos(a) + Y * Math.sin(a), v = Y * Math.cos(a) - X * Math.sin(a); if (Math.abs(v) < 4.4 && u > 6 && u < 31) { g.fillRect(px, py, 1, 1); break; } } }
  shade.push(c);
}
function fanLight(now, top) {
  if (!FAN) return; const n = clamp(night.v, 0, 1), [x, y] = P(FAN.ax, FAN.ay), soft = (cx, cy, r, c, sq) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(1, sq); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,205,130,0)'); ctx.fillStyle = q; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); };
  if (!top) { ctx.globalAlpha = .1 + n * .06; ctx.drawImage(shade[Math.floor(now / FAN.ms) % shade.length], Math.round(x) - 50, Math.round(y) - 26); ctx.globalAlpha = 1; return; }
  const beat = calm.matches ? 1 : .94 + Math.sin(now / 1900) * .06; ctx.globalCompositeOperation = 'lighter'; soft(x, y - BULB, 34, `rgba(255,205,130,${((.42 + n * .3) * beat).toFixed(3)})`, 1); soft(x, y, 118, `rgba(255,190,110,${((.13 + n * .1) * beat).toFixed(3)})`, .52); ctx.globalCompositeOperation = 'source-over';
}
/* the LED sign and arrows shine on top of the evening light, and glow on the wall and the carpet */
function leds(now) {
  if (!neon) return; const n = clamp(night.v, 0, 1), beat = calm.matches ? 1 : .94 + Math.sin(now / 700) * .06;
  if (n > .01) { ctx.globalAlpha = n; for (const d of drawn) if (d.i?.led) ctx.drawImage(atlas, d.f[0], d.f[1], d.f[2], d.f[3], d.X, d.Y, d.f[2], d.f[3]); }
  ctx.globalAlpha = (.2 + n * .5) * beat; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(neon, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}
function halo(f, X, Y, src, id) { const s = silhouette(f, src, id); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.drawImage(s, X + a, Y + b); }
function gem(x, y) { const row = (w, dy, c) => { ctx.fillStyle = c; ctx.fillRect(x - w, y + dy, w * 2 + 1, 1); }; row(1, -1, '#3a2230'); row(2, 0, '#3a2230'); row(3, 1, '#3a2230'); row(4, 2, '#3a2230'); row(4, 3, '#3a2230'); row(3, 4, '#3a2230'); row(2, 5, '#3a2230'); row(1, 6, '#3a2230'); row(0, 7, '#3a2230'); row(0, 0, '#fff1b8'); row(1, 1, '#ffe08a'); row(2, 2, '#f7c14a'); row(2, 3, '#f7c14a'); row(1, 4, '#e89a3c'); row(0, 5, '#e89a3c'); }
function zee(x, y, t) { x = Math.round(x); y = Math.round(y); ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 2.4); for (const [c, d] of [['#4a2c3a', 1], ['#fff6e2', 0]]) { ctx.fillStyle = c; for (const [a, b, w] of [[0, 0, 4], [2, 1, 1], [1, 2, 1], [0, 3, 4]]) ctx.fillRect(x + a + d, y + b + d, w, 1); } ctx.globalAlpha = 1; }
function heart(x, y) { x = Math.round(x) - 3; y = Math.round(y); ctx.fillStyle = '#e8607a'; for (const [a, b, w] of [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]]) ctx.fillRect(x + a, y + b, w, 1); }

function makeLight() {
  light = mk(R.BW, R.BH); const mask = mk(R.BW, R.BH), g = light.getContext('2d'), mg = mask.getContext('2d'); g.drawImage(sky[skyKey], 0, 0); if (land.cap) g.drawImage(land.cap, 0, 0); items.forEach(i => { const f = i.frames[0]; g.drawImage(atlas, f[0], f[1], f[2], f[3], i.px + f[4], i.py + f[5], f[2], f[3]); });
  mg.drawImage(light, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#aaa6d6'; g.fillRect(0, 0, R.BW, R.BH); g.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, c, sq = .62) => { g.save(); g.translate(x, y); g.scale(1, sq); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
  const lamp = items.find(i => i.lamp), s = spot, gx = items.find(i => i.id === 'p_sign').ax;
  if (lampOn) { const x = lamp.px, y = lamp.py; glow(x, y - BULB, 70, 'rgba(255,214,140,1)', 1); glow(x, y + 6, 250, 'rgba(255,190,120,.72)'); glow(x, y, 120, 'rgba(255,206,140,.5)'); }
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
function home() { cam.x.t = home.x; cam.y.t = home.y; cam.z.t = home.z || 1; }
function layout(first) {
  W = world.clientWidth; H = world.clientHeight; 
  const lo = $('#dock').offsetTop, hi = $('#intro').offsetTop + $('#intro').offsetHeight, fold = phone() && world.classList.contains('fold'), roof = fold ? $('#peek').offsetTop + $('#peek').offsetHeight : hi;   // on a phone the hello box folds away and the house takes its place world.style.setProperty('--dk', H - lo + 'px');
  base = phone() ? clamp(Math.min((lo - hi) * 1.08 / R.BH, W * 1.5 / R.BW), .85, 1.7) : clamp(Math.min((W - 40) / R.BW, (lo - 6) / (R.BH - 26)), 1, 3.5); base = Math.round(base * 20) / 20;
  cv.style.width = R.BW * base + 'px'; cv.style.height = R.BH * base + 'px';
  for (const c of [yard, front]) { c.style.width = YW * base + 'px'; c.style.height = YH * base + 'px'; c.style.left = -YX * base + 'px'; c.style.top = -YY * base + 'px'; }
  home.x = phone() ? clamp(W / 2 - 208, -28, 0) : W > 900 ? clamp($('#intro').offsetLeft + $('#intro').offsetWidth - 40 - (W - R.BW * base) / 2, 0, Math.max(0, (W - R.BW * base) / 2 + R.BW * base * .06)) : 0; home.y = phone() ? (lo + roof) / 2 - H / 2 : (lo - H) / 2 + 8 * base - 4; home.yard = phone() ? (lo + hi) / 2 - H / 2 : home.y; home.z = fold ? clamp(Math.min((lo - roof) * .98 / R.BH, W * 1.5 / R.BW) / base, 1, 1.4) : 1; panLimit = Math.max(0, (R.BW * base * home.z - W) / 2 + 30);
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
  for (let i = drawn.length - 1; i >= 0; i--) { const d = drawn[i], px = x - d.X | 0, py = y - d.Y | 0; if (px < 0 || py < 0 || px >= d.f[2] || py >= d.f[3]) continue; if (d.toy) return d; if (d.m && !d.m.me ? !kitA || kitA[(d.f[1] + py) * kit.width + d.f[0] + (right(d.m) ? px : 55 - px)] > 40 : alpha[(d.f[1] + py) * atlas.width + d.f[0] + px] > 40) return d; }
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
  if (!calm.matches) { stepMe(me, dt); cats.forEach(m => stepCat(m, dt)); stepToy(dt); } else { if (me.path.length) { [me.x, me.y] = me.path.pop(); me.path = []; me.mode = 'stand'; if (me.face != null) { me.to = me.face; me.face = null; } } me.dir = me.to; }
  for (const q of puffs) q.t += dt; while (puffs[0]?.t > 1.9) puffs.shift();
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
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) > 7) { drag.on = true; } if (drag.on && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) Room.onPan?.(); if (drag.on && !open) { cam.x.t = clamp(drag.cx + dx, home.x - panLimit - 80, home.x + panLimit + 80); if (!phone()) cam.y.t = clamp(drag.cy + dy, home.y - 90, home.y + 90); cam.x.v += (cam.x.t - cam.x.v) * .5; } return; }
  if (e.pointerType === 'touch' || !alpha || e.target !== cv) { if (e.target !== cv && e.pointerType === 'mouse' && !e.target.closest?.('[data-slot]')) setHot(null); return; }
  const d = pick(...toRoom(e)); hotCat = d?.m && !d.m.me ? d.m : null; setHot(open ? null : d?.i?.go || null); cv.style.cursor = d?.i?.go || hotCat || d?.toy || d?.i?.lamp ? 'var(--cur)' : open ? 'default' : 'grab';
});
world.addEventListener('pointerleave', () => { setHot(null); hotCat = null; wind.x = -999; });
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: cam.x.t, cy: cam.y.t, on: false }; });
addEventListener('pointerup', () => { setTimeout(() => drag = null); });
addEventListener('pointercancel', () => drag = null);
cv.addEventListener('click', e => {
  if (drag?.on) return; const p = toRoom(e), d = pick(...p, e.pointerType === 'touch');
  if (d?.m && !d.m.me) return calm.matches ? love(...on(d.m, 36)) : pet(d.m);
  if (d?.toy) { if (calm.matches) return; const s = Math.random() < .5 ? 1 : -1, v = 80; toy.vx = s * v; toy.vy = -s * v; const c = [2, 1, 0].map(i => cats[i].mind).find(c => !c.a?.zz && !c.hold && busy !== c), q = c && setTimeout(() => { const p = c.home.play(); if (p) { c.m.path = []; c.plan = p; c.past.unshift('play'); Cats.next(c); } }, 900); return; }
  if (d?.m?.me) { me.path = []; me.go = 0; me.mode = 'wave'; me.dir = me.to = 2; me.wait = 2.4; setTimeout(() => { if (me.mode === 'wave') me.mode = 'stand'; }, 1700); return; }
  if (d?.i?.lamp) return api.lights();
  if (d?.i?.go) return Room.onPick?.(d.i.go);
  if (open) return Room.onPick?.(null);
  for (const down of PIT ? [0, PIT[4]] : [0]) { const sx = p[0] + R.X0, sy = p[1] + R.Y0 - down, x = Math.floor((sy * 2 + sx) / 2 / T), y = Math.floor((sy * 2 - sx) / 2 / T); if (x >= 0 && y >= 0 && x < R.RW && y < R.RD && inPit(mid(x), mid(y)) === !!down) { me.face = null; send(me, x, y); break; } }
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
    for (let a = x - 1; a <= x + w; a++) for (let b = y - 1; b <= y + d; b++) if (free(a, b)) { const q = Math.hypot(a - x - w / 2 + .5 - .4, b - y - d / 2 + .5 - .4) - (a >= x + w || b >= y + d ? .6 : 0) + (inPit(mid(a), mid(b)) === inPit(mid(x), mid(y)) ? 0 : 9); if (q < bd) { bd = q; best = [a, b]; } }
    if (best) { me.face = best[0] >= x + w ? 4 : best[1] >= y + d ? 6 : best[0] < x ? 0 : 2; send(me, ...best); }
  },
  hot: k => setHot(k && !open ? k : null),
  lights(on) { const n = on ?? night.t < .5; night.t = n ? 1 : 0; world.classList.toggle('night', n); Room.onLight?.(n); },
  thumb(k, c) { const s = spot[k], w = s.r - s.l, h = s.b - s.top, z = Math.min(1, c.width / w, c.height / h), g = c.getContext('2d'); g.imageSmoothingEnabled = z < 1; g.setTransform(z, 0, 0, z, (c.width - w * z) / 2 - s.l * z, (c.height - h * z) / 2 - s.top * z); for (const i of order([...groups[k]])) { const f = i.frames[0]; g.drawImage(atlas, f[0], f[1], f[2], f[3], i.px + f[4], i.py + f[5], f[2], f[3]); } },
  sprite: (g, f) => g.drawImage(atlas, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]),
  layout, home
};
const yardArt = ['', '-tree', '-thing', ...(season === 'winter' ? ['-cap'] : [])].map(k => load(`img/room/yard-${season}${k}.webp`));
api.ready = Promise.all([load('img/room/room-atlas.png?v=85'), load(`img/room/room-${skyKey}.png`), load('img/shared/cats.png'), load('img/shared/cat-things.png'), ...yardArt]).then(([a, b, k, th, ground, tree, thing, cap]) => {
  kit = k; things = th.naturalWidth ? th : null; kitL = mk(k.width, k.height); const kg = kitL.getContext('2d', { willReadFrequently: true }); kg.drawImage(k, 0, 0); try { const d = kg.getImageData(0, 0, k.width, k.height).data; kitA = new Uint8Array(k.width * k.height); for (let i = 0; i < kitA.length; i++) kitA[i] = d[i * 4 + 3]; } catch (e) { /* no pixel access: a tap anywhere on the cat's box counts */ } kg.clearRect(0, 0, k.width, k.height); for (let n = 0; n < k.width / 56; n++) { kg.setTransform(-1, 0, 0, 1, (n + 1) * 56, 0); kg.drawImage(k, n * 56, 0, 56, k.height, 0, 0, 56, k.height); }
  const ok = i => i?.naturalWidth ? i : null; Object.assign(land, { ground: ok(ground), tree: ok(tree), thing: ok(thing), cap: ok(cap) });
  atlas = a; sky[skyKey] = b; const c = mk(a.width, a.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a, 0, 0); alpha = new Uint8Array(a.width * a.height).fill(255); try { const d = g.getImageData(0, 0, a.width, a.height).data; for (let i = 0; i < alpha.length; i++) alpha[i] = d[i * 4 + 3]; } catch (e) { /* no pixel access here: fall back to box hits */ }
  makeLight(); layout(true); if (isNight) { night.snap(1); world.classList.add('night'); Room.onLight?.(true); } requestAnimationFrame(tick); world.classList.add('ready');
});
return api;
})();
