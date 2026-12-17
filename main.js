/* Pearl Werbach · small page scripts. No libraries. */

/* Contact: build the email address on click so it never sits in the HTML.
   Fill in the site-only alias (Firefox Relay or SimpleLogin) below before launch,
   split at the @ so the full address never appears as one string. */
(function () {
  var btn = document.getElementById('show-email');
  var out = document.getElementById('email-out');
  if (!btn || !out) return;
  var user = 'pearl.banjo686';
  var host = ['silomails', 'com'];
  btn.addEventListener('click', function () {
    if (!user || !host.length) return;
    out.textContent = user + String.fromCharCode(64) + host.join('.');
    out.hidden = false;
    btn.hidden = true;
  });
})();

/* Now: pad the Questions block to a whole number of 34px ruled lines,
   so the section after it (Reading) starts on a line. */
(function () {
  var el = document.querySelector('[data-ruled-pad]');
  if (!el) return;
  var LINE = 34, pad = 0;
  function fit() {
    var raw = el.offsetHeight - pad;
    var next = (LINE - (Math.round(raw) % LINE)) % LINE;
    if (next !== pad) { pad = next; el.style.paddingBottom = pad + 'px'; }
  }
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(el);
  window.addEventListener('load', fit);
  fit();
})();

/* Outside: the polaroid spread.
   Desktop: the stage pins while you scroll a 4600px track and the photos deal from a pile (CSS scroll timeline).
   Phones (<760px): two columns running down the page, not pinned, no deal.
   Tap a photo to bring it forward, again to turn it over (when it has a back), again or tap the veil to put it back. */
(function () {
  var wrap = document.getElementById('dealwrap');
  if (!wrap) return;
  var stage = wrap.querySelector('.stage');
  var spread = wrap.querySelector('.spread');
  var scrim = spread.querySelector('.scrim');
  var cards = [].slice.call(spread.querySelectorAll('.deal'));
  var cues = [].slice.call(wrap.querySelectorAll('.cue'));
  var ORDER = ['fox', 'flowers', 'wallplant', 'beach', 'canyon', 'tideflats', 'lakelog', 'child', 'flicker', 'logcreek', 'backpacking', 'birdhands', 'newt', 'hotsprings', 'calitent'];
  var n = cards.length;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var focus = null, flipped = false, L = {};

  function rank(c) { return ORDER.indexOf(c.dataset.id); }

  function layout() {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var mob = vw < 760, NAV = mob ? 45 : 65;
    var SH = Math.max(420, Math.min(860, vh - NAV)), ROWS = Math.ceil(n / 2), RG = 290;
    var k = mob ? (vw - 24) / 470 : Math.min(1, (vw - 24) / 1320, SH / 860);
    var CH = Math.round(((ROWS - 1) * RG + 330) * k + 48), WH = mob ? CH : 4600;
    L = { mob: mob, SH: SH, k: k, vw: vw };

    wrap.style.height = WH + 'px';
    stage.style.position = mob ? 'relative' : 'sticky';
    stage.style.top = NAV + 'px';
    stage.style.height = (mob ? CH : SH) + 'px';
    spread.style.transform = 'scale(' + k + ')';

    cards.forEach(function (c, i) {
      var x = +c.dataset.x, y = +c.dataset.y;
      if (mob) {
        // Order in the markup keeps the two landscape photos on different rows.
        var col = i % 2, row = Math.floor(i / 2), last = i === n - 1 && n % 2 === 1;
        x = last ? 0 : (col ? 118 : -118) + ((i * 37) % 17) - 8;
        y = (row - (ROWS - 1) / 2) * RG + ((i * 53) % 21) - 10;
      }
      c._x = x; c._y = y;
      var d = n - 1 - rank(c);
      c.style.setProperty('--x', x + 'px');
      c.style.setProperty('--y', y + 'px');
      c.style.setProperty('--r', c.dataset.r + 'deg');
      c.style.setProperty('--pr', c.dataset.pr + 'deg');
      c.style.setProperty('--a', (3 + d * 6) + '%');
      c.style.setProperty('--b', (12 + d * 6) + '%');
    });

    // Where each clip should start playing: once it has been dealt.
    cues.forEach(function (el) {
      var r = ORDER.indexOf(el.dataset.cue), d = n - 1 - r;
      var at = r === 0 ? (12 + (n - 2) * 6) : (3 + d * 6);
      el.style.top = mob ? '0px' : Math.round(SH + (WH - SH) * at / 100) + 'px';
    });
    apply();
  }

  function liftScale(c) {
    var cw = +c.dataset.cw, ch = +c.dataset.ch;
    var s = cw > ch ? 1.6 : 1.75;
    if (L.k >= 1) return s;
    var fit = Math.min(L.vw * 0.86 / (cw * L.k), L.SH * 0.8 / (ch * L.k));
    return Math.min(s / L.k, fit);
  }

  function apply() {
    cards.forEach(function (c) {
      var btn = c.querySelector('.pbtn'), flip = c.querySelector('.flip');
      var on = c === focus, hasBack = !!c.querySelector('.back'), alt = c.dataset.alt;
      c.style.zIndex = on ? 100 : rank(c) + 1;
      btn.style.transform = on
        ? 'rotate(' + (-c.dataset.r) + 'deg) translate(' + (-c._x) + 'px,' + (L.mob ? 0 : -c._y) + 'px) scale(' + liftScale(c) + ')'
        : '';
      flip.style.transform = on && flipped ? 'rotateY(180deg)' : '';
      btn.setAttribute('aria-label', !on ? 'Bring forward: ' + alt : (flipped || !hasBack ? 'Put back: ' + alt : 'Turn over: ' + alt));
    });
    scrim.hidden = !focus;
  }

  cards.forEach(function (c) {
    c.querySelector('.pbtn').addEventListener('click', function () {
      if (focus !== c) { focus = c; flipped = false; }
      else if (!flipped && c.querySelector('.back')) { flipped = true; }
      else { focus = null; flipped = false; }
      apply();
    });
  });
  scrim.addEventListener('click', function () { focus = null; flipped = false; apply(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && focus) { var b = focus.querySelector('.pbtn'); focus = null; flipped = false; apply(); b.focus(); }
  });

  // The newt and fox clips loop once dealt; nothing plays with reduced motion on.
  if (!still && 'IntersectionObserver' in window) {
    cues.forEach(function (el) {
      var card = spread.querySelector('.deal[data-id="' + el.dataset.cue + '"]');
      var v = card && card.querySelector('video');
      if (!v) return;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        });
      }).observe(el);
    });
  }

  window.addEventListener('resize', layout);
  layout();
})();
