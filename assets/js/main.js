/* xvost.uz — меню, галереи, форма заявки */
(function () {
  'use strict';

  /* ===== Настройка формы =====
     Адрес, который принимает заявки. Адрес сайта должен совпадать с SITE_ORIGIN в настройках приёма.
     Пока адрес пустой, форма не отправляет данные и предлагает клиенту позвонить. */
  var FORM_ENDPOINT = 'https://xvost-bot.perry9408790.workers.dev/lead';
  var PHONE_DISPLAY = '+998 [__] [___-__-__]';
  var PHONE_LINK = 'tel:+998000000000';

  /* ===== Мобильное меню ===== */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };
    menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
  }

  /* ===== Галереи: свайп пальцем (нативная прокрутка) + стрелки на ПК ===== */
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var track = g.querySelector('.gallery__track');
    var slides = track.children;
    var prev = g.querySelector('.gallery__arrow--prev');
    var next = g.querySelector('.gallery__arrow--next');
    var dotsBox = g.querySelector('.gallery__dots');
    if (slides.length < 2) { g.classList.add('gallery--single'); return; }
    var dots = [];
    for (var i = 0; i < slides.length; i++) dots.push(dotsBox.appendChild(document.createElement('span')));

    function index() { return Math.round(track.scrollLeft / track.clientWidth); }
    function update() {
      var n = index();
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === n); });
      prev.disabled = n <= 0;
      next.disabled = n >= slides.length - 1;
      for (var k = 0; k < slides.length; k++) slides[k].setAttribute('aria-hidden', String(k !== n));
    }
    function go(n) {
      n = Math.max(0, Math.min(slides.length - 1, n));
      track.scrollTo({ left: n * track.clientWidth });
    }
    prev.addEventListener('click', function () { go(index() - 1); });
    next.addEventListener('click', function () { go(index() + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
    });
    var t;
    track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ===== Видео: не крутить, если пользователь просит меньше анимации ===== */
  var video = document.querySelector('.hero__media video');
  if (video && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
  }

  /* ===== Форма заявки ===== */
  var form = document.getElementById('order-form');
  if (form) {
    var msg = form.querySelector('.form__msg');
    var phone = form.elements.phone;

    phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+998 '; });
    phone.addEventListener('input', function () {
      var d = phone.value.replace(/\D/g, '');
      if (d.indexOf('998') !== 0) d = '998' + d;
      d = d.slice(0, 12);
      var p = '+998';
      if (d.length > 3) p += ' ' + d.slice(3, 5);
      if (d.length > 5) p += ' ' + d.slice(5, 8);
      if (d.length > 8) p += '-' + d.slice(8, 10);
      if (d.length > 10) p += '-' + d.slice(10, 12);
      phone.value = p;
    });

    function show(text, type) {
      msg.className = 'form__msg' + (type ? ' is-' + type : '');
      msg.innerHTML = text;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name;
      var consent = form.elements.consent;
      var digits = phone.value.replace(/\D/g, '');
      name.setAttribute('aria-invalid', String(!name.value.trim()));
      phone.setAttribute('aria-invalid', String(digits.length !== 12));
      if (!name.value.trim()) { show('Напишите, как к вам обращаться.', 'error'); name.focus(); return; }
      if (digits.length !== 12) { show('Проверьте номер телефона: +998 и 9 цифр.', 'error'); phone.focus(); return; }
      if (!consent.checked) { show('Нужно согласие на обработку персональных данных.', 'error'); consent.focus(); return; }

      if (!FORM_ENDPOINT) {
        show('Онлайн-заявки скоро заработают. Пока позвоните нам: <a href="' + PHONE_LINK + '">' + PHONE_DISPLAY + '</a>', 'error');
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      show('Отправляем…');
      var data = new FormData();
      data.append('name', name.value.trim());
      data.append('phone', phone.value);
      data.append('consent', 'on');
      fetch(FORM_ENDPOINT, { method: 'POST', body: data }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        show('Спасибо! Мы перезвоним или напишем вам в рабочее время (Пн–Пт, 10:00–18:00).', 'ok');
      }).catch(function () {
        show('Не получилось отправить. Проверьте интернет и попробуйте ещё раз.', 'error');
      }).then(function () { btn.disabled = false; });
    });
  }

  /* ===== Год в подвале ===== */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
