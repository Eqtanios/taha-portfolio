// Pointer-following specular highlight + gentle tilt on project cards.
(()=>{const sel='.btn,.chip,.card,.feature,.films li,.posts li,.work li,.nav-b';
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!fine)return;
document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest(sel);if(!el)return;
  const t=el.classList.contains('card')?el.querySelector('.thumb'):el;if(!t)return;
  const r=t.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  t.style.setProperty('--mx',x+'px');t.style.setProperty('--my',y+'px');
  if(!calm&&el.classList.contains('card')){t.style.setProperty('--ry',((x/r.width)-.5)*6+'deg');t.style.setProperty('--rx',(.5-(y/r.height))*6+'deg')}},{passive:true});
document.addEventListener('pointerout',e=>{const el=e.target.closest&&e.target.closest('.card');if(el&&!el.contains(e.relatedTarget)){const t=el.querySelector('.thumb');t&&(t.style.setProperty('--rx','0deg'),t.style.setProperty('--ry','0deg'))}});
})();
