/* Rolly, Polly and Olly: in the room (room.js moves them there), on the About page and at the foot of the pages.
   Nothing loops: each cat keeps choosing what to do next by its own nature, never what it just did, and rarely what another cat is doing.
   Frames in img/shared/cats.png: walk 0-7, run 8-13, sit 14-19, blink 20, sleep 21-22, stretch 23-28, roll 29-34, wave 35-40, look right 41-42, look left 43-44,
   wash 45-48, yawn 49-50, loaf 51-53, knead 54-55, stand 56-57, sniff 58-59, crouch 60-61, bat 62-63 */
const Cats = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), R = (a, b) => a + Math.random() * (b - a), N = (a, b) => Math.floor(R(a, b + 1)), any = a => a[Math.random() * a.length | 0], lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const seq = p => { let n = 0; const end = p.map(q => n += q[1]); return { len: n, f: t => { let i = 0; while (i < p.length - 1 && t >= end[i]) i++; return p[i][0]; } }; }, rep = (n, p) => Array.from({ length: n }, () => p).flat();

  /* ---------- what a cat can do in one place. Times are in seconds and a little different every time ---------- */
  const ACT = {
    sit(s = R(2, 4.5)) { const gap = R(2.6, 5.5), at = R(.8, gap), sw = R(.24, .36), calm = N(2, 16); return { len: s, f: t => { const n = (t / sw | 0) % (6 + calm); return (t + gap - at) % gap < .14 ? 20 : n < 6 ? 14 + n : 14; } }; },
    look() { const [a, b] = any([[41, 43], [43, 41]]), g = (f, s) => [[f, s * .5], [f + 1, s * .5]]; return seq([[14, .2], ...g(a, R(.9, 2)), [14, .22], [20, .13], [14, .2], ...g(b, R(.8, 1.8)), ...(Math.random() < .4 ? [[14, .2], ...g(a, R(.6, 1.2))] : []), [14, .3]]); },
    wash() { const once = () => [...rep(N(4, 8), [[45, .19], [46, .19]]), ...rep(N(2, 4), [[47, .2], [48, .24]])]; return seq([[20, .15], ...once(), ...(Math.random() < .6 ? once() : []), [45, .3], [14, .3]]); },
    yawn: () => seq([[14, .3], [20, .25], [49, .16], [50, R(.8, 1.2)], [49, .16], [20, .4], [14, .3]]),
    loaf(s = R(6, 11)) { const flick = R(1.8, 3.6), shut = R(3.4, 5.4); return { len: s, f: t => t % shut > shut - .9 ? 53 : t % flick < .34 ? 52 : 51 }; },
    knead: () => seq([[51, .5], ...rep(N(7, 13), [[54, .32], [55, .32]]), [53, 1], [51, .6]]),
    sleep: (s = R(9, 15)) => ({ len: s, zz: 1, f: t => 21 + (t / 1.3 & 1) }),
    stretch: () => seq([[23, .17], [24, .17], ...rep(N(1, 2), [[25, .36], [26, .36], [27, .36], [28, .36]]), [25, .4], [24, .17], [23, .17]]),
    roll() { const v = R(.24, .32); return seq([...rep(N(2, 4), [29, 30, 31, 32, 33, 34].map(f => [f, v])), [29, R(.4, 1.6)]]); },
    wave: () => seq([[35, .14], [36, .14], ...rep(N(2, 3), [[37, .2], [38, .2], [39, .2], [40, .2]]), [36, .14], [35, .14], [14, .3]]),
    stand: (s = R(.8, 1.8)) => ({ len: s, f: t => 56 + (t / .42 & 1) }),
    sniff: () => seq([[56, .2], ...rep(N(2, 4), [[58, .24], [59, .3]]), [56, .4]]),
    crouch: () => seq(rep(N(5, 8), [[60, .11], [61, .11]])),
    bat: () => seq([[62, .13], [63, .2]])
  };
  /* Rolly is the oldest and likes to lie down. Polly rolls over and washes. Olly is the youngest and plays */
  const NATURE = [
    { wander: 2.2, greet: 1.2, play: .7, zoom: .15, loaf: 2.6, knead: 2, nap: 2.4, stretch: 1.6, wash: 1.5, yawn: 1.1, look: 1, roll: .7, wave: .4 },
    { wander: 2.4, greet: 1.6, play: 1, zoom: .35, loaf: 1.4, knead: .9, nap: 1.1, stretch: 1, wash: 2.4, yawn: .7, look: 1.7, roll: 2.8, wave: .4 },
    { wander: 2, greet: 1.6, play: 2.8, zoom: 1.5, loaf: .6, knead: .5, nap: .8, stretch: .9, wash: 1, yawn: .5, look: 1.5, roll: 1, wave: 1.9 }
  ], MOVES = ['wander', 'greet', 'play', 'zoom'], TIP = [50, 49, 45] /* how far a front paw reaches, in frame 63 */;

  /* ---------- one cat ---------- */
  const show = (c, f) => { if (f !== c.f) { c.f = f; c.el.style.setProperty('--f', f); } }, make = (el, i, more) => { el?.style.setProperty('--r', i); return { el, i, x: 0, y: 0, ty: 0, dir: 1, a: null, t: 0, ph: 0, plan: [], past: [], stayed: 0, ...more }; };
  const begin = (c, a) => { c.a = a; c.t = 0; c.el?.classList.toggle('zz', !!a.zz); };
  function next(c) {
    for (;;) {
      let s = c.plan.shift(); if (!s) { choose(c); s = c.plan.shift(); }
      if (typeof s === 'function') { s(); continue; }
      if (s.go != null) { c.a = null; c.go = s; c.el?.classList.remove('zz'); return; }
      begin(c, s); return;
    }
  }
  function choose(c) {
    const w = {}, moved = MOVES.includes(c.past[0]); let sum = 0;
    for (const [k, v] of Object.entries(NATURE[c.i])) {
      const mv = MOVES.includes(k); if (mv && (!c.home?.[k] || c.hold || c.near > 0)) continue; if (k === 'wander' ? c.past[0] === k : c.past.includes(k)) continue;
      sum += w[k] = v * (mv ? moved ? .35 : 1 + c.stayed * .5 : 1) * (c.all.some(o => o !== c && o.past[0] === k && !mv) ? .15 : 1);
    }
    let r = Math.random() * sum, k = 'look'; for (const n in w) if ((r -= w[n]) <= 0) { k = n; break; }
    const mv = MOVES.includes(k), p = mv ? c.home[k](c) : k === 'nap' ? nap(c) : [ACT[k]()]; c.past.unshift(k); c.past.length = Math.min(c.past.length, 4); c.stayed = mv ? 0 : c.stayed + 1;
    c.plan = p || []; if (!p || Math.random() < .6) c.plan.push(ACT.sit());
  }
  const nap = c => [...(c.home ? c.home.bed(c) : []), ACT.yawn(), ACT.loaf(R(2, 4)), ACT.sleep(), ...any([[ACT.yawn(), ACT.stretch()], [ACT.stretch()], [ACT.loaf(R(2, 5)), ACT.yawn()]])];
  const rest = (c, dt) => { c.t += dt; if (c.t >= c.a.len) next(c); };

  /* ---------- on the About page they have the whole floor ---------- */
  /* keep: the part of the floor in front of her chair. fx: how far the chair's picture is moved in */
  function roam(G, season, k, fx) {
    const els = [...G.querySelectorAll('.cs')], cw = els[0].offsetWidth, small = G.clientWidth < 700, GW = G.clientWidth, X0 = k * (season === 'winter' ? 28 : 6), mid = Math.max(k * (fx + 191), (GW - 99 * k) / 2);
    const KEEP = (small ? { winter: [80, 116], summer: [96, 120], fall: [76, 134], spring: [96, 116] } : { winter: [76, 150], summer: [58, 134], fall: [46, 156], spring: [52, 126] })[season], TINY = { winter: [28, 138, 96], summer: [7, 138, 92], fall: [9, 138, 104], spring: [86, 139, 18] }[season] /* first spots on a phone */, BED = k * (small ? TINY[0] : { winter: 32, summer: 10, fall: 156, spring: 128 }[season] + fx - 10); let W = GW - cw, last = performance.now(), busy = null;
    /* first spots keep clear of the flower bed, the sandcastle, the picnic and the pumpkins */
    const P2 = small ? k * TINY[1] : ({ summer: mid + 34 * k, spring: mid + 10 * k }[season] ?? GW * .5), P3 = small ? k * TINY[2] : GW < 1360 ? GW * .86 : GW - ({ summer: 154, fall: 94 }[season] ?? GW * .14 / k) * k;
    const toy = { el: document.createElement('i'), x: 0, y: 5, v: 0, q: Math.random() * 4, f: -1 }; toy.el.className = 'toy'; toy.el.style.setProperty('--r', ['winter', 'spring', 'summer', 'fall'].indexOf(season)); G.append(toy.el);
    const near = small ? .56 : .8, inKeep = x => { const m = (x + cw / 2) / k - fx + 10; return m >= KEEP[0] && m <= KEEP[1]; }, at = o => o.a ? o.x : o.go.go, open = (x, c, gap = near) => x >= X0 && x <= W && !inKeep(x) && cats.every(o => o === c || Math.abs(at(o) - x) > cw * gap && (o.from == null || Math.abs(o.from - x) > cw * gap));     /* a cat that is busy playing keeps its own spot */
    const spot = (c, far = .15) => { for (let n = 0; n < 40; n++) { const x = R(X0, W); if (Math.abs(x - c.x) > W * far * (n > 24 ? .4 : 1) && open(x, c) && Math.abs(x + cw / 2 - toy.x) > cw * .45) return x; } return null; };
    const go = (x, v = 13.5, y) => ({ go: x, v: v * k, y }), RUN = 70, now = (c, plan) => { c.plan = plan; next(c); };
    const love = (x, y) => { const h = document.createElement('i'); h.className = 'love'; h.style.left = x + 'px'; h.style.bottom = y + 'px'; h.addEventListener('animationend', () => h.remove()); G.append(h); setTimeout(() => h.remove(), 2000); };
    const face = (c, x) => (x > c.x) === (c.dir > 0) ? 41 : 43;                                  /* the drawing that looks toward x */
    const home = {
      bed: c => c.i === 0 && Math.abs(c.x - BED) > cw * .4 && open(BED, c) && Math.random() < .7 ? [go(BED)] : [],
      wander(c) {                                                                                  /* walks somewhere, sometimes stops on the way */
        const to = spot(c); if (to == null) return null; const p = [], v = any([11.5, 13.5, 13.5, 18]), half = c.x + (to - c.x) * R(.35, .65);
        if (Math.abs(to - c.x) > cw * 1.6 && !inKeep(half) && Math.random() < .6) p.push(go(half, v), any([ACT.sniff, ACT.stand])()); p.push(go(to, v)); if (Math.random() < .3) p.push(ACT.sniff()); return p;
      },
      zoom(c) { const a = spot(c, .4); if (a == null) return null; const p = [go(a, RUN), ACT.stand(R(.3, .7))]; if (Math.random() < .5) p.push(() => { const b = spot(c, .3); if (b != null) c.plan.unshift(go(b, RUN), ACT.stand(.5)); }); p.push(ACT.look()); return p; },
      greet(c) {                                                                                   /* visits another cat, nose to nose */
        if (busy) return null; const b = any(cats.filter(o => o !== c && o.a && !o.a.zz)); if (!b) return null; const s = any([[1, -1], [-1, 1]]).find(s => open(b.x + s * cw * .7, c, 0) && cats.every(o => o === c || o === b || Math.abs(at(o) - b.x - s * cw * .7) > cw * .6)); if (!s) return null;
        busy = c; c.from = c.x; b.hold = true; b.plan = b.plan.filter(s => typeof s !== 'function' && s.go == null); const done = () => { b.hold = false; busy = c.from = null; if (!open(c.x, c, near * .8)) { const x = spot(c, 0); if (x != null) c.plan.unshift(go(x)); } };
        return [go(b.x + s * cw * .7, any([13.5, 18]), b.y), () => {
          c.dir = -s; if (b.a?.zz) { c.plan = [ACT.stand(.8), ACT.loaf(R(5, 8)), done]; return; }     /* asleep already: lie down next to her */
          now(b, [{ len: R(2, 2.6), f: () => face(b, c.x) }]); const m = (c.x + b.x) / 2 + cw / 2, end = R(0, 1); setTimeout(() => G.isConnected && love(m, b.y + 27 * k), 500);
          if (end < .4) { const to = spot(b, .3); if (to != null) { b.plan.push(go(to, RUN), ACT.stand(.5), ACT.look()); c.plan = [ACT.stand(2.5), () => { const n = [to - s * cw * .9, to + s * cw * .9].find(x => open(x, c)) ?? spot(c, .2) ?? c.from; c.plan = [go(n, RUN * .93), ACT.stand(.6), ACT.sit(), done]; }]; return; } } /* off they run, one after the other */
          b.plan.push(end < .7 ? ACT.wash() : ACT.loaf()); c.plan = [ACT.stand(1.8), end < .7 ? ACT.sit(R(2, 4)) : ACT.loaf(R(4, 7)), done, ...(Math.random() < .5 ? [ACT.wash()] : [])];
        }];
      },
      play(c, hits = N(2, 4)) {                                                                    /* creeps up on the toy, wiggles, bats it across the floor and runs after it */
        if (busy) return null; busy = c; c.from = c.x; let d = Math.sign(toy.x - c.x - cw / 2) || 1; const reach = d => toy.x - (d > 0 ? TIP[c.i] + 3 : 53 - TIP[c.i]) * k, fits = x => x >= X0 * .3 && x <= W + cw * .2, room = d => d > 0 ? W + cw - toy.x : toy.x - X0; if (!fits(reach(d) - d * 24 * k)) d = -d;
        const hit = n => () => { if (!n) { const back = c.from; busy = c.from = null; const to = open(c.x, c) ? null : spot(c, 0) ?? back; c.plan = [...(to == null ? [] : [go(to, 18)]), any([ACT.sit, ACT.loaf, ACT.wash])()]; return; } if (room(d) < 64 * k) d = -d; c.plan = [{ get go() { return lim(reach(d), 0, W + cw * .2); }, v: RUN * k, y: 4 }, () => { c.dir = d; c.plan = [ACT.bat(), hit(n - 1)]; setTimeout(() => { toy.v = d * R(58, 104) * k; }, 130); }]; };
        return [go(lim(reach(d) - d * 24 * k, X0 * .3, W + cw * .2), 13.5, 4), () => { c.dir = d; }, ACT.crouch(), hit(hits)];
      }
    };
    const LANE = small ? [4, 12, 3] : [6, 22, 10], FIRST = [['stretch', 'loaf', 'yawn'], ['roll', 'wash', 'look'], ['wave']], cats = els.map((el, i) => make(el, i, { home, x: lim([BED, P2, P3][i], X0, W), y: LANE[i], ty: LANE[i], dir: i === 2 ? -1 : 1 })); cats.forEach(c => c.all = cats);
    cats.forEach(c => { const k = any(FIRST[c.i]); c.past = [k]; begin(c, ACT[k]()); c.plan = [ACT.sit(R(1, 4))]; });
    for (let n = 0, best = -1; n < 40; n++) { const x = R(X0, W), far = inKeep(x) ? 0 : Math.min(cw, ...cats.map(c => Math.abs(c.x - x))); if (far > best) { best = far; toy.x = x + cw / 2; } }
    const place = c => { c.el.style.zIndex = 30 - Math.round(c.y); c.el.style.setProperty('--d', c.dir); c.el.style.transform = `translate3d(${c.x.toFixed(1)}px,${-c.y.toFixed(1)}px,0) scaleX(${c.dir})`; };
    const roll = dt => { if (toy.v) { toy.x += toy.v * dt; toy.q += toy.v * dt / (7 * k); toy.v *= Math.exp(-1.35 * dt); if (Math.abs(toy.v) < 5 * k) toy.v = 0; if (toy.x < 7 * k || toy.x > W + cw - 7 * k) { toy.x = lim(toy.x, 7 * k, W + cw - 7 * k); toy.v *= -.6; } } const f = ((Math.floor(toy.q) % 4) + 4) % 4; if (f !== toy.f) { toy.f = f; toy.el.style.setProperty('--f', f); } toy.el.style.transform = `translate3d(${(toy.x - 6 * k).toFixed(1)}px,${-toy.y}px,0)`; };

    cats.forEach(c => c.el.addEventListener('click', () => {                                     /* a pet: a heart, then each cat's own answer. Twice in a row and it runs off */
      love(c.x + cw / 2, c.y + 28 * k); if (still.matches) { show(c, 38); setTimeout(() => show(c, 14), 1400); return; } if (busy === c || c.hold) return;
      const t = performance.now(), again = t - (c.pet || -1e4) < 2600; c.pet = t; const to = again ? spot(c, .3) : null;
      now(c, to != null ? [go(to, RUN), ACT.stand(.5), ACT.look()] : c.a?.zz ? [ACT.yawn(), ACT.stretch(), ACT.sit()] : [[ACT.knead, ACT.roll, ACT.wave][c.i](), ACT.sit()]);
    }));
    toy.el.addEventListener('click', () => { if (still.matches) return; const c = busy ? null : [2, 1, 0].map(i => cats[i]).find(c => !c.a?.zz && !c.hold); toy.v = (toy.x < GW / 2 ? 1 : -1) * R(70, 110) * k; if (c) { const p = home.play(c); if (p) { c.past.unshift('play'); now(c, p); } } });
    addEventListener('resize', function fit() { if (!G.isConnected) return removeEventListener('resize', fit); W = Math.max(X0, G.clientWidth - cw); });

    const tick = t => {
      if (!G.isConnected) return; requestAnimationFrame(tick); const dt = lim((t - last) / 1000, 0, .05); last = t; roll(dt);
      for (const c of cats) {
        if (c.a) { rest(c, dt); if (c.a) { let f = c.a.f(c.t); if (Math.abs(toy.v) > 12 * k && busy !== c && f >= 14 && f < 21) f = face(c, toy.x - cw / 2); show(c, f); } }   /* a sitting cat follows the toy with its eyes */
        else {
          const g = c.go, to = g.go, d = to - c.x, s = g.v * dt, y = g.y ?? LANE[c.i]; if (Math.abs(d) > .5) c.dir = Math.sign(d); c.y += lim(y - c.y, -dt * 14, dt * 14); const fast = g.v > 40 * k; c.ph += dt * (fast ? 14 : g.v / k * .6); show(c, fast ? 8 + (c.ph | 0) % 6 : (c.ph | 0) % 8);
          if (Math.abs(d) <= s) { c.x = to; next(c); } else c.x += c.dir * s;
        }
        c.x = lim(c.x, 0, W + cw * .2); place(c);
      }
    };
    cats.forEach(place); roll(0); if (still.matches) { cats.forEach((c, i) => show(c, [51, 14, 38][i])); return; } requestAnimationFrame(tick); return { cats, toy };
  }

  /* ---------- at the foot of the pages they stay where they are ---------- */
  function stay(els) {
    const cats = els.map((el, i) => make(el, i, {})), FIRST = ['nap', 'roll', 'wave']; cats.forEach(c => { c.all = cats; c.past = [FIRST[c.i]]; });
    if (still.matches) { cats.forEach((c, i) => { show(c, [21, 51, 38][i]); }); return; }
    cats.forEach(c => { if (c.i) begin(c, ACT[FIRST[c.i]]()); else { c.plan = [ACT.yawn(), ACT.stretch()]; begin(c, ACT.sleep(R(6, 10))); } }); let last = performance.now();
    setInterval(() => { const t = performance.now(), dt = Math.min(.3, (t - last) / 1000); last = t; if (document.hidden || !els[0].offsetParent) return; for (const c of cats) { rest(c, dt); show(c, c.a.f(c.t)); } }, 100);
  }
  return { roam, stay, ACT, make, next, rest, begin, R, any };
})();
