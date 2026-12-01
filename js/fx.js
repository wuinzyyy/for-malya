/* Спецефекти: зірки, падаючі сердечки й пелюстки, сліди за курсором, салют із сердець. */
(function () {
  const cv = document.createElement('canvas');
  cv.id = 'fx';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = ['#ff6b95', '#ff9ab5', '#ffd9e3', '#f0c4a0', '#e03a6f', '#ff3d78'];
  let W = 0, H = 0, stars = [], P = [];

  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: reduce ? 30 : Math.round(W * H / 14000) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.4 + 0.3, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5
    }));
  }
  addEventListener('resize', size);
  size();

  function heartPath(s) {
    ctx.beginPath(); ctx.moveTo(0, s * .3);
    ctx.bezierCurveTo(0, 0, -s * .5, 0, -s * .5, s * .3);
    ctx.bezierCurveTo(-s * .5, s * .6, 0, s * .8, 0, s);
    ctx.bezierCurveTo(0, s * .8, s * .5, s * .6, s * .5, s * .3);
    ctx.bezierCurveTo(s * .5, 0, 0, 0, 0, s * .3);
    ctx.closePath();
  }
  function add(o) {
    if (P.length < 260) P.push(Object.assign({
      x: 0, y: 0, vx: 0, vy: 0, s: 12, rot: 0, vr: 0, a: 1, life: 1, decay: 0,
      type: 0, c: COL[0], g: 0, sway: 0, ph: Math.random() * 6
    }, o));
  }
  function fall() {
    add({
      x: Math.random() * W, y: -30, vy: .5 + Math.random() * 1.1,
      s: 9 + Math.random() * 18, rot: (Math.random() - .5) * .6, vr: (Math.random() - .5) * .02,
      a: .25 + Math.random() * .5, type: Math.random() < .72 ? 0 : 1,
      c: COL[Math.random() * COL.length | 0], sway: .4 + Math.random() * .9
    });
  }
  function burst(x, y, n, pw) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = (1.5 + Math.random() * 4.5) * (pw || 1);
      add({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, g: .07,
        s: 8 + Math.random() * 14, rot: (Math.random() - .5), vr: (Math.random() - .5) * .1,
        decay: .011 + Math.random() * .01, type: Math.random() < .85 ? 0 : 2,
        c: COL[Math.random() * COL.length | 0]
      });
    }
  }
  window.FX = { burst };

  let lastTrail = 0;
  if (!reduce) {
    addEventListener('pointermove', e => {
      const n = performance.now();
      if (n - lastTrail < 55) return;
      lastTrail = n;
      add({
        x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * .8, vy: -.4 - Math.random() * .6,
        s: 6 + Math.random() * 8, rot: (Math.random() - .5) * .5, a: .9, decay: .02,
        c: COL[Math.random() * COL.length | 0]
      });
    }, { passive: true });
  }
  addEventListener('click', e => {
    if (e.target.closest('#lb')) return;
    burst(e.clientX, e.clientY, reduce ? 6 : 16, 1);
  });

  let last = 0, t = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(2, (ts - last) / 16.67 || 1); last = ts; t += dt;
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * .02 * s.s + s.p));
      ctx.fillStyle = '#ffe6ee';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    }
    if (Math.random() < (reduce ? .015 : .055) * dt) fall();
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.vy += p.g * dt;
      p.x += (p.vx + Math.sin(t * .02 + p.ph) * p.sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.decay) p.life -= p.decay * dt;
      if (p.y > H + 40 || p.life <= 0) { P.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.a * Math.min(1, p.life));
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      if (p.type === 0) { ctx.shadowColor = p.c; ctx.shadowBlur = 10; heartPath(p.s); ctx.fill(); }
      else if (p.type === 1) { ctx.beginPath(); ctx.ellipse(0, 0, p.s * .28, p.s * .55, 0, 0, 6.28); ctx.fill(); }
      else { ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, p.s * .16, 0, 6.28); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(frame);
})();
