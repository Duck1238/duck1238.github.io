/* Ways to change pages. One is used on the site; open the site with ?try to compare them all. */
const Moves = (() => {
  const wc = document.querySelector('#wipe'), x = wc.getContext('2d'), cats = new Image(); cats.src = 'img/cats.png';
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), inOut = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out3 = t => 1 - (1 - t) ** 3, in2 = t => t * t;
  const INK = '#1d2445', INK2 = '#262e58', CORAL = '#e8775f', PINK = '#f6cfcf', GOLD = '#f0b94a', PLUM = '#3a2230';
  let from = { x: innerWidth / 2, y: innerHeight / 2, r: null }, homeBox = null;
  addEventListener('click', e => { const el = e.target.closest('#card,a,button'), r = el && el.getBoundingClientRect(), k = !e.clientX && !e.clientY; from = { x: k && r ? r.left + r.width / 2 : e.clientX, y: k && r ? r.top + r.height / 2 : e.clientY, r: r && r.height < innerHeight * .8 ? [r.left, r.top, r.right, r.bottom] : null }; }, true);

  // cover the screen, change the page, uncover it; the second half waits until the new page is drawn
  function cover(swap, A, B, paint) {
    const W = wc.width = innerWidth, H = wc.height = innerHeight; x.imageSmoothingEnabled = false; wc.style.display = 'block'; let t0 = performance.now(), half = 0;
    const tick = () => { const k = lim((performance.now() - t0) / (half ? B : A), 0, 1); x.clearRect(0, 0, W, H); paint(k, half, W, H);
      if (k < 1) return requestAnimationFrame(tick); if (half) { wc.style.display = 'none'; return; }
      swap(); half = 1; requestAnimationFrame(() => { t0 = performance.now(); tick(); }); };
    tick();
  }
  // let the browser move between a picture of the old page and the new page
  function view(swap, kind, box) {
    const d = document.documentElement; if (!document.startViewTransition) return swap();
    if (box) { const p = [box[1], innerWidth - box[2], innerHeight - box[3], box[0]].map(v => Math.max(0, Math.round(v)) + 'px'); d.style.setProperty('--box', p.join(' ')); }
    d.dataset.vt = kind; const v = document.startViewTransition(swap), end = () => { delete d.dataset.vt; }; v.finished.then(end, end);
  }
  const run = (row, i, px, py, k, flip) => { x.save(); x.translate(px, py); if (flip) x.scale(-1, 1); x.drawImage(cats, i * 24, row * 18, 24, 18, -12 * k, -18 * k, 24 * k, 18 * k); x.restore(); };

  const LIST = {
    squares: ['Squares', 'What you have now', swap => { const s = Math.max(36, Math.round(innerWidth / 26)), cols = Math.ceil(innerWidth / s), rows = Math.ceil(innerHeight / s), C = [INK, INK, INK, INK2, INK2, PINK, CORAL], cells = [];
      for (let b = 0; b < rows; b++) for (let a = 0; a < cols; a++) cells.push([a, b, a / cols * .5 + b / rows * .3 + Math.random() * .2, C[Math.random() * C.length | 0]]);
      cover(swap, 300, 380, (k, h) => { for (const [a, b, d, c] of cells) { let q = out3(lim((k - d * .55) / .45, 0, 1)); if (h) q = 1 - q; if (q <= 0) continue; const n = Math.ceil(s * q), o = (s - n) / 2; x.fillStyle = c; x.fillRect(a * s + o, b * s + o, n + 1, n + 1); } }); }],
    grow: ['Open up', 'The page opens from what you clicked and closes back into it', (swap, home) => { const m = 46, b = from.r || [from.x - m, from.y - m, from.x + m, from.y + m]; if (home) view(swap, 'shrink', homeBox || b); else { homeBox = b; view(swap, 'grow', b); } }],
    cat: ['Cat chase', 'Rolly pulls the page across, Olly runs after him', swap => { const s = 12, K = innerWidth < 700 ? 5 : 7, pad = 24 * K; const jag = y => ((y / s * 7) % 5 | 0) * s * .5;
      cover(swap, 520, 520, (k, h, W, H) => { const e = (h ? out3(k) * .35 + k * .65 : in2(k) * .35 + k * .65) * (W + pad * 1.4) - pad * .4, f = 4 + (performance.now() / 85 | 0) % 2, fy = H * .72, hop = Math.abs(Math.sin(performance.now() / 85 * Math.PI / 2)) * K * 2;
        for (let y = 0; y < H; y += s) { const q = Math.round((e + jag(y)) / s) * s; x.fillStyle = INK; h ? x.fillRect(q, y, W - q + s, s) : x.fillRect(0, y, q, s); x.fillStyle = CORAL; x.fillRect(h ? q - s : q, y, s, s); }
        run(h ? 2 : 0, f, e + (h ? -pad * .55 : pad * .5), fy - hop, K); }); }],
    iris: ['Game circle', 'Closes on the spot you clicked, like an old game', swap => { const s = 12, p = { ...from };
      cover(swap, 420, 520, (k, h, W, H) => { const cx = h ? W / 2 : p.x, cy = h ? H / 2 : p.y, R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + s * 2, r = h ? inOut(k) * R : (1 - out3(k)) * R;
        for (let y = 0; y < H; y += s) { const dy = y + s / 2 - cy, w = r > Math.abs(dy) ? Math.round(Math.sqrt(r * r - dy * dy) / s) * s : -1, a = Math.round((cx - w) / s) * s, b = Math.round((cx + w) / s) * s; x.fillStyle = INK; if (w < 0) { x.fillRect(0, y, W, s); continue; } x.fillRect(0, y, a, s); x.fillRect(b, y, W - b + s, s); x.fillStyle = GOLD; x.fillRect(a - s, y, s, s); x.fillRect(b, y, s, s); } }); }],
    doors: ['Doors', 'Two doors shut, then open into the next room', swap => cover(swap, 380, 460, (k, h, W, H) => { const q = h ? 1 - inOut(k) : inOut(k), w = Math.ceil(W / 2 * q), st = 45;
        for (const side of [0, 1]) { x.save(); if (side) { x.translate(W, 0); x.scale(-1, 1); } x.translate(w - W / 2, 0); const D = W / 2; x.fillStyle = '#8b73a3'; x.fillRect(0, 0, D, H); x.fillStyle = '#7c6494'; for (let a = D - st; a > -st; a -= st) x.fillRect(a, 0, 6, H);
          x.fillStyle = '#d9cbd2'; x.fillRect(0, H - 96, D, 12); x.fillStyle = '#c98b58'; x.fillRect(0, H - 84, D, 84); x.fillStyle = PLUM; x.fillRect(0, H - 99, D, 3); x.fillRect(0, H - 84, D, 3); x.fillRect(D - 6, 0, 6, H); x.fillStyle = GOLD; x.fillRect(D - 42, H / 2 - 12, 18, 24); x.fillStyle = PLUM; x.fillRect(D - 42, H / 2 + 12, 18, 6); x.restore(); } })],
    stairs: ['Stairs', 'Steps rise up and carry on past the top', swap => { const n = innerWidth < 700 ? 7 : 14;
      cover(swap, 420, 420, (k, h, W, H) => { const w = Math.ceil(W / n); for (let i = 0; i < n; i++) { const q = inOut(lim((k - i / n * .42) / .58, 0, 1)), e = Math.round((1 - q) * (H + 12) / 12) * 12; x.fillStyle = i % 2 ? INK2 : INK; if (h) { x.fillRect(i * w, 0, w, e); x.fillStyle = PINK; x.fillRect(i * w, e, w, 12); } else { x.fillRect(i * w, e, w, H - e + 12); x.fillStyle = PINK; x.fillRect(i * w, e - 12, w, 12); } } }); }],
    fade: ['Soft fade', 'Quick and quiet, no pattern', swap => view(swap, 'fade')]
  };
  let now = 'squares'; const trying = new URLSearchParams(location.search).has('try');
  const api = { play(swap, home) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap(); (LIST[now] || LIST.fade)[2](swap, home); } };
  if (trying) {
    try { now = sessionStorage.getItem('move') || 'grow'; } catch { now = 'grow'; }
    const box = document.createElement('div'); box.className = 'try'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Page change options');
    box.innerHTML = `<p><b>Page changes</b><span>Tap one to see it, or pick one and click around.</span></p><div>${Object.entries(LIST).map(([k, [n, d]]) => `<button data-m="${k}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`; document.body.append(box);
    const mark = () => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === now)); mark();
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; now = b.dataset.m; try { sessionStorage.setItem('move', now); } catch {} mark();
      const at = !location.hash || location.hash === '#work', s = at && document.querySelector('[data-slot=fleet]'), r = s && s.getBoundingClientRect(); if (r) from = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: [r.left, r.top, r.right, r.bottom] }; location.hash = at ? 'fleet' : 'work'; });
  }
  return api;
})();
