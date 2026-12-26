{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], img = n => `img/${n}.webp`, still = matchMedia('(prefers-reduced-motion: reduce)');
const byId = id => PROJECTS.find(p => p.id === id), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- the room: labels, dock and project card ---------- */
/* the address is put together here, so simple spam collectors don't find it whole in the files */
const MAIL = ['ggbaesy', 'gmail.com'].join('@');
const mail = () => `<span class="mail"><a href="mailto:${MAIL}">${MAIL}</a><button type="button" data-copy aria-label="Copy email address">Copy</button></span>`;
document.querySelectorAll('[data-mail]').forEach(e => { e.outerHTML = mail(); });
const told = document.createElement('span'); told.className = 'vh'; told.setAttribute('role', 'status'); document.body.append(told);
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return; let ok = true;
  try { await navigator.clipboard.writeText(MAIL); } catch { const r = document.createRange(), sel = getSelection(); r.selectNodeContents(b.previousElementSibling); sel.removeAllRanges(); sel.addRange(r); try { ok = document.execCommand('copy'); } catch { ok = false; } if (ok) sel.removeAllRanges(); }
  b.textContent = ok ? 'Copied' : 'Selected'; told.textContent = ok ? 'Email address copied' : 'Email address selected'; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = 'Copy'; told.textContent = ''; }, 2200);
});
const TYPE = { open: ['Open source', 'Open source, outside my main job'], job: ['Main job', 'Part of my main job'], client: ['Client work', 'Client work'], concept: ['Concept', 'Concept project'], personal: ['Personal', 'Personal project'] };
const EXTRA = { about: { name: 'About Gloria', kind: 'Painter, gamer, cat person' }, play: { name: 'Play games', kind: 'I made these two' } };
/* the games in the game room. Each lives in its own folder and opens at #play-fishing or #play-zoomies */
const GAMES = {
  fishing: { name: 'Gone fishing', kind: 'Play the fishing game', line: 'Throw your line, watch the bobber and hold on to the fish.' },
  zoomies: { name: 'Zoomies Cup', kind: 'Play the cat kart race', line: 'Pick a cat, grab the treats and don’t eat too much grass.' }
};
const gameOf = id => id && id.startsWith('play-') && Object.hasOwn(GAMES, id.slice(5)) ? id.slice(5) : null;
const world = $('#world'), card = $('#card'), dock = $('#dock');
const what = k => { const p = byId(k); return p ? { name: p.short || p.name, kind: p.kind } : EXTRA[k] || GAMES[k]; };
Room.label = k => `${what(k).name}<small>${what(k).kind}</small>`;
dock.innerHTML = PROJECTS.map(p => p.id).map(k => `<button type="button" class="slot" data-slot="${k}"><canvas width="120" height="92" aria-hidden="true"></canvas><span>${k === 'thumb-coast-customs' ? 'Thumb Coast' : what(k).name}</span></button>`).join('');
let openKey = null, opener = null;
function cardHTML(k) {
  const p = byId(k), x = `<button type="button" class="x" aria-label="Close"><svg viewBox="0 0 5 5" width="15" height="15" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M0 0h1v1H0zM4 0h1v1H4zM1 1h1v1H1zM3 1h1v1H3zM2 2h1v1H2zM1 3h1v1H1zM3 3h1v1H3zM0 4h1v1H0zM4 4h1v1H4z"/></svg></button>`;
  const arrow = (n, t) => `<button type="button" class="step" data-step="${n}" aria-label="${t}"><svg viewBox="0 0 4 7" width="12" height="21" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="${n > 0 ? 'M0 0h1v1h1v1h1v1h1v1H3v1H2v1H1v1H0z' : 'M4 0H3v1H2v1H1v1H0v1h1v1h1v1h1v1h1z'}"/></svg></button>`;
  if (p) return `${x}<a class="cv" href="#${p.id}" tabindex="-1" aria-hidden="true"><img src="${img('covers/cover-' + p.id)}" width="1240" height="800" alt=""></a><div class="in">${p.type ? `<p class="ty ${p.type}">${TYPE[p.type][0]}</p>` : ''}<h2 tabindex="-1">${p.name}</h2><p>${p.line}</p><p class="k">${p.facts.Role}, ${p.facts.Timeline}</p><p class="acts"><a class="btn" href="#${p.id}">Open case study</a><span class="steps">${arrow(-1, 'Previous project')}${arrow(1, 'Next project')}</span></p></div>`;
  if (k === 'about') return `${x}<img src="${img('about-photos/garden')}" width="1186" height="518" alt="Potted plants along a sunny patio railing"><div class="in"><h2 tabindex="-1">About me</h2><p>I paint, garden on the patio, make keycaps and live with three cats. You can pet them.</p><p class="acts"><a class="btn" href="#about">Read about me</a></p></div>`;
  if (k === 'play') return `${x}<div class="in"><h2 tabindex="-1">Play a game</h2><p>I made two. My cats are in both of them.</p>${Object.entries(GAMES).map(([g, q]) => `<a class="gm" href="#play-${g}"><img src="${img('covers/play-' + g)}" width="480" height="270" alt=""><b>${q.name}</b><span>${q.line}</span></a>`).join('')}</div>`;
  return `${x}<div class="in"><h2 tabindex="-1">Say hello</h2><p>Message me on LinkedIn or send me an email.</p><p class="acts"><a class="btn" href="https://www.linkedin.com/in/ggbaesy/">Message me on LinkedIn</a>${mail()}</p></div>`;
}
/* a machine or its arrow: lean in, then the game opens */
let going = 0;
function toGame(k) { if (going) return; if (openKey) pick(null); Room.open(k); going = setTimeout(() => { going = 0; location.hash = 'play-' + k; }, still.matches ? 0 : 520); }
function pick(k, from) {
  if (GAMES[k]) return toGame(k);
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

/* ---------- case study ---------- */
const slug = t => t.toLowerCase().replace(/\W/g, '');
const sec = (label, h, p, body, c = '') => `<section class="sec ${c}" id="s-${slug(label)}"><div class="sh"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div><div class="sb">${body}</div></section>`;
const list = a => `<ul class="plain">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const cell = v => v.bar ? `<span class="lv" aria-hidden="true">${[1, 2, 3].map(n => `<i class="${n <= v.bar ? 'on' : ''}"></i>`).join('')}</span>${v.t}` : v;
const table = t => `<table class="stack"><thead><tr>${t.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const zoom = (s, more = '') => `<button type="button" data-zoom="${s.src}" aria-label="Enlarge: ${s.alt}"><img src="${img(s.src)}" alt="${s.alt}"${more}></button>`;
const shot = (s, i, a) => `<figure class="${s.w || (a.filter(x => !x.w).length === 1 ? 'full' : 'half')}${s.paper ? ' paper' : ''}"${s.ratio ? ` style="--fr-ar:${s.ratio}"` : ''}>${zoom(s, ' loading="lazy"')}<figcaption><b>${s.t}</b>${s.d}</figcaption></figure>`;
/* the main screen: numbered markers on the picture, the same numbers explained below */
const lead = l => `<div class="lead"><div class="pic"${l.ratio ? ` style="--ar:${l.ratio}"` : ''}>${zoom(l)}${l.pins.map((p, i) => `<i class="pin" style="left:${p[0]}%;top:${p[1]}%" aria-hidden="true">${i + 1}</i>`).join('')}</div>
  <ol class="keys" style="--n:${l.pins.length}">${l.pins.map((p, i) => `<li><i aria-hidden="true">${i + 1}</i><div><b>${p[2]}</b>${p[3]}</div></li>`).join('')}</ol></div>`;
function problem(q) {
  const i = q.img, art = !i ? '' : i.pixel ? `<div class="dino" role="img" aria-label="${i.alt}"><i></i><img src="${img('projects/receipt-wrangler/dino')}" width="376" height="326" alt=""></div>` : `<img src="${img(i.src)}" alt="${i.alt}" loading="lazy">`;
  const text = `<div class="tx">${q.p.map(x => `<p>${x}</p>`).join('')}${q.link ? `<p><a class="go" href="${q.link}">Open the research notes</a></p>` : ''}</div>`;
  return (art ? `<div class="two">${text}${art}</div>` : text)
    + (q.quotes ? `<div class="quotes${Array.isArray(q.quotes[0]) ? ' q3' : ''}">${q.quotes.map(x => Array.isArray(x) ? `<blockquote><b>${x[0]}</b><p>“${x[1]}”</p><footer>${x[2]}<br><a href="${x[4]}">${x[3]}</a></footer></blockquote>` : `<blockquote>“${x}”</blockquote>`).join('')}</div>` : '')
    + (q.stats ? `<div class="stats">${q.stats.map(([n, t, s, u]) => `<div><b>${n}</b><p>${t}<br><small><a href="${u}">${s}</a></small></p></div>`).join('')}</div>` : '')
    + (q.table ? table(q.table) : '') + (q.note ? `<p class="note">${q.note}</p>` : '')
    + (q.aims ? `<div class="aims"><h3>What I wanted to solve</h3>${q.aims.map(([t, d]) => `<div><h4>${t}</h4><p>${d}</p></div>`).join('')}</div>` : '')
    + (q.pairs ? pairs(q.pairs.rows, q.pairs.cols) : '');
}
const pairs = (rows, cols = ['What came up', 'What I did']) => `<div class="pairs"><div class="h" aria-hidden="true"><span>${cols[0]}</span><span>${cols[1]}</span></div>${rows.map(([a, b]) => `<div><p>${a}</p><p>${b}</p></div>`).join('')}</div>`;
const feats = a => `<div class="feats">${a.map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>`;
const voice = ps => `<dl class="vo">${ps.map(([k, a, b]) => `<div><dt>${k}</dt><dd><s>${a}</s></dd><dd class="now">“${b}”</dd></div>`).join('')}</dl>`;
/* who does what, in order */
const steps = (src, a) => `<ol class="how">${a.map(([who, t, d], i) => `<li><i class="ic" style="--i:${i};background-image:url(${img(src)})" aria-hidden="true"></i><span class="who ${slug(who)}">${who}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;
/* short clips from the game: pick an option, watch the character do it */
const player = q => `<div class="play"><h3 id="ph">${q.h}</h3><div class="opts" role="group" aria-labelledby="ph">${q.items.map(([id, t, d], i) => `<button type="button" data-clip="${id}" aria-pressed="${!i}"><b>${t}</b><span>${d}</span></button>`).join('')}</div><div class="scr"><video muted loop playsinline preload="none" width="1200" height="696" src="video/care-${q.items[0][0]}.mp4" poster="${img('projects/pixel-diary/care-' + q.items[0][0])}" aria-label="${q.items[0][3]}"></video><button type="button" class="pp">Play</button></div></div>`;
function playClips(q) {
  const el = page.querySelector('.play'); if (!el) return; const v = el.querySelector('video'), b = el.querySelector('.pp'); let on = !still.matches, seen = false;
  const go = () => { if (on && seen) v.play().catch(() => {}); else v.pause(); b.textContent = on ? 'Pause' : 'Play'; };
  el.addEventListener('click', e => { const o = e.target.closest('[data-clip]'); if (o) { const c = q.items.find(x => x[0] === o.dataset.clip); el.querySelectorAll('[data-clip]').forEach(x => x.setAttribute('aria-pressed', x === o)); v.poster = img('projects/pixel-diary/care-' + c[0]); v.src = `video/care-${c[0]}.mp4`; v.setAttribute('aria-label', c[3]); on = seen = true; go(); } else if (e.target.closest('.pp')) { on = !on; if (on) seen = true; go(); } });
  new IntersectionObserver(a => { seen = a[0].isIntersecting; go(); }, { threshold: .35 }).observe(v); go();
}
const jump = (parts, cat) => `<nav class="jump" aria-label="Sections"><div class="jl">${parts.map(k => `<button type="button" data-to="s-${slug(k)}">${k}</button>`).join('')}<i></i></div><div class="track" aria-hidden="true"><i class="cs" data-row="${cat}"></i></div></nav>`;
function casePage(p) {
  const idx = PROJECTS.indexOf(p), n = PROJECTS[(idx + 1) % PROJECTS.length], c = p.screens, items = c.items || [];
  const parts = [
    [c.label || 'Screens', sec(c.label || 'Screens', c.h, c.p, (c.lead ? lead(c.lead) : '') + (items.length ? `<div class="shots${c.side ? ` tall" style="--ar:${c.side}` : ''}">${items.map(shot).join('')}</div>` : ''), c.side ? '' : 'wide')],
    [p.problem.label || 'Problem', sec(p.problem.label || 'Problem', p.problem.h, '', problem(p.problem))],
    ['My part', sec('My part', 'My part', '', list(p.part))]];
  if (p.how) parts.unshift(['How it works', sec('How it works', p.how.h, p.how.p, steps(p.how.src, p.how.steps), 'wide')]);
  if (p.voice) parts.push(['Wording', sec('Wording', p.voice.h, p.voice.p, voice(p.voice.pairs))]);
  if (p.features) parts.push([p.features.label || 'Features', sec(p.features.label || 'Features', p.features.h, '', feats(p.features.items))]);
  if (p.changes) parts.push([p.changes.label || 'Changes', sec(p.changes.label || 'Changes', p.changes.h, p.changes.p || '', (p.changes.shots ? `<div class="shots ba">${p.changes.shots.map(([s, t, d, a]) => shot({ src: s, t, d, alt: a, w: 'half', ratio: '1170/1062' }, 0, [])).join('')}</div>` : '') + pairs(p.changes.rows, p.changes.cols))]);
  if (p.guide) { const g = p.guide; parts.push([g.label, sec(g.label, g.h, g.p, lead(g.lead) + player(g.play) + `<div class="ev"><div class="quotes q1"><blockquote><p>“${g.quote[0]}”</p><footer>${g.quote[1]}<br><a href="${g.quote[3]}">${g.quote[2]}</a></footer></blockquote></div>${pairs(g.pairs.rows, g.pairs.cols)}</div>`, 'wide')]); }
  if (p.order) parts.sort((a, b) => p.order.indexOf(a[0]) - p.order.indexOf(b[0]));
  return `<article class="case">
  <header class="head"><div class="head-l"><a class="back" href="#work">Back to the room</a><h1 tabindex="-1">${p.name}</h1><p class="lede">${p.line}</p>
    ${p.links.length ? `<p class="links">${p.links.map(([t, u], j) => `<a class="${j || /Watch/.test(t) ? 'go' : 'btn'}" href="${u}">${t}</a>`).join('')}</p>` : ''}
    <dl class="facts">${Object.entries({ Project: p.project || TYPE[p.type][1], ...p.facts }).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  <div class="field ${p.hero.cover ? 'cover' : 'shot'}" style="--plate:${p.plate}"><img src="${img(p.hero.cover ? 'covers/cover-' + p.id : p.hero.src)}" alt="${p.hero.alt}"></div></header>
  <div class="glance"><div><h2>The problem</h2><p>${p.glance[0]}</p></div><div><h2>What I did</h2><p>${p.glance[1]}</p></div><div><h2>How it turned out</h2><p>${p.glance[2]}</p></div></div>
  ${jump(parts.map(x => x[0]), idx % 3)}
  ${parts.map(x => x[1]).join('')}
  </article><a class="next" href="#${n.id}"><div><small>Next project</small><h2>${n.name}</h2><p>${n.line}</p></div><img src="${img('covers/cover-' + n.id)}" alt="" loading="lazy" style="object-position:${n.focus} 40%"></a>`;
}

/* on small screens two markers can land on each other: slide the later one along until it is clear */
function spread() {
  page.querySelectorAll('.pic').forEach(c => { const W = c.clientWidth, a = [...c.querySelectorAll('.pin')]; a.forEach(p => { p.style.translate = ''; }); const im = c.querySelector('img'); if (im && !im.complete) return im.addEventListener('load', spread, { once: true }); if (c.clientHeight < 80) return;
    const at = a.map(p => ({ p, x: p.offsetLeft, y: p.offsetTop, w: p.offsetWidth + 5 }));
    at.forEach((q, i) => { let d = 0; const hit = x => at.slice(0, i).some(o => Math.abs(o.x - x) < q.w && Math.abs(o.y - q.y) < q.w); if (!hit(q.x)) return; let ok = 0;
      for (d = 1; d < 90; d++) { if (q.x + d + q.w < W && !hit(q.x + d)) { ok = d; break; } if (q.x - d > 0 && !hit(q.x - d)) { ok = -d; break; } } q.x += ok; if (ok) q.p.style.translate = ok + 'px 0'; }); });
}
addEventListener('resize', spread);

/* ---------- about ---------- */
const PATH = [
  ['UX/UI Designer', 'Main job, at Denso', ['fleet', 'report-builder', 'trend-newsletter']],
  ['Product Designer', 'Open-source projects, outside my main job', ['receipt-wrangler', 'retrospect', 'nfc-linkerage', 'thumb-coast-customs', 'recipeat', 'vaultea']],
  ['Product Designer', 'Personal and concept projects', ['pixel-diary', 'mobicare']],
  ['Graphic Designer', 'Freelance', [], [['Lansing Fresh Markets', 'Recipe listings for a recipe book'], ['PD Insurance agency', '']]]];
const hang = (c, n, alt, t) => `<figure class="${c}"><button type="button" class="fr" data-zoom="${n}" aria-label="Enlarge: ${t}"><img src="${img(n)}" alt="${alt}"></button><figcaption>${t}</figcaption></figure>`;
/* the left wall turns the corner here: its floor line drops one pixel for every two across */
const cornerLine = o => { const n = 36, p = ['0 0', 'calc(var(--s)*72) 0']; for (let k = 0; k <= n; k++) p.push(`calc(var(--s)*${72 - 2 * k}) calc(var(--s)*${o + k})`, `calc(var(--s)*${Math.max(0, 70 - 2 * k)}) calc(var(--s)*${o + k})`); return `polygon(${p.join(',')})`; };
/* winter is by the fireplace; the rest of the year is outside: a patio garden in spring, the beach in summer, a campfire in fall */
/* each scene is layered: far strip, things behind her, her, things in front, then the middle and the right-hand side */
const layers = (k, her) => `<img class="px lay left" src="img/about/about-${k}-left.png" alt=""><i class="px lay right"></i><i class="px lay mid"></i>${her}<img class="px lay front" src="img/about/about-${k}-front.png" alt="">`;
const indoors = () => `    <div class="corner" aria-hidden="true"><i class="nook"></i>${[['c1', 8], ['c2', 7], ['c1', 3], ['c3', 2]].map(([c, o]) => `<i class="${c}" style="clip-path:${cornerLine(o)}"></i>`).join('')}</div>
    <img class="px rug" src="img/about/about-rug.png" alt="">
    <i class="px fire"></i><i class="glow"></i>
    <canvas class="px view va" width="31" height="33"></canvas><canvas class="px view vb" width="63" height="34"></canvas>
    ${layers('winter', '<button type="button" class="px rock" aria-label="Pixel Gloria reading in a rocking chair by the fire. Wave to her"></button>')}
    <i class="px lay right ${Room.month === 12 ? 'xtree' : 'tower'}"></i><i class="lampglow"></i>
`;
const SEAT = { spring: 'holding a seedling in the patio garden', summer: 'on a beach chair under an umbrella', fall: 'roasting a marshmallow by a campfire' };
const outdoors = k => `    <i class="px back"></i>${k === 'summer' ? '<i class="px foam"></i>' : ''}${k === 'fall' ? '<i class="glow"></i>' : ''}
    ${layers(k, `${k === 'fall' ? '<i class="px flame"></i>' : ''}<button type="button" class="px rock seat" aria-label="Pixel Gloria ${SEAT[k]}. Wave to her"></button>`)}
`;
const aboutPage = (S = Room.season) => `<article class="ab">
<section class="meet ${S}${S === 'winter' ? '' : ' out'}" aria-labelledby="who">
  <div class="win mw"><h1 id="who" tabindex="-1">A bit about me</h1>
    <p>I went from game design to graphic design to UX, and now I’m back to making a game. It’s called <a href="#pixel-diary">Pixel Diary</a>.</p>
    <p>When I’m not doing that, I’m outdoors, cooking, painting, singing, crafting, planting, 3D modeling and printing, or just enjoying&nbsp;life.</p>
    <p>I also have three cats. You’ll see them around.</p>
    <p class="acts"><a class="btn" href="https://www.linkedin.com/in/ggbaesy/">Message me on LinkedIn</a></p></div>
  <div class="hung">
    ${hang('p1', 'about-photos/pixel-diary', 'Pixel Diary with its diary open: a plan for today, a short written page and a checklist, with the pixel house behind it', 'Pixel Diary, a game I’m making')}
    ${hang('p7', 'about-photos/me', 'Gloria in sunglasses and a pineapple shirt, making a peace sign', 'Me')}
    ${hang('p2', 'about-photos/keycap', 'Handmade keycap with a pink flamingo floating on blue resin', 'A keycap I made')}
    ${hang('p3', 'about-photos/3d-models', 'Three 3D models: a phone holder clamped to a pole, a photo box with a pink lid, and four stacked Polaroid boxes locked together with a flower key', '3D modeling/printing')}
    ${hang('p4', 'about-photos/garden', 'Potted plants along a sunny patio railing', 'The patio in summer')}
    ${hang('p6', 'about-photos/ribs', 'Ribs cooking on a grill', 'Dinner on the grill')}
    ${hang('p5', 'about-photos/cats-photo', 'Three cats side by side: Rolly, an orange tabby; Polly, a gray tabby; and Olly, a brown tabby', 'Rolly, Polly and Olly')}
  </div>
  <div class="ground">
${S === 'winter' ? indoors() : outdoors(S)}    <i class="cs"></i><i class="cs"></i><i class="cs"></i>
  </div>
</section>
<section class="ab-s toys"><h2>Games I’ve made</h2><div>${Object.entries(GAMES).map(([g, q]) => `<a class="gm" href="#play-${g}"><img src="${img('covers/play-' + g)}" width="480" height="390" alt=""><b>${q.name}</b><span>${q.line}</span><i>Play</i></a>`).join('')}</div></section>
<section class="ab-s"><h2>Where I’ve worked</h2><ol class="path">${PATH.map(([t, o, ps, js]) => `<li><h3>${t}<span>${o}</span></h3><div class="made${js ? ' gd' : ''}">${js ? js.map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('') : ''}${ps.map(k => `<a href="#${k}"><canvas width="120" height="92" data-thumb="${k}" aria-hidden="true"></canvas><span>${byId(k).short || byId(k).name}</span></a>`).join('')}</div></li>`).join('')}<li class="kit"><h3>Tools</h3><p>Figma, Framer, Photoshop, Illustrator, Miro, FigJam, Lovable, Bolt, Claude and GPT</p></li></ol></section>
<section class="bye"><h2>Say hi</h2><p>Message me on LinkedIn or send me an email.</p><p class="acts"><a class="btn" href="https://www.linkedin.com/in/ggbaesy/">Message me on LinkedIn</a>${mail()}<a class="go" href="#work">See my projects</a></p></section>
</article>`;
/* pixel Gloria reads in a rocking chair by the fire, and waves when you arrive, point at her or tap her */
/* img/about/about-chair.png: 9 leans across; reading, blinking, waving, waving */
/* outside she sits in a chair: resting, blinking, waving, waving. Petals or leaves drift past */
function outside(m) {
  const g = m.querySelector('.seat'), k = Room.season; let until = 0, was = -1; const pose = f => { if (f !== was) { was = f; g.style.backgroundPosition = `${f / 3 * 100}% 0`; } };
  const hi = ms => { until = performance.now() + ms; if (still.matches) { pose(2); setTimeout(() => pose(0), ms); } }; g.addEventListener('click', () => hi(2600)); g.addEventListener('pointerenter', () => hi(1600));
  new IntersectionObserver(([e], o) => { if (e.isIntersecting && !still.matches) { setTimeout(() => hi(2600), 500); o.disconnect(); } }, { threshold: .6 }).observe(g); pose(0); if (still.matches) return;
  const C = { spring: ['#f6b3c8', '#fde3ea', '#ec8ea6'], fall: ['#d97a34', '#c44f3c', '#eac052'] }[k], c = document.createElement('canvas'), x = c.getContext('2d'); let bits = [], last = performance.now(); if (C) { c.className = 'drift'; c.setAttribute('aria-hidden', 'true'); m.append(c); }
  const SHAPE = k === 'fall' ? [[[1, 0, 1], [0, 1, 3], [1, 2, 1]], [[0, 0, 3], [1, 1, 2]], [[0, 1, 3]]] : [[[0, 0, 2], [0, 1, 2]], [[0, 0, 3]], [[1, 0, 1], [0, 1, 2]]], one = any => ({ x: Math.random() * c.width * 1.1, y: any ? Math.random() * c.height : -4, v: 9 + Math.random() * 9, t: Math.random() * 9, c: C[Math.random() * 3 | 0] });
  const tick = t => {
    if (!m.isConnected) return; requestAnimationFrame(tick); const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t; pose(t < until ? 2 + (t / 200 & 1) : t % 4300 < 140 ? 1 : 0); if (!C) return;
    const q = m.clientWidth < 760 ? 2 : 3, W = Math.ceil(m.clientWidth / q), H = Math.ceil(m.clientHeight / q); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; bits = Array.from({ length: W < 260 ? 12 : 26 }, () => one(true)); } x.clearRect(0, 0, W, H);
    for (const p of bits) { p.t += dt; p.y += p.v * dt; p.x += (Math.sin(p.t * 1.2) * 7 - 5) * dt; if (p.y > H - 6 || p.x < -5) Object.assign(p, one()); x.fillStyle = p.c; for (const [a, b, w] of SHAPE[Math.floor(p.t * 2.4) % 3]) x.fillRect(Math.round(p.x) + a, Math.round(p.y) + b, w, 1); }
  };
  requestAnimationFrame(tick);
}
function fireside(m) {
  const g = m.querySelector('.rock'), f = m.querySelector('.fire'), w = m.querySelector('.glow'); let until = 0, was = '';
  const pose = (a, r) => { const k = a + ',' + r; if (k !== was) { was = k; g.style.backgroundPosition = `${a * 12.5}% ${r / 3 * 100}%`; } };
  const hi = ms => { until = performance.now() + ms; if (still.matches) { pose(4, 2); setTimeout(() => pose(4, 0), ms); } };
  g.addEventListener('click', () => hi(2600)); g.addEventListener('pointerenter', () => hi(1600));
  new IntersectionObserver(([e], o) => { if (e.isIntersecting && !still.matches) { setTimeout(() => hi(2600), 500); o.disconnect(); } }, { threshold: .6 }).observe(g);
  /* snow past the two windows: big flakes are near and quick, small ones far and slow */
  const panes = [...m.querySelectorAll('.view')].map(c => ({ x: c.getContext('2d'), w: c.width, h: c.height, f: Array.from({ length: c.width * .62 | 0 }, (_, i) => ({ x: Math.random() * c.width, y: Math.random() * c.height, big: i % 4 === 0, v: (i % 4 ? 5 : 9) + Math.random() * 3, t: Math.random() * 9 })) })); let last = performance.now();
  const snow = dt => { for (const p of panes) { p.x.clearRect(0, 0, p.w, p.h); p.x.fillStyle = '#fff'; for (const f of p.f) { f.t += dt; f.y += f.v * dt; f.x += (Math.sin(f.t * 1.1) * 2.4 - 1.2) * dt; if (f.y > p.h) { f.y = -2; f.x = Math.random() * (p.w + 6); } if (f.x < -2) f.x = p.w; p.x.globalAlpha = f.big ? 1 : .82; const z = f.big ? 2 : 1; p.x.fillRect(Math.round(f.x), Math.round(f.y), z, z); } } };
  pose(4, 0); snow(0); if (still.matches) return;
  const tick = t => { if (!m.isConnected) return; requestAnimationFrame(tick); snow(Math.max(0, Math.min(.05, (t - last) / 1000))); last = t;
    pose(Math.round(4 + 4 * Math.sin(t / 560)), t < until ? 2 + (t / 200 & 1) : t % 4300 < 140 ? 1 : 0);
    const k = (t / 120 | 0) % 8; f.style.backgroundPosition = `${k / 7 * 100}% 0`; w.style.opacity = [.86, .94, 1, .9, .82, .96, .88, 1][k]; };
  requestAnimationFrame(tick);
}
/* each cat has its own habits: Rolly stretches and naps, Polly flops onto her back, Olly races around and waves */
/* frames in img/shared/cats.png: walk 0-7, run 8-13, sit 14-19 with a slow tail, blink 20, sleep 21-22, stretch 23-28, roll 29-34, wave 35-40 */
const walkF = s => (s | 0) % 8, runF = s => 8 + (s | 0) % 6;
const ACT = {
  sit: t => t % 4700 > 4540 ? 20 : 14 + (t / 300 | 0) % 6,
  sleep: t => 21 + (t / 1300 & 1),
  stretch: t => { t %= 7600; return t < 170 ? 23 : t < 340 ? 24 : t < 3400 ? 25 + (t / 360 | 0) % 4 : t < 3570 ? 24 : t < 3740 ? 23 : ACT.sit(t); },
  roll: t => 29 + (t / 280 | 0) % 6,
  wave: t => { t %= 7000; return t < 140 ? 35 : t < 280 ? 36 : t < 2300 ? 37 + (t / 210 | 0) % 4 : t < 2440 ? 36 : t < 2580 ? 35 : ACT.sit(t); }
};
const HABIT = [{ acts: ['stretch', 'sleep', 'sit'], pace: 40, rest: 7 }, { acts: ['roll', 'sit'], pace: 38, rest: 8 }, { acts: ['wave', 'sit', 'sleep'], pace: 34, rest: 8 }];
/* the cats wander along the floor */
function meet() {
  const m = page.querySelector('.meet'); if (!m) return;
  (m.classList.contains('out') ? outside : fireside)(m);
  Room.ready.then(() => {
    m.classList.toggle('night', world.classList.contains('night') && !/spring|summer/.test(Room.season)); /* the beach and the garden are always in daylight */ page.querySelectorAll('[data-thumb]').forEach(c => Room.thumb(c.dataset.thumb, c));
    const G = m.querySelector('.ground'), S = parseFloat(getComputedStyle(m).getPropertyValue('--s')) || 3, fx = +getComputedStyle(G).getPropertyValue('--fx') || 10, X0 = S * (Room.season === 'winter' ? 28 : 6), small = G.clientWidth < 700, KEEP = { winter: [76, 150], summer: [58, 134], fall: [46, 156], spring: [52, 126] }[Room.season], AT = { winter: 32, summer: 10, fall: 156, spring: 128 }[Room.season], GW = G.clientWidth, MID = Math.max(S * (fx + 191), (GW - 99 * S) / 2), /* resting spots that keep clear of the flower bed, the sandcastle, the picnic and the pumpkins */ P2 = small ? GW * .74 : ({ summer: MID + 34 * S, spring: MID + 10 * S }[Room.season] ?? GW * .5), P3 = small ? GW * .6 : GW < 1360 ? GW * .86 : GW - ({ summer: 154, fall: 94 }[Room.season] ?? GW * .14 / S) * S; let last = performance.now();
    const cats = [...G.querySelectorAll('.cs')].map((el, i) => ({ el, i, h: HABIT[i], x: [S * (AT + fx - 10), P2, P3][i], y: [6, 22, 10][i], to: 0, dir: i === 2 ? -1 : 1, rest: [5, 7, 6][i], act: HABIT[i].acts[0], n: 0, t: 0, run: 0, hop: 0 }));
    cats.forEach(c => { c.el.style.zIndex = 30 - c.y; });
    cats.forEach(c => c.el.addEventListener('click', () => { c.hop = 1; c.run = 1; c.rest = 0; }));
    const tick = t => {
      if (!m.isConnected) return; if (!still.matches) requestAnimationFrame(tick); const dt = Math.max(0, Math.min(.05, (t - last) / 1000)), cw = cats[0].el.offsetWidth, W = G.clientWidth - cw; last = t;
      for (const c of cats) {
        c.t += dt; c.hop = Math.max(0, c.hop - dt * 2.4); let f;
        if (c.rest > 0 || still.matches) { c.rest -= dt; if (c.t0 == null) c.t0 = t; f = ACT[c.act](t - c.t0); if (c.rest <= 0) { let spot = null; for (let k = 0; k < 24 && spot == null; k++) { const to = X0 + Math.random() * (W - X0), mid = (to + cw / 2) / S - fx + 10; if ((mid < KEEP[0] || mid > KEEP[1]) && Math.abs(to - c.x) > W * .15 && cats.every(o => o === c || Math.abs((o.rest > 0 ? o.x : o.to) - to) > cw * (small ? .5 : .8))) spot = to; } if (spot == null) { c.rest = 3 + Math.random() * 3; continue; } /* no free spot away from her chair: stay a little longer */ c.to = spot; c.run = c.run || c.h.runs || 0; } }
        else { const d = c.to - c.x, v = c.run ? 210 : c.h.pace; c.dir = Math.sign(d) || 1; if (c.h.runs && !c.hop && Math.random() < dt * 1.6) c.hop = 1; if (Math.abs(d) <= v * dt) { c.x = c.to; c.rest = c.h.rest * (.7 + Math.random() * .6); c.act = c.h.acts[++c.n % c.h.acts.length]; c.run = 0; } else c.x += c.dir * v * dt; c.t0 = null; f = c.run ? runF(c.t * 14) : walkF(c.t * 8); }
        c.x = clamp(c.x, X0, W); face(c.el, c.i, f); c.el.style.transform = `translate3d(${c.x.toFixed(1)}px,${(-c.y - Math.sin(c.hop * Math.PI) * 26).toFixed(1)}px,0) scaleX(${c.dir})`;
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
const home = $('#home'), page = $('#page'), booth = $('#booth');
let now = null, under = null /* the page behind a game */, homeY = 0, bar = null, walk = 0;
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
  if (!bar) { walk = 0; return; } walk = requestAnimationFrame(runBar); const dt = Math.max(0, Math.min(.05, (t - bl) / 1000)); bl = t;
  let a = 0; bar.secs.forEach((s, i) => { if (s.getBoundingClientRect().top < 220) a = i; });
  if (a !== bar.act) { bar.act = a; bar.btns.forEach((b, i) => i === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const b = bar.btns[a]; bar.ind.style.transform = `translateX(${b.offsetLeft}px)`; bar.ind.style.width = b.offsetWidth + 'px'; const L = b.parentNode; if (L.scrollWidth > L.clientWidth) L.scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' }); }
  const pv = bar.j.previousElementSibling, top = pv.offsetTop + pv.offsetHeight + parseFloat(getComputedStyle(bar.j).marginTop), end = document.documentElement.scrollHeight - innerHeight - 200, pr = clamp((scrollY - top + 64) / Math.max(1, end - top), 0, 1), to = pr * (bar.track.clientWidth - 90), d = to - bar.x; bar.x += d * (1 - Math.pow(.004, dt));
  const v = Math.abs(d); if (v > 1.5) { bar.dir = Math.sign(d); bar.rest = 0; bar.t += dt * (v > 90 ? 14 : 11); } else bar.rest += dt;
  const f = v > 90 ? runF(bar.t) : v > 1.5 ? walkF(bar.t) : pr > .985 ? ACT.sleep(t) : bar.rest < .2 ? 1 : ACT.sit(t);
  face(bar.c, bar.row, f); bar.c.style.transform = `translate3d(${bar.x.toFixed(1)}px,0,0) scaleX(${bar.dir})`;
  const di = page.querySelector('.dino i'); if (di) { const r = di.parentNode.getBoundingClientRect(); di.style.height = Math.round(clamp((innerHeight * .8 - r.top) / 5, 6, 88) / 4) * 4 + 24 + 'px'; }
}

/* ---------- routing: #project-id, #about, anything else is home ---------- */
function show(id) {
  const g = gameOf(id), at = id === 'about' ? 'about' : byId(id) ? id : 'work', over = g && under !== null, back = !g && !booth.hidden && at === under, was = booth.dataset.game;
  if (g || !booth.hidden) { if (!over && !back) under = g ? 'work' : at; playing(g); }
  if (over || back) { document.title = g ? `${GAMES[g].name}, a game by Gloria Goh` : at === 'about' ? 'About Gloria Goh, UX/UI and product designer' : 'Gloria Goh, UX/UI and product designer'; if (back) [...document.querySelectorAll(`[href="#play-${was}"]`)].find(a => a.offsetParent && a.closest('.toys'))?.focus({ preventScroll: true }); return; }
  under = g ? 'work' : at;
  const p = byId(id), isHome = !p && id !== 'about'; if (!home.hidden) homeY = scrollY; if (openKey) pick(null);
  home.hidden = !isHome; page.hidden = isHome; page.innerHTML = p ? casePage(p) : id === 'about' ? aboutPage() : ''; if (p && p.guide) playClips(p.guide.play);
  document.title = g ? `${GAMES[g].name}, a game by Gloria Goh` : p ? `${p.name}, a case study by Gloria Goh` : id === 'about' ? 'About Gloria Goh, UX/UI and product designer' : 'Gloria Goh, UX/UI and product designer';
  $$('[data-nav]').forEach(a => a.dataset.nav === (id === 'about' ? 'about' : 'work') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, isHome ? homeY : 0); if (isHome) Room.layout(); setBar(); spread();
  page.querySelectorAll('.cats img').forEach(dots); meet();
}
function route() {
  if (location.hash === '#ai-documents') return location.replace('#report-builder');   // old address
  const id = location.hash.slice(1), first = now === null; if (id === now) return; const key = i => byId(i) || i === 'about' || gameOf(i) ? i : 'work'; const same = !first && key(id) === key(now); now = id; if (same) return;
  if (first) return show(id); Moves.play(() => { const had = !booth.hidden; show(now); if (booth.hidden && !had) (page.querySelector('h1') || $('#main')).focus({ preventScroll: true }); });
}
addEventListener('hashchange', route); route();
$$('a[href="#work"]').forEach(a => a.addEventListener('click', () => { if (!home.hidden) scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); }));

/* ---------- the game room: a game fills the screen, and the room waits behind it ---------- */
function playing(k) {
  const on = !!k; if (on === !booth.hidden && booth.dataset.game === (k || '')) return; booth.dataset.game = k || ''; booth.hidden = !on; document.documentElement.classList.toggle('playing', on); Room.pause(on);
  ['.bar', '#main', '.foot', '#skip'].forEach(s => { $(s).inert = on; }); booth.querySelector('iframe')?.remove();
  if (!on) { Room.open(null); return; }
  const back = booth.querySelector('a'); back.hash = under === 'about' ? 'about' : 'work'; back.lastChild.textContent = under === 'about' ? 'Back to About' : 'Back to my room'; booth.querySelector('b').textContent = GAMES[k].name; const f = document.createElement('iframe'); f.title = GAMES[k].name; f.allow = 'autoplay; fullscreen'; f.src = `play/${k}/index.html`; f.addEventListener('load', () => f.focus()); booth.append(f);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && !booth.hidden) booth.querySelector('a').click(); });

$('#skip').addEventListener('click', e => { e.preventDefault(); (page.querySelector('h1') || $('#main')).focus(); });
page.addEventListener('click', e => {
  const j = e.target.closest('[data-to]'), z = e.target.closest('[data-zoom]');
  if (j) document.getElementById(j.dataset.to).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  if (z) { const d = $('#zoom'), i = d.querySelector('img'); i.src = img(z.dataset.zoom); i.alt = z.querySelector('img').alt; const q = z.querySelector('img'); i.style.borderRadius = z.closest('.phone,.tall') ? `10% / ${(10 * q.naturalWidth / q.naturalHeight).toFixed(1)}%` : ''; d.showModal(); }
});
$('#zoom').addEventListener('click', e => { if (e.target.id === 'zoom') e.target.close(); });
}
