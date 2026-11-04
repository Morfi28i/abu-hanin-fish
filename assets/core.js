/* Shared behaviour for every style: menu, search, cart -> WhatsApp, AR/EN, dark/light, mobile menu, motion, auto-lite */
(function () {
  const D = window.AH;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const IMG = 'assets/img/';
  // Standalone builds ship their images inline in window.AH_IMG; the folder version reads them from disk
  const pic = n => (window.AH_IMG && window.AH_IMG[n]) || IMG + n;
  const store = (k, v) => { try { v === undefined ? 0 : localStorage.setItem(k, v); return localStorage.getItem(k); } catch (e) { return null; } };

  // Lite mode is decided by boot.js in <head>; it can also switch on later if the phone drops frames
  const isLite = () => root.classList.contains('lite');
  const reduced = root.classList.contains('reduced');
  const fine = matchMedia('(pointer:fine)').matches;
  window.AHX = { get lite() { return isLite(); }, reduced, fine, $, $$ };

  // ---------- i18n
  const T = {
    ar: { daily: 'سعر اليوم', cur: 'ج.م', add: 'أضف للطلب', note: 'ملاحظات على الصنف', notePh: 'مثلاً: مشوي / مقلي / سنجاري…',
      dailyDesc: 'بيتوزن ويتسعر حسب سعر السوق النهارده — اكتب طريقة التسوية في الملاحظات.', defDesc: 'طازة ومعمول على طريقة أبو حنين.',
      cart: 'طلبك', empty: 'السلة فاضية… اختار حاجة حلوة من المنيو 🐟', total: 'الإجمالي', dailyNote: '* الأصناف المكتوب عليها «سعر اليوم» السعر بيتأكد معاك على واتساب',
      name: 'الاسم', addr: 'العنوان / رقم الترابيزة', send: 'ابعت الطلب على واتساب', added: 'اتضاف للطلب ✓', emptyToast: 'السلة فاضية', catDaily: 'حسب سعر اليوم',
      liteOn: '⚡ وضع خفيف', liteOff: '✨ وضع كامل', autoLite: 'شغّلنا الوضع الخفيف عشان الموقع يبقى أسرع على جهازك ⚡', close: 'إغلاق', menu: 'القايمة',
      hi: 'السلام عليكم، عايز أطلب من', totalMsg: 'الإجمالي', plusDaily: '+ أصناف بسعر اليوم', nameMsg: 'الاسم', addrMsg: 'العنوان', noteMsg: 'ملاحظة',
      light: 'الوضع الفاتح', dark: 'الوضع الداكن', lang: 'English', top: 'لفوق', cartAria: 'سلة الطلب', addAria: 'أضف' },
    en: { daily: 'Market price', cur: 'EGP', add: 'Add to order', note: 'Notes for this item', notePh: 'e.g. grilled / fried / Singari…',
      dailyDesc: "Weighed and priced at today's market rate — tell us how to cook it in the notes.", defDesc: 'Fresh, made the Abu Hanin way.',
      cart: 'Your order', empty: 'Your cart is empty… pick something tasty 🐟', total: 'Total', dailyNote: '* "Market price" items are confirmed with you on WhatsApp',
      name: 'Name', addr: 'Address / table number', send: 'Send order on WhatsApp', added: 'Added to order ✓', emptyToast: 'Your cart is empty', catDaily: 'Market price',
      liteOn: '⚡ Lite mode', liteOff: '✨ Full mode', autoLite: 'Lite mode is on so the site runs smoothly on your device ⚡', close: 'Close', menu: 'Menu',
      hi: 'Hello, I would like to order from', totalMsg: 'Total', plusDaily: '+ market-price items', nameMsg: 'Name', addrMsg: 'Address', noteMsg: 'Note',
      light: 'Light mode', dark: 'Dark mode', lang: 'عربي', top: 'Back to top', cartAria: 'Order cart', addAria: 'Add' }
  };
  let lang = root.lang === 'en' ? 'en' : 'ar';
  const t = k => T[lang][k];
  const nm = o => (lang === 'en' && o.en) || o.n || o.name;
  const ds = o => (lang === 'en' ? o.de : o.d) || '';

  // ---------- Helpers
  const fmt = n => Number(n).toLocaleString(lang === 'en' ? 'en-US' : 'ar-EG');
  const priceLabel = it => {
    if (Array.isArray(it.v)) return `${fmt(it.v[0].p)} – ${fmt(it.v[it.v.length - 1].p)} <small>${t('cur')}</small>`;
    return it.v ? `${fmt(it.v)} <small>${t('cur')}</small>` : `<span class="daily">${t('daily')}</span>`;
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Search ignores Arabic spelling variants the menu mixes (جمبرى/جمبري, أ/ا, ة/ه) and diacritics
  const norm = v => String(v).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  const find = key => { const [c, i] = key.split('-').map(Number); return D.cats[c].items[i]; };

  // ---------- Static bits filled from data
  $$('[data-ah="phone"]').forEach(a => { a.href = 'tel:' + D.phone; if (!a.children.length && !a.textContent.trim()) a.textContent = D.phoneLocal; });
  $$('[data-ah="wa"]').forEach(a => { a.href = 'https://wa.me/' + D.wa; a.target = '_blank'; a.rel = 'noopener'; });
  ['maps', 'facebook', 'youtube', 'tiktok', 'oldMenu'].forEach(k => $$(`[data-ah="${k}"]`).forEach(a => { a.href = D[k]; a.target = '_blank'; a.rel = 'noopener'; }));
  $$('[data-ah="items"]').forEach(e => e.dataset.count = D.cats.reduce((s, c) => s + c.items.length, 0));
  $$('[data-ah="cats"]').forEach(e => e.dataset.count = D.cats.length);

  // ---------- Injected shared UI (modal, cart, progress, back-to-top, mobile menu, cursor)
  document.body.insertAdjacentHTML('beforeend', `
    <i class="progress" aria-hidden="true"></i>
    <dialog id="itemModal" class="modal"><form method="dialog" class="modal-in">
      <button class="x" value="close">✕</button>
      <div class="m-img"><img alt=""></div>
      <div class="m-body"><h3></h3><p class="m-desc"></p><div class="m-price"></div><div class="m-vars"></div>
        <label class="m-note"><span></span><textarea rows="2"></textarea></label>
        <div class="m-row"><div class="qty"><button type="button" data-q="1">+</button><b>1</b><button type="button" data-q="-1">−</button></div>
        <button type="button" class="btn m-add"></button></div>
      </div></form></dialog>
    <button id="cartFab" class="fab" type="button"><span class="fab-ic">🛒</span><b class="badge">0</b></button>
    <button class="totop" type="button"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/><circle class="ring" cx="22" cy="22" r="20"/></svg><span>↑</span></button>
    <aside id="cart" class="drawer" aria-hidden="true"><div class="drawer-in">
      <header><h3></h3><button class="x" type="button">✕</button></header>
      <ul class="lines"></ul><div class="cart-empty"></div>
      <footer><div class="sum"><span class="sum-l"></span><b class="total">0</b></div>
        <p class="daily-note" hidden></p>
        <input class="c-name" autocomplete="name"><input class="c-addr" autocomplete="street-address">
        <button class="btn send" type="button"></button></footer>
    </div></aside>
    <nav class="mnav" aria-hidden="true"><div class="mnav-links"></div><div class="mnav-foot"></div></nav>
    <div class="scrim"></div><div class="toast" role="status"></div>`);

  // Mobile menu built from the desktop links, so each style only writes its links once
  const mnav = $('.mnav');
  $('.mnav-links', mnav).innerHTML = $$('[data-nav] a').map((a, i) => `<a href="${a.getAttribute('href')}" style="--i:${i}" data-en="${esc(a.dataset.en || a.textContent)}">${a.innerHTML}</a>`).join('');
  $('.mnav-foot', mnav).innerHTML = `<a class="btn" data-ah-m="wa">WhatsApp</a><a class="btn ghost" data-ah-m="phone" dir="ltr">${D.phoneLocal}</a>`;
  $('[data-ah-m="wa"]', mnav).href = 'https://wa.me/' + D.wa; $('[data-ah-m="phone"]', mnav).href = 'tel:' + D.phone;
  // WhatsApp stays one tap away on phones, where the text "order" button is hidden
  $$('.ctrls').forEach(c => {
    const a = document.createElement('a'); a.className = 'ctl ctl-wa'; a.href = 'https://wa.me/' + D.wa; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'WhatsApp');
    a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.2 1.2Z"/></svg>';
    c.insertBefore(a, c.querySelector('[data-menu-toggle]'));
  });
  const setMenu = o => { root.classList.toggle('menu-open', o); mnav.setAttribute('aria-hidden', !o); $$('[data-menu-toggle]').forEach(b => b.setAttribute('aria-expanded', o)); };
  $$('[data-menu-toggle]').forEach(b => b.onclick = () => setMenu(!root.classList.contains('menu-open')));
  mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); setOpen(false); } });

  // ---------- Menu render (re-runs on language change)
  const tabs = $('#cats'), menu = $('#menu');
  function renderMenu() {
    if (!tabs || !menu) return;
    tabs.innerHTML = D.cats.map(c => `<a href="#${c.id}" class="tab" data-c="${c.id}"><span>${c.icon}</span>${esc(nm(c))}</a>`).join('');
    menu.innerHTML = D.cats.map((c, ci) => `
      <section class="cat" id="${c.id}">
        <header class="cat-head reveal"><span class="cat-icon">${c.icon}</span><h3>${esc(nm(c))}</h3>
          ${c.daily ? `<em class="cat-daily">${t('catDaily')}</em>` : ''}<i class="cat-line"></i><b class="cat-count">${fmt(c.items.length)}</b></header>
        <div class="grid">${c.items.map((it, ii) => `
          <article class="card reveal" data-k="${ci}-${ii}" data-s="${esc(norm(it.n + ' ' + it.d + ' ' + (it.en || '') + ' ' + c.name + ' ' + c.en))}" tabindex="0" role="button" style="--d:${(ii % 4) * 70}ms">
            <div class="card-img"><img src="${pic(it.img)}" alt="${esc(nm(it))}" loading="lazy" decoding="async" width="420" height="300"></div>
            <div class="card-body"><h4>${esc(nm(it))}</h4>${ds(it) ? `<p>${esc(ds(it))}</p>` : ''}
              <div class="card-foot"><span class="price">${priceLabel(it)}</span><button class="add" aria-label="${t('addAria')} ${esc(nm(it))}" type="button">+</button></div>
            </div>
          </article>`).join('')}</div>
      </section>`).join('');
    $$('.cat', menu).forEach(s => spy.observe(s));
    $$('.reveal', menu).forEach(el => rv.observe(el));
    if (search && search.value) search.dispatchEvent(new Event('input'));
  }
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.tab', tabs).forEach(x => x.classList.toggle('on', x.dataset.c === e.target.id));
    const on = $('.tab.on', tabs);
    if (on) tabs.scrollTo({ left: on.offsetLeft - tabs.clientWidth / 2 + on.clientWidth / 2, behavior: isLite() ? 'auto' : 'smooth' });
  }), { rootMargin: '-45% 0px -50% 0px' });
  if (menu) {
    menu.addEventListener('click', e => {
      const card = e.target.closest('.card'); if (!card) return;
      if (e.target.closest('.add')) {
        const it = find(card.dataset.k);
        if (Array.isArray(it.v)) openItem(card.dataset.k); else { addToCart(card.dataset.k, 0, 1, ''); fly(card); }
      } else openItem(card.dataset.k);
    });
    menu.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('card')) openItem(e.target.dataset.k); });
  }

  // ---------- Search (Arabic or English)
  const search = $('#search');
  if (search) search.addEventListener('input', () => {
    const q = norm(search.value.trim()); let shown = 0;
    $$('.cat', menu).forEach(sec => {
      let n = 0;
      $$('.card', sec).forEach(c => { const ok = !q || c.dataset.s.includes(q); c.hidden = !ok; if (ok) { n++; c.classList.add('in'); } });
      sec.hidden = !n; shown += n;
    });
    const empty = $('#empty'); if (empty) empty.hidden = !!shown;
  });

  // ---------- Item modal
  const modal = $('#itemModal');
  let cur = null, qty = 1, vi = 0;
  function openItem(k) {
    const it = find(k), cat = D.cats[+k.split('-')[0]]; cur = k; qty = 1; vi = 0;
    $('img', modal).src = pic(it.img); $('img', modal).alt = nm(it);
    $('h3', modal).textContent = nm(it);
    $('.m-desc', modal).textContent = ds(it) || (cat.daily ? t('dailyDesc') : t('defDesc'));
    $('.m-vars', modal).innerHTML = Array.isArray(it.v) ? it.v.map((v, i) => `<button type="button" class="chip${i ? '' : ' on'}" data-v="${i}">${lang === 'en' ? v.le : v.l} — ${fmt(v.p)} ${t('cur')}</button>`).join('') : '';
    $('.m-price', modal).innerHTML = priceLabel(it);
    $('textarea', modal).value = ''; $('.qty b', modal).textContent = fmt(1);
    modal.showModal();
  }
  // Featured dishes anywhere on the page open the same item sheet
  document.addEventListener('click', e => { const f = e.target.closest('[data-item]'); if (f) { e.preventDefault(); openItem(f.dataset.item); } });
  modal.addEventListener('click', e => {
    if (e.target === modal) return modal.close();
    const q = e.target.closest('[data-q]'); if (q) { qty = Math.max(1, qty + +q.dataset.q); $('.qty b', modal).textContent = fmt(qty); }
    const ch = e.target.closest('.chip'); if (ch) { vi = +ch.dataset.v; $$('.chip', modal).forEach(c => c.classList.toggle('on', c === ch)); }
    if (e.target.closest('.m-add')) { addToCart(cur, vi, qty, $('textarea', modal).value.trim()); modal.close(); }
  });

  // ---------- Cart
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('ah-cart') || '[]').filter(l => { try { return !!find(l.k); } catch (e) { return false; } }); } catch (e) {}
  const drawer = $('#cart'), fab = $('#cartFab');
  const save = () => store('ah-cart', JSON.stringify(cart));
  function lineInfo(l) {
    const it = find(l.k); const v = Array.isArray(it.v) ? it.v[l.v] : null;
    return { it, name: nm(it) + (v ? ` (${lang === 'en' ? v.le : v.l})` : ''), p: v ? v.p : it.v };
  }
  function addToCart(k, v, q, note) {
    const ex = cart.find(l => l.k === k && l.v === v && l.note === note);
    ex ? ex.q += q : cart.push({ k, v, q, note });
    save(); draw(); toast(t('added'));
    fab.classList.remove('pop'); void fab.offsetWidth; fab.classList.add('pop');
  }
  function draw() {
    const count = cart.reduce((s, l) => s + l.q, 0);
    $('.badge', fab).textContent = fmt(count); fab.classList.toggle('has', count > 0);
    let total = 0, daily = false;
    $('.lines', drawer).innerHTML = cart.map((l, i) => {
      const { it, name, p } = lineInfo(l); if (!p) daily = true; total += p * l.q;
      return `<li><img src="${pic(it.img)}" alt=""><div><b>${esc(name)}</b>${l.note ? `<small>${esc(l.note)}</small>` : ''}
        <span>${p ? fmt(p * l.q) + ' ' + t('cur') : t('daily')}</span></div>
        <div class="qty sm"><button type="button" data-i="${i}" data-d="1">+</button><b>${fmt(l.q)}</b><button type="button" data-i="${i}" data-d="-1">−</button></div></li>`;
    }).join('');
    $('.total', drawer).textContent = fmt(total) + ' ' + t('cur') + (daily ? ' +' : '');
    $('.daily-note', drawer).hidden = !daily;
    drawer.classList.toggle('empty', !cart.length);
  }
  const setOpen = o => { drawer.classList.toggle('open', o); root.classList.toggle('cart-open', o); drawer.setAttribute('aria-hidden', !o); };
  fab.onclick = () => setOpen(true);
  $$('[data-open-cart]').forEach(b => b.onclick = () => setOpen(true));
  $('.x', drawer).onclick = () => setOpen(false);
  $('.scrim').onclick = () => { setOpen(false); setMenu(false); };
  drawer.addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const l = cart[+b.dataset.i]; l.q += +b.dataset.d; if (l.q < 1) cart.splice(+b.dataset.i, 1); save(); draw();
  });
  $('.send', drawer).onclick = () => {
    if (!cart.length) return toast(t('emptyToast'));
    const lines = cart.map(l => { const { name, p } = lineInfo(l); return `• ${l.q} × ${name}${p ? ` = ${p * l.q} ${t('cur')}` : ` (${t('daily')})`}${l.note ? `\n   ${t('noteMsg')}: ${l.note}` : ''}`; });
    const total = cart.reduce((s, l) => s + (lineInfo(l).p || 0) * l.q, 0);
    const msg = `${t('hi')} ${lang === 'en' ? D.nameEn : D.name} 🐟\n\n${lines.join('\n')}\n\n${t('totalMsg')}: ${total} ${t('cur')}${cart.some(l => !lineInfo(l).p) ? ' ' + t('plusDaily') : ''}\n${t('nameMsg')}: ${$('.c-name', drawer).value || '-'}\n${t('addrMsg')}: ${$('.c-addr', drawer).value || '-'}`;
    window.open('https://wa.me/' + D.wa + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };

  function fly(card) {
    if (isLite()) return;
    const a = card.querySelector('.add').getBoundingClientRect(), b = fab.getBoundingClientRect();
    const d = document.createElement('i'); d.className = 'fly'; document.body.appendChild(d);
    d.animate([{ transform: `translate(${a.left}px,${a.top}px) scale(1)` }, { transform: `translate(${b.left + 16}px,${b.top + 16}px) scale(.3)`, opacity: .4 }],
      { duration: 650, easing: 'cubic-bezier(.5,-0.4,.6,1)' }).onfinish = () => d.remove();
  }
  let tt; function toast(s, ms = 1600) { const el = $('.toast'); el.textContent = s; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), ms); }

  // ---------- Reveals, split headings, counters
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  function split() {
    $$('[data-split]').forEach(el => {
      if (el.querySelector('.sw')) return;
      let i = 0;
      const walk = n => [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) f.append(w); else { const s = document.createElement('span'); s.className = 'sw'; s.style.setProperty('--i', i++); s.textContent = w; f.append(s); } }); c.replaceWith(f); }
        else if (c.nodeType === 1 && !c.matches('svg')) walk(c);
      });
      walk(el); el.classList.add('reveal'); rv.observe(el);
    });
  }
  const cv = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cv.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = isLite() ? 1 : 1400;
    const step = now => { const p = Math.min(1, (now - t0) / dur); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))) + (el.dataset.suffix || ''); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));

  // ---------- Language
  function applyLang() {
    root.lang = lang; root.dir = lang === 'en' ? 'ltr' : 'rtl';
    $$('[data-en]').forEach(el => { if (el.dataset.ar === undefined) el.dataset.ar = el.innerHTML; el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.ar; });
    $$('[data-en-ph]').forEach(el => { if (el.dataset.arPh === undefined) el.dataset.arPh = el.placeholder; el.placeholder = lang === 'en' ? el.dataset.enPh : el.dataset.arPh; });
    const tEn = document.body.dataset.titleEn; if (tEn) { if (!document.body.dataset.titleAr) document.body.dataset.titleAr = document.title; document.title = lang === 'en' ? tEn : document.body.dataset.titleAr; }
    $('h3', drawer).textContent = t('cart'); $('.cart-empty', drawer).textContent = t('empty'); $('.sum-l', drawer).textContent = t('total');
    $('.daily-note', drawer).textContent = t('dailyNote'); $('.c-name', drawer).placeholder = t('name'); $('.c-addr', drawer).placeholder = t('addr'); $('.send', drawer).textContent = t('send');
    $('.m-note span', modal).textContent = t('note'); $('textarea', modal).placeholder = t('notePh'); $('.m-add', modal).textContent = t('add'); $('.x', modal).setAttribute('aria-label', t('close'));
    $('.x', drawer).setAttribute('aria-label', t('close')); fab.setAttribute('aria-label', t('cartAria')); $('.totop').setAttribute('aria-label', t('top'));
    $$('[data-lang-toggle]').forEach(b => { b.textContent = lang === 'en' ? 'ع' : 'EN'; b.setAttribute('aria-label', t('lang')); });
    $$('[data-ah="year"]').forEach(e => e.textContent = fmt(new Date().getFullYear()).replace(/[,٬]/g, ''));
    $$('[data-count]').forEach(el => { if (el.dataset.done) el.textContent = fmt(el.dataset.count) + (el.dataset.suffix || ''); });
    renderMenu(); draw(); split(); liteLabel();
    $$('.reveal').forEach(el => rv.observe(el));
    $$('[data-split] .sw').forEach(s => s.closest('[data-split]').classList.contains('in') && 0);
    root.classList.remove('i18n-wait');
  }
  $$('[data-lang-toggle]').forEach(b => b.onclick = () => {
    lang = lang === 'en' ? 'ar' : 'en'; store('ah-lang', lang);
    $$('[data-split]').forEach(el => { el.classList.remove('in'); });
    $$('[data-split] .sw').forEach(s => s.replaceWith(s.textContent));
    $$('[data-split]').forEach(el => el.normalize());
    applyLang();
    // Already-seen sections stay visible after the switch
    $$('.reveal').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); });
  });

  // ---------- Theme (dark / light) with a circular reveal where supported
  const themeMeta = $('meta[name="theme-color"]');
  function paintThemeUI() {
    const dark = root.dataset.theme === 'dark';
    $$('[data-theme-toggle]').forEach(b => { b.innerHTML = dark ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>'; b.setAttribute('aria-label', dark ? t('light') : t('dark')); });
    if (themeMeta) themeMeta.content = getComputedStyle(document.body).backgroundColor;
  }
  let flipping = false;
  $$('[data-theme-toggle]').forEach(b => b.onclick = e => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const flip = () => { root.dataset.theme = next; store('ah-theme', next); paintThemeUI(); };
    if (!document.startViewTransition || isLite() || reduced || document.hidden || flipping) return flip();
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    // A skipped transition (fast double tap, tab switch) must still change the theme and must not throw
    let done = false; flipping = true;
    const vt = document.startViewTransition(() => { done = true; flip(); });
    vt.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.updateCallbackDone.catch(() => {});
    vt.finished.catch(() => {}).finally(() => { flipping = false; if (!done) { done = true; flip(); } });
    // Throttled or background tabs may never start the transition: change the theme anyway
    setTimeout(() => { if (!done) { done = true; try { vt.skipTransition(); } catch (e) {} flip(); } }, 400);
  });

  // ---------- Scroll: header state, progress bar, back-to-top ring, parallax (one rAF-throttled listener)
  const bar = $('.progress'), totop = $('.totop'), ring = $('.ring', totop), RING = 125.7;
  let par = [];
  const parIO = new IntersectionObserver(es => es.forEach(e => { e.target._on = e.isIntersecting; }), { rootMargin: '20% 0px' });
  const collectPar = () => { par = $$('[data-speed]'); par.forEach(el => parIO.observe(el)); };
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? y / max : 0;
    root.classList.toggle('scrolled', y > 40);
    bar.style.transform = `scaleX(${p})`;
    ring.style.strokeDashoffset = RING * (1 - p); totop.classList.toggle('show', y > innerHeight);
    if (isLite()) return;
    const mid = innerHeight / 2;
    for (const el of par) { if (!el._on) continue; const r = el.getBoundingClientRect(); el.style.translate = `0 ${((r.top + r.height / 2 - mid) * -+el.dataset.speed).toFixed(1)}px`; }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  totop.onclick = () => scrollTo({ top: 0, behavior: isLite() ? 'auto' : 'smooth' });

  // ---------- Desktop-only motion: tilt, magnetic buttons, cursor
  if (fine && !isLite()) {
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.tilt'); if (!c || isLite()) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -8 + 'deg');
      c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
    }, { passive: true });
    document.addEventListener('pointerout', e => { const c = e.target.closest && e.target.closest('.tilt'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
    document.addEventListener('pointermove', e => {
      const b = e.target.closest && e.target.closest('.btn,.magnet'); if (!b || isLite()) return;
      const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
    }, { passive: true });
    document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.btn,.magnet'); if (b && !b.contains(e.relatedTarget)) b.style.translate = ''; });

    document.body.insertAdjacentHTML('beforeend', '<i class="cursor"></i><i class="cursor-ring"></i>');
    const dot = $('.cursor'), rg = $('.cursor-ring'); let mx = -99, my = -99, rx = -99, ry = -99, moving = false;
    const loop = () => { rx += (mx - rx) * .18; ry += (my - ry) * .18; rg.style.transform = `translate(${rx}px,${ry}px)`; if (Math.abs(mx - rx) + Math.abs(my - ry) > .3) requestAnimationFrame(loop); else moving = false; };
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`;
      rg.classList.toggle('hot', !!(e.target.closest && e.target.closest('a,button,.card,input,textarea,label')));
      if (!moving) { moving = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => { mx = my = -99; });
  }

  // Click ripple on buttons
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn'); if (!b || isLite()) return;
    const r = b.getBoundingClientRect(), s = document.createElement('i'); s.className = 'ripple';
    s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px'; b.appendChild(s); setTimeout(() => s.remove(), 700);
  });

  // ---------- Lite toggle + automatic lite when the device drops frames
  function liteLabel() { $$('[data-lite-toggle]').forEach(b => b.textContent = isLite() ? t('liteOn') : t('liteOff')); }
  $$('[data-lite-toggle]').forEach(b => b.onclick = () => { store('ah-lite', isLite() ? '0' : '1'); location.reload(); });
  function probe() {
    if (isLite() || root.classList.contains('lite-forced')) return;
    let n = 0, t0 = 0;
    const f = now => {
      if (document.hidden) return;
      if (!t0) t0 = now;
      if (++n < 90) return requestAnimationFrame(f);
      const fps = n / ((now - t0) / 1000);
      if (fps < 38) { root.classList.add('lite'); liteLabel(); toast(t('autoLite'), 3200); }
    };
    requestAnimationFrame(f);
  }

  // ---------- Loader + boot
  const loader = $('[data-loader]');
  const hideLoader = () => { if (!loader || loader.classList.contains('done')) return; loader.classList.add('done'); root.classList.add('loaded'); setTimeout(() => loader.remove(), 900); };
  if (loader && !isLite()) { addEventListener('load', () => setTimeout(hideLoader, 350)); setTimeout(hideLoader, 1800); } else { loader && loader.remove(); root.classList.add('loaded'); }

  applyLang(); paintThemeUI(); collectPar(); onScroll();
  $$('[data-count]').forEach(el => cv.observe(el));
  addEventListener('load', () => setTimeout(probe, 1200));
  window.AHX.refresh = () => { collectPar(); $$('.reveal:not(.in)').forEach(el => rv.observe(el)); };
})();
