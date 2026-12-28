/* Animasi masuk ringan sendiri (pengganti AOS): IntersectionObserver, tanpa library. */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function init(){
    var els=[].slice.call(document.querySelectorAll('main section,.hub-card,.service-card,.card,article')).slice(0,80);
    if(!('IntersectionObserver'in window)){return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('ak-in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px',threshold:.05});
    els.forEach(function(el,i){el.classList.add('ak-reveal');el.style.transitionDelay=(i%6*40)+'ms';io.observe(el);});
    /* jaring pengaman: jangan sampai konten tertahan tak terlihat */
    setTimeout(function(){els.forEach(function(el){el.classList.add('ak-in');});},3500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
