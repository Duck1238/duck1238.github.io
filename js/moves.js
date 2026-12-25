/* Changing pages: two doors shut, then open into the next room. */
const Moves = (() => {
  const wc = document.querySelector('#wipe'), x = wc.getContext('2d'), GOLD = '#f0b94a', PLUM = '#3a2230';
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), inOut = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

  // cover the screen, change the page, uncover it; the second half waits until the new page is drawn
  function cover(swap, A, B, paint) {
    const W = wc.width = innerWidth, H = wc.height = innerHeight; x.imageSmoothingEnabled = false; wc.style.display = 'block'; let t0 = performance.now(), half = 0;
    const tick = () => { const k = lim((performance.now() - t0) / (half ? B : A), 0, 1); x.clearRect(0, 0, W, H); paint(k, half, W, H);
      if (k < 1) return requestAnimationFrame(tick); if (half) { wc.style.display = 'none'; return; }
      swap(); half = 1; requestAnimationFrame(() => { t0 = performance.now(); tick(); }); };
    tick();
  }
  const doors = swap => cover(swap, 380, 460, (k, h, W, H) => { const q = h ? 1 - inOut(k) : inOut(k), w = Math.ceil(W / 2 * q), st = 45;
        for (const side of [0, 1]) { x.save(); if (side) { x.translate(W, 0); x.scale(-1, 1); } x.translate(w - W / 2, 0); const D = W / 2; x.fillStyle = '#8b73a3'; x.fillRect(0, 0, D, H); x.fillStyle = '#7c6494'; for (let a = D - st; a > -st; a -= st) x.fillRect(a, 0, 6, H);
          x.fillStyle = '#d9cbd2'; x.fillRect(0, H - 96, D, 12); x.fillStyle = '#c98b58'; x.fillRect(0, H - 84, D, 84); x.fillStyle = PLUM; x.fillRect(0, H - 99, D, 3); x.fillRect(0, H - 84, D, 3); x.fillRect(D - 6, 0, 6, H); x.fillStyle = GOLD; x.fillRect(D - 42, H / 2 - 12, 18, 24); x.fillStyle = PLUM; x.fillRect(D - 42, H / 2 + 12, 18, 6); x.restore(); } });
  return { play: swap => matchMedia('(prefers-reduced-motion: reduce)').matches ? swap() : doors(swap) };
})();
