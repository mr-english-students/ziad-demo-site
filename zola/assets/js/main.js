/* ZOLA — interactions (vanilla, no dependencies) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  var root = document.documentElement;
  var themeBtn = $('#theme');
  function syncTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(dark));
      themeBtn.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
    }
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#071320' : '#EFF7FC');
  }
  syncTheme();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('zola-theme', next); } catch (e) {}
      syncTheme();
    });
  }

  /* ---------- nav ---------- */
  var header = $('#nav');
  var menu = $('#menu');
  var links = $('#links');
  function onScroll() {
    if (header) header.classList.toggle('stuck', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeMenu() {
    if (!links || !menu) return;
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
  if (menu && links) {
    menu.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
  }
  document.addEventListener('click', function (e) {
    if (!links || !links.classList.contains('open')) return;
    if (!e.target.closest('#links') && !e.target.closest('#menu')) closeMenu();
  });

  /* ---------- scroll spy ---------- */
  var navLinks = $$('#links a[href^="#"]');
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- reveal ---------- */
  var revs = $$('.rev');
  if (reduce || !('IntersectionObserver' in window)) {
    revs.forEach(function (el) { el.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revs.forEach(function (el) { ro.observe(el); });
  }

  /* ---------- filters ---------- */
  var grid = $('#grid');
  var chips = $$('.chip');
  var cards = grid ? $$('.card', grid) : [];
  var visible = cards.slice();

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('on', on);
        c.setAttribute('aria-selected', String(on));
      });
      visible = [];
      cards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-cat') === f;
        card.hidden = !show;
        if (show) visible.push(card);
      });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCnt = $('#lbCnt');
  var cur = 0;

  function paint() {
    if (!visible.length) return;
    var card = visible[cur];
    var img = $('img', card);
    lbImg.src = card.getAttribute('data-full') || img.src;
    lbImg.alt = img.alt || '';
    lbCap.textContent = card.getAttribute('data-title') || '';
    lbCnt.textContent = (cur + 1) + ' / ' + visible.length;
    lbImg.style.opacity = '0';
    requestAnimationFrame(function () { lbImg.style.opacity = '1'; });
  }
  function open(i) {
    if (!visible.length) return;
    cur = i;
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
    paint();
  }
  function close() {
    lb.classList.remove('on');
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
  }
  function step(d) {
    if (!visible.length) return;
    cur = (cur + d + visible.length) % visible.length;
    paint();
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function (e) {
      e.preventDefault();
      open(visible.indexOf(card));
    });
  });

  $('#lbX').addEventListener('click', close);
  $('#lbNext').addEventListener('click', function () { step(1); });
  $('#lbPrev').addEventListener('click', function () { step(-1); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb) close();
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(1);
    else if (e.key === 'ArrowRight') step(-1);
  });

  var sx = 0, sy = 0;
  lb.addEventListener('touchstart', function (e) {
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? -1 : 1);
  }, { passive: true });
})();
