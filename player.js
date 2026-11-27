/* MT video player wrapper: custom controls, one video plays at a time. */
{
const I = {
  play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  vol:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
  mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  full:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = s => { if (!isFinite(s)) s = 0; const m = Math.floor(s/60), x = Math.floor(s%60); return `${m}:${String(x).padStart(2,'0')}`; };
const all = new Set();
function html(src, poster, label) {
  return `<div class="vp" data-label="${esc(label||'Video')}"><video src="${esc(src)}" poster="${esc(poster||'')}" preload="none" playsinline></video>
  <button class="big" type="button" aria-label="Play ${esc(label||'video')}">${I.play}</button>
  <div class="bar"><button class="pp" type="button" aria-label="Play">${I.play}</button>
  <input class="seek" type="range" min="0" max="1000" value="0" aria-label="Seek">
  <span class="t">0:00 / 0:00</span>
  <button class="mu" type="button" aria-label="Mute">${I.vol}</button>
  <button class="fs" type="button" aria-label="Full screen">${I.full}</button></div></div>`;
}
function stopAll(except) { all.forEach(v => { if (v !== except && !v.paused) v.pause(); }); }
function mount(root) {
  root.querySelectorAll('.vp:not([data-ready])').forEach(w => {
    w.dataset.ready = '1';
    const v = w.querySelector('video'), pp = w.querySelector('.pp'), big = w.querySelector('.big'),
          seek = w.querySelector('.seek'), t = w.querySelector('.t'), mu = w.querySelector('.mu'), fs = w.querySelector('.fs');
    all.add(v);
    const toggle = () => { if (v.paused) { stopAll(v); const p = v.play(); if (p && p.catch) p.catch(()=>{}); } else v.pause(); };
    big.addEventListener('click', toggle); pp.addEventListener('click', toggle); v.addEventListener('click', toggle);
    v.addEventListener('play', () => { w.classList.add('playing'); pp.innerHTML = I.pause; pp.setAttribute('aria-label','Pause'); });
    v.addEventListener('pause', () => { w.classList.remove('playing'); pp.innerHTML = I.play; pp.setAttribute('aria-label','Play'); });
    v.addEventListener('ended', () => { w.classList.remove('playing'); });
    const upd = () => { seek.value = v.duration ? Math.round(v.currentTime / v.duration * 1000) : 0; t.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`; };
    v.addEventListener('timeupdate', upd); v.addEventListener('loadedmetadata', upd);
    seek.addEventListener('input', () => { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
    mu.addEventListener('click', () => { v.muted = !v.muted; mu.innerHTML = v.muted ? I.mute : I.vol; mu.setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute'); });
    fs.addEventListener('click', () => { try { (w.requestFullscreen || w.webkitRequestFullscreen).call(w); } catch { try { v.webkitEnterFullscreen && v.webkitEnterFullscreen(); } catch {} } });
    w.addEventListener('keydown', e => { if (e.key === ' ' && e.target.tagName !== 'INPUT') { e.preventDefault(); toggle(); } });
  });
}
window.MTPlayer = { html, mount, stopAll: () => stopAll(null) };
}
