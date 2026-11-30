// Pointer-following specular highlight (card tilt now lives in tilt.js).
(()=>{const sel='.btn,.chip,.card,.feature,.films li,.posts li,.work li,.nav-b';
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!fine)return;
document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest(sel);if(!el)return;
  const t=el.classList.contains('card')?el.querySelector('.thumb'):el;if(!t)return;
  const r=t.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  t.style.setProperty('--mx',x+'px');t.style.setProperty('--my',y+'px');
},{passive:true});
})();
