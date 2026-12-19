/* Detroit cinematic opening + one-shot scroll reveals. */
(() => {
  'use strict';
  const root=document.documentElement;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const scene=document.querySelector('.scene-image');
  let observer, timer, unlocked=false;
  const elements=new Set();
  const locked=()=>root.classList.contains('startup-lock');
  const inertTargets=[...document.querySelectorAll('.site-shell,.sticky-nav')];
  const blockGesture=e=>{if(locked())e.preventDefault()};
  const blockKeys=e=>{if(locked()&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Spacebar'].includes(e.key))e.preventDefault()};
  if(locked()){
    inertTargets.forEach(el=>{el.inert=true;el.setAttribute('data-startup-inert','')});
    window.addEventListener('wheel',blockGesture,{passive:false,capture:true});
    window.addEventListener('touchmove',blockGesture,{passive:false,capture:true});
    window.addEventListener('keydown',blockKeys,true);
  }
  const reveal=el=>{el.classList.add('motion-revealed');observer?.unobserve(el)};
  const finish=()=>{
    if(unlocked)return;
    unlocked=true;
    clearTimeout(timer);
    clearTimeout(window.detroitStartupSafety);
    root.classList.remove('startup-lock','cinema-start','cinema-ready');
    inertTargets.forEach(el=>{el.inert=false;el.removeAttribute('data-startup-inert')});
    window.removeEventListener('wheel',blockGesture,true);
    window.removeEventListener('touchmove',blockGesture,true);
    window.removeEventListener('keydown',blockKeys,true);
    if(window.detroitForceTop){
      window.scrollTo({top:0,left:0,behavior:'instant'});
      requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));
    }else if(location.hash&&location.hash!=='#top'){
      try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant',block:'start'})}catch(_){}
    }
  };
  const showAll=()=>{observer?.disconnect();elements.forEach(reveal);root.classList.remove('motion-enabled');finish()};
  try{
    if(!reduced.matches&&'IntersectionObserver' in window){
      const groups=['.hero-copy>*','.hero-bottom','.services .section-heading','.service-grid>.service-card','.price-heading','.price-tab','.price-action','.callback-copy','.callback-product','.callback-banner-form','.express-service-image','.express-service-copy>*','.reviews-copy>*','.reviews-widget','.location-heading>*','.location-grid>*','.footer-topline','.footer-actionline','.footer-disclaimer'];
      for(const selector of groups){
        document.querySelectorAll(selector).forEach((el,i)=>{
          if(elements.has(el))return;
          elements.add(el);el.classList.add('motion-reveal');el.style.setProperty('--reveal-delay',Math.min(i*80,160)+'ms');
        });
      }
      observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)reveal(entry.target)},{threshold:.03,rootMargin:'0px 0px 50px 0px'});
      elements.forEach(el=>observer.observe(el));root.classList.add('motion-enabled');
    }
    if(reduced.matches||!scene||!root.classList.contains('cinema-start')){finish();return}
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const decoded=typeof scene.decode==='function'
      ?scene.decode().then(()=>true).catch(()=>false)
      :scene.complete?Promise.resolve(scene.naturalWidth>0):new Promise(resolve=>{
        scene.addEventListener('load',()=>resolve(true),{once:true});
        scene.addEventListener('error',()=>resolve(false),{once:true});
      });
    Promise.race([decoded,wait(matchMedia('(max-width:820px)').matches?4200:2800).then(()=>false)]).then(async ready=>{
      if(unlocked||!locked())return;
      if(!ready||reduced.matches){finish();return}
      // A genuine dark pause, then the separate light/car/environment layers.
      await wait(0);
      if(unlocked||!locked())return;
      root.classList.add('cinema-ready');
      timer=setTimeout(finish,3300);
    }).catch(showAll);
    document.addEventListener('focusin',event=>{const el=event.target.closest?.('.motion-reveal');if(el)reveal(el)});
    window.addEventListener('pageshow',event=>{if(event.persisted){elements.forEach(reveal);showAll()}});
    reduced.addEventListener?.('change',event=>{if(event.matches)showAll()});
  }catch(_){showAll()}
})();
