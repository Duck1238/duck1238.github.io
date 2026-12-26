// The three cats, their boxes on wheels, the treats and the hairball. Everything is built from small cubes.
import * as THREE from 'three';
import { ART } from './art.js';

/* ---------- helpers ---------- */
const texCache = {};
export function tex(name, rx = 1, ry = 1) {
  const k = name + rx + '/' + ry; if (texCache[k]) return texCache[k];
  const t = new THREE.Texture(), i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; }; i.src = ART[name];
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); waiting.push(new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); }));
  return texCache[k] = t;
}
export const waiting = [];
export const plain = new THREE.MeshLambertMaterial({ vertexColors: true });
const mats = {};
export const texMat = (n, rx, ry, o = {}) => mats[n + rx + ry + JSON.stringify(o)] ??= new THREE.MeshLambertMaterial({ map: tex(n, rx, ry), ...o });
export const flat = c => mats[c] ??= new THREE.MeshLambertMaterial({ color: c });

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
/* fn(x,y,z) gives a colour or nothing. Hidden faces are dropped and corners are shaded where cubes meet. */
export function vox(fn, X, Y, Z, size, noise = .035) {
  const grid = new Map(), key = (x, y, z) => x + ',' + y + ',' + z;
  for (let x = X[0]; x <= X[1]; x++) for (let y = Y[0]; y <= Y[1]; y++) for (let z = Z[0]; z <= Z[1]; z++) { const c = fn(x, y, z); if (c) grid.set(key(x, y, z), c); }
  const pos = [], nor = [], col = [], idx = [], C = new THREE.Color();
  for (const [k, c] of grid) {
    const p = k.split(',').map(Number), n0 = 1 + (Math.abs(Math.sin(p[0] * 12.9 + p[1] * 78.2 + p[2] * 37.7) * 43758.5) % 1 - .5) * 2 * noise; C.set(c);
    for (const d of DIRS) {
      if (grid.has(key(p[0] + d[0], p[1] + d[1], p[2] + d[2]))) continue;
      const a = d[0] ? 0 : d[1] ? 1 : 2, u = (a + 1) % 3, v = (a + 2) % 3, b = pos.length / 3, ao = [];
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const q = [p[0], p[1], p[2]]; q[a] += d[a] * .5; q[u] += su * .5; q[v] += sv * .5; pos.push(q[0] * size, q[1] * size, q[2] * size); nor.push(...d);
        const at = (x, y) => { const r = [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; r[u] += x; r[v] += y; return grid.has(key(...r)) ? 1 : 0; };
        const s1 = at(su, 0), s2 = at(0, sv), o = 1 - (s1 && s2 ? 3 : s1 + s2 + at(su, sv)) * .13; ao.push(o); col.push(C.r * o * n0, C.g * o * n0, C.b * o * n0);
      }
      const f = d[a] > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2], g = d[a] > 0 ? [1, 2, 3, 1, 3, 0] : [1, 3, 2, 1, 0, 3];
      idx.push(...(ao[0] + ao[2] >= ao[1] + ao[3] ? f : g).map(i => b + i));
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
const mesh = (g, m = plain, sh = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sh; o.receiveShadow = sh; return o; };
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
const mix = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- who they are ---------- */
export const CATS = [
  { id: 'rolly', name: 'Rolly', box: 'Delivery box', size: 1.12, speed: 3, turn: 2, tummy: 5, weight: 1.7, fur: '#ef9f4a', dark: '#cc7527', light: '#fff0dc', iris: '#6f9a94', nose: '#e08a80', tip: '#fff0dc', chip: '#ef9f4a' },
  { id: 'polly', name: 'Polly', box: 'Peach carton', size: 1.0, speed: 3, turn: 4, tummy: 3, weight: 1.1, fur: '#9aa0b5', dark: '#646979', light: '#dcdfe9', iris: '#b4c65f', nose: '#c98a8f', tip: '#5a5f70', chip: '#9ea3b8' },
  { id: 'olly', name: 'Olly', box: 'Milk carton', size: .9, speed: 5, turn: 3, tummy: 2, weight: .8, fur: '#a88560', dark: '#543d29', light: '#ead8bd', iris: '#83b09c', nose: '#cf7f63', tip: '#40301f', chip: '#8a6846' }
];
const V = .125;

/* ---------- a cat ---------- */
export function makeCat(c, sick) {
  const cat = { root: new THREE.Group(), c }, S = V * c.size, r = cat.root;
  const inHead = (x, y, z) => { const w = y < 6 ? 7.9 : 7.9 - (y - 5) * .16; return Math.pow(Math.abs(x) / w, 3) + Math.pow(Math.abs(y - 5.3) / 6.1, 3) + Math.pow(Math.abs(z + .2) / 6.2, 3) <= 1; };
  const headC = (x, y, z) => {
    if (Math.abs(x) <= 3 && y >= 0 && y <= 4 && z >= 5 && z <= 6 && !(Math.abs(x) === 3 && (y === 4 || y === 0))) {
      if (z === 6 && y === 4 && Math.abs(x) <= 1) return c.nose;
      if (z === 6 && y === 3 && x === 0) return c.nose;
      if (z === 6 && ((x === 0 && y === 2) || (Math.abs(x) === 1 && y === 1))) return '#8a5a4c';
      return c.light;
    }
    if (!inHead(x, y, z)) return null;
    const a = Math.abs(x);
    if (y <= 2 && z > -1 && a < 6) return c.light;
    if (z >= 3 && y >= 8 && (a === 3 || a === 0)) return c.dark;                 // the M on the forehead
    if (y >= 10 && (a === 3 || a === 0 || a === 6) && z > -5) return c.dark;
    if (z < -3 && y > 2 && y % 3 === 1 && a < 7) return c.dark;                    // bands on the back of the head
    if (a >= 6 && z > -3 && z < 4 && (y === 4 || y === 7)) return c.dark;            // cheek stripes
    return c.fur;
  };
  const torsoC = (x, y, z) => {
    if (Math.pow(Math.abs(x) / (5.6 - y * .08), 3) + Math.pow(Math.abs(z) / 4.7, 3) > 1 || y < 0 || y > 13) return null;
    if (z >= 2 && Math.abs(x) <= 2) return c.light;
    if (y % 4 === 2 && z < 2) return c.dark;
    if (z <= -3 && x === 0) return c.dark;
    return c.fur;
  };
  const body = cat.body = grp(r); cat.torso = mesh(vox(torsoC, [-6, 6], [0, 13], [-5, 5], S)); body.add(cat.torso);
  const neck = cat.neck = grp(body, 0, 12.5 * S, 1 * S), head = cat.head = grp(neck, 0, 0, 0);
  head.add(mesh(vox(headC, [-8, 8], [-1, 12], [-7, 7], S)));
  // ears
  const earC = s => (x, y, z) => { const w = [3, 2, 2, 1, 1, 0][y] ?? -1; if (y < 0 || y > 5 || Math.abs(x) > w) return null; if (z > 1 || z < 0) return null; if (z === 1 && y < 4 && Math.abs(x) < Math.max(w, 1)) return '#f4b9ab'; return y > 4 && c.id !== 'rolly' ? c.dark : c.fur; };
  cat.ears = [-1, 1].map(s => { const e = grp(head, s * 4.6 * S, 10.4 * S, -.6 * S); const m = mesh(vox(earC(s), [-3, 3], [0, 6], [0, 1], S)); m.rotation.z = -s * .13; e.add(m); return e; });
  // face pieces that swap
  const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w * S, h * S, d * S), m, false), eyeZ = 6.05;
  cat.eyes = {}; for (const k of ['open', 'shut', 'happy', 'wide', 'angry', 'dizzy']) { const g = cat.eyes[k] = grp(head); g.visible = k === 'open'; for (const s of [-1, 1]) {
    const e = grp(g, s * 4.6 * S, 5.6 * S, eyeZ * S), put = (w, h, x, y, z, m) => { const b = box(w, h, .4, flat(m)); b.position.set(x * S, y * S, z * S); e.add(b); return b; };
    if (k === 'open' || k === 'wide' || k === 'angry') { const H = k === 'wide' ? 4.4 : 3.6; put(3, H, 0, 0, 0, '#1d1519'); put(2, .8, .1, -H / 2 + .75, .12, c.iris); put(1.2, 1.2, -.6, H / 2 - 1, .16, '#ffffff'); if (k === 'wide') put(.7, .7, .7, -.2, .16, '#ffffff'); if (k === 'angry') { const b = put(4.4, 1.7, 0, 1.8, .3, c.fur); b.rotation.z = s * .38; } }
    if (k === 'shut') put(3.4, .8, 0, -.4, 0, '#3a2230');
    if (k === 'happy') { put(1.4, .9, -1.3, -.2, 0, '#3a2230'); put(1.6, .9, 0, .6, 0, '#3a2230'); put(1.4, .9, 1.3, -.2, 0, '#3a2230'); }
    if (k === 'dizzy') for (const q of [.78, -.78]) put(3.8, .8, 0, 0, 0, '#3a2230').rotation.z = q;
  } }
  cat.mouth = grp(head, 0, .9 * S, 6.2 * S); { const m = box(3.4, 3, 1, flat('#7c2f3c')); m.position.y = -.6 * S; const t = box(2.2, 1, 1.1, flat('#f08f9a')); t.position.y = -1.5 * S; t.position.z = .15 * S; cat.mouth.add(m, t); cat.mouth.visible = false; }
  cat.tongue = box(1.7, 2.6, .7, flat('#f08f9a')); cat.tongue.position.set(0, -.3 * S, 6.6 * S); cat.tongue.visible = false; head.add(cat.tongue);
  cat.puff = [-1, 1].map(s => { const m = box(2.6, 2.6, 2.2, flat(c.light)); m.position.set(s * 3.4 * S, 2.4 * S, 6 * S); m.visible = false; head.add(m); return m; });
  cat.green = [-1, 1].map(s => { const m = box(2.2, 1.2, .4, new THREE.MeshLambertMaterial({ color: '#8fc06a', transparent: true, opacity: 0 })); m.position.set(s * 5.3 * S, 3 * S, 5.75 * S); head.add(m); return m; });
  for (const s of [-1, 1]) for (const k of [0, 1]) { const w = mesh(new THREE.BoxGeometry(5 * S, .28 * S, .28 * S), flat('#fffaf2'), false); w.position.set(s * 7.4 * S, (2.9 - k * 1.2) * S, 5.2 * S); w.rotation.z = s * (.16 - k * .26); w.rotation.y = s * .3; head.add(w); }
  // front legs
  const armC = (x, y, z) => Math.abs(x) <= 1 && z >= -1 && z <= 1 && y >= -8 && y <= 0 ? (y <= -6 ? c.light : y % 3 === 0 ? c.dark : c.fur) : (Math.abs(x) <= 1 && z === 2 && y <= -7 && y >= -8 ? c.light : null);
  const armG = vox(armC, [-1, 1], [-8, 0], [-1, 2], S); cat.arms = [-1, 1].map(s => { const a = grp(body, s * 3.4 * S, 8.5 * S, 3.4 * S); a.add(mesh(armG)); return a; });
  // haunches, only seen when a cat sits out of its box
  const hipC = (x, y, z) => Math.pow(Math.abs(x) / 3.3, 2.4) + Math.pow(Math.abs(y - 4) / 5, 2.4) + Math.pow(Math.abs(z) / 5.4, 2.4) <= 1 ? (z % 3 === 0 && y > 4 ? c.dark : c.fur) : (Math.abs(x) <= 1 && y <= 1 && y >= 0 && z >= 4 && z <= 7 ? c.light : null);
  const hipG = vox(hipC, [-3, 3], [0, 9], [-6, 7], S); cat.hips = grp(body); for (const s of [-1, 1]) { const h = mesh(hipG); h.position.set(s * 5.2 * S, 0, -1 * S); h.rotation.y = s * .22; cat.hips.add(h); } cat.hips.visible = false;
  // tail, seven pieces hung on each other
  cat.tail = []; let t = grp(body, 0, 2 * S, -4.6 * S); cat.tailRoot = t;
  for (let i = 0; i < 7; i++) { const col = i === 6 ? c.tip : i % 2 ? c.dark : c.fur, g = vox((x, y, z) => Math.abs(x) <= 1 && Math.abs(z) <= 1 && !(i === 6 && y === 3 && x && z) && y >= 0 && y < 4 ? (y < 1 && i < 6 ? c.fur : col) : null, [-1, 1], [0, 3], [-1, 1], S); const m = mesh(g); t.add(m); cat.tail.push(t); t = grp(t, 0, 3.4 * S, 0); }
  cat.S = S; cat.crownSpot = grp(head, 0, 11.4 * S, -.4 * S);
  cat.pose = { yaw: 0, pitch: 0, roll: 0, hunch: 0, ears: 0, puff: 0, arms: 0, sit: false, tail: 0, wag: 1, sick: 0, chew: 0, up: 0, lean: 0 };
  cat.blink = 1 + Math.random() * 3; cat.t = Math.random() * 9; cat.face = 'open'; cat.look = {};
  return cat;
}
export function face(cat, k) { cat.face = k; }
/* pose is eased towards what the game asks for, so nothing snaps */
export function animateCat(cat, dt, want = {}) {
  const p = cat.pose, S = cat.S, k = 1 - Math.exp(-dt * (want.fast ? 26 : 11)); cat.t += dt; const t = cat.t;
  for (const n of ['yaw', 'pitch', 'roll', 'hunch', 'ears', 'puff', 'arms', 'tail', 'wag', 'sick', 'up', 'lean']) p[n] = mix(p[n], want[n] ?? (n === 'wag' ? 1 : 0), k);
  const breathe = Math.sin(t * 2.6) * .012, bob = (want.bob || 0) * Math.sin(t * 17) * .5;
  cat.body.rotation.x = p.hunch * .42; cat.body.position.y = (p.up * .28 - p.hunch * .1 + p.lean * .62) + bob * .05; cat.body.position.z = p.lean * .55; cat.body.scale.set(1 + p.hunch * .05, 1 + breathe - p.hunch * .08, 1 + p.hunch * .06); cat.body.rotation.z = p.roll * .5;
  cat.neck.rotation.set(p.pitch - p.hunch * .1, p.yaw, p.roll);
  const chew = want.chew ? Math.abs(Math.sin(t * 13)) : 0; cat.head.position.y = (bob * .5 - chew * .5) * S; cat.head.rotation.x = chew * .06;
  const flick = Math.sin(t * .9 + cat.c.size * 9) > .985 ? Math.sin(t * 44) * .22 : 0;
  cat.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(-p.ears * .85, 0, -s * p.ears * .55 + (i ? flick : 0)); });
  cat.arms.forEach((a, i) => { const s = i ? 1 : -1; if (want.sit) { a.rotation.set(-p.hunch * .42, 0, 0); a.position.y = 8.3 * S; } else { a.position.y = 9 * S; a.rotation.set(-1.25 - p.arms * 1.5 - p.hunch * .3, 0, s * (.1 + p.arms * .35)); } });
  cat.hips.visible = !!want.sit;
  const w = Math.sin(t * (2.2 + p.wag * 1.6)) * .16 * p.wag, puff = 1 + p.puff * .75;
  cat.tail.forEach((g, i) => { if (i === 0) g.rotation.set(want.sit ? -1.35 : -.55 + p.tail * .5 + p.hunch * .3, 0, want.sit ? .9 : w * .5); else g.rotation.set(want.sit ? .12 : (i < 3 ? .12 : .2 - i * .07) - p.tail * .1, 0, want.sit ? .34 + w * .4 : w + Math.sin(t * 3 - i * .7) * .06 * p.wag); });
  cat.tail.forEach(g => { g.children[0].scale.set(puff, 1, puff); });
  cat.blink -= dt; if (cat.blink < -.12) cat.blink = 1.4 + Math.random() * 3.6; let f = want.face || 'open'; if (f === 'open' && cat.blink < 0) f = 'shut';
  for (const n in cat.eyes) cat.eyes[n].visible = n === f;
  cat.mouth.visible = !!want.mouth || (!!want.chew && chew > .5); cat.mouth.scale.y = want.mouth || .7; cat.tongue.visible = !!want.tongue;
  cat.puff.forEach((m, i) => { m.visible = (want.cheeks || 0) > .1; m.scale.setScalar(.6 + (want.cheeks || 0) * .7); }); cat.green.forEach(m => { m.material.opacity = p.sick * .85; });
}

/* ---------- boxes on wheels ---------- */
const slab = (w, h, d, ms) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ms); m.castShadow = m.receiveShadow = true; return m; };
function crate(W, H, L, th, o) {                 // an open box; faces: back is what you see while driving
  const g = new THREE.Group(), P = o.plain, I = o.inside, add = (w, h, d, x, y, z, ms) => { const m = slab(w, h, d, ms); m.position.set(x, y, z); g.add(m); return m; };
  add(W, th, L, 0, th / 2, 0, P);
  add(th, H, L, -W / 2 + th / 2, H / 2, 0, [I, o.side, P, P, P, P]); add(th, H, L, W / 2 - th / 2, H / 2, 0, [o.side, I, P, P, P, P]);
  add(W, H, th, 0, H / 2, L / 2 - th / 2, [P, P, P, P, o.front || o.back, I]); add(W, H, th, 0, H / 2, -L / 2 + th / 2, [P, P, P, P, I, o.back]);
  return g;
}
function wheel(kind) {
  const g = new THREE.Group(), cyl = (r, w, c, n = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, n), flat(c)); m.rotation.z = Math.PI / 2; m.castShadow = true; return m; };
  if (kind === 'tape') { g.add(cyl(.62, .44, '#e2c48c'), cyl(.5, .46, '#d2ae70'), cyl(.4, .5, '#8a6238'), cyl(.3, .52, '#f3e3c4')); for (let i = 0; i < 4; i++) { const b = slab(.54, .1, .5, flat('#8a6238')); b.rotation.x = i * Math.PI / 4; g.add(b); } }
  if (kind === 'peach') { g.add(cyl(.58, .4, '#f2776c'), cyl(.53, .44, '#ffcf8a'), cyl(.27, .5, '#c4472f', 9), cyl(.17, .54, '#8a3327', 7)); for (let i = 0; i < 5; i++) { const b = slab(.47, .07, .09, flat('#f0a45c')); const a = i * Math.PI * .4; b.position.set(0, Math.sin(a) * .4, Math.cos(a) * .4); g.add(b); } }
  if (kind === 'cap') { g.add(cyl(.55, .42, '#2c5f94', 24), cyl(.45, .46, '#4a90c9', 24), cyl(.2, .5, '#f6fafc', 16)); for (let i = 0; i < 12; i++) { const b = slab(.42, .07, .07, flat('#1f4a78')); const a = i * Math.PI / 6; b.position.set(0, Math.sin(a) * .55, Math.cos(a) * .55); g.add(b); } const d = slab(.5, .5, .1, flat('#f6fafc')); g.add(d); }
  return g;
}
export function makeKart(i) {
  const c = CATS[i], k = { root: new THREE.Group(), i, c, wheels: [], flaps: [] }, tilt = k.tilt = grp(k.root), hull = k.hull = grp(tilt, 0, .5, 0); let W, H, L, seat, axle;
  if (i === 0) {
    [W, H, L] = [3.1, 1.75, 3.7]; const P = texMat('kplain', 2, 1), I = texMat('kin', 2, 1); hull.add(crate(W, H, L, .12, { plain: P, inside: I, side: texMat('kside'), back: texMat('kback') }));
    const flap = (w, d, x, z, ry, a) => { const h = grp(hull, x, H, z); h.rotation.y = ry; const f = grp(h), m = slab(w, .09, d, [P, P, I, P, P, P]); m.position.set(0, 0, d / 2); f.add(m); f.rotation.x = a; k.flaps.push({ f, a }); };
    flap(L * .96, 1.0, W / 2, 0, Math.PI / 2, .5); flap(L * .96, 1.0, -W / 2, 0, -Math.PI / 2, .5); flap(W * .96, .8, 0, L / 2, 0, .4); flap(W * .96, .62, 0, -L / 2, Math.PI, .12); seat = .5; axle = 'tape';
  } else if (i === 1) {
    [W, H, L] = [3.3, 1.18, 3.5]; const P = texMat('pplain', 1, 1), I = texMat('pin', 2, 1); hull.add(crate(W, H, L, .12, { plain: P, inside: I, side: texMat('pside'), back: texMat('pback') }));
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = slab(.55, .5, .55, P); m.position.set(x * (W / 2 - .27), H + .2, z * (L / 2 - .27)); hull.add(m); }
    const pg = vox((x, y, z) => { const d = Math.hypot(x, y * 1.05, z); return d < 4.4 ? (Math.abs(x) < 1 && z > 0 ? '#e86a72' : y > 1 && x < 1 ? '#ffd3ae' : x > 2 ? '#f0826f' : '#ffb193') : (y === 5 && Math.abs(x) + Math.abs(z) < 1 ? '#7a4a2c' : y === 5 && x > 0 && x < 4 && z === 0 ? '#6aa84f' : null); }, [-5, 5], [-5, 5], [-5, 5], .1);
    k.peaches = [-1, 1].map(s => { const m = mesh(pg); m.position.set(s * .98, H + .05, L / 2 - .62); m.rotation.y = s * .4; hull.add(m); return m; });
    seat = .12; axle = 'peach';
  } else {
    [W, H, L] = [2.3, 1.5, 3.7]; const P = texMat('mplain', 1, 1), I = texMat('min', 2, 1), B = texMat('mblue', 1, 1); const g = crate(W, H, L, .1, { plain: P, inside: I, side: texMat('mside'), back: texMat('mback'), front: P }); hull.add(g);
    const lid = slab(W, .1, .62, P); lid.position.set(0, H - .05, L / 2 - .31); hull.add(lid); const lid2 = lid.clone(); lid2.position.z = -L / 2 + .2; lid2.scale.z = .6; hull.add(lid2);
    // the folded top of the carton makes a pointed nose
    const n = 1.25, w = W / 2, h = H, gm = new THREE.BufferGeometry(), v = [[-w, 0, 0], [w, 0, 0], [w, h, 0], [-w, h, 0], [-w, h * .5, n], [w, h * .5, n]], f = [[3, 4, 5], [3, 5, 2], [0, 1, 5], [0, 5, 4], [1, 2, 5], [0, 4, 3]], ps = []; f.forEach(q => q.forEach(j => ps.push(...v[j]))); gm.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); gm.computeVertexNormals();
    const nose = new THREE.Mesh(gm, flat('#4a90c9')); nose.position.z = L / 2; nose.castShadow = true; hull.add(nose); const fin = slab(W, .16, .5, flat('#f6fafc')); fin.position.set(0, h * .5, L / 2 + n + .15); hull.add(fin);
    const cap = new THREE.Group(); for (const [r, d, cc] of [[.34, .3, '#d9566a'], [.24, .36, '#ef7f8a']]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 18), flat(cc)); m.castShadow = true; cap.add(m); } cap.position.set(0, h * .83, L / 2 + .55); cap.rotation.x = .54; hull.add(cap); seat = .3; axle = 'cap';
  }
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const h = grp(tilt, sx * (W / 2 + .14), .58, sz * (L / 2 - .72)), w = wheel(axle); h.add(w); k.wheels.push({ h, w, front: sz > 0 }); }
  k.cat = makeCat(c); k.seat = grp(hull, 0, seat, i === 2 ? -.35 : -.15); k.seat.add(k.cat.root); k.W = W; k.L = L; k.H = H;
  const b = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, L * 1.5), new THREE.MeshBasicMaterial({ map: tex('blob'), transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.y = .05; k.root.add(b); k.blob = b;
  k.squash = 0; k.squashV = 0; k.spin = 0; return k;
}
export function animateKart(k, dt, o = {}) {
  const v = o.v || 0; k.roll = (k.roll || 0) + v * dt / .6; for (const w of k.wheels) { w.w.rotation.x = k.roll; w.h.rotation.y = w.front ? -(o.steer || 0) * .4 : 0; }
  k.squashV += (-k.squash * 190 - k.squashV * 13) * dt; k.squash += k.squashV * dt; const q = lim(k.squash, -.28, .28); k.hull.scale.set(1 + q * .5, 1 - q, 1 + q * .5);
  k.tilt.rotation.z = mix(k.tilt.rotation.z, (o.steer || 0) * .09, 1 - Math.exp(-dt * 8)); k.tilt.rotation.x = mix(k.tilt.rotation.x, o.pitch || 0, 1 - Math.exp(-dt * 10)); k.hull.position.y = .5 + (v > 4 ? Math.sin(k.roll * 1.3) * .025 : 0);
  k.flaps.forEach((f, i) => { f.f.rotation.x = f.a - lim(v / 60, 0, .35) + Math.sin(k.roll * 1.7 + i * 2) * lim(v / 260, 0, .14) - k.squash * 1.5; }); k.peaches?.forEach((p, i) => { p.position.y = k.H + .05 + Math.abs(Math.sin(k.roll * .7 + i)) * lim(v / 400, 0, .08); });
}

/* ---------- treats, cat grass, hairball, crown, can ---------- */
const G = {}, once = (n, f) => G[n] ??= f();
export const churuGeo = () => once('churu', () => vox((x, y, z) => { if (y >= -7 && y <= 6 && Math.abs(x) <= 2 && Math.abs(z) <= (y < -5 ? 0 : 1)) { if (y === -7) return '#fff4df'; if (y >= 4) return '#fff4df'; if (z === 1 && y > -4 && y < 2 && x >= -1 && x <= 1) return (x === -1 && y === -2) || (y === -1) || (x === 0 && y === 0) || (x === 0 && y === -2) ? '#ffe9d2' : '#c93a4c'; return y === 3 || y === -5 ? '#f0b94a' : '#d9485a'; } if (y >= 7 && y <= 9 && Math.abs(x) <= 1 && Math.abs(z) <= (y > 8 ? 0 : 1) && !(y === 9 && x)) return y === 9 ? '#ffe3c4' : '#f5c39a'; return null; }, [-3, 3], [-8, 10], [-2, 2], .15));
export const eggGeo = () => once('egg', () => vox((x, y, z) => { const w = y < 0 ? 6.4 : 6.4 - y * .2, e = Math.pow(x / w, 2) + Math.pow(y / (y > 0 ? 7.8 : 6.4), 2.2); if (e > .97 || z > 0) return null; if (e + Math.pow(z / 5.2, 2) > 1) return null; const d = Math.hypot(x, y + .8); if (z === 0 && d < 3.7) return x < -.5 && y > 0 && d > 1.4 && d < 3 ? '#ffd76a' : d > 3 ? '#f39a2b' : '#fbb43c'; return z === 0 && e > .82 ? '#f1e6da' : '#fffaf3'; }, [-7, 7], [-7, 8], [-5, 0], .13).translate(0, 0, .2));
export const salmonGeo = () => once('salmon', () => vox((x, y, z) => { const sk = x + y * .6; if (Math.abs(sk) > 7.6 || Math.abs(y) > 3 || Math.abs(z) > 3) return null; if ((Math.abs(y) === 3) && Math.abs(sk) > 6.4) return null; const m = ((Math.round(x + Math.abs(z) * .8 + y * .5) % 4) + 4) % 4; return m === 0 ? '#ffd9c2' : y === 3 ? '#ff8f66' : '#f97b52'; }, [-10, 10], [-3, 3], [-3, 3], .14));
export const potGeo = () => once('pot', () => vox((x, y, z) => { const r = Math.max(Math.abs(x), Math.abs(z)), w = y >= 4 ? 5 : 4; if (y < 0 || y > 5 || r > w || (Math.abs(x) === w && Math.abs(z) === w)) return null; if (y === 5) return r < w ? '#6b4a35' : '#fff4df'; return y === 2 && y < 4 ? '#e8775f' : '#fff4df'; }, [-5, 5], [0, 5], [-5, 5], .15));
export const bladeGeo = () => once('blade', () => { const g = vox((x, y, z) => x === 0 && z === 0 && y >= 0 && y < 9 ? ['#4f8f3f', '#4f8f3f', '#5fa348', '#5fa348', '#74b955', '#74b955', '#8ccf63', '#8ccf63', '#b4e27f'][y] : null, [0, 0], [0, 9], [0, 0], .17); return g; });
export function makeTreat(kind) {
  const g = new THREE.Group(); if (kind === 'grass') { g.add(mesh(potGeo())); g.blades = []; for (let i = 0; i < 17; i++) { const b = mesh(bladeGeo()), a = i * 2.4, r = Math.sqrt(i / 17) * .58; b.position.set(Math.cos(a) * r, .78, Math.sin(a) * r); b.scale.y = .75 + (i * 37 % 10) / 18; b.userData = { a: Math.cos(a) * r * .55, b: Math.sin(a) * r * .55 }; g.add(b); g.blades.push(b); } return g; }
  const m = mesh({ churu: churuGeo, egg: eggGeo, salmon: salmonGeo }[kind]()); g.add(m); g.item = m; return g;
}
export function makeHairball(c) {
  const g = new THREE.Group(), geo = vox((x, y, z) => { const d = Math.hypot(x, y * 1.15, z * .85) + Math.sin(x * 2.1 + z * 1.3) * .7 + Math.sin(y * 2.7) * .4; return d < 4 ? ((x * 3 + y * 5 + z * 7) % 5 === 0 ? c.dark : (x + y * 2 + z + 30) % 7 === 0 ? '#8fc06a' : c.fur) : null; }, [-6, 6], [-5, 5], [-6, 6], .13, .1), m = mesh(geo); g.add(m); g.ball = m; m.position.y = .45;
  for (let i = 0; i < 9; i++) { const h = mesh(new THREE.BoxGeometry(.05, .05, .5 + i % 3 * .15), flat(i % 2 ? c.dark : c.fur), false); h.position.set(Math.cos(i * 2.2) * .5, .45 + Math.sin(i * 1.7) * .35, Math.sin(i * 2.2) * .5); h.rotation.set(i, i * 2.1, 0); m.add(h); h.position.y -= .45; }
  const goo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.05, .06, 14), new THREE.MeshLambertMaterial({ color: '#c9dc8d', transparent: true, opacity: .85 })); goo.position.y = .05; goo.scale.set(1.15, 1, .95); g.add(goo); g.goo = goo; const g2 = goo.clone(); g2.scale.set(.3, 1, .3); g2.position.set(1.35, .05, .5); goo.parent.add(g2); g.goo2 = g2; return g;
}
export function makeCrown() {
  const g = new THREE.Group(); g.add(mesh(vox((x, y, z) => { const r = Math.hypot(x, z); if (r > 5.4 || r < 4.1) return null; const a = Math.atan2(z, x), p = Math.abs(((a / (Math.PI * 2) * 8 + 16.5) % 1) - .5) * 2, top = 2 + Math.round((1 - p) * 3.4); if (y < 0 || y > top) return null; if (y === 0) return '#d8932b'; if (y === 1 && p < .3) return Math.round(a * 8 / (Math.PI * 2)) % 2 ? '#d9485a' : '#4a90c9'; return y === top && p < .4 ? '#fff0b0' : '#f7c948'; }, [-6, 6], [0, 6], [-6, 6], .13))); return g;
}
export function makeCan() {
  const g = new THREE.Group(), side = texMat('can'), rim = flat('#d9dee6'); const m = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.0, 28), [side, rim, rim]); m.position.y = .55; m.castShadow = m.receiveShadow = true; g.add(m);
  for (const y of [.07, 1.04]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.25, .07, 8, 28), rim); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const food = mesh(vox((x, y, z) => Math.hypot(x, z) < 8.2 && y <= Math.round(1.2 + Math.sin(x * 1.1) * .8 + Math.cos(z * 1.3) * .8 - Math.hypot(x, z) * .06) ? ((x * 7 + z * 13 + 200) % 6 === 0 ? '#e39a7a' : (x * 3 + z * 5 + 200) % 7 === 0 ? '#a5553f' : '#c97558') : null, [-9, 9], [0, 3], [-9, 9], .13, .08)); food.position.y = 1.0; g.add(food); g.food = food;
  const lid = grp(g, 0, 1.12, -1.2); const l = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, .05, 28), flat('#c3cbd6')); l.position.z = 1.2; l.castShadow = true; const tab = slab(.28, .06, .6, flat('#98a2b0')); tab.position.set(0, .07, 1.9); lid.add(l, tab); g.lid = lid; return g;
}

/* the winner's bowl: a paw print on the front, gravy and a can-shaped lump of wet food inside */
export function makeBowl() {
  const g = new THREE.Group(), T = '#6fb3ae', D = '#4a8a8a', W = '#fff4df';
  g.add(mesh(vox((x, y, z) => {
    const r = Math.hypot(x, z), o = 10.6 - y * .28; if (r > o || y < 0 || y > 5) return null; if (r < o - 1.7) return y === 0 ? D : null; if (y === 0) return D; if (y === 5) return W;
    if (z > 0) { const u = Math.round(Math.atan2(x, z) * 9.5), a = Math.abs(u); if ((y === 1 && a <= 1) || (y === 2 && a <= 2) || (y === 3 && a === 3) || (y === 4 && a === 1)) return W; } return T;
  }, [-11, 11], [0, 5], [-11, 11], .115)));
  const gravy = new THREE.Mesh(new THREE.CylinderGeometry(.98, .98, .06, 26), flat('#9a5238')); gravy.position.y = .4; gravy.receiveShadow = true; g.add(gravy); g.gravy = gravy;
  const food = grp(g, 0, .4, 0); food.add(mesh(vox((x, y, z) => { const r = Math.hypot(x, z); if (y < 0 || r > 7.3 - (y === 5 ? 1 : 0)) return null; if (y === 5 && (x * 5 + z * 3 + 90) % 7 < 2) return null; return (x * 7 + z * 13 + y * 3 + 200) % 6 === 0 ? '#e39a7a' : (x * 3 + z * 5 + 200) % 7 === 0 ? '#a5553f' : y % 3 === 1 && r > 6.2 ? '#b5644a' : '#c97558'; }, [-8, 8], [0, 5], [-8, 8], .115, .08))); g.food = food; return g;
}
