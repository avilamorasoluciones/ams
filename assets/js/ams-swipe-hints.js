/* AMS · pistas discretas para contenido horizontal en móvil/tablet */
(function(){
  'use strict';
  if (!window.matchMedia) return;
  var media = window.matchMedia('(max-width: 1024px)');
  var selector = 'body *';
  var style = document.createElement('style');
  style.textContent = `
    @media (max-width:1024px){
      .ams-swipe-hint{position:relative!important}
      .ams-swipe-hint:not(.ams-swipe-seen):after{
        content:"Desliza  →";position:absolute;z-index:30;right:8px;bottom:8px;
        display:inline-flex;align-items:center;padding:5px 9px;border-radius:999px;
        font:700 10px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.01em;
        color:#f8fafc;background:rgba(15,23,42,.82);
        border:1px solid rgba(148,163,184,.38);box-shadow:0 2px 10px rgba(0,0,0,.14);
        pointer-events:none;opacity:.92;transition:opacity .2s ease
      }
      body.light-theme .ams-swipe-hint:not(.ams-swipe-seen):after,
      html[data-theme="light"] .ams-swipe-hint:not(.ams-swipe-seen):after{
        color:#1e293b;background:rgba(255,255,255,.94);border-color:rgba(71,85,105,.24)
      }
      .ams-swipe-hint.ams-swipe-seen:after{opacity:0}
    }
  `;
  document.head.appendChild(style);
  var tracked = new WeakSet();
  function scan(){
    if(!media.matches){document.querySelectorAll('.ams-swipe-hint').forEach(function(el){el.classList.remove('ams-swipe-hint','ams-swipe-seen');if(el.hasAttribute('data-ams-swipe-original-position')){var old=el.getAttribute('data-ams-swipe-original-position');if(old)el.style.position=old;else el.style.removeProperty('position');el.removeAttribute('data-ams-swipe-original-position');}});return;}
    document.querySelectorAll(selector).forEach(function(el){
      if(el===document.body||el===document.documentElement||el.closest('.ams-swipe-hint')) return;
      var cs=getComputedStyle(el);
      if(!/(auto|scroll)/.test(cs.overflowX)||el.scrollWidth<=el.clientWidth+24) return;
      if(cs.position==='static'){if(!el.hasAttribute('data-ams-swipe-original-position'))el.setAttribute('data-ams-swipe-original-position',el.style.position||'');el.style.position='relative';}
      el.classList.add('ams-swipe-hint');
      if(el.scrollLeft>4) el.classList.add('ams-swipe-seen');
      if(!tracked.has(el)){
        tracked.add(el);
        el.addEventListener('scroll',function(){
          if(el.scrollLeft>4) el.classList.add('ams-swipe-seen');
        },{passive:true});
      }
    });
  }
  var queued=false;
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;scan()})}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',scan,{once:true}); else scan();
  window.addEventListener('resize',schedule,{passive:true});
  if(window.MutationObserver){new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});}
  if(media.addEventListener) media.addEventListener('change',schedule); else media.addListener(schedule);
})();
