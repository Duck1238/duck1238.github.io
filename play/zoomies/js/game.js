// Zoomies Cup: the race, the rules, the camera and the screens around it.
import * as THREE from 'three';
import { CATS, makeCat, animateCat, makeKart, animateKart, makeTreat, makeHairball, makeCrown, makeCan, makeBowl, waiting } from './cats.js';
import { road, buildHouse, LEN, WIDTH, S0, PERCH } from './house.js';
import { SAY, ABOUT } from './words.js';
import { sfx, play, wake, setOn, isOn, hush } from './sound.js';

const $ = s => document.querySelector(s), lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], ease = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); }, toward = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the rules, easy to change ---------- */
const LAPS = 2, POINTS = { churu: 3, salmon: 2, egg: 1 }, FIRST = [15, 8, 0], BOOST = 1.7, BOOST_BY = .42, FULL = 3, STOP = 2;
const topSpeed = c => 26 + c.speed * .5, turnSpeed = c => 9 + c.turn * 1.6, calmDown = c => 6.5 - c.tummy * .6;   // calmDown: seconds without cat grass before the hairball bar drops by 1 (Rolly 3.5, Polly 4.7, Olly 5.3)

/* Hard is the first version of the game. Normal has a wider road, and the other two cats are slower, sloppier and easily distracted.
   think: seconds between decisions. miss: how badly they aim. fuzz: how often they pick the wrong treat. dodge: chance to avoid a hairball.
   greed: extra love for cat grass. dream: chance to forget about treats. pace and hold: their speed, and how much they slow down or catch up. */
const LEVEL = {
  normal: { ...WIDTH.normal, think: [.45, .95], miss: 3.2, fuzz: 2.6, dodge: .15, greed: .4, dream: .22, pace: .95, hold: [.84, 1.01], back: 14.9, up: 8.5 },
  hard: { ...WIDTH.hard, think: [.18, .4], miss: 1.6, fuzz: .9, dodge: .65, greed: 0, dream: 0, pace: .982, hold: [.9, 1.06], back: 13.2, up: 7.6 }
};
let mode = 'normal', L = LEVEL.normal;

/* ---------- drawing ---------- */
const stage = $('#stage'), R = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#fbe9d2'); scene.fog = new THREE.Fog('#fbe3c6', 90, 290); scene.add(new THREE.HemisphereLight('#fffaf2', '#d9b498', 2.35));
const sun = new THREE.DirectionalLight('#fff0d8', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = .07; Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 44, bottom: -34, near: 5, far: 150 }); scene.add(sun, sun.target); const fill = new THREE.DirectionalLight('#ffe9d6', 0); fill.position.set(-20, 40, -60); scene.add(fill);
const cam = new THREE.PerspectiveCamera(72, .5, .5, 330), look = new THREE.Vector3(); let pr = Math.min(devicePixelRatio || 1, 2), fovUp = 0, lift = 0;      // lift moves the picture up when a panel covers the bottom
const size2 = () => { cam.fov = lim(2 * Math.atan(.415 / cam.aspect) * 57.3, 50, 84) + fovUp; if (lift > .002) cam.setViewOffset(1000 * cam.aspect, 1000, 0, lift * 1000, 1000 * cam.aspect, 1000); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
const raise = (v, dt, snap) => { const n = snap ? v : toward(lift, v, 4, dt); if (Math.abs(n - lift) > .0004) { lift = n; size2(); } };
const house = buildHouse(scene);
function size() { const w = stage.clientWidth || 360, h = stage.clientHeight || 640; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; size2(); }
new ResizeObserver(size).observe(stage);

/* ---------- karts ---------- */
const karts = CATS.map((c, i) => { const k = makeKart(i); scene.add(k.root); return Object.assign(k, { id: c.id, sp: topSpeed(c), greed: [.6, .3, .85][i], care: 0 }); });
let me = karts[0]; const others = () => karts.filter(k => k !== me);
const reset = k => Object.assign(k, { s: 0, x: 0, v: 0, vx: 0, steer: 0, y: 0, vy: 0, air: 0, boost: 0, bar: 0, since: 9, hair: 0, slip: 0, points: 0, got: { churu: 0, salmon: 0, egg: 0 }, done: 0, chew: 0, joy: 0, lap: 1, rank: 0, aim: 0, think: 0, bumpT: 0, heaves: 0, bonus: 0, startle: 0, glance: 0 });

/* ---------- treats along the road ---------- */
const items = [];
for (let k = 0, s = 46; s < LEN - 40; k++, s += 14.6) {
  const trail = Math.round(Math.sin(k * .62) * 1.35), put = (kind, l) => items.push({ kind, s: S0 + s, lane: lim(l, -1, 1), x: 0, gone: 0 });
  if (k % 6 === 4) { const g = [0, 1, -1, 1, 0, -1][(k / 6 | 0) % 6]; put('grass', g); put(k % 12 === 4 ? 'churu' : 'salmon', g === 0 ? (k % 4 ? 1 : -1) : -g); }
  else { put(k % 3 === 0 ? 'salmon' : 'egg', trail); if (k % 6 === 1) put('churu', trail > 0 ? -1 : 1); else if (k % 3 === 2) put('egg', trail === 0 ? (k % 2 ? 1 : -1) : -trail); }
}
for (const it of items) { it.m = makeTreat(it.kind); scene.add(it.m); }
function setMode(m) { mode = m; L = LEVEL[m]; for (const n in house.roads) house.roads[n].visible = n === m; for (const it of items) { it.x = it.lane * L.lane; const r = road(it.s, it.x); it.m.position.set(r.x, r.y + .14, r.z); it.m.rotation.y = r.yaw + Math.PI; it.y = r.y + .14; } }
setMode(mode);

/* ---------- small flying cubes ---------- */
const BITS = 170, bitMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), BITS), bits = Array.from({ length: BITS }, () => ({ t: 0 })), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), COL = new THREE.Color(); let bi = 0; bitMesh.frustumCulled = false; scene.add(bitMesh);
for (let i = 0; i < BITS; i++) bitMesh.setColorAt(i, COL.set('#fff'));
function bit(x, y, z, vx, vy, vz, c, s = .2, life = .7, g = 16) { const b = bits[bi]; Object.assign(b, { x, y, z, vx, vy, vz, s, t: life, life, g, r: Math.random() * 6 }); bitMesh.setColorAt(bi, COL.set(c)); bitMesh.instanceColor.needsUpdate = true; bi = (bi + 1) % BITS; }
function burst(p, n, cs, sp = 5, s = .2, up = 5, life = .7) { for (let i = 0; i < n; i++) bit(p.x + rnd(-.4, .4), p.y + rnd(-.2, .4), p.z + rnd(-.4, .4), rnd(-sp, sp), rnd(up * .4, up * 1.3), rnd(-sp, sp), pick(cs), s * rnd(.6, 1.3), life * rnd(.7, 1.2)); }
function moveBits(dt) { bits.forEach((b, i) => { if (b.t > 0) { b.t -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const k = b.s * Math.min(1, b.t / b.life * 2.2); M4.compose(V1.set(b.x, b.y, b.z), Q.setFromEuler(E3.set(b.r + b.t * 4, b.r, b.t * 3)), V2.set(k, k, k)); } else M4.makeScale(0, 0, 0); bitMesh.setMatrixAt(i, M4); }); bitMesh.instanceMatrix.needsUpdate = true; }

/* ---------- hairballs left on the rug ---------- */
const balls = CATS.map(c => { const m = makeHairball(c); m.visible = false; scene.add(m); return { m, live: 0, s: 0, x: 0 }; });

/* ---------- little portraits and pictures for the panels ---------- */
const FACES = ['open', 'happy', 'wide', 'angry', 'sick', 'dizzy'], shots = {};
function takePictures() {
  const s2 = new THREE.Scene(), c2 = new THREE.PerspectiveCamera(26, 1, .1, 60), l = new THREE.DirectionalLight('#fff6e6', 2.1); l.position.set(-3, 6, 8); s2.add(new THREE.HemisphereLight('#ffffff', '#e0c0aa', 2.5), l); R.setPixelRatio(1); R.setSize(112, 112, false); R.shadowMap.enabled = false;
  const snap = bg => { s2.background = bg ? new THREE.Color(bg) : null; R.setClearColor(0, 0); R.render(s2, c2); const c = document.createElement('canvas'); c.width = c.height = 112; c.getContext('2d').drawImage(R.domElement, 0, 0); return c.toDataURL(); };
  c2.position.set(1.2, 3.1, 8.2); c2.lookAt(0, 2.45, 0);
  for (const c of CATS) { const k = makeCat(c); k.root.scale.setScalar(1 / c.size); s2.add(k.root); for (const f of FACES) { for (let i = 0; i < 12; i++) { k.blink = 2; animateCat(k, .08, { face: f === 'sick' ? 'shut' : f, sick: f === 'sick' ? 1 : 0, cheeks: f === 'sick' ? 1 : 0, mouth: f === 'wide' ? .9 : f === 'happy' ? .5 : 0, ears: f === 'angry' ? .8 : f === 'sick' ? .5 : 0, wag: 0, pitch: f === 'sick' ? .15 : 0 }); } shots[c.id + f] = snap({ rolly: '#bfe0d6', polly: '#f9c4bd', olly: '#a9d3ee' }[c.id]); } s2.remove(k.root); }
  for (const [n, g, d, y] of [['churu', makeTreat('churu'), 6.6, .1], ['egg', makeTreat('egg'), 5, .1], ['salmon', makeTreat('salmon'), 6.2, 0], ['grass', makeTreat('grass'), 6.2, 1.15], ['hair', makeHairball(CATS[0]), 4.4, .45], ['crown', makeCrown(), 4.6, .3]]) { if (n === 'churu') g.rotation.z = -.5; if (g.goo) g.goo.visible = g.goo2.visible = false; s2.add(g); c2.position.set(.8, y + d * .3, d); c2.lookAt(0, y, 0); shots[n] = snap(); s2.remove(g); }
  R.shadowMap.enabled = true; size(); document.querySelectorAll('[data-pic]').forEach(e => { e.style.backgroundImage = `url(${shots[e.dataset.pic]})`; });
}

/* ---------- talking ---------- */
const box = $('#talk'); let sayT = 0, sayP = 0, quiet = 0, lastLine = '';
function say(k, key, prio = 1, hold = 2.1) {
  if (sayT > 0 && prio <= sayP) return false; if (prio < 2 && quiet > 0) return false;
  let l = pick(SAY[k.id][key]); if (l === lastLine) l = pick(SAY[k.id][key]); lastLine = l;
  const f = { intro: 'open', grass: 'happy', warn: 'wide', hair: 'sick', done: 'happy', churu: 'happy', pass: 'happy', passed: 'angry', slip: 'dizzy', bump: 'angry', last: 'open', air: 'wide', win: 'happy', lose: 'angry' }[key];
  $('#talk i').style.backgroundImage = `url(${shots[k.id + f]})`; $('#talk b').textContent = k.c.name; $('#talk p').textContent = l; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on'); box.classList.toggle('mine', k === me); sayT = hold; sayP = prio; quiet = hold + 3.4; return true;
}
const hushTalk = () => { sayT = 0; sayP = 0; box.classList.remove('on'); };
const pops = Array.from({ length: 8 }, () => { const e = document.createElement('span'); e.className = 'pop'; $('#pops').append(e); return e; }); let pi = 0;
function pop(p, t, c = '', dx = 0) { V1.copy(p).project(cam); V1.x += dx; if (V1.z > 1 || Math.abs(V1.x) > 1.05) return; const e = pops[pi++ % pops.length]; e.textContent = t; e.className = 'pop'; void e.offsetWidth; e.style.left = (V1.x * .5 + .5) * 100 + '%'; e.style.top = (-V1.y * .5 + .5) * 100 + '%'; e.className = 'pop fly ' + c; }

/* ---------- state ---------- */
let st = 'pick', t = 0, clock = 0, paused = false, step = 0, key = 0, touch = 0, finished = 0, order = [], winner = null, chosen = 0, crown = makeCrown(), can = makeCan(), bowl = makeBowl(), camY = 0, swing = 0, lastFace = -1; crown.visible = can.visible = bowl.visible = false; can.lid.visible = false; scene.add(crown, can, bowl);
const P = new THREE.Vector3(), H = new THREE.Vector3(), rr = {}, r2 = {}, r3 = {};
const headOf = (k, out = new THREE.Vector3()) => k.cat.crownSpot.getWorldPosition(out);
const show = id => { for (const e of document.querySelectorAll('.panel')) e.hidden = e.id !== id; };
const placeKart = k => { const r = road(S0 + k.s, k.x, rr); k.root.position.set(r.x, k.y + .14, r.z); k.root.rotation.y = r.yaw; };

/* ----- choosing a cat ----- */
const spots = [[0, 0, 0], [-4.7, -5.4, .3], [4.7, -5.4, -.3]];
function toPick() {
  st = 'pick'; t = 0; fovUp = 0; show('pick'); $('#title').hidden = false; raise(.247, 0, true); $('#hud').hidden = true; hushTalk(); play(false); homeCats(); karts.forEach((k, i) => { reset(k); }); items.forEach(i => { i.m.visible = false; }); balls.forEach(b => { b.live = 0; b.m.visible = false; }); crown.visible = can.visible = bowl.visible = false; choose(chosen, true); camSnap = true;
}
function choose(i, first) {
  chosen = i; me = karts[i]; const c = CATS[i]; $('#who').textContent = c.name; $('#what').textContent = c.box; $('#about').textContent = ABOUT[c.id];
  for (const n of ['speed', 'turn', 'tummy']) { const e = $('#s-' + n); e.setAttribute('aria-label', c[n] + ' out of 5'); e.innerHTML = [1, 2, 3, 4, 5].map(k => `<i class="${k <= c[n] ? 'on' : ''}"></i>`).join(''); }
  document.querySelectorAll('#cats button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); let q = 1; karts.forEach(k => { k.spot = k === me ? 0 : q++; if (first) { k.px = spots[k.spot].slice(); } }); if (!first) { sfx.tap(); me.squashV = 5; me.joy = 1; sfx.mew([.82, 1, 1.35][i], .35, .1); }
}
let camSnap = true;
function pickFrame(dt) {
  const b = road(S0 - 25, 0, rr); for (const k of karts) { k.px = k.px.map((v, i) => toward(v, spots[k.spot][i], 7, dt)); const r = road(S0 - 23 + k.px[1], -k.px[0], r2); k.root.position.set(r.x, .14, r.z); k.root.rotation.y = r.yaw + k.px[2] + (k === me ? Math.sin(t * .8) * .32 + .2 : 0); k.joy = Math.max(0, k.joy - dt); const mine = k === me; animateCat(k.cat, dt, { face: mine && k.joy > 0 ? 'happy' : 'open', mouth: mine && k.joy > .3 ? .6 : 0, yaw: mine ? Math.sin(t * .7) * .25 : (k.spot === 1 ? .5 : -.5), roll: mine ? Math.sin(t * .5) * .08 : 0, up: mine && k.joy > 0 ? Math.sin(k.joy * 9) * .5 : 0 }); animateKart(k, dt, { v: Math.abs(k.px[1] - spots[k.spot][1]) * 5 }); }
  const c = road(S0 - 8.6, .4, r3); shoot(c.x, 4.7, c.z, b.x, 1.75, b.z, dt, 6);
}
function shoot(x, y, z, lx, ly, lz, dt, k) { if (camSnap) { cam.position.set(x, y, z); look.set(lx, ly, lz); camSnap = false; } else { cam.position.set(toward(cam.position.x, x, k, dt), toward(cam.position.y, y, k, dt), toward(cam.position.z, z, k, dt)); look.set(toward(look.x, lx, k, dt), toward(look.y, ly, k, dt), toward(look.z, lz, k, dt)); } cam.lookAt(look); light(look.x, look.z); }
function light(x, z) { sun.target.position.set(x, 0, z); sun.position.set(x + 20, 62, z + 27); }

/* ----- the start ----- */
function toIntro(m) {
  if (LEVEL[m]) setMode(m); wake(); sfx.tap(); homeCats(); st = 'intro'; t = 0; step = -1; show(''); $('#title').hidden = true; raise(0, 0, true); $('#hud').hidden = false; $('#hud').className = 'quiet'; finished = 0; order = []; winner = null; crown.visible = can.visible = bowl.visible = false; hushTalk(); items.forEach(i => { i.gone = 0; }); balls.forEach(b => { b.live = 0; b.m.visible = false; });
  karts.forEach(reset); me.s = -9; me.x = 0; const o = others(); o[0].s = -5.5; o[0].x = -3.7; o[1].s = -5.5; o[1].x = 3.7; for (const k of karts) { k.y = 0; placeKart(k); } line = [o[0], o[1], me]; hud(true); $('#tip').textContent = matchMedia('(pointer: coarse)').matches ? 'Hold left or right to steer' : 'Steer with ← → or the mouse';
}
let line = [];
function introFrame(dt) {
  const n = Math.min(3, t / 2.3 | 0); if (n !== step) { step = n; if (n < 3) { hushTalk(); say(line[n], 'intro', 3, 2.3); camSnap = n === 0 || !calm; if (n === 0) camSnap = true; } else return toCount(); }
  const k = line[step], r = road(S0 + k.s, k.x, rr), a = r.yaw + (step === 1 ? -.45 : .45), u = t % 2.3; for (const q of karts) { animateCat(q.cat, dt, q === k ? { face: u < 1.6 ? 'open' : 'happy', mouth: Math.sin(u * 15) > 0 && u < 1.5 ? .5 : 0, yaw: Math.sin(a - r.yaw) * .6, up: Math.max(0, Math.sin(u * 7)) * .2 } : {}); animateKart(q, dt); }
  shoot(r.x + Math.sin(a) * (7.4 - u * .5), 3.5, r.z + Math.cos(a) * (7.4 - u * .5), r.x, 2.3, r.z, dt, 9);
}
function toCount() { st = 'count'; t = 0; step = 4; hushTalk(); $('#hud').className = 'steer'; camSnap = true; chaseCam(1, true); }
function countFrame(dt) {
  const n = 3 - Math.floor(t / .75); if (n !== step && n > 0) { step = n; big(String(n)); sfx.count(); karts.forEach(k => { k.squashV = 3.5; }); }
  for (const k of karts) { const rev = t > .8; animateCat(k.cat, dt, { ears: .5, face: 'open', bob: rev ? .5 : 0, hunch: .22, wag: 2 }); animateKart(k, dt); k.hull.position.x = rev && !calm ? Math.sin(clock * 60 + k.i) * .025 : 0; }
  chaseCam(dt); if (t >= 2.25) { st = 'race'; t = 0; big('MEOW!', 'meow'); sfx.go(); play(true); karts.forEach(k => { k.hull.position.x = 0; k.v = 8; k.squashV = -4; }); }
}
function big(s, c = '') { const e = $('#big'); e.className = ''; e.textContent = s; void e.offsetWidth; e.className = 'on ' + c; }

/* ----- one kart, one moment ----- */
function think(k, dt) {                               // how the other two cats decide where to go
  k.think -= dt; if (k.think <= 0) { k.think = rnd(...L.think); if (Math.random() < L.dream) { k.aim = rnd(-.6, .6) * L.half; return 0; } let best = -1, aim = k.x * .5; const pos = k.s; for (const it of items) { if (it.gone > 0) continue; const d = ((it.s - S0 - pos) % LEN + LEN) % LEN; if (d < 5 || d > 42) continue; let v = it.kind === 'grass' ? (k.bar < 1.2 ? 2.2 : Math.random() < k.greed + L.greed ? 2 : -2.6) : POINTS[it.kind]; v -= Math.abs(it.x - k.x) * .16 + d * .03; for (const q of karts) if (q !== k && q.s > pos && q.s - pos < d && Math.abs(q.x - it.x) < 2) v -= 1.4; v += rnd(-L.fuzz, L.fuzz); if (v > best) { best = v; aim = it.x + rnd(-L.miss, L.miss); } else if (it.kind === 'grass' && v < -1 && d < 22 && Math.abs(it.x - aim) < 2.2) aim = it.x > 0 ? it.x - 3.4 : it.x + 3.4; } for (const b of balls) if (b.live > 0) { const d = b.s - pos; if (d > 0 && d < 20 && Math.abs(b.x - aim) < 2 && Math.random() < L.dodge) aim = b.x > 0 ? b.x - 3 : b.x + 3; } k.aim = lim(aim, -L.lane - .7, L.lane + .7); }
  return lim((k.aim - k.x) * .75 + bend(k) / turnSpeed(k.c), -.92, .92);
}
const bend = k => road(S0 + k.s, 0, r2).cv * k.v * k.v * .13;
function eat(k, it) {
  const mine = k === me, p = headOf(k); it.gone = 5.5; k.chew = .5;
  if (it.kind === 'grass') {
    k.boost = BOOST; k.bar = Math.min(FULL, k.bar + 1); k.since = 0; burst(it.m.position.clone().setY(it.y + 1.4), 16, ['#74b955', '#5fa348', '#b4e27f', '#4f8f3f'], 6, .24, 7); if (mine) { sfx.grass(); pop(p, 'Zoom!', 'g'); }
    if (k.bar >= FULL - .05) { k.hair = .001; k.heaves = 0; k.boost = 0; say(k, 'hair', mine ? 5 : 2, 1.7); return; }
    if (k.bar > 1.7) say(k, 'warn', mine ? 4 : 1); else say(k, 'grass', mine ? 2 : 1);
  } else { const n = POINTS[it.kind]; k.points += n; k.got[it.kind]++; k.joy = it.kind === 'churu' ? 1 : .35; burst(it.m.position.clone().setY(it.y + 1.8), mine ? 9 : 5, { churu: ['#d9485a', '#ffe3c4', '#f0b94a'], egg: ['#fffaf3', '#fbb43c'], salmon: ['#f97b52', '#ffd9c2'] }[it.kind], 4, .17, 5); if (mine) { sfx[it.kind](); pop(p, '+' + n, it.kind); } if (it.kind === 'churu') say(k, 'churu', mine ? 2 : 1); }
}
function hairball(k, dt) {                             // two seconds: stop, three heaves, out it comes, lick
  const was = k.hair; k.hair += dt; k.v = toward(k.v, 0, 11, dt); const q = k.hair, mine = k === me, beats = [.42, .72, 1.02];
  beats.forEach((b, i) => { if (was < b && q >= b) { k.heaves = i + 1; k.squashV = 4 + i; if (mine) { sfx.heave(i); pop(headOf(k), ['hck', 'hck…', 'HCK'][i], 'h quick', [-.34, .3, -.2][i]); } } });
  if (was < 1.32 && q >= 1.32) { const b = balls[k.i], f = road(S0 + k.s + k.L / 2 + 2.4, k.x, r2); b.live = 13; b.s = k.s + k.L / 2 + 2.4; b.x = k.x; b.fly = 0; b.from = k.cat.mouth.getWorldPosition(new THREE.Vector3()); b.to = new THREE.Vector3(f.x, f.y + .16, f.z); b.m.visible = true; b.m.rotation.y = f.yaw; k.squashV = -6; if (mine) { sfx.hork(); pop(headOf(k), 'HWARK!', 'h big'); } }
  if (q >= STOP) { k.hair = 0; k.bar = 0; k.v = 9; const b = balls[k.i]; b.own = 1.6; b.x = k.x; say(k, 'done', mine ? 4 : 1); if (mine) sfx.mew([.82, 1, 1.35][k.i], .3, .08); }
}
function drive(k, dt) {
  const mine = k === me, c = k.c; let want = 0; k.bumpT -= dt; k.startle -= dt; k.joy = Math.max(0, k.joy - dt); k.chew = Math.max(0, k.chew - dt); k.since += dt; if (k.bar > 0 && !k.hair && k.since > calmDown(c)) { k.bar--; k.since = 0; if (mine && !k.done) sfx.calm(); }
  if (k.hair) hairball(k, dt); else {
    want = k.done ? lim(-k.x * .3, -.6, .6) : mine ? lim(key || touch, -1, 1) : think(k, dt); if (k.slip > 0) { k.slip -= dt; want *= .3; } k.steer = toward(k.steer, want, mine ? 12 : 8, dt); k.boost = Math.max(0, k.boost - dt);
    let top = k.sp * (1 + (k.boost > 0 ? BOOST_BY * Math.min(1, k.boost * 2.5) : 0)); const off = Math.abs(k.x) > L.half - .9; if (off && k.air < .1) top *= .76; if (k.slip > 0) top *= .5; if (k.done) top = Math.max(0, 15 - (t - k.done) * 6); if (!mine && !me.done) { const g = me.s - k.s; top *= lim(L.pace + g * .0021, ...L.hold); }
    k.v = toward(k.v, top, k.v < top ? (k.boost > 0 ? 4.5 : 1.7) : 2.4, dt); k.vx = toward(k.vx, k.steer * turnSpeed(c) * lim(k.v / 16, 0, 1) - (k.air > .1 ? 0 : bend(k)), 11, dt); k.x += k.vx * dt; if (off && Math.random() < dt * 14 && k.v > 10) bit(k.root.position.x, .3, k.root.position.z, rnd(-2, 2), rnd(1, 3), rnd(-2, 2), '#e8d3b4', .24, .5);
    if (Math.abs(k.x) > L.edge) { k.x = Math.sign(k.x) * L.edge; k.vx *= -.5; if (k.bumpT < 0) { k.bumpT = .5; k.squashV = 3; k.v *= .86; if (mine) sfx.bump(); } }
  }
  k.s += k.v * dt; const r = road(S0 + k.s, k.x, rr);  // height, with a jump off the books
  if (k.air > 0 || k.vy) { k.vy -= 26 * dt; k.y += k.vy * dt; k.air += dt; if (k.y <= r.y) { if (k.air > .32) { k.squashV = 7; burst(k.root.position, 7, ['#fbe6c8', '#e8d3b4'], 4, .22, 3, .4); if (mine) sfx.land(); } k.y = r.y; k.air = 0; k.vy = 0; } } else { const g = r.sl * k.v; if (r.y < k.y - .02 && k.last > .8 && g < k.last - 1.5) { k.vy = k.last; k.air = .001; k.y += k.vy * dt; } else { k.y = r.y; k.last = g; } if (k.air) say(k, 'air', mine ? 3 : 1, 1.6); }
  k.root.position.set(r.x, k.y + .14, r.z); k.root.rotation.y = r.yaw - k.steer * .2 - k.vx * .012 + (k.slip > 0 ? Math.PI * 2 * ease(1 - k.slip / .95) : 0); k.blob.position.y = .05 - (k.y - r.y);
  if (k.boost > .1 && Math.random() < dt * 60) { const a = r.yaw + Math.PI, o = rnd(-1.2, 1.2); bit(k.root.position.x + Math.sin(a) * 2.4 - Math.cos(a) * o, k.y + rnd(.3, 1.3), k.root.position.z + Math.cos(a) * 2.4 + Math.sin(a) * o, Math.sin(a) * 4 + rnd(-1, 1), rnd(1, 4), Math.cos(a) * 4 + rnd(-1, 1), pick(['#74b955', '#b4e27f', '#5fa348', '#fffaf0']), .28, .55, 7); }
  if (!k.hair && !k.done && k.air < .35) for (const it of items) { if (it.gone > 0) continue; let d = ((it.s - S0 - k.s) % LEN + LEN) % LEN; if (d > LEN / 2) d -= LEN; if (Math.abs(d) < 2.4 && Math.abs(it.x - k.x) < (mine ? 2.05 : 1.55)) { eat(k, it); if (k.hair) break; } }
  if (!k.hair && k.slip <= 0 && !k.done && k.air < .1) for (const b of balls) if (b.live > 0 && b.fly >= 1 && Math.abs(b.s - k.s) < 2.3 && Math.abs(b.x - k.x) < 1.9 && !(b.own > 0 && b === balls[k.i])) { b.live = 0; b.m.visible = false; k.slip = .95; k.boost = 0; burst(b.m.position, 12, ['#c9dc8d', k.c.fur, '#8a6846'], 5, .22, 5); say(k, 'slip', mine ? 4 : 2); if (mine) sfx.slip(); }
  const l = Math.floor(k.s / LEN) + 1; if (l > k.lap && !k.done) { k.lap = l; if (l === LAPS && mine) { big('Last lap', 'small'); play(true, 1.14); say(k, 'last', 3); } if (l > LAPS) { k.done = t || .01; k.bonus = FIRST[finished++]; k.points += k.bonus; order.push(k); if (k.bonus && mine) { pop(headOf(k), '+' + k.bonus, 'churu big'); } if (mine) { big(finished === 1 ? 'First over the line!' : 'Finished', 'small'); sfx.crown(); } } }
  act(k, dt, mine);
}
function act(k, dt, mine) {                            // what the cat does with its body
  const q = k.hair, near = karts.find(o => o !== k && Math.abs(o.s - k.s) < 6 && Math.abs(o.x - k.x) < 6); k.glance = toward(k.glance, near && !k.boost && Math.sin(clock * 1.3 + k.i * 2) > .1 ? lim((near.x - k.x) * -.3, -1.1, 1.1) : 0, 5, dt); const w = { ears: lim(k.v / 45, 0, .6), yaw: -k.steer * .5 + k.glance, roll: k.steer * .16, bob: lim(k.v / 60, 0, .5), wag: 1, sick: k.bar > 1.7 ? .75 : 0, face: 'open', chew: k.chew > 0, tail: .2 };
  if (k.bar > 1.7) w.cheeks = .35 + Math.sin(clock * 5) * .15; if (k.joy > 0) { w.face = 'happy'; } if (k.startle > 0) { w.face = 'angry'; w.ears = 1; }
  if (k.boost > .1) Object.assign(w, { ears: 1, puff: 1, tail: 1.3, face: 'wide', mouth: .8, wag: 3, tongue: true, hunch: .3, bob: 1, chew: false }); if (k.air > .1) Object.assign(w, { arms: 1, face: 'wide', mouth: 1, ears: -.2, puff: 1, tail: 1.4, up: .7 });
  if (k.slip > 0) Object.assign(w, { face: 'dizzy', mouth: 1, ears: 1, puff: 1, arms: .5 }); if (k.done) Object.assign(w, { face: 'happy', arms: .3 });
  if (q) { const be = [.42, .72, 1.02].reduce((a, b) => q > b ? Math.max(a, 1 - (q - b) / .26) : a, 0), out = q > 1.32; Object.assign(w, { fast: true, chew: false, yaw: .28, roll: out ? 0 : Math.sin(q * 40) * .03, bob: 0, sick: out ? .2 : 1, ears: out && q > 1.6 ? 0 : .9, wag: .3, puff: .6, tail: out ? .2 : .9, lean: q < 1.62 ? 1 : 0, hunch: out ? (q < 1.6 ? 1.15 : 0) : .5 + be * .6, pitch: out ? (q < 1.6 ? .02 : -.1) : -.42 + be * .3, face: out ? (q < 1.62 ? 'shut' : 'happy') : be > .15 ? 'shut' : 'wide', cheeks: out ? 0 : .45 + k.heaves * .3, mouth: q > 1.26 && q < 1.6 ? 1.7 : be > .4 ? .8 : 0, tongue: q > 1.3 && (q < 1.6 || (q > 1.7 && Math.sin(q * 26) > 0)) }); }
  animateCat(k.cat, dt, w); const r = road(S0 + k.s, 0, r2); animateKart(k, dt, { v: k.v, steer: k.steer, pitch: k.air > .05 ? -lim(k.vy * .03, -.3, .3) : -Math.atan(r.sl) });
}
function crowd(dt) {                                   // boxes bumping into boxes
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const a = karts[i], b = karts[j], ds = a.s - b.s, dx = a.x - b.x; if (Math.abs(ds) > 3.7 || Math.abs(dx) > 3.05 || Math.abs(a.y - b.y) > 2) continue; const w = a.c.weight + b.c.weight, push = 3.05 - Math.abs(dx), sg = dx >= 0 ? 1 : -1; a.x += sg * push * b.c.weight / w * Math.min(1, dt * 14); b.x -= sg * push * a.c.weight / w * Math.min(1, dt * 14); a.x = lim(a.x, -L.edge, L.edge); b.x = lim(b.x, -L.edge, L.edge);
    if (Math.abs(dx) < 2 && Math.abs(ds) > 2.4) { const back = ds > 0 ? b : a, fr = ds > 0 ? a : b; if (!back.hair) back.v = Math.min(back.v, fr.v + 5); }
    if (a.bumpT < 0 && b.bumpT < 0) { a.bumpT = b.bumpT = .9; a.squashV = b.squashV = 4.5; a.vx += sg * 5 * b.c.weight / w; b.vx -= sg * 5 * a.c.weight / w; if (a === me || b === me) { sfx.bump(); const o = a === me ? b : a; o.startle = me.startle = .7; say(pick([o, me]), 'bump', 2); } } }
}
function ranks() { const o = [...karts].sort((a, b) => b.s - a.s); o.forEach((k, i) => { if (t > 3 && k.rank !== i && !k.done) { if (k === me) say(i < k.rank ? me : pick(others()), i < k.rank ? 'pass' : 'pass', 1); else if (i > k.rank && Math.abs(k.s - me.s) < 12) say(k, 'passed', 1); } k.rank = i; }); }
let after = 0;
function raceFrame(dt) {
  for (const k of karts) drive(k, dt); crowd(dt); ranks(); chaseCam(dt); hud();
  if (me.done && (finished === 3 || t - me.done > 2.6)) { after += dt; if (after > 1.1) toEnd(); } else after = 0;
}

/* ----- camera behind the box, and round to the front for a hairball ----- */
function chaseCam(dt, snap) {
  const k = me, r = road(S0 + k.s, k.x, rr), back = L.back + (k.boost > 0 ? 1 : 0), c = road(S0 + k.s - back, k.x * .8, r2), l = road(S0 + k.s + 10, k.x * .5, r3); camY = snap ? k.y : toward(camY, Math.max(k.y * .85, c.y), 6, dt); const to = k.hair && k.hair < STOP - .18 && !calm ? 1 : 0; swing = snap ? 0 : lim(swing + (to ? dt / .34 : -dt / .42), 0, 1); const w = ease(swing);
  V1.set(c.x, camY + L.up, c.z); V2.set(l.x, camY + 1.5, l.z);
  if (w > 0) { const a0 = Math.atan2(c.x - r.x, c.z - r.z), a1 = r.yaw + .72; let d = a1 - a0; while (d < 0) d += Math.PI * 2; while (d > Math.PI * 2) d -= Math.PI * 2; if (d > Math.PI) d -= Math.PI * 2; const a = a0 + d * w, rad = mix(back, 9, w); V1.set(r.x + Math.sin(a) * rad, k.y + mix(L.up, 2.9, w), r.z + Math.cos(a) * rad); V2.lerp(P.set(r.x + Math.sin(r.yaw) * .9, k.y + 1.9, r.z + Math.cos(r.yaw) * .9), w); }
  const q = snap || w > 0 ? 40 : 14; if (snap) camSnap = true; const f = calm ? 0 : k.boost > 0 ? 8 : 0; const nf = toward(fovUp, f, 5, dt || .01); if (Math.abs(nf - fovUp) > .01) { fovUp = nf; size2(); } shoot(V1.x, V1.y, V1.z, V2.x, V2.y, V2.z, dt || .01, q);
}


/* ----- scores and the hairball bar ----- */
const chips = karts.map(k => $('#chip-' + k.id)), dots = karts.map(k => $('#dot-' + k.id)); let shown = '';
function hud(force) {
  const o = [...karts].sort((a, b) => b.points - a.points || a.i - b.i), sig = o.map(k => k.i + ':' + k.points).join(); if (force || sig !== shown) { shown = sig; o.forEach((k, i) => { const e = chips[k.i]; e.style.setProperty('--n', i); e.classList.toggle('me', k === me); e.querySelector('b').textContent = k.points; }); }
  karts.forEach((k, i) => { dots[i].style.left = lim(k.s / (LEN * LAPS), 0, 1) * 100 + '%'; dots[i].classList.toggle('me', k === me); }); $('#lap').textContent = `Lap ${lim(me.lap, 1, LAPS)} of ${LAPS}`;
  const b = $('#bar'), v = me.hair ? 1 - ease((me.hair - 1.3) / .3) : me.bar / FULL; b.style.setProperty('--v', v); b.classList.toggle('hot', me.bar > 1.7 || !!me.hair); b.classList.toggle('soon', me.bar > 0 && !me.hair && !me.done && calmDown(me.c) - me.since < 1.2); b.style.setProperty('--last', Math.max(0, me.bar - 1) / FULL); b.setAttribute('aria-valuenow', Math.round(me.bar));
}

/* ----- the winner: cat tree, crown, wet food ----- */
function homeCats() { fill.intensity = 0; karts.forEach(k => { k.seat.add(k.cat.root); k.cat.root.position.set(0, 0, 0); k.cat.root.rotation.set(0, 0, 0); k.root.visible = true; }); }
function toEnd() {
  karts.forEach(k => { if (!k.done) { k.bonus = FIRST[finished++] || 0; k.points += k.bonus; k.done = t; order.push(k); } }); const by = [...karts].sort((a, b) => b.points - a.points || order.indexOf(a) - order.indexOf(b)); winner = by[0]; by.forEach((k, i) => { k.place = i; }); karts.by = by;
  $('#wipe').className = ''; void $('#wipe').offsetWidth; $('#wipe').className = 'on'; st = 'wipe'; t = 0; play(false); hushTalk();
}
function setEnd() {
  st = 'end'; t = 0; step = 0; panelUp = false; after = 0; fovUp = 0; size2(); $('#hud').className = 'quiet'; items.forEach(i => { i.m.visible = false; }); balls.forEach(b => { b.live = 0; b.m.visible = false; }); const T = house.tree;
  karts.by.forEach((k, i) => { k.root.visible = false; scene.add(k.cat.root); const p = PERCH[i]; k.cat.root.position.set(T.x + p[0], p[1] + .3, T.z + p[2] + .6); k.cat.root.rotation.set(0, Math.PI + [0, -.18, .2][i], 0); k.cat.neck.rotation.set(0, 0, 0); });
  crown.visible = can.visible = bowl.visible = false; can.scale.setScalar(.8); can.food.visible = true; bowl.food.visible = bowl.gravy.visible = false; bowl.fall = bowl.wob = 0; crown.scale.setScalar(winner.c.size); camSnap = true; crown.v = 0; fill.intensity = 1.15; sfx.win();
}
const wp = new THREE.Vector3();
function endFrame(dt) {
  const T = house.tree, [w, b2, b3] = karts.by, root = w.cat.root.position, at = (a, f) => { if (step < a) { step = a; f(); } }; let cx, cy, cz, lx, ly, lz, kk = 4;
  headOf(w, wp); const eating = t > 6.3 && (t < 10.4 || (t % 7) < 3.6), wa = { sit: true };
  if (t > 2.6) at(1, () => { crown.visible = true; crown.y = wp.y + 9; crown.v = 0; crown.on = false; });
  if (step >= 1) { if (!crown.on) { crown.v -= 30 * dt; crown.y += crown.v * dt; if (crown.y <= wp.y) { crown.y = wp.y; if (Math.abs(crown.v) > 7) { crown.v *= -.32; w.cat.hit = .35; sfx.crown(); burst(wp, 16, ['#f7c948', '#fff0b0', '#ffffff'], 5, .16, 4); } else crown.on = true; } crown.position.set(wp.x, crown.y, wp.z); crown.rotation.set(0, t * 2, 0); } else { w.cat.crownSpot.getWorldPosition(crown.position); w.cat.head.getWorldQuaternion(crown.quaternion); } }
  // the bowl lands, the can tips over it, the food slides out in one piece
  if (t > 4.1) at(2, () => { bowl.visible = true; bowl.drop = 5; }); if (step >= 2) { const was = bowl.drop; bowl.drop = Math.max(0, bowl.drop - dt * 17); if (was > 0 && !bowl.drop) { sfx.land(); w.cat.squint = .2; } bowl.position.set(root.x + .55, root.y + .02 + bowl.drop, root.z - 2.95); bowl.rotation.y = Math.PI + .5; }
  if (t > 4.6 && t < 6.4) at(3, () => { can.visible = true; sfx.can(); });
  if (can.visible) { const u = ease((t - 4.6) / .4), tip = ease((t - 4.95) / .35), off = ease((t - 5.75) / .5); can.position.set(bowl.position.x - .1 + (1 - u) * 3 + off * 3.5, bowl.position.y + 2.5 + (1 - u) * 3 + off * 4 + (t > 5.35 && t < 5.7 ? Math.abs(Math.sin(t * 32)) * .14 : 0), bowl.position.z - .15); can.rotation.set(-tip * Math.PI, Math.PI + .5, 0); if (tip > 0) can.position.y += tip * .9; if (t > 6.3) can.visible = false; }
  if (t > 5.45 && !bowl.food.visible && bowl.visible) { can.food.visible = false; bowl.food.visible = bowl.gravy.visible = true; bowl.fall = panelUp ? 0 : 1.7; bowl.v = 0; }
  if (bowl.fall > 0) { bowl.v += 34 * dt; bowl.fall -= bowl.v * dt; if (bowl.fall <= 0) { bowl.fall = 0; bowl.wob = 1; sfx.plop(); burst(bowl.position.clone().setY(bowl.position.y + .9), 9, ['#9a5238', '#c97558', '#e39a7a'], 2.6, .12, 4, .5); say(w, 'win', 3, 2.6); } } bowl.wob = Math.max(0, bowl.wob - dt * 1.5); { const q = Math.sin(bowl.wob * 24) * bowl.wob * .2; bowl.food.position.y = .4 + bowl.fall; bowl.food.scale.set(1 + q, 1 - q, 1 + q); }
  if (bowl.food.visible && !bowl.fall && Math.random() < dt * 8 && t < 40) bit(bowl.position.x + rnd(-.6, .6), bowl.position.y + 1.3, bowl.position.z + rnd(-.5, .5), rnd(-.3, .3), rnd(1, 1.8), 0, '#fffaf2', .13, 1.1, -.4);
  w.cat.hit = Math.max(0, (w.cat.hit || 0) - dt); if (w.cat.hit > 0) Object.assign(wa, { face: 'wide', hunch: .5, ears: .8, fast: true }); else if (t > 4.1 && t < 6.3) Object.assign(wa, { face: 'wide', pitch: .35, tongue: Math.sin(t * 16) > .2, ears: -.1, wag: 2 }); else if (eating) { Object.assign(wa, { face: 'happy', hunch: .95, yaw: -.16, pitch: .24 + Math.sin(t * 13) * .1, chew: true, wag: 1.6, fast: false }); if (Math.sin(t * 13) > .97) { if (t < 10.4) sfx.nom(); bit(bowl.position.x + rnd(-.4, .4), bowl.position.y + 1.3, bowl.position.z, rnd(-1.5, 1.5), 3, rnd(-1.5, .5), '#c97558', .13, .5); } } else Object.assign(wa, { face: 'happy', tongue: t > 5 && Math.sin(t * 9) > .5, roll: Math.sin(t * 1.4) * .1, up: .2 });
  animateCat(w.cat, dt, wa); animateCat(b2.cat, dt, { sit: true, face: t > 4 ? 'angry' : 'open', pitch: -.32, yaw: .5, ears: t > 4 ? .7 : 0, wag: 2 }); animateCat(b3.cat, dt, { sit: true, face: t > 8.4 && t < 10.6 ? 'wide' : 'open', pitch: -.5, yaw: -.55, roll: Math.sin(t) * .06, tongue: t > 6 && Math.sin(t * 3) > .3 });
  if (t < 2.5) { const u = ease(t / 2.3), p = PERCH; [cx, cy, cz, lx, ly, lz] = [mix(T.x + 2, T.x - 4.4, u), mix(12, 23.7, u), mix(T.z - 14, T.z - 8.4, u), mix(T.x + 6, T.x, u), mix(10.6, 22.8, u), T.z]; kk = 20; } else if (t < 8.2) { [cx, cy, cz, lx, ly, lz] = [T.x - 4.4, 23.7, T.z - 8.4, T.x + .1, 22.7, T.z - .9]; } else { [cx, cy, cz, lx, ly, lz] = [T.x - 1.5, 18.5, T.z - (panelUp ? 26.5 : 24.5), T.x, 13, T.z]; kk = 2.2; } raise(panelUp ? .075 : 0, dt);
  if (t > 8.5) at(4, () => say(b2, 'lose', 3, 2.2)); if (t > 10.9) at(5, () => say(b3, 'lose', 3, 2.2)); if (t > 13.2) at2();  shoot(cx, cy, cz, lx, ly, lz, dt, kk);
}
let panelUp = false; const at2 = () => { if (panelUp) return; panelUp = true; if (step < 3) { step = 3; } results(); hushTalk(); show('end'); $('#again').focus({ preventScroll: true }); };
function results() {
  const w = winner; $('#endh').textContent = w === me ? (mode === 'hard' ? 'You win on hard!' : 'You win!') : `${w.c.name} wins`; $('#rows').innerHTML = karts.by.map((k, i) => `<li class="${k === me ? 'me' : ''}"><i class="face" style="background-image:url(${shots[k.id + (i ? 'open' : 'happy')]})"></i><b>${k.c.name}</b><span>${['churu', 'salmon', 'egg'].map(n => `<em><i style="background-image:url(${shots[n]})"></i>${k.got[n]}</em>`).join('')}${k.bonus ? `<em class="flag"><i></i>+${k.bonus}</em>` : ''}</span><strong>${k.points}</strong></li>`).join('');
}

/* ---------- each frame ---------- */
function world(dt) {
  for (const it of items) { if (it.gone > 0) it.gone -= dt; const d = ((it.s - S0 - me.s) % LEN + LEN) % LEN, v = st !== 'end' && st !== 'pick' && it.gone <= 0 && (d < 120 || d > LEN - 12); it.m.visible = v; if (!v) continue; const g = it.kind === 'grass', p = it.s * .7; if (g) it.m.blades.forEach((b, i) => { b.rotation.z = -b.userData.a + Math.sin(clock * 3 + i + p) * .09; b.rotation.x = b.userData.b + Math.cos(clock * 2.4 + i) * .06; }); else { it.m.position.y = it.y + 1.75 + Math.sin(clock * 3 + p) * .22; it.m.item.rotation.y = Math.sin(clock * 1.9 + p) * .75; it.m.item.rotation.z = it.kind === 'churu' ? -.45 : it.kind === 'salmon' ? .14 : 0; } }
  for (const b of balls) if (b.live > 0) { b.live -= dt; b.own -= dt; if (b.fly < 1) { b.fly = Math.min(1, b.fly + dt / .34); const u = b.fly; b.m.position.lerpVectors(b.from, b.to, u); b.m.position.y += Math.sin(u * Math.PI) * 1.5; b.m.goo.visible = b.m.goo2.visible = u >= 1; b.m.ball.rotation.x = u * 6; b.m.ball.scale.setScalar(.45 + u * .55); if (u >= 1) { b.own = 3; b.wob = 1; burst(b.to, 10, ['#c9dc8d', '#dfeaa8'], 4, .16, 4, .5); } } else { b.wob = Math.max(0, (b.wob || 0) - dt * 1.6); const q = Math.sin(b.wob * 22) * b.wob * .3; b.m.ball.scale.set(1 + q, 1 - q, 1 + q); } if (b.live <= 0) b.m.visible = false; }
  moveBits(dt);
}
function frame(dt) {
  clock += dt; t += dt; quiet -= dt; if (sayT > 0) { sayT -= dt; if (sayT <= 0) hushTalk(); }
  if (st === 'pick') pickFrame(dt); else if (st === 'intro') introFrame(dt); else if (st === 'count') countFrame(dt); else if (st === 'race') raceFrame(dt); else if (st === 'wipe') { for (const k of karts) drive(k, dt); chaseCam(dt); if (t > .42) { setEnd(); endFrame(.001); } } else if (st === 'end') endFrame(dt);
  world(dt);
}
let last = 0, slow = 0, n = 0, held = false;
function loop(now) { if (held) return; requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (paused || document.hidden) return; const dt = lim(raw, 0, .05); frame(dt); R.render(scene, cam); if (raw < .2) { slow += raw; if (++n === 70) { if (slow / n > .023) { if (pr > .8) { pr = Math.max(.75, pr * .8); size(); } else if (R.shadowMap.enabled) { R.shadowMap.enabled = false; sun.castShadow = false; } } slow = n = 0; } } }

/* ---------- buttons, keys and fingers ---------- */
const keys = new Set(), kd = () => { key = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0); };
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) { e.preventDefault(); if (st === 'pick' && !e.repeat) return choose((chosen + (/Right|D/.test(e.code) ? 1 : 2)) % 3); keys.add(e.code); kd(); } else if ((e.code === 'Space' || e.code === 'Enter') && !e.target.closest?.('button')) { e.preventDefault(); if (st === 'pick') toIntro(); else skip(); } else if (e.code === 'KeyP' || e.code === 'Escape') pause(); else if (e.code === 'KeyM') $('#snd').click(); });
addEventListener('keyup', e => { keys.delete(e.code); kd(); }); addEventListener('blur', () => { keys.clear(); kd(); touch = 0; });
const skip = () => { if (st === 'intro') { t = (Math.floor(t / 2.3) + 1) * 2.3; } else if (st === 'end' && !panelUp) { t = 13.3; can.visible = false; bowl.visible = bowl.food.visible = bowl.gravy.visible = true; bowl.drop = bowl.fall = bowl.wob = 0; if (!crown.visible) { crown.visible = true; } crown.on = true; step = 4; hushTalk(); } };
const pad = $('#pad'), aim = e => { const b = stage.getBoundingClientRect(); touch = lim((e.clientX - b.left - b.width / 2) / (b.width * .2), -1, 1); if (Math.abs(touch) < .12) touch = 0; pad.dataset.d = touch > 0 ? 'r' : touch < 0 ? 'l' : ''; }; let pid = null;
pad.addEventListener('pointerdown', e => { if (st !== 'race' && st !== 'count') return skip(); pid = e.pointerId; pad.setPointerCapture?.(pid); aim(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === pid) aim(e); }); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => { if (e.pointerId === pid) { pid = null; touch = 0; pad.dataset.d = ''; } });
pad.addEventListener('contextmenu', e => e.preventDefault());
function pause(v = !paused) { if (st === 'pick' || st === 'end') return; paused = v; $('#paused').hidden = !v; hush(v); if (v) $('#goon').focus(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (['race', 'count', 'intro'].includes(st)) pause(true); else hush(true); } else if (!paused) hush(false); });
document.querySelectorAll('#cats button').forEach((b, i) => b.addEventListener('click', () => { wake(); choose(i); })); for (const m in LEVEL) $('#go-' + m).addEventListener('click', () => toIntro(m)); $('#again').addEventListener('click', () => { panelUp = false; toIntro(); }); $('#swap').addEventListener('click', () => { panelUp = false; sfx.tap(); toPick(); });
$('#pz').addEventListener('click', () => pause(true)); $('#goon').addEventListener('click', () => pause(false)); $('#quit').addEventListener('click', () => { pause(false); toPick(); });
$('#snd').addEventListener('click', () => { setOn(!isOn()); $('#snd').setAttribute('aria-pressed', isOn()); $('#snd').setAttribute('aria-label', isOn() ? 'Turn sound off' : 'Turn sound on'); });

Promise.all(waiting).then(() => { size(); takePictures(); toPick(); frame(.016); R.compile(scene, cam); document.body.classList.add('ready'); last = performance.now(); if (!self.HOLD) requestAnimationFrame(loop); });
self.zoomies = { S0, karts, items, balls, frame, render: () => R.render(scene, cam), get st() { return st; }, get t() { return t; }, set t(v) { t = v; }, toIntro, setMode, toPick, choose, toCount, toEnd, info: () => R.info.render, steer: v => { touch = v; }, get me() { return me; }, LEN, hold() { held = true; } };
