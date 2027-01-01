/* Pearl Werbach · small page scripts. No libraries. */

/* Contact: build the email address on click so it never sits in the HTML
   as one string. */
(function () {
  var btn = document.getElementById('show-email');
  var out = document.getElementById('email-out');
  if (!btn || !out) return;
  var user = 'me';
  var host = ['pearlwerbach', 'com'];
  btn.addEventListener('click', function (e) {
    if (!user || !host.length) return;
    var addr = user + String.fromCharCode(64) + host.join('.');
    var a = document.createElement('a');
    a.href = 'mai' + 'lto:' + addr;
    a.textContent = addr;
    var copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'copybtn';
    var ICON_COPY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5V5.5a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/></svg>';
    var ICON_DONE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    copy.innerHTML = ICON_COPY;
    copy.setAttribute('aria-label', 'Copy email');
    copy.title = 'Copy email';
    var t;
    copy.addEventListener('click', function () {
      function done() {
        copy.innerHTML = ICON_DONE;
        copy.classList.add('done');
        copy.title = 'Copied';
        copy.setAttribute('aria-label', 'Copied');
        clearTimeout(t);
        t = setTimeout(function () {
          copy.innerHTML = ICON_COPY;
          copy.classList.remove('done');
          copy.title = 'Copy email';
          copy.setAttribute('aria-label', 'Copy email');
        }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(done, function () {});
      } else {
        var r = document.createRange(); r.selectNodeContents(a);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        try { if (document.execCommand('copy')) done(); } catch (e) {}
        sel.removeAllRanges();
      }
    });
    out.textContent = '';
    out.appendChild(a);
    out.appendChild(copy);
    out.hidden = false;
    btn.hidden = true;
    if (e.detail === 0) a.focus(); // keyboard: keep focus in place of the vanished button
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
  var ORDER = ['fox', 'flowers', 'seacucumbers', 'beach', 'canyon', 'lakecali', 'flicker', 'logcreek', 'bouldering', 'jam', 'tart', 'newt'];
  var n = cards.length;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var focus = null, flipped = false, L = {};

  function rank(c) { return ORDER.indexOf(c.dataset.id); }

  function layout() {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var mob = vw < 760, bar = document.querySelector('.bar'), NAV = bar ? bar.offsetHeight : (mob ? 45 : 65);
    var SH = Math.max(420, Math.min(860, vh - NAV)), ROWS = Math.ceil(n / 2), RG = mob ? 360 : 290;
    var k = mob ? (vw - 24) / 600 : Math.min(1, (vw - 24) / 1420, SH / 950);
    var CH = Math.round(((ROWS - 1) * RG + 410) * k + 48), WH = mob ? CH : 4600;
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
        x = last ? 0 : (col ? 150 : -150) + ((i * 37) % 17) - 8;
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
    dealJS();
  }

  // Safari and Firefox have no scroll-driven animations yet, so deal the pile from script there.
  var scrollTL = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  function dealJS() {
    if (scrollTL) return;
    var off = L.mob || still, p = 1;
    if (!off) {
      var r = wrap.getBoundingClientRect(), span = r.height - window.innerHeight;
      p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * 100 : 100;
    }
    cards.forEach(function (c) {
      if (off) { c.style.transform = ''; return; }
      var a = parseFloat(c.style.getPropertyValue('--a')), b = parseFloat(c.style.getPropertyValue('--b'));
      var t = Math.min(1, Math.max(0, (p - a) / (b - a)));
      var rot = (+c.dataset.pr) + ((+c.dataset.r) - (+c.dataset.pr)) * t;
      c.style.transform = 'translate(' + (c._x * t) + 'px,' + (c._y * t) + 'px) rotate(' + rot + 'deg)';
    });
  }
  if (!scrollTL) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; dealJS(); });
    }, { passive: true });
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
  // Any click that isn't on the lifted photo puts it back, wherever on the page it lands
  // (the veil only covers the photo stage). A click on another photo just closes, too.
  document.addEventListener('click', function (e) {
    if (!focus || focus.querySelector('.pbtn').contains(e.target)) return;
    focus = null; flipped = false; apply();
    if (e.target.closest && e.target.closest('.pbtn')) { e.preventDefault(); e.stopPropagation(); }
  }, true);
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

/* Work: show the small bar name only after the big hero name has scrolled under the bar. */
(function () {
  var mark = document.querySelector('.navin'), hero = document.querySelector('.hero');
  if (!mark) return;
  if (!hero) { mark.classList.add('on'); return; }
  var name = hero.querySelector('h1') || hero, bar = document.querySelector('.bar');
  function check() {
    var limit = bar ? bar.offsetHeight : 60;
    mark.classList.toggle('on', name.getBoundingClientRect().bottom < limit);
  }
  document.addEventListener('scroll', check, { capture: true, passive: true });
  window.addEventListener('resize', check);
  check();
})();

/* Nav underline: remember where it was when a tab is clicked, then on the new
   page start it there and let it glide over (Pearl, 2026-12-30). Works in every
   browser, since it doesn't rely on cross-page view transitions. */
(function () {
  var nl = document.querySelector('.bar .nl');
  var line = nl && nl.querySelector('.nav-line');
  if (!line) return;
  var KEY = 'navLineFrom';
  function spot(el) {
    var r = el.getBoundingClientRect(), n = nl.getBoundingClientRect();
    return { x: r.left - n.left, w: r.width };
  }
  [].forEach.call(nl.querySelectorAll('a'), function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      try { sessionStorage.setItem(KEY, JSON.stringify(spot(line))); } catch (err) {}
    });
  });
  var from = null;
  try { from = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (err) {}
  if (!from || !from.w) return;
  // Browsers with cross-document view transitions slide the line themselves (vt.js, styles.css).
  if (document.documentElement.classList.contains('vt-cross')) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var to = spot(line);
  if (Math.abs(from.x - to.x) < 2 || !to.w) return;
  line.style.transform = 'translateX(' + (from.x - to.x) + 'px) scaleX(' + (from.w / to.w) + ')';
  // Let the browser actually show the new page with the line at the old tab
  // before it starts moving. Starting in the same frame as the first paint made
  // the glide finish before anything was on screen, so it looked like a jump.
  function go() {
    line.getBoundingClientRect();
    line.classList.add('glide');
    line.style.transform = '';
  }
  function afterPaint() {
    requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(go, 60); }); });
  }
  afterPaint();
})();

/* Intro photo: on wide screens it takes the height of the text beside it. Hold that
   height while the education panel opens, so the photo stays still instead of
   growing and shrinking (Pearl, 2026-12-30). */
(function () {
  var photo = document.querySelector('.intro-in > .headshot');
  var edu = document.querySelector('.id-card .edu-more');
  if (!photo || !edu || !window.matchMedia) return;
  var wide = window.matchMedia('(min-width: 960px)');
  function hold() {
    if (!wide.matches) { photo.style.height = ''; return; }
    if (edu.open) return;
    photo.style.height = '';
    photo.style.height = photo.getBoundingClientRect().height + 'px';
  }
  var s = edu.querySelector('summary');
  if (s) s.addEventListener('click', hold, true);
  window.addEventListener('resize', function () { if (!edu.open) photo.style.height = ''; });
})();

/* Work: + rows. Chromium animates the opening in CSS (::details-content). Safari and Firefox
   would pop open, so animate the height and fade there. Skipped when reduced motion is on. */
(function () {
  if (window.CSS && CSS.supports && CSS.supports('interpolate-size: allow-keywords')) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var rows = [].slice.call(document.querySelectorAll('details.row, details.edu-more'));
  if (!rows.length || !Element.prototype.animate) return;
  var EASE = 'cubic-bezier(.4, 0, .2, 1)', DUR = 480; // same glide as styles.css --expand
  // The browser closes a same-name row instantly; take over that job so the closing row animates too.
  rows.forEach(function (d) { var nm = d.getAttribute('name'); if (nm) { d.dataset.group = nm; d.removeAttribute('name'); } });

  function run(d, opening) {
    var m = d.querySelector('.more') || d.querySelector('.facts');
    if (!m) { d.open = opening; return; }
    if (d._anim) d._anim.cancel();
    d._closing = !opening;
    if (opening) d.open = true;
    var h = m.scrollHeight;
    // Animate the panel's top margin too, so nothing snaps into place when it finishes (Pearl, 2026-12-31)
    var mt = getComputedStyle(m).marginTop;
    d.classList.toggle('closing', !opening);
    m.style.overflow = 'hidden';
    var a = m.animate(
      opening ? [{ height: '0px', marginTop: '0px', opacity: 0 }, { height: h + 'px', marginTop: mt, opacity: 1 }]
              : [{ height: h + 'px', marginTop: mt, opacity: 1 }, { height: '0px', marginTop: '0px', opacity: 0 }],
      { duration: opening ? DUR : 380, easing: EASE });
    d._anim = a;
    var done = false;
    function end() {
      if (done || d._anim !== a) return;
      done = true;
      d._anim = null;
      d._closing = false;
      m.style.overflow = '';
      d.classList.remove('closing');
      if (!opening) d.open = false;
    }
    a.onfinish = end;
    setTimeout(end, (opening ? DUR : 380) + 60); // in case a background tab never finishes the animation

  }

  rows.forEach(function (d) {
    var s = d.querySelector('summary');
    s.addEventListener('click', function (e) {
      e.preventDefault();
      var opening = !d.open || !!d._closing;
      if (opening && d.dataset.group) {
        rows.forEach(function (o) {
          if (o !== d && o.open && !o._closing && o.dataset.group === d.dataset.group) run(o, false);
        });
      }
      run(d, opening);
    });
  });
})();

/* Scroll effects for browsers without scroll-driven animations (Safari, Firefox).
   Chromium runs these in CSS; this only fills in elsewhere. Off when reduced motion is on. */
(function () {
  if (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Hero: the photo settles (zoom 1.14 to 1 over 900px) and the name lifts out (600px).
  var hz = [].slice.call(document.querySelectorAll('.hz')), hx = [].slice.call(document.querySelectorAll('.hx'));
  var vz = [].slice.call(document.querySelectorAll('.vz'));
  if (!hz.length && !hx.length && !vz.length) return;
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function frame() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop, vh = window.innerHeight;
    hz.forEach(function (el) { el.style.transform = 'scale(' + (1.14 - 0.14 * clamp(y / 900)) + ')'; });
    vz.forEach(function (el) {
      var r = el.getBoundingClientRect(), t = clamp((vh - r.top) / (vh + r.height));
      el.style.transform = 'scale(' + (1.14 - 0.14 * t) + ')';
    });
    hx.forEach(function (el) {
      var t = clamp(y / 600);
      el.style.opacity = 1 - t;
      el.style.transform = 'translateY(' + (-80 * t) + 'px)';
    });
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();
})();

// Safari shows the keyboard focus ring on a summary after a mouse click; skip focus on mouse press so the ring is for keyboard users only.
document.addEventListener('mousedown', function (e) {
  if (e.button === 0 && e.target.closest && e.target.closest('summary')) e.preventDefault();
});

/* Footer neuron: click to fire it. CSS runs the spark; this restarts
   it on each click and sends five vesicles across the footer, in a lane just
   under the links (or just above them if there's no room), at an even speed
   until they leave the edge (Pearl, 2026-12-30). */
(function () {
  var btn = document.querySelector('.site-foot .neuron');
  if (!btn) return;
  var foot = btn.closest('.site-foot');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Each click sends its own spark down the axon, so quick clicks can have
  // several in flight at once (Pearl, 2026-12-31). Reduced motion keeps the single soft glow.
  var svg = btn.querySelector('svg');
  var parts = svg ? [].slice.call(svg.querySelectorAll('.soma, .n')) : [];
  function spark() {
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'pulse');
    g.setAttribute('fill', 'url(#spark-g)');
    parts.forEach(function (p) { g.appendChild(p.cloneNode(false)); });
    svg.appendChild(g);
    setTimeout(function () { g.remove(); }, 1000);
  }
  btn.addEventListener('click', function () {
    if (still || !svg) { btn.classList.remove('go'); void btn.offsetWidth; btn.classList.add('go'); }
    else spark();
    if (still || !Element.prototype.animate) return;
    var f = foot.getBoundingClientRect();
    var n = btn.querySelector('.nw').getBoundingClientRect();
    var linksEl = foot.querySelector('.links');
    var links = linksEl ? linksEl.getBoundingClientRect() : n;
    var sx = n.left + n.width * 0.9 - f.left, sy = n.top + n.height * 0.22 - f.top;
    var lane = links.bottom - f.top + 32;
    if (lane > f.height - 12) lane = links.top - f.top - 28;
    // Phones: the links sit under the neuron, so any lane below them means the dots fall through
    // the links on the way. Keep them up at the axon terminal's height, clear of all text (Pearl, 2027-01-01).
    var stacked = links.top >= n.bottom - 4;
    if (stacked) lane = Math.min(sy + 6, links.top - f.top - 24);
    var endX = f.width + 30, dx = endX - sx;
    for (var i = 0; i < 5; i++) {
      var v = document.createElement('span');
      v.className = 'ves';
      foot.appendChild(v);
      var y = lane + (stacked ? (i % 2 ? 2 : -2) : (i % 2 ? 5 : -3) + i), wob = (stacked ? 3 : 6) * (i % 2 ? 1 : -1);
      var a = v.animate([
        { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(.4)', opacity: 0 },
        { transform: 'translate(' + (sx + dx * .08) + 'px,' + (stacked ? y : sy - 10 + i * 6) + 'px) scale(1)', opacity: .95, offset: .08 },
        { transform: 'translate(' + (sx + dx * .4) + 'px,' + (y + wob) + 'px) scale(1)', opacity: .9, offset: .4 },
        { transform: 'translate(' + (sx + dx * .75) + 'px,' + (y - wob) + 'px) scale(.95)', opacity: .9, offset: .75 },
        { transform: 'translate(' + endX + 'px,' + y + 'px) scale(.95)', opacity: .9 }
      ], { duration: 1700 + i * 120, delay: 760 + i * 90, easing: 'linear', fill: 'both' });
      a.onfinish = (function (el) { return function () { el.remove(); }; })(v);
    }
  });
})();
