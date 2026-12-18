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
  event.currentTarget.reset();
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

  // Демонстрационные цены для макета. Перед публикацией замените их на прайс сервиса.
  const prices = {
    to: [
      ['Комплексное техническое обслуживание', 'от 2 500 ₽'],
      ['Замена моторного масла', 'от 800 ₽'],
      ['Замена масляного фильтра', 'от 300 ₽'],
      ['Замена воздушного фильтра', 'от 400 ₽'],
      ['Замена салонного фильтра', 'от 500 ₽'],
      ['Замена тормозной жидкости', 'от 1 200 ₽']
    ],
    tires: [
      ['Снятие и установка четырёх колёс', 'от 1 200 ₽'],
      ['Монтаж и демонтаж комплекта шин', 'от 2 400 ₽'],
      ['Балансировка четырёх колёс', 'от 1 600 ₽'],
      ['Ремонт прокола', 'от 500 ₽'],
      ['Сезонное хранение комплекта шин', 'от 3 500 ₽']
    ],
    ac: [
      ['Диагностика автокондиционера', 'от 1 000 ₽'],
      ['Заправка автокондиционера', 'от 2 500 ₽'],
      ['Дозаправка системы кондиционирования', 'от 1 800 ₽'],
      ['Проверка герметичности системы', 'от 1 500 ₽'],
      ['Антибактериальная обработка', 'от 1 200 ₽']
    ],
    wash: [
      ['Комплексная мойка автомобиля', 'от 1 500 ₽'],
      ['Химчистка салона', 'от 8 000 ₽'],
      ['Полировка кузова', 'от 12 000 ₽'],
      ['Нанесение защитного покрытия', 'от 6 000 ₽']
    ],
    welding: [
      ['Локальные сварочные работы', 'от 1 500 ₽'],
      ['Сварка и ремонт кронштейнов', 'от 2 000 ₽'],
      ['Ремонт элементов выхлопной системы', 'от 2 500 ₽'],
      ['Восстановление металлических элементов', 'от 3 000 ₽']
    ]
  };

  const render = key => {
    const selectedPrices = prices[key];
    if (!selectedPrices) return;

    const wasOpen = !pricePanel.hidden && pricePanel.classList.contains('is-open');
    pricePanel.classList.remove('is-updating');

    list.replaceChildren(...selectedPrices.map(([name, cost], index) => {
      const row = document.createElement('div');
      row.className = 'price-row';
      row.style.setProperty('--row-index', index);

      const label = document.createElement('span');
      label.textContent = name;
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
  const cardCategories={detailing:'wash',tires:'tires',welding:'welding'};
  Object.entries(cardCategories).forEach(([card,key])=>document.querySelector('.service-card--'+card+' a')?.addEventListener('click',()=>render(key)));
  render('to');
})();


// Inline callback form demo interaction. Connect this handler to the service CRM/backend before launch.
document.getElementById('inline-callback-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const success = form.querySelector('.callback-form-success');
  success.hidden = false;
  form.reset();
});
const inlinePhone = document.getElementById('inline-phone');
inlinePhone?.addEventListener('input', () => {
  const digits = inlinePhone.value.replace(/\D/g, '').slice(0, 11);
  inlinePhone.value = digits ? '+' + digits : '';
});
