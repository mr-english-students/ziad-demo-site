(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  var themeBtn = $('#theme');
  function syncThemeBtn() {
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0a0b0f' : '#f6f3ec');
  }
  syncThemeBtn();
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('zd-theme', next); } catch (e) {}
    syncThemeBtn();
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menu');
  var links = $('#links');
  function closeMenu() {
    links.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  menuBtn.addEventListener('click', function () {
    var open = !links.classList.contains('open');
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('#links a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) closeMenu();
  });

  /* ---------- nav state + scrollspy ---------- */
  var nav = $('#nav');
  var sections = $$('main section[id]');
  var navLinks = $$('#links a');

  function onScroll() {
    nav.classList.toggle('stuck', window.scrollY > 8);
    var pos = window.scrollY + (parseInt(getComputedStyle(root).getPropertyValue('--nav-h'), 10) || 70) + 60;
    var current = sections[0] ? sections[0].id : '';
    sections.forEach(function (s) { if (s.offsetTop <= pos) current = s.id; });
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i % 6) * 0.04 + 's');
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- counters ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = target; return; }
    var start = performance.now(), dur = 1100;
    function step(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  /* ---------- toast ---------- */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ---------- demo links ---------- */
  $$('.demo-link').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toast('ده لينك تجريبي — لما الموقع يبقى باسمك هيتبدّل برابطك الحقيقي.');
    });
  });

  /* ---------- filters ---------- */
  var tabBtns = $$('.tabs [data-filter]');
  var works = $$('#works .work');
  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      tabBtns.forEach(function (b) { b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
      works.forEach(function (w) {
        var show = f === 'all' || w.getAttribute('data-cat') === f;
        w.classList.toggle('hide', !show);
        if (show) w.classList.add('in');
      });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lb-img'), lbTitle = $('#lb-title');
  var lbIndex = 0, visible = [];

  function openLb(i) {
    visible = works.filter(function (w) { return !w.classList.contains('hide'); });
    if (!visible.length) return;
    lbIndex = (i + visible.length) % visible.length;
    var w = visible[lbIndex];
    lbImg.src = w.getAttribute('data-full');
    lbImg.alt = w.getAttribute('data-title') || '';
    lbTitle.textContent = w.getAttribute('data-title') || '';
    if (typeof lb.showModal === 'function') lb.showModal();
    else lb.setAttribute('open', '');
  }
  works.forEach(function (w) {
    w.addEventListener('click', function () { openLb(visibleOrAll().indexOf(w)); });
  });
  function visibleOrAll() {
    return works.filter(function (w) { return !w.classList.contains('hide'); });
  }
  $('#lb-close').addEventListener('click', function () { lb.close(); });
  $('#lb-prev').addEventListener('click', function () { openLb(lbIndex - 1); });
  $('#lb-next').addEventListener('click', function () { openLb(lbIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') openLb(lbIndex + 1);
    if (e.key === 'ArrowRight') openLb(lbIndex - 1);
  });
})();
