const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton?.addEventListener('click', () => {
  const opened = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(opened));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

const modal = document.getElementById('callback-modal');
let lastFocus;
const openModal = () => {
  lastFocus=document.activeElement; modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden'; modal.querySelector('input')?.focus({preventScroll:true});
};
const closeModal = () => {
  if(!modal.classList.contains('open'))return;
  modal.classList.remove('open');modal.setAttribute('aria-hidden','true');
  document.body.style.overflow='';lastFocus?.focus({preventScroll:true});
};
document.querySelectorAll('[data-modal]').forEach(button => button.addEventListener('click', openModal));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', closeModal));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeModal(); nav?.classList.remove('open'); menuButton?.setAttribute('aria-expanded','false'); }
  if(event.key==='Tab'&&modal.classList.contains('open')){
    const focusable=[...modal.querySelectorAll('button,input,select,a[href]')].filter(el=>!el.disabled);
    if(event.shiftKey&&document.activeElement===focusable[0]){event.preventDefault();focusable.at(-1)?.focus()}
    else if(!event.shiftKey&&document.activeElement===focusable.at(-1)){event.preventDefault();focusable[0]?.focus()}
  }
});

const phoneInput = document.querySelector('#callback-form input[name="phone"]');
phoneInput?.addEventListener('input', () => {
  const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
  phoneInput.value = digits ? '+' + digits : '';
});
document.getElementById('callback-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const success = event.currentTarget.querySelector('.success-message');
  success.hidden = false;
  success.textContent = "Онлайн-заявки пока недоступны. Позвоните +7 917 985 06 06.";
});


// Show the compact white navigation after the original header scrolls out.
(() => {
  const originalHeader = document.querySelector('.topbar');
  const stickyNav = document.getElementById('sticky-nav');
  if (!originalHeader || !stickyNav) return;

  let ticking = false;
  const updateStickyNav = () => {
    const headerBottom = originalHeader.getBoundingClientRect().bottom;
    const show = headerBottom <= 0;
    stickyNav.classList.toggle('is-visible', show);
    stickyNav.setAttribute('aria-hidden', String(!show));
    ticking = false;
  };
  const onScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(updateStickyNav);
      ticking = true;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateStickyNav);
  updateStickyNav();
})();


// Interactive price categories: reveal the selected work list with a smooth slide.
(() => {
  const tabs = [...document.querySelectorAll('[data-price-category]')];
  const list = document.getElementById('price-items');
  if (!tabs.length || !list) return;

  const pricePanel = list.closest('.price-list');
  if (!pricePanel) return;

  // Прайс Detroit, предоставленный заказчиком.
  const catalog = [
    ['to', 'Автосервис, СТО, ремонт авто', '1 000 ₽', 'Автосервис · 1 шт.'],
    ['wash', 'Двухфазная комплексная мойка', '1 600 ₽', 'Мойка · 1 шт.', 'Влажная чистка салона, уборка пылесосом, удаление загрязнений со стёкол передней полусферы.'],
    ['underbody', 'Мойка днища автомобиля на подъёмнике', '2 000 ₽', 'Мойка днища · 1 шт.', 'Мойка днища, рамы и колёсных арок, удаление дорожных реагентов.'],
    ['underbody', 'Обработка днища автомобиля от коррозии', '5 000 ₽', 'Обработка днища с мойкой · 1 шт.'],
    ['detailing', 'Полировка кузова', '10 000 ₽', 'Полировка · 1 шт.'],
    ['detailing', 'Полировка фар (2 шт.)', '3 000 ₽', 'Полировка · 2 шт.', 'Цена от 2 000 ₽, уточняется после осмотра фар.'],
    ['detailing', 'Тонировка автомобиля', 'от 1 000 ₽', 'Тонировка · 1 шт.'],
    ['wash', 'Трёхфазная комплексная мойка', '2 200 ₽', 'Мойка · 1 шт.', 'Влажная чистка салона, уборка пылесосом, очистка всех стёкол, нанесение кварца, чернение резины.'],
    ['audio', 'Установка автозвука, автоэлектрик', '1 000 ₽', 'Автозвук · 1 шт.'],
    ['tires', 'Шиномонтаж R12–R22', '1 000 ₽', 'Шиномонтаж', 'Размеры: R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22.'],
    ['documents', 'Помощь с оформлением автомобиля', 'Уточнить', 'Документы на автомобиль'],
    ['documents', 'Помощь с автострахованием', 'Уточнить', 'Страхование автомобиля'],
    ['documents', 'Помощь с прохождением техосмотра', 'Уточнить', 'Технический осмотр']
  ];
  const prices = Object.fromEntries(tabs.map(tab => {
    const key = tab.dataset.priceCategory;
    return [key, catalog.filter(item => key === 'all' || item[0] === key)];
  }));

  const render = key => {
    const selectedPrices = prices[key];
    if (!selectedPrices) return;

    const wasOpen = !pricePanel.hidden && pricePanel.classList.contains('is-open');
    pricePanel.classList.remove('is-updating');

    list.replaceChildren(...selectedPrices.map(([category, name, cost, meta, description], index) => {
      const row = document.createElement('div');
      row.className = 'price-row';
      row.style.setProperty('--row-index', index);

      const label = document.createElement('div');
      label.className = 'price-detail';
      const title = document.createElement('span');
      title.className = 'price-name'; title.textContent = name;
      const info = document.createElement('small');
      info.className = 'price-meta'; info.textContent = meta;
      label.append(title, info);
      if (description) {
        const desc = document.createElement('p');
        desc.className = 'price-description'; desc.textContent = description; label.append(desc);
      }
      const value = document.createElement('strong');
      value.textContent = cost;

      row.append(label, value);
      return row;
    }));

    tabs.forEach(tab => {
      const active = tab.dataset.priceCategory === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('aria-expanded', String(active));
    });

    if (!wasOpen) {
      pricePanel.hidden = false;
      // Separate the initial collapsed state from the open state so CSS can animate it.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => pricePanel.classList.add('is-open', 'is-updating'));
      });
    } else {
      // Re-trigger a soft entrance when switching between service categories.
      void pricePanel.offsetHeight;
      pricePanel.classList.add('is-updating');
    }
  };

  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => render(tab.dataset.priceCategory));
    tab.addEventListener('keydown', e => {
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
      e.preventDefault(); const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+tabs.length)%tabs.length;
      tabs[next].focus(); render(tabs[next].dataset.priceCategory);
    });
  });
  const cardCategories={detailing:'all',tires:'tires',repair:'all',documents:'documents'};
  Object.entries(cardCategories).forEach(([card,key])=>document.querySelector('.service-card--'+card+' a')?.addEventListener('click',()=>render(key)));
  render('all');
})();


// Inline callback form demo interaction. Connect this handler to the service CRM/backend before launch.
document.getElementById('inline-callback-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const success = form.querySelector('.callback-form-success');
  success.hidden = false;
  success.textContent = "Онлайн-заявки пока недоступны. Позвоните +7 917 985 06 06.";
});
const inlinePhone = document.getElementById('inline-phone');
inlinePhone?.addEventListener('input', () => {
  const digits = inlinePhone.value.replace(/\D/g, '').slice(0, 11);
  inlinePhone.value = digits ? '+' + digits : '';
});

// Analytics: insert the actual counter ID before launch. Never send form values.
(() => {
 const counterId = 0;
 const key = 'detroit-cookie-v1';
 const banner = document.getElementById('cookie-banner');
 let choice = null, started = false;
 try { choice = localStorage.getItem(key); } catch (_) {}
 function goal(name) { if (choice === 'yes' && started && typeof window.ym === 'function') window.ym(counterId,'reachGoal',name); }
 function enable() {
   document.querySelectorAll('iframe[data-src]').forEach(f => { f.src = f.dataset.src; });
   if (!counterId || started) return;
   started = true;
   window.ym = window.ym || function(){ (window.ym.a = window.ym.a || []).push(arguments); };
   window.ym.l = Date.now();
   const tag = document.createElement('script'); tag.async = true; tag.src = 'https://mc.yandex.ru/metrika/tag.js'; document.head.append(tag);
   window.ym(counterId,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false});
 }
 function save(value) {
   const previous = choice; choice = value;
   try { localStorage.setItem(key,value); } catch (_) {}
   banner.hidden = true;
   if(value === 'yes') enable();
   else if(previous === 'yes') { document.querySelectorAll('iframe[data-src]').forEach(f => f.removeAttribute('src')); if(started) { window.ym(counterId,'destruct'); started=false; } location.reload(); }
 }
 document.getElementById('cookie-accept').onclick = () => save('yes');
 document.getElementById('cookie-reject').onclick = () => save('no');
 document.getElementById('cookie-settings').onclick = () => { banner.hidden=false; };
 if(choice === 'yes') enable(); else if(choice !== 'no') banner.hidden=false;
 document.addEventListener('click', e => { const a=e.target.closest('a,button'); if(!a)return; if(a.matches('a[href^="tel:"]'))goal('phone_click'); else if(a.matches('a[href*="max.ru"]'))goal('max_click'); else if(a.matches('a[href*="t.me/"]'))goal('telegram_click'); else if(a.matches('[data-modal]'))goal('callback_open'); });
 // Call this only after the Russian backend confirms a successful submission.
 window.detroitLeadSuccess = () => goal('lead_success');
})();
