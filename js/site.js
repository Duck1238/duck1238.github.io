{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], img = n => `img/${n}.webp`, still = matchMedia('(prefers-reduced-motion: reduce)');
const byId = id => PROJECTS.find(p => p.id === id), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- the room: labels, dock and project card ---------- */
const TYPE = { open: ['Open source', 'Open source, outside my main job'], job: ['Main job', 'Part of my main job'], client: ['Client work', 'Client work'], concept: ['Concept', 'Concept project'] };
const EXTRA = { about: { name: 'About Gloria', kind: 'Painter, gamer, cat person' }, phone: { name: 'Say hello', kind: 'Message me on LinkedIn' } };
const world = $('#world'), card = $('#card'), dock = $('#dock');
const what = k => { const p = byId(k); return p ? { name: p.short || p.name, kind: p.kind } : EXTRA[k]; };
Room.label = k => `${what(k).name}<small>${what(k).kind}</small>`;
dock.innerHTML = PROJECTS.map(p => p.id).map(k => `<button type="button" class="slot" data-slot="${k}"><canvas width="120" height="92" aria-hidden="true"></canvas><span>${k === 'thumb-coast-customs' ? 'Thumb Coast' : what(k).name}</span></button>`).join('');
let openKey = null, opener = null;
function cardHTML(k) {
  const p = byId(k), x = `<button type="button" class="x" aria-label="Close">x</button>`;
  const arrow = (n, t) => `<button type="button" class="step" data-step="${n}" aria-label="${t}"><svg viewBox="0 0 7 7" width="21" height="21" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="${n > 0 ? 'M2 0h1v1h1v1h1v1h1v1H5v1H4v1H3v1H2z' : 'M5 0H4v1H3v1H2v1H1v1h1v1h1v1h1v1h1z'}"/></svg></button>`;
  if (p) return `${x}<a class="cv" href="#${p.id}" tabindex="-1" aria-hidden="true"><img src="${img('cover-' + p.id)}" width="1240" height="800" alt=""></a><div class="in">${p.type ? `<p class="ty ${p.type}">${TYPE[p.type][0]}</p>` : ''}<h2 tabindex="-1">${p.name}</h2><p>${p.line}</p><p class="k">${p.facts.Role}, ${p.facts.Timeline}</p><p class="acts"><a class="btn" href="#${p.id}">Open case study</a><span class="steps">${arrow(-1, 'Previous project')}${arrow(1, 'Next project')}</span></p></div>`;
  if (k === 'about') return `${x}<img src="${img('garden')}" width="1186" height="518" alt="Potted plants along a sunny patio railing"><div class="in"><h2 tabindex="-1">About me</h2><p>I paint, garden on the patio, make keycaps and live with three cats. You can pet them.</p><p class="acts"><a class="btn" href="#about">Read about me</a></p></div>`;
  return `${x}<div class="in"><h2 tabindex="-1">Say hello</h2><p>LinkedIn is the easiest way to reach me.</p><p class="acts"><a class="btn" href="https://www.linkedin.com/in/ggbaesy/">Message me on LinkedIn</a></p></div>`;
}
function pick(k, from) {
  if (k === openKey) k = null;
  openKey = k; world.classList.toggle('busy', !!k); card.hidden = !k; if (k) card.innerHTML = cardHTML(k); Room.open(k);
  $$('.slot').forEach(s => { const on = s.dataset.slot === k; s.classList.toggle('on', on); s.setAttribute('aria-expanded', on); if (on) dock.scrollTo?.({ left: s.offsetLeft - dock.clientWidth / 2 + 42, behavior: 'smooth' }); });
  if (k) { card.scrollTop = 0; if (from) { opener = from; card.querySelector('h2').focus({ preventScroll: true }); } } else if (opener) { opener.focus({ preventScroll: true }); opener = null; }
}
function step(d, focus) { const i = PROJECTS.findIndex(p => p.id === openKey), n = PROJECTS.length; pick(PROJECTS[((i < 0 ? (d > 0 ? -1 : 0) : i) + d + n) % n].id); if (focus) card.querySelector(`[data-step="${d}"]`).focus({ preventScroll: true }); }
Room.onPick = k => pick(k); Room.onHot = k => $$('.slot').forEach(s => s.classList.toggle('on', s.dataset.slot === (k || openKey)));
Room.ready.then(() => $$('.slot').forEach(s => Room.thumb(s.dataset.slot, s.querySelector('canvas'))));
dock.addEventListener('click', e => { const s = e.target.closest('.slot'); if (s) pick(s.dataset.slot, s); });
dock.addEventListener('pointerover', e => { const s = e.target.closest('.slot'); if (s && e.pointerType === 'mouse') Room.hot(s.dataset.slot); });
dock.addEventListener('pointerleave', () => Room.hot(null));
card.addEventListener('click', e => { if (e.target.closest('.x')) pick(null); const b = e.target.closest('[data-step]'); if (b) step(+b.dataset.step, true); });
addEventListener('keydown', e => { if (!openKey) return; if (e.key === 'Escape') pick(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

const voice = ps => ps.map(([k, a, b]) => `<div><dt>${k}</dt><dd><s>${a}</s></dd><dd class="now">“${b}”</dd></div>`).join('');

/* ---------- case study ---------- */
const sec = (label, h, body, p) => `<section class="sec" id="s-${label.toLowerCase().replace(/\W/g, '')}"><p class="lab">${label}</p><div><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}${body}</div></section>`;
const list = a => `<ul class="plain">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const six = (a, c = '') => `<div class="six ${c}">${a.map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>`;
const cell = v => v === 1 ? '<i class="y" role="img" aria-label="Yes"></i>' : v === 0 ? '<span class="n" role="img" aria-label="No">–</span>'
  : v.bar ? `<span class="lv" aria-hidden="true">${[1, 2, 3].map(n => `<i class="${n <= v.bar ? 'on' : ''}"></i>`).join('')}</span>${v.t}` : v;
const table = t => `<div class="scroll"><table class="${t.marks ? 'marks' : 'stack'}"><thead><tr>${t.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr class="${r[0] === t.own ? 'own' : ''}"><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const shot = s => `<figure class="${s.w}${s.paper ? ' paper' : ''}"><button type="button" data-zoom="${s.src}" aria-label="Enlarge ${s.t}"><img src="${img(s.src)}" alt="${s.alt}" loading="lazy"></button><figcaption><b>${s.t}</b>${s.d}</figcaption></figure>`;
function research(r) {
  let b = '';
  if (r.quotes) b += `<div class="quotes">${r.quotes.map(q => `<blockquote>“${q}”</blockquote>`).join('')}</div>`;
  if (r.table) b += table(r.table);
  if (r.stats) b += `<div class="stats">${r.stats.map(([h, rows]) => `<div><h3>${h}</h3>${rows.map(([n, v, t, s, u]) => `<div class="st"><b>${n}</b><p>${t}<br><small>${u ? `<a href="${u}">${s}</a>` : s}</small></p>${v ? `<div class="meter"><i style="width:${v}%"></i></div>` : ''}</div>`).join('')}</div>`).join('')}</div>`;
  if (r.person) { const q = r.person, col = ([h, a]) => `<div><h3>${h}</h3>${list(a)}</div>`; b += `<h3 style="margin-top:48px">${q.h}</h3><p>${q.p}</p><div class="fc">${col(q.a)}${col(q.b)}</div>`; }
  if (r.link) b += `<p class="after"><a class="go" href="${r.link}">Open the full research data</a></p>`;
  if (r.note) b += `<p class="after" style="color:var(--ink2)">${r.note}</p>`;
  return b;
}
function testing(t) {
  if (t.pairs) return `<div class="pairs"><div class="h"><span>What testing showed</span><span>What I changed</span></div>${t.pairs.map(([a, b]) => `<div><span>${a}</span><span>${b}</span></div>`).join('')}</div>`;
  return `<div class="fc"><div><h3>What testing showed</h3>${list(t.found)}</div><div><h3>What I changed</h3>${list(t.changed.map(([a, b]) => `<b>${a}</b>${b}`))}</div></div>`;
}
const jump = (parts, cat) => `<nav class="jump" aria-label="Sections"><div class="jl">${parts.map(k => `<button type="button" data-to="s-${k.toLowerCase().replace(/\W/g, '')}">${k}</button>`).join('')}<i></i></div><div class="track" aria-hidden="true"><i class="cs" data-row="${cat}"></i></div></nav>`;
function casePage(p) {
  const bg = p.background, i = bg.img, idx = PROJECTS.indexOf(p), n = PROJECTS[(idx + 1) % PROJECTS.length];
  const art = !i ? '' : i.pixel ? `<div class="dino" role="img" aria-label="${i.alt}"><i></i><img src="${img('dino')}" width="376" height="326" alt=""></div>` : i.line ? `<div class="lineart" role="img" aria-label="${i.alt}"></div>` : `<img src="${img(i.src)}" alt="${i.alt}">`;
  const text = `<div>${bg.p.map(x => `<p>${x}</p>`).join('')}</div>`;
  const parts = [['Background', sec('Background', bg.h, art ? `<div class="two">${text}${art}</div>` : text)],
    ['Role', sec('Role', p.role.h, list(p.role.list))],
    ['Research', sec('Research', p.research.h, research(p.research), p.research.p)]];
  if (p.insight) parts.push(['', `<p class="big">${p.insight}</p>`]);
  if (p.decisions) parts.push(['Decisions', sec('Decisions', p.decisions.h, six(p.decisions.items), p.decisions.p)]);
  if (p.voice) parts.push(['Voice', sec('Voice', p.voice.h, `<dl class="vo">${voice(p.voice.pairs)}</dl>`, p.voice.p)]);
  if (p.testing) parts.push(['Testing', sec('Testing', p.testing.h, testing(p.testing))]);
  parts.push(['Screens', sec('Screens', p.screens.h, `<div class="shots">${p.screens.items.map(shot).join('')}</div>`)]);
  return `<article>
  <header class="head"><div class="head-l"><a class="back" href="#work">Back to the room</a><h1 tabindex="-1">${p.name}</h1><p class="lede">${p.line}</p>
    <dl class="facts">${Object.entries(p.type ? { Project: p.project || TYPE[p.type][1], ...p.facts } : p.facts).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    ${p.links.length ? `<p class="links">${p.links.map(([t, u], j) => `<a class="${j || /Watch/.test(t) ? 'go' : 'btn'}" href="${u}">${t}</a>`).join('')}</p>` : ''}</div>
  <div class="field ${p.hero.cover ? 'cover' : 'shot'}" style="--plate:${p.plate}"><img src="${img(p.hero.cover ? 'cover-' + p.id : p.hero.src)}" alt="${p.hero.alt}"></div></header>
  <div class="glance"><div><h2>The problem</h2><p>${p.glance[0]}</p></div><div><h2>What I did</h2><p>${p.glance[1]}</p></div><div><h2>What changed</h2><p>${p.glance[2]}</p></div></div>
  ${jump(parts.map(x => x[0]).filter(Boolean), idx % 3)}
  ${parts.map(x => x[1]).join('')}
  </article><a class="next" href="#${n.id}"><div><small>Next project</small><h2>${n.name}</h2><p>${n.line}</p></div><img src="${img('cover-' + n.id)}" alt="" loading="lazy" style="object-position:${n.focus} 40%"></a>`;
}

/* ---------- about ---------- */
const PATH = [
  ['2022 to now', 'UX/UI Designer', 'Main job, at a global automotive supplier', ['fleet']],
  ['2021 to now', 'Product Designer', 'Open-source projects, outside my main job', ['receipt-wrangler', 'vaultea', 'retrospect', 'nfc-linkerage']],
  ['2019 to 2025', 'Product Designer', 'AI tools', ['ai-documents', 'recipeat']],
  ['2025', 'Product Designer', 'Client work', ['thumb-coast-customs']],
  ['2017 to 2019', 'Graphic Designer', 'Agency and freelance, including PD Insurance', []]];
const hang = (c, n, alt, t) => `<figure class="${c}"><button type="button" class="fr" data-zoom="${n}" aria-label="Enlarge: ${t}"><img src="${img(n)}" alt="${alt}"></button><figcaption>${t}</figcaption></figure>`;
const aboutPage = () => `<article class="ab">
<section class="meet" aria-labelledby="who">
  <div class="win mw"><h1 id="who" tabindex="-1">A bit about me</h1>
    <p>I’m Gloria, a UX/UI and product designer in Michigan.</p>
    <p>I used to do graphic design and game concept art. Now I work on enterprise software and mobile apps, and I still paint.</p>
    <p>I live with three cats, play games, and grow vegetables on my patio every summer. I also like to sing.</p>
    <p>Lately I’ve been designing useful things to 3D print and making a game called Pixel Diary.</p>
    <p class="acts"><a class="btn" href="https://www.linkedin.com/in/ggbaesy/">Message me on LinkedIn</a></p></div>
  <button type="button" class="ava" aria-label="Wave to pixel Gloria"><canvas width="27" height="55"></canvas></button>
  <div class="hung">
    ${hang('p1', 'pixel-diary', 'Pixel Diary with its diary open: a plan for today, a short written page and a checklist, with the pixel house behind it', 'Pixel Diary, a game I’m making')}
    ${hang('p7', 'me', 'Gloria in sunglasses and a pineapple shirt, making a peace sign', 'Me')}
    ${hang('p2', 'keycap', 'Handmade keycap with a pink flamingo floating on blue resin', 'A keycap I made')}
    ${hang('p3', '3d-models', 'Three 3D models: a phone holder clamped to a pole, a photo box with a pink lid, and four stacked Polaroid boxes locked together with a flower key', '3D modeling/printing')}
    ${hang('p4', 'garden', 'Potted plants along a sunny patio railing', 'The patio in summer')}
    ${hang('p6', 'ribs', 'Ribs cooking on a grill', 'Dinner on the grill')}
    <figure class="p5"><div class="fr cats"><img src="${img('cat-orange')}" width="465" height="780" alt="Orange tabby lying down"><img src="${img('cat-gray')}" width="629" height="579" alt="Gray tabby rolling on its back"><img src="${img('cat-brown')}" width="394" height="421" alt="Brown tabby with front paws stretched out"></div><figcaption>Rolly, Polly and Olly</figcaption></figure>
  </div>
  <img class="pl hp" src="${img('plant-hangplant')}" width="96" height="165" alt="">
  <div class="ground" aria-hidden="true"><i class="cs"></i><i class="cs"></i><i class="cs"></i><img class="pl g1" src="${img('plant-zz')}" width="72" height="150" alt=""><img class="pl g2" src="${img('plant-talavera')}" width="102" height="162" alt=""><img class="pl g3" src="${img('plant-snake')}" width="72" height="171" alt=""><img class="pl g4" src="${img('plant-peacelily')}" width="84" height="132" alt=""><img class="pl g5" src="${img('plant-monstera')}" width="123" height="177" alt=""></div>
</section>
<section class="ab-s"><h2>Where I’ve worked</h2><ol class="path">${PATH.map(([y, t, o, ps]) => `<li><p class="yr">${y}</p><h3>${t}<span>${o}</span></h3><div class="made">${ps.map(k => `<a href="#${k}"><canvas width="120" height="92" data-thumb="${k}" aria-hidden="true"></canvas><span>${byId(k).short || byId(k).name}</span></a>`).join('')}</div></li>`).join('')}<li class="kit"><p class="yr">Tools</p><p>Figma, Framer, Photoshop, Illustrator, Miro, FigJam, Lovable, Bolt, Claude and GPT</p></li></ol></section>
<section class="bye"><h2>Say hi</h2><p>LinkedIn is the easiest way to reach me.</p><p class="acts"><a class="btn" href="https://www.linkedin.com/in/ggbaesy/">Message me on LinkedIn</a><a class="go" href="#work">See my projects</a></p></section>
</article>`;
/* pixel Gloria waves when you arrive, point at her or tap her */
function waver(b) {
  const g = b.querySelector('canvas').getContext('2d'); let until = 0, run = 0, shown = null;
  const pose = f => { if (f !== shown) { shown = f; g.clearRect(0, 0, 27, 55); Room.sprite(g, f); } };
  const step = t => { const on = t < until; pose(on ? ROOM.me.wave0[(t / 190 | 0) % 2] : ROOM.me.stand0[0]); run = on ? requestAnimationFrame(step) : 0; };
  const hi = ms => { if (still.matches) return pose(ROOM.me.stand0[0]); until = performance.now() + ms; if (!run) run = requestAnimationFrame(step); };
  pose(ROOM.me.stand0[0]); b.addEventListener('click', () => hi(2400)); b.addEventListener('pointerenter', () => hi(1500));
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { hi(2600); o.disconnect(); } }, { threshold: .6 }).observe(b);
}
Room.ready.then(() => waver($('.close .ava')));
/* each cat has its own habits: Rolly stretches and naps, Polly flops onto her back, Olly races around and waves */
const blink = t => (t / 170 | 0) % 20 === 0 ? 7 : 6;
const ACT = { sleep: t => 8 + (t / 900 & 1), stretch: t => 10 + (t / 700 & 1), roll: t => t % 2800 < 1900 ? 12 + (t / 260 & 1) : 12, wave: t => t % 3000 < 1700 ? 14 + (t / 230 & 1) : blink(t) };
const HABIT = [{ acts: ['stretch', 'sleep'], pace: 40, rest: 6 }, { acts: ['roll'], pace: 32, rest: 9 }, { acts: ['wave'], pace: 190, rest: 3.4, runs: 1 }];
/* the cats wander along the floor */
function meet() {
  const m = page.querySelector('.meet'); if (!m) return;
  Room.ready.then(() => {
    m.classList.toggle('night', world.classList.contains('night')); page.querySelectorAll('[data-thumb]').forEach(c => Room.thumb(c.dataset.thumb, c));
    waver(m.querySelector('.ava')); const G = m.querySelector('.ground'); let last = performance.now();
    const cats = [...G.querySelectorAll('.cs')].map((el, i) => ({ el, i, h: HABIT[i], x: (G.clientWidth < 700 ? [.22, .5, .75] : [.05, .47, .87])[i] * G.clientWidth, y: [6, 26, 12][i], to: 0, dir: i === 2 ? -1 : 1, rest: [5, 7, 2.6][i], act: HABIT[i].acts[0], n: 0, t: 0, run: 0, hop: 0 }));
    cats.forEach(c => { c.el.style.zIndex = 30 - c.y; });
    cats.forEach(c => c.el.addEventListener('click', () => { c.hop = 1; c.run = 1; c.rest = 0; }));
    const tick = t => {
      if (!m.isConnected) return; if (!still.matches) requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000), cw = G.children[0].offsetWidth, W = G.clientWidth - cw; last = t;
      for (const c of cats) {
        c.t += dt; c.hop = Math.max(0, c.hop - dt * 2.4); let f;
        if (c.rest > 0 || still.matches) { c.rest -= dt; f = ACT[c.act](t); if (c.rest <= 0) { for (let k = 0; k < 20; k++) { c.to = Math.random() * W; if (Math.abs(c.to - c.x) > W * .15 && cats.every(o => o === c || Math.abs((o.rest > 0 ? o.x : o.to) - c.to) > cw * .8)) break; } c.run = c.run || c.h.runs || 0; } }
        else { const d = c.to - c.x, v = c.run ? 210 : c.h.pace; c.dir = Math.sign(d) || 1; if (c.h.runs && !c.hop && Math.random() < dt * 1.6) c.hop = 1; if (Math.abs(d) <= v * dt) { c.x = c.to; c.rest = c.h.rest * (.7 + Math.random() * .6); c.act = c.h.acts[++c.n % c.h.acts.length]; c.run = 0; } else c.x += c.dir * v * dt; f = c.run ? 4 + (c.t * 13 | 0) % 2 : (c.t * 8 | 0) % 4; }
        c.x = clamp(c.x, 0, W); face(c.el, c.i, f); c.el.style.transform = `translate3d(${c.x.toFixed(1)}px,${(-c.y - Math.sin(c.hop * Math.PI) * 26).toFixed(1)}px,0) scaleX(${c.dir})`;
      }
    };
    requestAnimationFrame(tick);
  });
}
/* photos dissolve into pixels on hover */
const dots = i => i && (i.complete && i.naturalWidth ? pixelate(i) : i.addEventListener('load', () => pixelate(i), { once: true }));
function pixelate(im) {
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, g = c.getContext('2d'), s = document.createElement('canvas'), sg = s.getContext('2d'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', im.alt);
  let v = 0, to = 0, run = 0, old = -1; const draw = () => { v += (to - v) * .13; if (Math.abs(to - v) < .01) v = to; const b = Math.max(1, Math.round(1 + v * 15)); if (b !== old) { old = b; g.clearRect(0, 0, w, h); if (b < 2) g.drawImage(im, 0, 0); else { const a = s.width = Math.ceil(w / b), d = s.height = Math.ceil(h / b); sg.drawImage(im, 0, 0, a, d); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, a * b, d * b); } } run = v === to ? 0 : requestAnimationFrame(draw); };
  g.drawImage(im, 0, 0); const go = t => { to = t; if (!run) run = requestAnimationFrame(draw); }; c.addEventListener('pointerenter', () => go(1)); c.addEventListener('pointerleave', () => go(0)); c.addEventListener('click', () => go(to ? 0 : 1)); im.replaceWith(c);
}

/* ---------- section bar: the cat walks as you read ---------- */
const home = $('#home'), page = $('#page');
let now = null, homeY = 0, bar = null, walk = 0;
const face = (el, row, f) => { el.style.setProperty('--f', f); el.style.setProperty('--r', row); };
const naps = $$('.nap .cs'), idle = () => naps.forEach((c, i) => face(c, i, ACT[['sleep', 'roll', 'wave'][i]](still.matches ? 0 : performance.now())));
idle(); setInterval(() => { if (!still.matches && !document.hidden) idle(); }, 115);
function setBar() {
  const j = page.querySelector('.jump'); if (!j) { bar = null; return; }
  const c = j.querySelector('.cs'); bar = { j, c, row: +c.dataset.row, track: j.querySelector('.track'), ind: j.querySelector('.jl i'), btns: [...j.querySelectorAll('button')], x: 0, dir: 1, t: 0, rest: 1, act: -1 };
  bar.secs = bar.btns.map(b => document.getElementById(b.dataset.to)); if (!walk) walk = requestAnimationFrame(runBar);
}
let bl = 0;
function runBar(t) {
  if (!bar) { walk = 0; return; } walk = requestAnimationFrame(runBar); const dt = Math.min(.05, (t - bl) / 1000); bl = t;
  let a = 0; bar.secs.forEach((s, i) => { if (s.getBoundingClientRect().top < 220) a = i; });
  if (a !== bar.act) { bar.act = a; bar.btns.forEach((b, i) => i === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const b = bar.btns[a]; bar.ind.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth / 100})`; const L = b.parentNode; if (L.scrollWidth > L.clientWidth) L.scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' }); }
  const pv = bar.j.previousElementSibling, top = pv.offsetTop + pv.offsetHeight, end = document.documentElement.scrollHeight - innerHeight - 200, pr = clamp((scrollY - top + 64) / Math.max(1, end - top), 0, 1), to = pr * (bar.track.clientWidth - 74), d = to - bar.x; bar.x += d * (1 - Math.pow(.004, dt));
  const v = Math.abs(d); if (v > 1.5) { bar.dir = Math.sign(d); bar.rest = 0; bar.t += dt * (v > 90 ? 13 : 8); } else bar.rest += dt;
  const f = v > 90 ? 4 + (bar.t | 0) % 2 : v > 1.5 ? (bar.t | 0) % 4 : pr > .985 ? (t / 900 & 1 ? 8 : 9) : bar.rest < .3 ? 1 : (t / 160 | 0) % 22 === 0 ? 7 : 6;
  face(bar.c, bar.row, f); bar.c.style.transform = `translate3d(${bar.x.toFixed(1)}px,0,0) scaleX(${bar.dir})`;
  const di = page.querySelector('.dino i'); if (di) { const r = di.parentNode.getBoundingClientRect(); di.style.height = Math.round(clamp((innerHeight * .8 - r.top) / 5, 6, 88) / 4) * 4 + 24 + 'px'; }
}

/* ---------- pixel dissolve between pages ---------- */
const wc = $('#wipe'), wx = wc.getContext('2d');
function dissolve(swap) {
  if (still.matches) return swap();
  const W = wc.width = innerWidth, H = wc.height = innerHeight, s = Math.max(36, Math.round(W / 26)), cols = Math.ceil(W / s), rows = Math.ceil(H / s), cells = [], C = ['#1d2445', '#1d2445', '#1d2445', '#262e58', '#262e58', '#f6cfcf', '#e8775f'];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push([x, y, (x / cols * .5 + y / rows * .3 + Math.random() * .2), C[Math.random() * C.length | 0]]);
  wc.style.display = 'block'; const t0 = performance.now(), A = 300, B = 380; let did = false; const ease = t => 1 - (1 - t) ** 3;
  const draw = t => { t = performance.now() - t0; wx.clearRect(0, 0, W, H); const out = t > A + 40; if (out && !did) { did = true; swap(); }
    for (const [x, y, d, c] of cells) { let k = out ? 1 - ease(clamp(((t - A - 40) / B - d * .55) / .45, 0, 1)) : ease(clamp((t / A - d * .55) / .45, 0, 1)); if (k <= 0) continue; const q = Math.ceil(s * k), o = (s - q) / 2; wx.fillStyle = c; wx.fillRect(x * s + o, y * s + o, q + 1, q + 1); }
    if (t < A + B + 60) requestAnimationFrame(draw); else wc.style.display = 'none'; };
  requestAnimationFrame(draw);
}

/* ---------- routing: #project-id, #about, anything else is home ---------- */
function show(id) {
  const p = byId(id), isHome = !p && id !== 'about'; if (!home.hidden) homeY = scrollY; if (openKey) pick(null);
  home.hidden = !isHome; page.hidden = isHome; page.innerHTML = p ? casePage(p) : id === 'about' ? aboutPage() : '';
  document.title = p ? `${p.name}, a case study by Gloria Goh` : id === 'about' ? 'About Gloria Goh, UX/UI and product designer' : 'Gloria Goh, UX/UI and product designer';
  $$('[data-nav]').forEach(a => a.dataset.nav === (id === 'about' ? 'about' : 'work') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, isHome ? homeY : 0); if (isHome) Room.layout(); setBar();
  page.querySelectorAll('.cats img').forEach(dots); meet();
}
function route() {
  const id = location.hash.slice(1), first = now === null; if (id === now) return; const key = i => byId(i) || i === 'about' ? i : 'work'; const same = !first && key(id) === key(now); now = id; if (same) return;
  if (first) return show(id); dissolve(() => { show(now); (page.querySelector('h1') || $('#main')).focus({ preventScroll: true }); });
}
addEventListener('hashchange', route); route();
$$('a[href="#work"]').forEach(a => a.addEventListener('click', () => { if (!home.hidden) scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); }));

$('#skip').addEventListener('click', e => { e.preventDefault(); (page.querySelector('h1') || $('#main')).focus(); });
page.addEventListener('click', e => {
  const j = e.target.closest('[data-to]'), z = e.target.closest('[data-zoom]');
  if (j) document.getElementById(j.dataset.to).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  if (z) { const d = $('#zoom'), i = d.querySelector('img'); i.src = img(z.dataset.zoom); i.alt = z.querySelector('img').alt; d.showModal(); }
});
$('#zoom').addEventListener('click', e => { if (e.target.id === 'zoom') e.target.close(); });
}
