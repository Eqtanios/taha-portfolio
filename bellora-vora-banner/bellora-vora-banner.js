/* Bellora x Vora banner: plays the one-shot reveal when the banner is on screen.
   Model clip: transparent WebM (Chrome / Android / Firefox), play-once animated WebP on iPhone & Safari
   (WebKit can't show WebM transparency). Glass displacement settles once, like the AE comp. */
(function(){
  var el=document.querySelector('.bv'); if(!el) return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var box=el.querySelector('.bv__model');
  var base=box.getAttribute('data-base')||'assets/';
  var webkitOnly=/iP(hone|ad|od)/.test(navigator.userAgent)||(/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent));
  var media;

  if(reduce){
    media=new Image(); media.alt=''; media.src=base+'model_still.webp'; box.appendChild(media);
  } else if(webkitOnly){
    media=new Image(); media.alt=''; media.decoding='async'; box.appendChild(media);      // src set on play
  } else {
    media=document.createElement('video');
    media.muted=true; media.playsInline=true; media.preload='auto'; media.setAttribute('muted',''); media.setAttribute('playsinline','');
    media.src=base+'model.webm'; box.appendChild(media);
    media.addEventListener('error',function(){ var i=new Image(); i.alt=''; i.src=base+'model_still.webp'; box.replaceChild(i,media); media=i; });
  }

  function playModel(again){
    if(reduce) return;
    if(media.tagName==='VIDEO'){ try{media.currentTime=0;}catch(e){} var p=media.play(); if(p&&p.catch)p.catch(function(){}); }
    else { media.src=base+'model.webp'+(again?'?r='+Date.now():''); }
  }

  /* displacement that settles once (SVG filter), then is removed so nothing keeps rendering */
  function settle(img,id,delay){
    var f=document.getElementById(id); if(!f||reduce) return;
    var dm=f.querySelector('feDisplacementMap'); var dur=1800, from=34;
    setTimeout(function(){
      img.style.filter='url(#'+id+')'; var t0=performance.now();
      (function step(now){ var k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3);
        dm.setAttribute('scale',(from*(1-e)).toFixed(2));
        if(k<1) requestAnimationFrame(step); else img.style.filter=''; })(t0);
    },delay);
  }
  var gUp=el.querySelector('.bv__glass--up img'), gLow=el.querySelector('.bv__glass--low img');

  function play(again){
    el.classList.remove('is-play'); void el.offsetWidth; el.classList.add('is-play');
    setTimeout(function(){playModel(again);},150);
    settle(gUp,'bvWarpUp',1500); settle(gLow,'bvWarpLow',1750);
  }
  el.bvReplay=function(){play(true);};

  /* exact scale unit: 1 comp px in screen px (text size, shadows, small offsets) */
  /* shrink a panel's text if its longest line would leave the glass (whatever font the phone ends up using) */
  function fit(){
    var ps=el.querySelectorAll('.bv__panel');
    for(var i=0;i<ps.length;i++){ var p=ps[i]; p.style.setProperty('--fit',1); var f=1;
      var rows=p.querySelectorAll('.bv__row');
      for(var r=0;r<rows.length;r++){ var row=rows[r], cs=getComputedStyle(row);
        var inner=row.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), h=row.clientHeight, ts=row.querySelectorAll('.bv__t'), tall=0;
        for(var k=0;k<ts.length;k++){ var t=ts[k], m=getComputedStyle(t); f=Math.min(f, inner/Math.max(1,t.scrollWidth)); tall+=t.offsetHeight+parseFloat(m.marginTop)+parseFloat(m.marginBottom); }
        if(ts.length&&tall>h) f=Math.min(f,h/tall); }
      if(f<1) p.style.setProperty('--fit',(f*0.97).toFixed(3)); }
  }
  function unit(){ var w=el.getBoundingClientRect().width; if(w) el.style.setProperty('--u',(w/1080)+'px'); fit(); }
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  unit(); if('ResizeObserver' in window){ new ResizeObserver(unit).observe(el); } else { addEventListener('resize',unit); }
  el.classList.add('bv-js');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ io.disconnect(); play(false);} },{threshold:.4});
    io.observe(el);
  } else { el.classList.add('is-play'); playModel(false); }
})();
