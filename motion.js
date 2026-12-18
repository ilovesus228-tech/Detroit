/* Detroit v20 - load-aware, scroll-locked startup and progressive reveal. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const intro = document.getElementById('detroit-intro');
  const animating = !reduced.matches && root.classList.contains('intro-playing') && !!intro;
  const canObserve = !reduced.matches && 'IntersectionObserver' in window;
  let observer, curtainTimer, pauseTimer, unlockTimer;
  let started = false, curtainDone = false, unlocked = false;
  const locked = () => root.classList.contains('startup-lock');
  const blockedKeys = new Set(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Spacebar']);
  const blockGesture = e => { if (locked()) e.preventDefault(); };
  const blockKeys = e => { if (locked() && blockedKeys.has(e.key)) e.preventDefault(); };
  const inertTargets = [...document.querySelectorAll('.site-shell, .sticky-nav')];
  if (locked()) {
    inertTargets.forEach(el => { el.inert = true; el.setAttribute('data-startup-inert',''); });
    window.addEventListener('wheel',blockGesture,{passive:false,capture:true});
    window.addEventListener('touchmove',blockGesture,{passive:false,capture:true});
    window.addEventListener('keydown',blockKeys,true);
  }
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    clearTimeout(window.detroitStartupSafety);
    clearTimeout(curtainTimer); clearTimeout(pauseTimer); clearTimeout(unlockTimer);
    root.classList.remove('startup-lock');
    inertTargets.forEach(el => { el.inert=false; el.removeAttribute('data-startup-inert'); });
    window.removeEventListener('wheel',blockGesture,true);
    window.removeEventListener('touchmove',blockGesture,true);
    window.removeEventListener('keydown',blockKeys,true);
    // On reload, reset to top; direct section links still work on a fresh visit.
    if (window.detroitForceTop) {
      window.scrollTo({top:0,left:0,behavior:'instant'});
      requestAnimationFrame(() => window.scrollTo({top:0,left:0,behavior:'instant'}));
    } else if (location.hash && location.hash !== '#top') {
      try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant',block:'start'}); } catch (_) {}
    }
  };
  const enterHero = () => {
    if (started || unlocked) return;
    started = true;
    root.classList.add('hero-entered');
    // Wait for the longest staged transition, including its delay.
    unlockTimer = setTimeout(unlock,window.matchMedia('(min-width: 1201px)').matches ? 3100 : 2500);
  };
  const finishCurtain = () => {
    if (curtainDone || unlocked) return;
    curtainDone = true;
    clearTimeout(curtainTimer);
    root.classList.remove('intro-playing');
    intro?.remove();
    pauseTimer = setTimeout(enterHero,160);
  };

  // Each group has a short stagger. Observe targets individually so that long
  // sections and narrow screens reveal only what actually enters the viewport.
  const groups = [
    ['.services .section-heading', 0],
    ['.service-grid > .service-card', 85],
    ['.price-heading > *', 65],
    ['.price-tabs > .price-tab', 55],
    ['.price-action', 0],
    ['.callback-copy > *', 85],
    ['.callback-product', 0],
    ['.callback-banner-form > input, .callback-banner-form > select, .callback-banner-form > .consent-line, .callback-banner-form > button', 55],
    ['.express-service-image', 0],
    ['.express-service-copy > *', 65],
    ['.location-heading > *', 55],
    ['.location-grid > *', 90],
    ['.footer-topline, .footer-actions > button, .footer-legal, .footer-disclaimer', 60]
  ];
  const elements = new Set();
  for (const [selector, stagger] of groups) {
    document.querySelectorAll(selector).forEach((el, i) => {
      if (elements.has(el)) return;
      elements.add(el);
      el.classList.add('motion-reveal');
      el.style.setProperty('--reveal-delay', `${Math.min(i * stagger, 180)}ms`);
    });
  }
  const reveal = el => {
    el.classList.add('motion-revealed');
    observer?.unobserve(el);
  };
  const showAll = () => {
    observer?.disconnect();
    root.classList.remove('motion-enabled','hero-entered','intro-playing','startup-ready');
    intro?.remove();
    unlock();
  };
  try {
    if (canObserve) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) reveal(entry.target);
      },{rootMargin:'0px 0px 42px 0px',threshold:0.04});
      elements.forEach(el => observer.observe(el));
    } else { elements.forEach(reveal); }
    if (animating) root.classList.add('motion-enabled');
    // Do not wait for a third-party lazy map or a broken remote asset forever.
    const pageLoaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => window.addEventListener('load',resolve,{once:true}));
    const fonts = document.fonts?.ready || Promise.resolve();
    const images = Promise.allSettled([...document.images].filter(img=>img.loading!=='lazy').map(img=>typeof img.decode==='function'?img.decode():Promise.resolve()));
    const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));
    const loaded = Promise.race([Promise.allSettled([pageLoaded,fonts,images]),delay(6500)]);
    Promise.all([loaded,delay(animating?1650:0)]).then(() => {
      if (unlocked || !locked()) return;
      if (!animating || reduced.matches) { showAll(); return; }
      intro.addEventListener('animationend',e=>{if(e.target===intro && e.animationName==='detroit-cover-exit')finishCurtain();});
      root.classList.add('startup-ready');
      curtainTimer=setTimeout(finishCurtain,1450);
    }).catch(showAll);
    document.addEventListener('focusin',event=>{
      const target=event.target.closest?.('.motion-reveal');
      if(target){target.style.setProperty('--reveal-delay','0ms');reveal(target);}
    });
    window.addEventListener('pageshow',event=>{if(event.persisted){elements.forEach(reveal);showAll();}});
    reduced.addEventListener?.('change',event=>{if(event.matches)showAll();});
  } catch(error) { showAll(); }
})();
