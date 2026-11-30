// TiltedCard, ported to vanilla JS for the work grid.
// Spring-driven 3D tilt + hover scale, a glass overlay lifted on translateZ,
// and one shared tooltip that follows the cursor and swings with vertical speed.
(() => {
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const grid = document.getElementById('grid');
  if (!fine || calm || !grid) return;

  const AMP = 12, SCALE = 1.06;

  // Damped spring (same feel as framer-motion: stiffness, damping, mass)
  const spring = (k, c, m) => ({ x: 0, v: 0, t: 0, k, c, m });
  const step = (s, dt) => {
    const a = (-s.k * (s.x - s.t) - s.c * s.v) / s.m;
    s.v += a * dt; s.x += s.v * dt;
    return Math.abs(s.x - s.t) > 0.001 || Math.abs(s.v) > 0.001;
  };

  const tip = document.createElement('div');
  tip.className = 'tilt-tip'; tip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tip);
  const tipRot = spring(350, 30, 1), tipOp = spring(170, 26, 1);
  let tipX = 0, tipY = 0;

  const live = new Map(); // .tilt element -> {rx, ry, sc}
  let active = null, lastY = 0, raf = 0, prev = 0;

  const state = el => {
    let s = live.get(el);
    if (!s) { s = { rx: spring(100, 30, 2), ry: spring(100, 30, 2), sc: spring(100, 30, 2) }; s.sc.x = s.sc.t = 1; live.set(el, s); }
    return s;
  };

  const tick = now => {
    const dt = Math.min((now - prev) / 1000 || 0.016, 0.032); prev = now;
    let moving = false;
    for (const [el, s] of live) {
      const m = step(s.rx, dt) | step(s.ry, dt) | step(s.sc, dt);
      el.style.transform = `rotateX(${s.rx.x}deg) rotateY(${s.ry.x}deg) scale(${s.sc.x})`;
      if (m) moving = true; else if (el !== active) { el.style.transform = ''; live.delete(el); }
    }
    tipRot.t *= 0.88; // swing settles back while the pointer rests
    if (step(tipRot, dt) | step(tipOp, dt)) moving = true;
    tip.style.opacity = Math.max(0, Math.min(1, tipOp.x));
    tip.style.transform = `translate(${tipX + 14}px, ${tipY + 14}px) rotate(${tipRot.x}deg)`;
    raf = moving || active ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(tick); } };

  const leave = () => {
    if (!active) return;
    const s = state(active);
    s.rx.t = 0; s.ry.t = 0; s.sc.t = 1; tipRot.t = 0; tipOp.t = 0;
    active.closest('.card')?.classList.remove('tilting');
    active = null; kick();
  };

  grid.addEventListener('pointermove', e => {
    const card = e.target.closest('.card');
    const el = card?.querySelector('.tilt');
    if (!el) return leave();
    if (el !== active) {
      leave(); active = el; card.classList.add('tilting');
      tip.textContent = card.dataset.tip || '';
      const s = state(el); s.sc.t = SCALE; tipOp.t = 1; lastY = 0;
    }
    const r = card.querySelector('.stage3d').getBoundingClientRect();
    const ox = e.clientX - r.left - r.width / 2, oy = e.clientY - r.top - r.height / 2;
    const s = state(el);
    s.rx.t = (oy / (r.height / 2)) * -AMP;
    s.ry.t = (ox / (r.width / 2)) * AMP;
    tipX = e.clientX; tipY = e.clientY;
    tipRot.t = Math.max(-20, Math.min(20, -(oy - lastY) * 0.6)); lastY = oy;
    kick();
  }, { passive: true });
  grid.addEventListener('pointerleave', leave);
  addEventListener('scroll', leave, { passive: true });
})();
