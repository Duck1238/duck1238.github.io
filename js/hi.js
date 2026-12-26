/* "Say hi": outside with the season. Pixel Gloria swings from a tree in what she would wear today, and the cats dress up too. */
(() => {
const box = document.querySelector('.close'), cv = document.querySelector('#swing'), btn = box.querySelector('.ava'), text = box.querySelector('div'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const { season, month } = Room, CATS = season === 'winter' && month === 12 ? 'xmas' : season;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, rnd = (a, b) => a + Math.random() * (b - a);
const load = n => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `img/say-hi/hi-${n}.webp`; });
/* sprite sizes: the swing sheet goes from far back (up and to the right) to far forward, 21 steps across; holding on, blinking, waving, waving */
const SW = { w: 80, h: 94, ax: 43, ay: 73 }, TREE = { ax: 75, ay: 127 + 24 }, CW = 56, CH = 56, DROP = 22;
const MOUTH = [[6,-36],[5,-35],[4,-34],[3,-33],[2,-32],[1,-32],[0,-31],[-1,-30],[-3,-30],[-4,-29],[-5,-28],[-6,-28],[-7,-27],[-8,-27],[-10,-26],[-11,-26],[-12,-26],[-13,-25],[-14,-25],[-15,-25],[-16,-25]], /* where the seat is over the ground at each step */ SHIFT = [[20,-8],[18,-8],[16,-7],[14,-6],[12,-5],[10,-4],[8,-3],[6,-3],[4,-2],[2,-1],[0,0],[-2,1],[-4,2],[-6,3],[-8,3],[-10,4],[-12,5],[-14,6],[-16,7],[-18,8],[-20,8]];
const LOOK = {
  winter: { land: ['#aebbe0', '#c3cfec', '#d8e1f5', '#f0f4fd'], pine: ['#2b356a', '#5a659c'] },
  spring: { land: ['#4d8052', '#5f955c', '#74a968', '#8fc07a'], pine: ['#273262', '#2f3c70'] },
  summer: { land: ['#35704a', '#428452', '#549a5c', '#6fb26c'], pine: ['#273262', '#2f3c70'] },
  fall: { land: ['#7a7a48', '#8d8b50', '#a19c5a', '#b9b16a'], pine: ['#273262', '#2f3c70'] } }[season];
let W = 1, H = 1, s = 3, cx = 0, G = 0, tree, sheet, wear, back = null, seen = false, wave = 0, push = 0, phase = 0, last = 0, bits = [], puffs = [], nextPuff = 1, hearts = [];
const cats = [0, 1, 2].map(i => ({ i, x: 0, y: 0, flip: i === 1, t: i * 1700, hop: 0, waves: i === 2 }));

function layout() {
  const cw = box.clientWidth, ch = box.clientHeight; if (!cw) return; const small = cw <= 760; s = small ? 2 : 3; W = Math.ceil(cw / s); H = Math.ceil(ch / s); cv.width = W; cv.height = H; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
  const left = small ? 0 : (text.offsetLeft + text.offsetWidth) / s; G = H - 14; cx = Math.round(small ? W * .44 : left + Math.min((W - left) * .42, W - left - 88));
  const edge = cx + 67, room = W - edge; cats[0].x = cx - (small ? 60 : 68); cats[0].y = 4; cats[1].x = edge + (room >= 84 ? 22 : Math.max(15, room / 2 - 4)); cats[1].y = 3; cats[2].x = room >= 84 ? edge + 66 : cx + 34; cats[2].y = 8;
  btn.style.cssText = `left:${(cx - 30) * s}px;top:${(G - DROP - 50) * s}px;width:${56 * s}px;height:${70 * s}px`;
  scenery(); if (calm.matches) frame(0);
}
function shadow(b, x, y, w) { b.fillStyle = season === 'winter' ? 'rgba(92,108,166,.42)' : 'rgba(20,28,58,.34)'; for (let k = -2; k <= 2; k++) { const q = Math.round(w * Math.sqrt(1 - (k / 2.7) ** 2)); b.fillRect(Math.round(x) - q, Math.round(y) + k, q * 2, 1); } }
/* the still part: far trees, the ground, the tree */
function scenery() {
  back = mk(W, H); const b = back.getContext('2d'), top = x => Math.round(G - 8 + Math.sin(x * .045) * 2.2 + Math.sin(x * .11 + 2) * 1.3); let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let x = -6; x < W + 10; x += 9 + r() * 22) { const h = 16 + r() * 26, y0 = top(x) + 2; for (let k = 0; k < h; k++) { const w = 1 + (k % 8) * .55 + k / h * 6; b.fillStyle = season === 'winter' && k % 8 < 2 ? LOOK.pine[1] : LOOK.pine[0]; b.fillRect(Math.round(x - w), Math.round(y0 - h + k), Math.round(w * 2) + 1, 1); } }
  const L = LOOK.land; for (let x = 0; x < W; x++) { const y = top(x); b.fillStyle = L[3]; b.fillRect(x, y, 1, 2); b.fillStyle = L[2]; b.fillRect(x, y + 2, 1, H); }
  for (let i = 0; i < W * 1.1; i++) { const x = r() * W | 0, y = top(x) + 4 + r() * (H - top(x) - 4) | 0; b.fillStyle = L[r() * 4 | 0]; if (season === 'winter') b.fillRect(x, y, 2 + r() * 7, 1); else { b.fillRect(x, y, 1, 2); b.fillRect(x + (r() < .5 ? 1 : -1), y, 1, 1); } }
  if (season !== 'winter') for (let x = 0; x < W; x += 1 + r() * 3 | 0 || 1) { b.fillStyle = L[2 + (r() * 2 | 0)]; b.fillRect(x, top(x) - 1 - (r() * 2 | 0), 1, 3); }
  const strew = { spring: ['#f6b3c8', '#fde3ea', '#f3a0b8'], fall: ['#d97a34', '#c44f3c', '#eac052', '#ec9a45'] }[season]; if (strew) for (let i = 0; i < 150; i++) { const x = cx + 30 + (r() + r() + r() - 1.5) * 90 | 0, y = top(x) + 3 + r() * 14 | 0; b.fillStyle = strew[r() * strew.length | 0]; b.fillRect(x, y, 2, 1); }
  const shade = (x, y, w) => shadow(b, x, y, w);
  shade(cx + 60, G, 19); cats.forEach(c => shade(c.x + (c.flip ? -3 : 3), G + c.y - 1, 14));
  if (tree) b.drawImage(tree, cx - TREE.ax, G - TREE.ay);
}
const PETAL = [[[0, 0, 2], [0, 1, 2]], [[0, 0, 3]], [[1, 0, 1], [0, 1, 2]]], LEAF = [[[1, 0, 1], [0, 1, 3], [1, 2, 1]], [[0, 0, 3], [1, 1, 2]], [[0, 1, 3]]], DOT = [[[0, 0, 1]]], FLAKE = [[[1, 0, 1], [0, 1, 3], [1, 2, 1]]];
const AIR = { winter: [70, 9, 15, ['#ffffff', '#dfe7fa'], () => Math.random() < .16 ? FLAKE : DOT], spring: [22, 7, 13, ['#f6b3c8', '#fde3ea', '#ec8ea6'], () => PETAL], summer: [9, 0, 0, ['#ffe878'], () => DOT], fall: [18, 9, 17, ['#d97a34', '#c44f3c', '#eac052'], () => LEAF] }[season];
const bit = any => ({ f: AIR[4](), x: rnd(0, W * 1.1), y: any ? rnd(0, H) : -4, v: rnd(AIR[1], AIR[2]), t: rnd(0, 9), c: AIR[3][Math.random() * AIR[3].length | 0] });
function heart(x, y) { g.fillStyle = '#e8607a'; for (const [a, b, w] of [[1, 0, 1], [3, 0, 1], [0, 1, 5], [1, 2, 3], [2, 3, 1]]) g.fillRect(Math.round(x) + a, Math.round(y) + b, w, 1); }
/* a breath: three soft pixel puffs that grow, drift and thin out */
function breathe(dt, i) {
  nextPuff -= dt; const [mx, my] = MOUTH[i]; if (nextPuff <= 0) { nextPuff = rnd(2.5, 3.2); for (let k = 0; k < 5; k++) puffs.push({ x: 0, y: 0, t: -k * .11, vx: rnd(-13, -9), vy: rnd(-9, -5), r: rnd(2, 3.2) }); }
  puffs = puffs.filter(p => p.t < 1.9);
  for (const p of puffs) {
    p.t += dt; if (p.t < 0) { p.x = cx + mx - 2; p.y = G - DROP + my; continue; } p.x += p.vx * dt * Math.max(.25, 1 - p.t * .5); p.y += p.vy * dt;
    const q = p.t / 1.9, r = p.r * (.45 + q * 1.2), a = q < .15 ? q / .15 : 1 - (q - .15) / .85; g.fillStyle = `rgba(236,242,255,${(.82 * a).toFixed(2)})`;
    for (let y = -Math.ceil(r); y <= r; y++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y))); if (w) g.fillRect(Math.round(p.x) - w, Math.round(p.y) + y, w * 2, 1); }
  }
}
function frame(t) {
  const dt = Math.max(0, Math.min(.05, (t - last) / 1000)) || 0; last = t; if (!back) return; g.clearRect(0, 0, W, H); g.drawImage(back, 0, 0); const still = calm.matches;
  phase += dt * 1.75; push = Math.max(0, push - dt * .12); const i = still ? 10 : Math.round(10 + 10 * Math.min(1, .82 + push) * Math.sin(phase)), row = !still && t < wave ? 2 + (t / 200 & 1) : !still && t % 4100 < 140 ? 1 : 0;
  if (sheet) shadow(g, cx - 3 + SHIFT[i][0], G + 1 + SHIFT[i][1], 14), g.drawImage(sheet, i * SW.w, row * SW.h, SW.w, SW.h, cx - SW.ax, G - DROP - SW.ay, SW.w, SW.h);
  if (season === 'winter' && !still) breathe(dt, i);
  if (wear) for (const c of cats) {
    c.t += dt * 1000; c.hop = Math.max(0, c.hop - dt * 2.4); const q = c.t % 7200, f = still ? 0 : (c.waves || c.hop > 0) && q > 4200 && q < 6600 ? (q < 4340 ? 7 : q < 4480 ? 8 : q > 6460 ? 7 : 9 + (q / 210 | 0) % 4) : c.t % 4700 > 4540 ? 6 : (c.t / 300 | 0) % 6;
    const x = Math.round(c.x), y = G + c.y - Math.round(Math.sin(c.hop * Math.PI) * 9); g.save(); g.translate(x, y); if (c.flip) g.scale(-1, 1); g.drawImage(wear, f * CW, c.i * CH, CW, CH, -27, -CH + 1, CW, CH); g.restore();
  }
  hearts = hearts.filter(h => h.t < 1.3); for (const h of hearts) { h.t += dt; heart(h.x - 2, h.y - h.t * 12); }
  if (still) return; while (bits.length < AIR[0]) bits.push(bit(true));
  for (const p of bits) {
    p.t += dt; if (season === 'summer') { p.x += Math.sin(p.t * .8) * 6 * dt; p.y += Math.cos(p.t * .6) * 4 * dt; const a = Math.max(0, Math.sin(p.t * 1.7)); g.fillStyle = `rgba(255,232,120,${(a * .3).toFixed(2)})`; g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); g.fillStyle = `rgba(255,246,190,${a.toFixed(2)})`; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); continue; }
    p.y += p.v * dt; p.x += (Math.sin(p.t * 1.2) * 6 - 4) * dt; if (p.y > H || p.x < -5) Object.assign(p, bit()); g.fillStyle = p.c; for (const [a, b, w] of p.f[Math.floor(p.t * 2.5) % p.f.length]) g.fillRect(Math.round(p.x) + a, Math.round(p.y) + b, w, 1);
  }
}
const run = t => { if (!seen || calm.matches) return; requestAnimationFrame(run); frame(t); };
const hello = ms => { wave = performance.now() + ms; if (calm.matches && sheet) { frame(0); g.clearRect(0, 0, W, H); g.drawImage(back, 0, 0); frame(0); } };
btn.addEventListener('click', () => { hello(2400); push = .38; }); btn.addEventListener('pointerenter', () => hello(1500));
const under = e => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / s, y = (e.clientY - b.top) / s; return cats.find(c => Math.abs(x - c.x) < 17 && y > G + c.y - 34 && y < G + c.y + 3); };
box.addEventListener('pointermove', e => { box.style.cursor = e.target === box || e.target === cv ? under(e) ? 'var(--cur)' : '' : ''; });
box.addEventListener('click', e => { if (e.target.closest('a,button')) return; const c = under(e); if (c) { c.hop = 1; hearts.push({ x: c.x, y: G + c.y - 34, t: 0 }); } });
Promise.all([load(season + '-tree'), load(season + '-swing'), load('cats-' + CATS)]).then(a => { [tree, sheet, wear] = a; layout(); new ResizeObserver(layout).observe(box); let first = true;
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); if (first) { first = false; hello(3000); } requestAnimationFrame(run); } }, { threshold: .05 }).observe(box); });
})();
