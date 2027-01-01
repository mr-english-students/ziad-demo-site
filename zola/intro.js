/* ============================================================
   ZOLA — entrance screen (دخلة الاسم)
   Full-screen overlay: ZOLA wordmark + "Ziad" underneath, then
   the curtain lifts to reveal the site. Runs once per page load,
   skipped on deep links (a hash) and with reduced motion.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  // Deep link (#work …) or reduced motion: no intro at all.
  if (mq && mq.matches) return;
  if (window.location.hash && window.location.hash !== '#') return;

  var LIFT = 1720;   // curtain starts to lift
  var DONE = 2620;   // overlay removed

  var CSS = [
    '#zola-intro{position:fixed;inset:0;z-index:400;display:grid;place-items:center;overflow:hidden;',
    'background:radial-gradient(70% 60% at 50% 38%,#12324D 0%,#081726 60%,#050E17 100%);',
    'color:#EAF4FB;pointer-events:none;',
    '-webkit-clip-path:inset(0);clip-path:inset(0);',
    'animation:ziWipe .78s cubic-bezier(.8,0,.2,1) ' + LIFT + 'ms forwards}',

    '#zola-intro::before{content:"";position:absolute;inset:-30% -10%;',
    'background:radial-gradient(38% 34% at 50% 42%,rgba(79,168,216,.30),transparent 70%);',
    'animation:ziGlow 1.7s ease-out both}',

    '.zi-inner{position:relative;z-index:2;display:grid;justify-items:center;padding:0 18px;text-align:center}',

    '.zi-mark{direction:ltr;unicode-bidi:isolate;display:flex;justify-content:center;',
    "font-family:'Cinzel',Georgia,serif;font-weight:700;letter-spacing:.14em;",
    'font-size:clamp(60px,19.5vw,148px);line-height:1;padding-inline-start:.14em;',
    'filter:drop-shadow(0 12px 40px rgba(79,168,216,.35))}',
    '.zi-mark span{display:inline-block;opacity:0;',
    'background:linear-gradient(175deg,#FFFFFF 8%,#BFE3F5 48%,#4FA8D8 100%);',
    '-webkit-background-clip:text;background-clip:text;color:transparent;',
    'animation:ziIn .92s cubic-bezier(.22,.7,.25,1) both;',
    'animation-delay:calc(150ms + var(--i) * 92ms)}',

    '.zi-rule{width:min(190px,42vw);height:1px;margin:16px 0 13px;opacity:0;',
    'background:linear-gradient(90deg,transparent,#D9BC85,transparent);',
    'animation:ziFade .7s ease-out .98s both}',

    '.zi-name{direction:ltr;unicode-bidi:isolate;opacity:0;',
    "font-family:'Cinzel',Georgia,serif;font-weight:600;",
    'font-size:clamp(15px,4.6vw,23px);letter-spacing:.42em;padding-inline-start:.42em;',
    'color:#CFE9F8;animation:ziUp .8s cubic-bezier(.22,.7,.25,1) 1.02s both}',

    '@keyframes ziIn{from{opacity:0;transform:translateY(24px) scale(.94);filter:blur(10px)}',
    'to{opacity:1;transform:none;filter:blur(0)}}',
    '@keyframes ziUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}',
    '@keyframes ziFade{from{opacity:0;transform:scaleX(.4)}to{opacity:.85;transform:none}}',
    '@keyframes ziGlow{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:none}}',
    '@keyframes ziWipe{from{-webkit-clip-path:inset(0);clip-path:inset(0)}',
    'to{-webkit-clip-path:inset(0 0 100% 0);clip-path:inset(0 0 100% 0);visibility:hidden}}',

    'html.zi-lock{overflow:hidden}',
    /* hold the hero entrance until the curtain lifts, so it is not wasted underneath */
    'html.zi-hold .hero .kicker,html.zi-hold .hero .wm-l,html.zi-hold .hero .wm-rule,',
    'html.zi-hold .hero .tagline,html.zi-hold .hero .stage,html.zi-hold .hero .cta',
    '{animation-play-state:paused!important}',

    '@media (prefers-reduced-motion:reduce){#zola-intro{display:none!important}}'
  ].join('');

  function finish() {
    try {
      root.classList.remove('zi-hold');
      root.classList.remove('zi-lock');
      var old = doc.getElementById('zola-intro');
      if (old && old.parentNode) old.parentNode.removeChild(old);
    } catch (e) {}
  }

  try {
    var style = doc.createElement('style');
    style.id = 'zola-intro-css';
    style.appendChild(doc.createTextNode(CSS));
    (doc.head || root).appendChild(style);

    var wrap = doc.createElement('div');
    wrap.id = 'zola-intro';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<div class="zi-inner">' +
        '<div class="zi-mark">' +
          '<span style="--i:0">Z</span>' +
          '<span style="--i:1">O</span>' +
          '<span style="--i:2">L</span>' +
          '<span style="--i:3">A</span>' +
        '</div>' +
        '<div class="zi-rule"></div>' +
        '<div class="zi-name">Ziad</div>' +
      '</div>';

    root.classList.add('zi-lock', 'zi-hold');
    (doc.body || root).insertBefore(wrap, (doc.body || root).firstChild);

    // let the hero entrance play as the curtain lifts
    window.setTimeout(function () { root.classList.remove('zi-hold'); }, LIFT - 40);
    window.setTimeout(function () { root.classList.remove('zi-lock'); }, LIFT - 40);
    window.setTimeout(finish, DONE);

    // if the page is restored from the back/forward cache, never replay it
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) finish(); });
    window.addEventListener('pagehide', finish);
  } catch (err) {
    finish();
  }
})();
