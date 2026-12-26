// The race track: a rug runner that loops through a living room and a kitchen.
import * as THREE from 'three';
import { tex, texMat, plain, vox, flat } from './cats.js';

/* ---------- the road as one closed line ---------- */
const PTS = [[-40, 0, 62], [0, 0, 63], [48, 0, 61], [92, 0, 60], [117, 0, 40], [104, 0, 12], [70, 0, 6], [48, 0, -12], [62, 0, -34], [92, 0, -42], [98, 0, -64], [70, 0, -74], [30, 0, -64], [2, 0, -60], [-22, 4.4, -61], [-44, 7.4, -64], [-60, 1.6, -65], [-84, 0, -62], [-110, 0, -46], [-108, 0, -20], [-82, 0, -10], [-52, 0, -10], [-34, 0, 6], [-48, 0, 25], [-84, 0, 25], [-114, 0, 32], [-112, 0, 54], [-80, 0, 62]];
/* half: middle of the rug to its border. edge: how far a box can go. lane: where the treats sit left and right */
export const WIDTH = { normal: { half: 8, edge: 9.1, lane: 4.3 }, hard: { half: 5.5, edge: 6.6, lane: 3.5 } };
const N = 1200, curve = new THREE.CatmullRomCurve3(PTS.map(p => new THREE.Vector3(...p)), true, 'centripetal'); curve.arcLengthDivisions = 3000;
export const LEN = curve.getLength(), STEP = LEN / N;
const S = curve.getSpacedPoints(N).slice(0, N), wrap = i => (i % N + N) % N;
const R = S.map((p, i) => { const a = S[wrap(i - 2)], b = S[wrap(i + 2)], d = Math.hypot(b.x - a.x, b.z - a.z); return { x: p.x, y: Math.max(0, p.y), z: p.z, tx: (b.x - a.x) / d, tz: (b.z - a.z) / d, sl: (b.y - a.y) / d }; });
R.forEach((r, i) => { const a = R[wrap(i - 6)], b = R[wrap(i + 6)]; r.cv = (a.tx * b.tz - a.tz * b.tx) / (12 * STEP); });   // + bends to the right
const LK = ['x', 'y', 'z', 'tx', 'tz', 'sl', 'cv'];
/* where the road is after s units; side > 0 is to the right */
export function road(s, side = 0, out = {}) {
  const f = ((s % LEN + LEN) % LEN) / STEP, i = Math.floor(f) % N, t = f - Math.floor(f), a = R[i], b = R[(i + 1) % N];
  for (const k of LK) out[k] = a[k] + (b[k] - a[k]) * t; out.x -= out.tz * side; out.z += out.tx * side; out.yaw = Math.atan2(out.tx, out.tz); return out;
}
export const nearest = (x, z) => { let m = 1e9, k = 0; R.forEach((r, i) => { const d = Math.hypot(r.x - x, r.z - z); if (d < m) { m = d; k = i; } }); return { s: k * STEP, d: m }; };
export const S0 = nearest(-40, 62).s;      // the start line

/* ---------- a painter that collects boxes and cylinders into one mesh ---------- */
class Paint {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.m = new THREE.Matrix4(); }
  at(x, y, z, ry = 0) { this.m.makeRotationY(ry).setPosition(x, y, z); return this; }
  geo(g, color, x, y, z, rx = 0, ry = 0, rz = 0, dark = .8) {
    const q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z).premultiply(this.m), nm = new THREE.Matrix3().getNormalMatrix(q), P = g.attributes.position, M = g.attributes.normal, b = this.p.length / 3, v = new THREE.Vector3(), C = new THREE.Color(color); g.computeBoundingBox(); const lo = g.boundingBox.min.y, hi = g.boundingBox.max.y;
    for (let k = 0; k < P.count; k++) { const f = dark + (1 - dark) * (P.getY(k) - lo) / (hi - lo || 1); v.fromBufferAttribute(P, k).applyMatrix4(q); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(M, k).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(C.r * f, C.g * f, C.b * f); }
    for (const k of g.index.array) this.i.push(b + k); return this;
  }
  box(w, h, d, x, y, z, c, o = {}) { return this.geo(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o.rx, o.ry, o.rz, o.dark); }
  cyl(r, h, x, y, z, c, o = {}) { return this.geo(new THREE.CylinderGeometry(o.top ?? r, r, h, o.n || 20), c, x, y + h / 2, z, o.rx, o.ry, o.rz, o.dark); }
  /* a soft block: a box with its edges stepped in, for cushions */
  soft(w, h, d, x, y, z, c, o = {}) { const e = o.e || Math.min(w, h, d) * .14; for (const [a, b, q] of [[0, e, e], [e, 0, e], [e, e, 0]]) this.geo(new THREE.BoxGeometry(w - a * 2, h - b * 2, d - q * 2), c, x, y + h / 2, z, o.rx, o.ry, o.rz, o.dark ?? .86); return this; }
  mesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); const m = new THREE.Mesh(g, plain); m.castShadow = m.receiveShadow = true; return m; }
}
export { Paint };

/* ---------- furniture that other scenes use too ---------- */
export const PERCH = [[0, 21.5, 0], [-6.6, 14.6, -1.5], [6.6, 9.2, -1.5]];     // first, second and third place on the cat tree
export function catTree(P) {
  const post = (x, z, y, h) => { P.cyl(1.15, h, x, y, z, '#cbb08a', { n: 14 }); for (let k = .5; k < h - .3; k += .95) P.cyl(1.27, .42, x, y + k, z, '#e9d7b4', { n: 14, dark: .92 }); };
  P.soft(20, 1.6, 12, 0, 0, 0, '#b98d74'); post(0, 1.5, 1.6, 18.4); post(-6.6, 1.2, 1.6, 11.6); post(6.6, 1.2, 1.6, 6.2);
  P.soft(6.6, 5.6, 6.4, -3.4, 1.6, 1.8, '#d9b79c'); P.box(3.2, 3.6, .5, -3.4, 2.2, -1.4, '#5b3b3a', { dark: 1 });
  for (const [i, [x, y, z]] of PERCH.entries()) { const w = i ? 7 : 8; P.soft(w, 1.3, i ? 6.6 : 7.6, x, y - 1.3, z, '#f3e4cc'); P.soft(w - 1, .5, (i ? 6.6 : 7.6) - 1, x, y - .2, z, i ? '#e9a592' : '#d9566a', { e: .12 }); }
  P.cyl(.06, 4.4, 9, 4.2, -3.6, '#fff4df', { n: 6 }); P.soft(1.3, 1.3, 1.3, 9, 3.2, -3.6, '#6fb3ae');
}
export function plant(P, x, z, k = 1, c = '#5f9d5c') {
  P.at(x, 0, z); P.cyl(3.4 * k, 6 * k, 0, 0, 0, '#fff4df', { top: 4.3 * k, n: 18 }); P.cyl(4.5 * k, 1.1 * k, 0, 5.2 * k, 0, '#f3dfc2', { n: 18 }); P.cyl(3.9 * k, .3, 0, 6.2 * k, 0, '#6b4a35', { n: 18 });
  for (let i = 0; i < 16; i++) { const a = i * 2.4, h = (8 + i % 5 * 3) * k, r = (1 + i % 4 * 1.5) * k, C = new THREE.Color(c).offsetHSL(0, 0, (i % 4 - 1.5) * .035); P.box(.45 * k, h, .45 * k, Math.cos(a) * r * .5, 6 * k, Math.sin(a) * r * .5, '#5a7f45', { rx: Math.sin(a) * .22, rz: -Math.cos(a) * .22 }); P.soft(3.6 * k, .5 * k, 5.4 * k, Math.cos(a) * (r + 1.8 * k), 6 * k + h, Math.sin(a) * (r + 1.8 * k), C, { ry: -a + Math.PI / 2, rx: .35 }); }
}
export function books(P, W, y0, y1, seed = 1, D = 9) { const C = ['#d9566a', '#4a90c9', '#f0b94a', '#6fb3ae', '#8a6fb0', '#e8775f', '#5f9d5c']; let y = y0, k = seed; while (y < y1 - .3) { const h = Math.min(1.5 + (k * 7 % 5) * .22, y1 - y), w = W - (k * 13 % 5) * .35, o = ((k * 11) % 7 - 3) * .16, c = C[k * 5 % 7]; P.box(w, h, D, o, y, 0, c, { dark: .9 }); P.box(w + .02, h - .5, D - .7, o + .02, y + .25, .4, '#fff4df', { dark: .95 }); y += h; k++; } }
export function yarn(P, x, z, r, c) { P.at(x, 0, z); const C = new THREE.Color(c); P.geo(new THREE.IcosahedronGeometry(r, 2).toNonIndexed && (() => { const g = new THREE.SphereGeometry(r, 16, 12); return g; })(), c, 0, r, 0); for (let i = 0; i < 7; i++) P.geo(new THREE.TorusGeometry(r * .99, r * .09, 5, 20), C.clone().offsetHSL(0, 0, i % 2 ? .07 : -.05), 0, r, 0, i * .7, i * 1.1, i * .4, .9); P.box(r * 2.6, .25, .25, r * 1.6, 0, r * .5, c, { ry: .4 }); }

export function buildHouse(scene) {
  const g = new THREE.Group(); scene.add(g); const P = new Paint(), add = (m, x, y, z, rx = 0, ry = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; };
  const plane = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), X0 = -134, X1 = 152, XM = 20, Z = 94, HT = 74;
  // floors
  add(plane(XM - X0, Z * 2, texMat('wood', (XM - X0) / 34, Z * 2 / 34)), (X0 + XM) / 2, 0, 0, -Math.PI / 2); add(plane(X1 - XM, Z * 2, texMat('tile', (X1 - XM) / 22, Z * 2 / 22)), (X1 + XM) / 2, 0, 0, -Math.PI / 2);
  // walls: living room then kitchen, with a lower panel and a rail
  const wall = (x0, z0, x1, z1, t, y0 = 0) => { const w = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, h = HT - y0; add(plane(w, h, texMat(t, w / 26, h / 26)), x, y0 + h / 2, z, 0, ry); if (y0) return;
    P.at(x, 0, z, ry); P.box(w, 15, .8, 0, 0, .4, t === 'wallA' ? '#fff1de' : '#f7f3e6', { dark: .9 }); P.box(w, 1.2, 1.8, 0, 15, .8, '#fffaf0'); P.box(w, 3, 1.4, 0, 0, .8, '#fffaf0'); for (let k = -w / 2 + 6; k < w / 2; k += 12) P.box(8.5, 8.6, .5, k, 4.6, .9, t === 'wallA' ? '#fbe6cd' : '#e6efe6', { dark: .94 }); };
  wall(XM, Z, X0, Z, 'wallA'); wall(X1, Z, XM, Z, 'wallB'); wall(X0, -Z, XM, -Z, 'wallA'); wall(XM, -Z, X1, -Z, 'wallB'); wall(X0, Z, X0, -Z, 'wallA'); wall(X1, -Z, X1, Z, 'wallB');
  for (const [t, x, f] of [['wallA', XM - 1.5, 1], ['wallB', XM + 1.5, -1]]) for (const [a, b] of [[-Z, -78], [-50, 47], [75, Z]]) f > 0 ? wall(x, a, x, b, t) : wall(x, b, x, a, t);
  for (const [a, b] of [[-78, -50], [47, 75]]) { const w = b - a, c = (a + b) / 2; add(plane(w, HT - 32, texMat('wallA', w / 26, 42 / 26)), XM - 1.5, 53, c, 0, -Math.PI / 2); add(plane(w, HT - 32, texMat('wallB', w / 26, 42 / 26)), XM + 1.5, 53, c, 0, Math.PI / 2); P.at(XM, 0, c); P.box(5, 2.4, w + 5, 0, 31, 0, '#fffaf0'); for (const s of [-1, 1]) P.box(5, 32, 2.4, 0, 0, s * (w / 2 + .4), '#fffaf0'); }
  // windows with a view, and the light they throw on the floor
  const win = (x, z, ry, w = 30) => { const m = plane(w, 34, new THREE.MeshBasicMaterial({ map: tex('view') })); const fx = Math.sin(ry), fz = Math.cos(ry); add(m, x + fx * .5, 39, z + fz * .5, 0, ry); P.at(x, 0, z, ry); for (const [a, b, c, d] of [[w + 4, 2.4, 0, 55.6], [w + 7, 2.4, 0, 20], [1.4, 34, 0, 22], [w, 1.4, 0, 38]]) P.box(a, b, b === 2.4 && d === 20 ? 5 : 1.6, c, d, 1, '#fffaf0', { dark: .95 }); for (const s of [-1, 1]) { P.box(2.2, 35, 1.8, s * (w / 2 + 1), 22, 1, '#fffaf0', { dark: .95 }); for (let k = 0; k < 4; k++) P.box(2.3, 41, 1.6 + k % 2 * .9, s * (w / 2 + 1.4 + k * 2), 18, 2.2, k % 2 ? '#e9a592' : '#f3b9a4', { dark: .88 }); } P.box(w + 22, 1, 1, 0, 59.4, 2.6, '#b98350');
    const l = add(plane(w * 1.05, 46, new THREE.MeshBasicMaterial({ map: tex('sun'), transparent: true, depthWrite: false, opacity: .62 })), x + fx * 30, .2, z + fz * 30, -Math.PI / 2); l.rotation.z = ry; l.renderOrder = 1; };
  win(-88, Z, Math.PI); win(-26, Z, Math.PI, 34); win(86, Z, Math.PI, 36); win(X0, -24, Math.PI / 2, 34); win(66, -Z, 0, 30);
  // cat tree beside the finish
  const T = { x: -14, z: 81, ry: 0 }; P.at(T.x, 0, T.z, T.ry); catTree(P);
  // sofa, with the road going underneath
  { const r = road(nearest(-68, -10).s); P.at(-68, 0, -15, Math.PI / 2); const c = '#7fb3a6', d = '#6da295'; for (const x of [-27, 27]) for (const z of [-11, 11]) P.box(2.6, 9.6, 2.6, x, 0, z, '#8a5a3c'); P.soft(60, 5, 27, 0, 9.4, 0, d, { e: .8 }); for (const x of [-18.6, 0, 18.6]) { P.soft(18.4, 5, 22, x, 14, 2, c, { e: 1 }); P.soft(18, 15, 6, x, 18, -8.6, c, { e: 1.1, rx: -.12 }); } P.soft(60, 22, 5, 0, 12, -12.6, d, { e: .9 }); for (const s of [-1, 1]) P.soft(6, 11, 27, s * 30.5, 11, 0, d, { e: 1 }); P.soft(11, 11, 4, -20, 19, 0, '#f0b94a', { e: .9, rx: -.35, rz: .12 }); P.soft(10, 10, 4, 21, 19, 0, '#e8775f', { e: .9, rx: -.35, rz: -.16 }); P.soft(17, .8, 26, 6, 18.8, 3, '#fbe6c8', { e: .2 }); P.soft(17, 9, .8, 6, 10, 14, '#fbe6c8', { e: .2 }); }
  // bookcase
  { P.at(-62, 0, -86, 0); P.box(66, 62, 1, 0, 0, -6, '#a8744c'); for (const x of [-33, -11, 11, 33]) P.box(1.6, 62, 12, x, 0, 0, '#b98350'); for (const y of [0, 15, 30, 45, 61]) P.box(67, 1.6, 12.4, 0, y, 0, '#c99058'); const C = ['#d9566a', '#4a90c9', '#f0b94a', '#6fb3ae', '#e8775f', '#fbe6c8', '#5f9d5c', '#7a5a8c']; let k = 3; for (const y of [1.6, 16.6, 31.6, 46.6]) for (const x0 of [-31.8, -9.8, 12.2]) { let x = x0; const stop = x0 + 20 - (k % 3) * 4; while (x < stop) { k = (k * 31 + 7) % 997; const w = 1.4 + k % 4 * .45, h = 8 + k % 5 * .9; P.box(w, h, 8, x + w / 2, y, .6, C[k % 8], { rz: k % 11 === 0 ? -.08 : 0, dark: .88 }); P.box(w + .04, .7, 8.05, x + w / 2, y + h * .7, .62, '#fff4df'); x += w + .1; } } }
  // side table, lamp, framed pictures
  P.at(-122, 0, 78); P.cyl(8, 1.4, 0, 20, 0, '#c99058', { n: 26 }); P.cyl(1.4, 20, 0, 0, 0, '#a8744c'); P.cyl(5, 1, 0, 0, 0, '#a8744c'); P.cyl(1, 9, 0, 21, 0, '#fff4df'); P.cyl(6, 8, 0, 29, 0, '#fbe0a8', { top: 4, n: 24, dark: 1 });
  const pic = (t, w, h, x, y, z, ry) => { P.at(x, 0, z, ry); P.box(w + 3, h + 3, 1, 0, y - h / 2 - 1.5, .6, '#8a5a3c'); add(plane(w, h, texMat(t, 1, 1)), x + Math.sin(ry) * 1.25, y, z + Math.cos(ry) * 1.25, 0, ry); };
  pic('frame', 34, 15.3, -57, 42, Z, Math.PI); pic('frame2', 13, 16, XM - 1.5, 41, -20, -Math.PI / 2); pic('frame2', 13, 16, 118, 42, Z, Math.PI); pic('frame', 38, 17, X0, 42, 32, Math.PI / 2);
  // tv bench and toy corner
  P.at(8, 0, 8, -Math.PI / 2); P.box(48, 11, 13, 0, 1.5, 0, '#c99058'); P.box(22, 7, .6, -11.5, 3.6, 6.6, '#dba66c'); P.box(22, 7, .6, 11.5, 3.6, 6.6, '#dba66c'); P.box(38, 23, 1.6, 0, 15, -2, '#3a2f3c'); P.box(35.6, 20.6, .3, 0, 16.2, -1.1, '#7fa6b8', { dark: .75 }); P.box(12, 2, 6, 0, 12.6, -2, '#3a2f3c'); plant(P, 8, 38, .8); plant(P, -122, -80, 1.5, '#4f8c55'); plant(P, 8, -36, 1, '#6aa56a');
  // kitchen: counters, fridge, dining table over the road
  { const cab = (x, z, ry, n) => { P.at(x, 0, z, ry); const w = n * 15; P.box(w, 24, 17, 0, 2, 0, '#8fb8a8'); P.box(w, 2, 15, 0, 0, -1, '#5f8478'); P.box(w + 1, 1.8, 18.6, 0, 26, .4, '#f3e0c4'); for (let k = 0; k < n; k++) { const q = -w / 2 + 7.5 + k * 15; P.box(13.4, 14, .7, q, 3.4, 8.7, '#a3c9b9', { dark: .92 }); P.box(13.4, 6.6, .7, q, 18.4, 8.7, '#a3c9b9', { dark: .95 }); P.box(4, .7, .8, q, 21.4, 9.4, '#f0b94a'); P.box(.7, 4, .8, q + 5, 11, 9.4, '#f0b94a'); } };
    cab(142, 12, -Math.PI / 2, 9); cab(117.5, -84, 0, 2); P.at(141, 0, -76, -Math.PI / 2); P.soft(22, 56, 18, 0, 1, 0, '#f6d9cf', { e: .9 }); P.box(20.6, .7, .5, 0, 36, 9, '#d9a99c'); P.box(1, 12, 1.4, 8, 40, 9.6, '#fffaf0'); P.box(1, 14, 1.4, 8, 18, 9.6, '#fffaf0'); P.box(4, 4, .3, -4, 44, 9.2, '#f0b94a'); P.box(3, 4, .3, 1, 42, 9.2, '#6fb3ae');
    P.at(141, 27.8, 40, -Math.PI / 2); P.cyl(3.4, 8, 0, 0, 0, '#d9566a', { n: 20 }); P.cyl(1, 1.4, 0, 8, 0, '#fff4df'); P.box(9, 6, 7, 18, 0, 0, '#dfe4ea'); P.box(8, 5, 6, -20, 0, 0, '#fbe6c8'); P.cyl(2.6, 10, -30, 0, 0, '#4a90c9', { top: 1.6 });
    P.at(81, 0, 6, -.25); P.soft(50, 2.4, 37, 0, 25, 0, '#dba66c', { e: .5 }); P.box(44, 2.6, 31, 0, 22.6, 0, '#c99058'); for (const x of [-21, 21]) for (const z of [-15, 15]) P.box(2.8, 23, 2.8, x, 0, z, '#c99058'); P.soft(16, .4, 16, 0, 27.3, 0, '#e8775f', { ry: .78, e: .1 }); P.cyl(4, 4, 0, 27.4, 0, '#fff4df', { top: 5.4 }); for (let k = 0; k < 5; k++) P.geo(new THREE.SphereGeometry(1.9, 10, 8), k % 2 ? '#ffb193' : '#f2776c', Math.cos(k * 1.26) * 2.6, 32, Math.sin(k * 1.26) * 2.6);
    const chair = (x, z, ry) => { P.at(x, 0, z, ry); P.soft(14, 2, 14, 0, 15, 0, '#fbe6c8', { e: .4 }); for (const a of [-5.6, 5.6]) { P.box(1.6, 15, 1.6, a, 0, 5.6, '#b98350'); P.box(1.6, 36, 1.6, a, 0, -5.8, '#b98350'); } for (const y of [22, 28, 33]) P.box(11, 2.2, 1.1, 0, y, -5.8, '#c99058'); }; chair(38, 18, 2.3); chair(80, -21, .2); }
  // things left on the floor
  yarn(P, -20, 44, 3.4, '#d9566a'); yarn(P, 36, 40, 2.6, '#f0b94a'); yarn(P, -94, 6, 3, '#4a90c9'); yarn(P, -126, 6, 2.6, '#8a6fb0');
  P.at(-66, 0, 43.5, .5); P.soft(11, 4.4, 11, 0, 0, 0, '#f0b94a', { e: 1.2 }); P.at(-12, 0, -34, -.4); P.soft(16, 4.6, 16, 0, 0, 0, '#e8775f', { e: 1.2 }); P.soft(13, 4, 13, 1, 4.4, 1, '#fbe6c8', { e: 1.1, ry: .4 });
  for (const [x, z, a] of [[-6, 34, .6], [1, 38, .9]]) { P.at(x, 0, z, a); P.soft(6, 1.2, 15, 0, 0, 0, '#b58fae', { e: .4 }); P.soft(6.2, 3.6, 8, 0, .8, 3.4, '#c9a3c2', { e: .8 }); P.soft(4.2, 1, 1, 0, 3, 7, '#fff4df', { e: .3 }); }       // slippers
  for (const [x, z, c] of [[112, -16, '#4a90c9'], [124, -34, '#e8775f']]) { P.at(x, 0, z); P.cyl(5.4, 3, 0, 0, 0, c, { top: 4.8, n: 24 }); P.cyl(4.2, .5, 0, 2.7, 0, c === '#4a90c9' ? '#a9d8ef' : '#8a5a3c', { n: 22, dark: 1 }); if (c !== '#4a90c9') for (let k = 0; k < 24; k++) P.box(.9, .7, .9, Math.cos(k * 2.4) * Math.sqrt(k) * .75, 3, Math.sin(k * 2.4) * Math.sqrt(k) * .75, k % 3 ? '#b57a48' : '#d39d63', { ry: k }); }
  P.at(34, 0, -34, .3); P.box(12, 15, 8, 0, 0, 0, '#d6b48a', { dark: .85 }); P.box(10.6, .2, 6.6, 0, 15, 0, '#7d5c3e'); P.at(44, 0, -40, 1); P.cyl(3, 7, 0, 0, 0, '#d9dee6'); P.cyl(3.04, 4.6, 0, 1.2, 0, '#f0b94a'); P.at(30, 0, 84, 0); books(P, 14, 0, 9, 4, 10);
  for (const [x, z, a] of [[-104, 8, .3], [30, -12, 2]]) { P.at(x, 0, z, a); P.soft(3, 2, 4.4, 0, 0, 0, '#b9bdc9', { e: .5 }); for (const s of [-1, 1]) P.soft(1, 1.2, .5, s * .9, 1.6, 1.6, '#e8b7b0', { e: .15 }); P.box(.3, .3, 5, 0, .4, -4.4, '#e8b7b0'); }                    // toy mice
  g.add(P.mesh()); const roads = {}; for (const m in WIDTH) { roads[m] = new THREE.Group(); g.add(roads[m]); buildRoad(roads[m], WIDTH[m].half, WIDTH[m].edge); roads[m].visible = false; }
  return { group: g, tree: T, roads };
}
/* the rug and everything that stands along it, made once for each width */
function buildRoad(g, HALF, EDGE) {
  const P = new Paint(), XM = 20;
  // rug road, one colour per room
  const sIn = nearest(XM, 61).s, sOut = nearest(XM, -62).s, strip = (a, b, t) => { const n = Math.ceil((b - a) / STEP), reps = Math.round((b - a) / HALF), p = [], q = [], u = [], ix = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; for (const e of [-HALF, HALF]) { const r = road(s, e); p.push(r.x, r.y + .14, r.z); q.push(0, 1, 0); u.push(e < 0 ? 0 : 1, i / n * reps); } if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); m.setIndex(ix); const o = new THREE.Mesh(m, new THREE.MeshLambertMaterial({ map: tex(t), side: THREE.DoubleSide })); o.receiveShadow = true; g.add(o);
    for (const e of [a, b]) { const r = road(e); P.at(r.x, 0, r.z, r.yaw); for (let k = -HALF + .3; k < HALF; k += .55) P.box(.2, .12, 1.4, k, .06, e === a ? -.6 : .6, '#fbf0d6'); } };
  strip(sOut + .8, sIn + LEN - .8, 'rugA'); strip(sIn + .8, sOut - .8, 'rugB');
  // start line and gate made of two scratching posts
  { const r = road(S0), m = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 - 1.8, 2), texMat('check', 1, 1)); m.rotation.set(-Math.PI / 2, 0, r.yaw, 'YXZ'); m.rotation.order = 'YXZ'; m.rotation.y = r.yaw; m.rotation.x = -Math.PI / 2; m.rotation.z = 0; m.position.set(r.x, r.y + .2, r.z); m.receiveShadow = true; g.add(m);
    P.at(r.x, 0, r.z, r.yaw); for (const s of [-1, 1]) { P.soft(4.4, 1.2, 4.4, s * (HALF + 2.9), 0, 0, '#b98d74'); P.cyl(.95, 13, s * (HALF + 2.9), 1, 0, '#cbb08a', { n: 14 }); for (let k = 1.6; k < 13.6; k += .9) P.cyl(1.07, .4, s * (HALF + 2.9), k, 0, '#e9d7b4', { n: 14, dark: .92 }); P.soft(2.8, 1, 2.8, s * (HALF + 2.9), 14, 0, '#d9566a'); }
    const b = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 4.6, 2.6 + (HALF - 5.5) * .3, .3), [flat('#fff4df'), flat('#fff4df'), flat('#fff4df'), flat('#fff4df'), texMat('banner', 1, 1), texMat('banner', 1, 1)]); b.position.set(r.x, r.y + 11.8, r.z); b.rotation.y = r.yaw; b.castShadow = true; g.add(b); }
  // book bridge under the jump
  for (let s = 0; s < LEN; s += 4.2) { const r = road(s); const y = r.y - Math.abs(r.sl) * 2.3 - .08; if (y > .5) { P.at(r.x, 0, r.z, r.yaw); books(P, HALF * 2 + 4.5, 0, y, Math.round(s) + 1, 4.25); } }
  // toy blocks and cardboard arrows on the bends
  { const C = ['#d9566a', '#f0b94a', '#4a90c9', '#6fb3ae', '#fff4df']; let k = 0; for (let s = 0; s < LEN; s += 3.1) { const r = road(s); if (Math.abs(r.cv) < .021 || r.y > .2) continue; const o = r.cv > 0 ? -1 : 1, q = road(s, o * (EDGE + 1.6)); P.at(q.x, 0, q.z, r.yaw + (k * 37 % 5 - 2) * .05); P.soft(2.4, 2.2 + (k * 7 % 3) * .5, 2.7, 0, 0, 0, C[k++ % 5], { e: .2 }); } }
  const arrow = vox((x, y, z) => { if (z) return null; if (Math.abs(x) > 14 || y < 0 || y > 13) return null; for (const c of [-8, 1]) { const d = x - c - (6 - Math.abs(y - 6.5)); if (Math.abs(y - 6.5) < 5 && d > -3 && d < 1) return '#8a3b2c'; } return Math.abs(x) === 14 || y === 0 || y === 13 ? '#a87a45' : '#d3a56c'; }, [-14, 14], [0, 13], [0, 0], .32);
  for (const [x, z] of [[117, 40], [104, 12], [48, -12], [98, -64], [-110, -46], [-34, 6], [-114, 32]]) { const s = nearest(x, z).s, r = road(s), o = r.cv > 0 ? -1 : 1, q = road(s, o * (EDGE + 5.4)), m = new THREE.Mesh(arrow, plain); m.position.set(q.x, 2.6, q.z); const b = road(s - 26); m.rotation.y = Math.atan2(b.x - q.x, b.z - q.z); m.scale.x = 1; if (r.cv < 0) { m.geometry = arrow.clone().rotateY(0); const p = m.geometry.attributes.position; m.scale.x = -1; m.material = arrowMat; } m.castShadow = true; g.add(m); P.at(q.x, 0, q.z, m.rotation.y); for (const k of [-3, 3]) P.box(.7, 3.2, .7, k, 0, -.2, '#a87a45'); }
  g.add(P.mesh());
}
const arrowMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
