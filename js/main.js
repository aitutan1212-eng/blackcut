/* =========================================================
   BLACK CUT — скрипты сайта
   ========================================================= */

/* ---------- НАСТРОЙКИ: поменяйте под себя ---------- */
const CONFIG = {
  // Номер WhatsApp в международном формате, только цифры, без "+".
  // Пример формата: 79001234567. Пока стоит пустая строка — WhatsApp откроется
  // с выбором контакта, а в контактах будет видна подсказка.
  whatsappNumber: '',
  // Часы работы (для индикатора «Открыто / Закрыто»)
  openHour: 10,
  closeHour: 22,
  // Шаг слотов времени в форме записи (в минутах)
  slotStep: 30,
};

(function () {
  'use strict';

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  /* ---------- WhatsApp ---------- */
  function waLink(text) {
    const num = String(CONFIG.whatsappNumber || '').replace(/\D/g, '');
    const q = text ? '?text=' + encodeURIComponent(text) : '';
    return num ? `https://wa.me/${num}${q}` : `https://wa.me/${q}`;
  }

  function formatPhone(num) {
    const d = String(num).replace(/\D/g, '');
    if (d.length === 11 && d[0] === '7') {
      return `+7 ${d.slice(1, 4)} ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9)}`;
    }
    return '+' + d;
  }

  function initWhatsApp() {
    $$('.js-wa').forEach((el) => {
      const text = el.dataset.waText || '';
      if (el.tagName === 'A') {
        el.href = waLink(text);
        el.target = '_blank';
        el.rel = 'noopener';
      } else {
        el.addEventListener('click', () => window.open(waLink(text), '_blank', 'noopener'));
      }
    });
    if (CONFIG.whatsappNumber) {
      $$('.js-wa-number').forEach((el) => { el.textContent = formatPhone(CONFIG.whatsappNumber); });
    }
  }

  /* ---------- Шапка ---------- */
  function initHeader() {
    const header = $('#header');
    const waFloat = $('.wa-float');
    const footer = $('.footer');
    let ticking = false;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();

    // Прячем плавающую кнопку, когда видна форма записи или подвал
    if ('IntersectionObserver' in window && waFloat) {
      const hideFor = new Set();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { e.isIntersecting ? hideFor.add(e.target) : hideFor.delete(e.target); });
        waFloat.classList.toggle('is-hidden', hideFor.size > 0);
      }, { threshold: 0.15 });
      [$('#bookingForm'), footer].forEach((el) => el && io.observe(el));
    }
  }

  /* ---------- Мобильное меню ---------- */
  function initMenu() {
    const burger = $('#burger');
    const nav = $('#nav');
    if (!burger || !nav) return;
    const mq = window.matchMedia('(max-width: 960px)');

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      document.body.classList.toggle('no-scroll', open);
      if (open) {
        const first = $('.nav__link', nav);
        first && setTimeout(() => first.focus({ preventScroll: true }), 350);
      }
    };

    burger.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    $$('a', nav).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); burger.focus(); }
    });
    const onChange = () => { if (!mq.matches) setOpen(false); };
    mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange);
  }

  /* ---------- Подсветка активного пункта меню ---------- */
  function initActiveLinks() {
    if (!('IntersectionObserver' in window)) return;
    const links = $$('.nav__link');
    const map = new Map(links.map((l) => [l.getAttribute('href').slice(1), l]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove('is-active'));
          const link = map.get(e.target.id);
          link && link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); s && io.observe(s); });
  }

  /* ---------- Анимации появления ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Вкладки прайса ---------- */
  function initTabs() {
    const tabs = $$('.tab');
    const activate = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) { panel.hidden = !on; panel.classList.toggle('is-active', on); }
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); n.focus(); activate(n); }
      });
    });
  }

  /* ---------- Лайтбокс ---------- */
  function initLightbox() {
    const box = $('#lightbox');
    const btns = $$('.g-item__btn');
    if (!box || !btns.length) return;
    const img = $('.lightbox__img', box);
    const cap = $('.lightbox__caption', box);
    let index = 0;
    let lastFocus = null;

    const items = () => btns.filter((b) => b.querySelector('img')); // только загруженные фото

    const show = (i) => {
      const list = items();
      if (!list.length) return;
      index = (i + list.length) % list.length;
      const b = list[index];
      const thumb = b.querySelector('img');
      img.classList.add('is-loading');
      img.onload = () => img.classList.remove('is-loading');
      img.onerror = () => {
        img.onerror = null;
        img.classList.remove('is-loading');
        img.src = thumb.currentSrc || thumb.src;
      };
      img.src = b.dataset.full;
      img.alt = thumb.alt;
      cap.textContent = thumb.alt;
    };

    const open = (btn) => {
      const list = items();
      const i = list.indexOf(btn);
      if (i < 0) return;
      lastFocus = document.activeElement;
      box.hidden = false;
      document.body.classList.add('no-scroll');
      show(i);
      requestAnimationFrame(() => box.classList.add('is-open'));
      $('.lightbox__close', box).focus();
    };

    const close = () => {
      box.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      setTimeout(() => { box.hidden = true; img.removeAttribute('src'); }, 350);
      lastFocus && lastFocus.focus();
    };

    btns.forEach((b) => b.addEventListener('click', () => open(b)));
    $('.lightbox__close', box).addEventListener('click', close);
    $('.lightbox__nav--prev', box).addEventListener('click', () => show(index - 1));
    $('.lightbox__nav--next', box).addEventListener('click', () => show(index + 1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });

    document.addEventListener('keydown', (e) => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    });

    // Свайпы на iPhone
    let x0 = null, y0 = null;
    box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
      x0 = y0 = null;
    }, { passive: true });
  }

  /* ---------- Форма записи ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function initBooking() {
    const form = $('#bookingForm');
    if (!form) return;
    const date = $('#bDate');
    const time = $('#bTime');

    const today = new Date();
    const max = new Date(); max.setDate(max.getDate() + 60);
    date.min = isoDate(today);
    date.max = isoDate(max);

    const fillTimes = () => {
      const prev = time.value;
      time.innerHTML = '<option value="">--:--</option>';
      const now = new Date();
      const isToday = date.value === isoDate(now);
      for (let m = CONFIG.openHour * 60; m < CONFIG.closeHour * 60; m += CONFIG.slotStep) {
        if (isToday && m <= now.getHours() * 60 + now.getMinutes() + 30) continue;
        const v = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
        const o = new Option(v, v);
        if (v === prev) o.selected = true;
        time.add(o);
      }
      if (time.options.length === 1 && date.value) {
        const o = new Option('Нет свободных слотов', '');
        o.disabled = true;
        time.add(o);
      }
    };
    date.addEventListener('change', fillTimes);
    fillTimes();

    const validate = () => {
      let ok = true;
      $$('[required]', form).forEach((f) => {
        let valid = f.value.trim() !== '';
        if (valid && f === date) valid = f.value >= f.min && f.value <= f.max;
        f.closest('.field').classList.toggle('has-error', !valid);
        if (!valid && ok) { f.focus(); ok = false; }
      });
      return ok;
    };

    $$('input, select, textarea', form).forEach((f) => {
      f.addEventListener('input', () => f.closest('.field').classList.remove('has-error'));
      f.addEventListener('change', () => f.closest('.field').classList.remove('has-error'));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) return;
      const data = new FormData(form);
      const [y, mo, d] = String(data.get('date')).split('-');
      const lines = [
        'Здравствуйте! Хочу записаться в BLACK CUT.',
        '',
        `Имя: ${String(data.get('name')).trim()}`,
        `Услуга: ${data.get('service')}`,
        `Дата: ${d}.${mo}.${y}`,
        `Время: ${data.get('time')}`,
      ];
      const comment = String(data.get('comment') || '').trim();
      if (comment) lines.push(`Комментарий: ${comment}`);
      // location.href надёжнее window.open на iPhone (не блокируется Safari)
      window.location.href = waLink(lines.join('\n'));
    });
  }

  /* ---------- Открыто / Закрыто ---------- */
  function initOpenStatus() {
    const el = $('#openStatus');
    if (!el) return;
    const h = new Date().getHours();
    const open = h >= CONFIG.openHour && h < CONFIG.closeHour;
    el.textContent = open ? 'Сейчас открыто' : 'Сейчас закрыто';
    el.classList.add(open ? 'is-open' : 'is-closed');
  }

  /* ---------- Старт ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  initWhatsApp();
  initHeader();
  initMenu();
  initActiveLinks();
  initReveal();
  initTabs();
  initLightbox();
  initBooking();
  initOpenStatus();
})();
