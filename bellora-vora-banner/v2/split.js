/* Bellora x Vora split banner (sample v2)
   - one-shot reveal, nothing loops
   - desktop: spring 3D tilt + pointer specular, same feel as the portfolio work grid
   - touch: the same springs act as a nudge, left half outwards to the left, right half to the right
   - glass displacement settles once (SVG filter), cards are feathered from the bottom in CSS */
(function(){
  var root=document.querySelector('.sv'); if(!root) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var halves=[].slice.call(root.querySelectorAll('.sv__half'));

  /* ---- exact column unit + text fit ---- */
  function fit(half){
    var p=half.querySelector('.sv__txt'); if(!p) return; p.style.setProperty('--fit',1); var f=1;
    var rows=p.querySelectorAll('.sv__row');
    for(var r=0;r<rows.length;r++){ var row=rows[r], cs=getComputedStyle(row);
      var inner=row.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), h=row.clientHeight, ts=row.querySelectorAll('.sv__t'), tall=0;
      for(var i=0;i<ts.length;i++){ var t=ts[i], m=getComputedStyle(t); f=Math.min(f,inner/Math.max(1,t.scrollWidth)); tall+=t.offsetHeight+parseFloat(m.marginTop)+parseFloat(m.marginBottom); }
      if(ts.length&&tall>h) f=Math.min(f,h/tall); }
    if(f<1) p.style.setProperty('--fit',(f*.96).toFixed(3));
  }
  /* line the streaked plate inside each glass card up with the half's background (.sv__bg is inset -5%) */
  function align(h,w,ht){ var card=h.querySelector('.sv__card'), g=h.querySelector('.sv__gbg'); if(!card||!g) return;
    var x=0,y=0,n=card; while(n&&n!==h){ x+=n.offsetLeft; y+=n.offsetTop; n=n.offsetParent; }
    g.style.left=(-.05*w-x)+'px'; g.style.top=(-.05*ht-y)+'px'; g.style.width=(1.1*w)+'px'; g.style.height=(1.1*ht)+'px'; }
  function units(){ halves.forEach(function(h){ var w=h.offsetWidth, ht=h.offsetHeight;
    h.querySelector('.sv__tilt').style.setProperty('--k',Math.min(w/100,ht*.36/100)+'px'); fit(h); align(h,w,ht); }); }
  units();
  if('ResizeObserver' in window) new ResizeObserver(units).observe(root); else addEventListener('resize',units);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(units);

  /* ---- model clip: transparent WebM (Chrome/Android/Firefox), play-once animated WebP on iPhone/Safari ---- */
  var box=root.querySelector('.sv__model'), base=box.getAttribute('data-base')||'assets/', media;
  var webkitOnly=/iP(hone|ad|od)/.test(navigator.userAgent)||(/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent));
  if(reduce){ media=new Image(); media.alt=''; media.src=base+'model_still.webp'; box.appendChild(media); }
  else if(webkitOnly){ media=new Image(); media.alt=''; media.decoding='async'; box.appendChild(media); }
  else { media=document.createElement('video'); media.muted=true; media.playsInline=true; media.preload='auto';
    media.setAttribute('muted',''); media.setAttribute('playsinline',''); media.src=base+'model.webm'; box.appendChild(media);
    media.addEventListener('error',function(){ var i=new Image(); i.alt=''; i.src=base+'model_still.webp'; box.replaceChild(i,media); media=i; }); }
  function playModel(){ if(reduce) return;
    if(media.tagName==='VIDEO'){ var p=media.play(); if(p&&p.catch)p.catch(function(){}); } else media.src=base+'model.webp'; }

  /* ---- glass displacement that settles once, then the filter is removed ---- */
  function settle(img,id,delay){ var f=document.getElementById(id); if(!f||!img||reduce) return;
    var dm=f.querySelector('feDisplacementMap'), dur=1800, from=34;
    setTimeout(function(){ img.style.filter='url(#'+id+')'; var t0=performance.now();
      (function step(now){ var k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3);
        dm.setAttribute('scale',(from*(1-e)).toFixed(2)); if(k<1) requestAnimationFrame(step); else img.style.filter=''; })(t0);
    },delay); }

  /* ---- springs (same damped spring as tilt.js) ---- */
  var spring=function(k,c,m,x){return{x:x||0,v:0,t:x||0,k:k,c:c,m:m};};
  var step=function(s,dt){ var a=(-s.k*(s.x-s.t)-s.c*s.v)/s.m; s.v+=a*dt; s.x+=s.v*dt; return Math.abs(s.x-s.t)>.001||Math.abs(s.v)>.001; };
  var st=halves.map(function(h){ return {el:h.querySelector('.sv__tilt'), side:+h.dataset.side,
    rx:spring(100,30,2), ry:spring(100,30,2), sc:spring(100,30,2,1), tx:spring(170,18,1.6)}; });
  var raf=0, prev=0;
  function tick(now){ var dt=Math.min((now-prev)/1000||.016,.032); prev=now, moving=false;
    st.forEach(function(s){ var m=step(s.rx,dt)|step(s.ry,dt)|step(s.sc,dt)|step(s.tx,dt);
      if(m){ moving=true; s.el.style.transform='translateX('+s.tx.x.toFixed(3)+'%) rotateX('+s.rx.x.toFixed(3)+'deg) rotateY('+s.ry.x.toFixed(3)+'deg) scale('+s.sc.x.toFixed(4)+')'; }
      else if(!s.rx.t&&!s.ry.t&&!s.tx.t&&s.sc.t===1) s.el.style.transform=''; });
    raf=moving?requestAnimationFrame(tick):0; }
  var moving=false;
  function kick(){ if(!raf){ prev=performance.now(); raf=requestAnimationFrame(tick); } }
  function rest(s){ s.rx.t=0; s.ry.t=0; s.sc.t=1; s.tx.t=0; kick(); }
  function nudge(s){ s.tx.t=s.side*3.2; s.ry.t=s.side*5; s.sc.t=1.015; kick(); }

  if(!reduce){
    if(fine){
      /* desktop: 3D tilt toward the pointer + specular, like the portfolio cards */
      var AMP=7;
      st.forEach(function(s,i){ var h=halves[i];
        h.addEventListener('pointermove',function(e){ var r=h.getBoundingClientRect(), ox=e.clientX-r.left-r.width/2, oy=e.clientY-r.top-r.height/2;
          s.rx.t=(oy/(r.height/2))*-AMP*.6; s.ry.t=(ox/(r.width/2))*AMP; s.sc.t=1.03;
          s.el.style.setProperty('--mx',(e.clientX-r.left)+'px'); s.el.style.setProperty('--my',(e.clientY-r.top)+'px'); kick(); },{passive:true});
        h.addEventListener('pointerleave',function(){ rest(s); }); });
    } else {
      /* touch: press = nudge outwards, release = spring back */
      st.forEach(function(s,i){ var h=halves[i], t=0;
        h.addEventListener('pointerdown',function(){ clearTimeout(t); touched=true; nudge(s); },{passive:true});
        ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ h.addEventListener(ev,function(){ clearTimeout(t); t=setTimeout(function(){rest(s);},140); },{passive:true}); }); });
    }
  }
  var touched=false;

  /* ---- play ---- */
  root.classList.add('sv-js');
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    root.classList.add('is-play');
    setTimeout(playModel,200);
    settle(root.querySelector('.sv__half--vora .sv__gbg'),'svWarpA',1500);
    settle(root.querySelector('.sv__half--bellora .sv__gbg'),'svWarpB',1700);
    /* one hint on phones, so people feel both sides are live */
    if(!fine&&!reduce) setTimeout(function(){ if(touched) return;
      nudge(st[0]); setTimeout(function(){rest(st[0]);},380);
      setTimeout(function(){ if(touched) return; nudge(st[1]); setTimeout(function(){rest(st[1]);},380); },520); },3300);
  }); });
})();
