/* PREVIEW ONLY (not for the live site): pick the motion with ?vt=shade|slide|name, remembered across pages. */
(function () {
  var opts = { shade: '1 · Shade', slide: '2 · Slide', name: '3 · Shade + name' };
  var m = location.search.match(/[?&]vt=(shade|slide|name)/), pick = null;
  try { if (m) localStorage.setItem('vtPreview', m[1]); pick = localStorage.getItem('vtPreview'); } catch (e) {}
  if (!opts[pick]) pick = 'name';
  document.documentElement.setAttribute('data-vt', pick);
  try { if (/[?&]slow=1/.test(location.search)) sessionStorage.setItem('vtSlow', '1'); if (/[?&]slow=0/.test(location.search)) sessionStorage.removeItem('vtSlow');
    if (sessionStorage.getItem('vtSlow')) document.documentElement.style.setProperty('--vt-dur', '12s'); } catch (e) {}
  try { var fz = location.search.match(/[?&]freeze=(0?\.\d+)/); if (fz) sessionStorage.setItem('vtFreeze', fz[1]); if (/[?&]freeze=off/.test(location.search)) sessionStorage.removeItem('vtFreeze');
    var f = sessionStorage.getItem('vtFreeze');
    if (f) { var st = document.createElement('style'); st.textContent = '::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation-play-state:paused!important;animation-delay:calc(-' + f + ' * var(--vt-dur))!important}'; document.head.appendChild(st); }
  } catch (e) {}
  var ran = '';
  function show(s) { ran = s; var t = document.getElementById('vt-ran'); if (t) t.textContent = s; }
  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return show('no transition');
    show('starting ' + document.documentElement.className);
    e.viewTransition.ready.then(function () {
      var a = document.getAnimations().filter(function (x) { return x.effect && x.effect.pseudoElement; }).map(function (x) { return x.effect.pseudoElement.replace('::view-transition-', '') + ':' + (x.animationName || ''); });
      show('running ' + document.documentElement.className + ' | ' + a.join(' '));
    }, function (err) { show('skipped: ' + err.name + ' ' + err.message); });
  });
  document.addEventListener('DOMContentLoaded', function () {
    var box = document.createElement('div');
    box.setAttribute('style', 'position:fixed;left:12px;bottom:12px;z-index:99;display:flex;gap:6px;padding:6px;border-radius:10px;background:rgba(20,20,24,.82);font:13px/1 system-ui,sans-serif;view-transition-name:vt-preview');
    Object.keys(opts).forEach(function (k) {
      var b = document.createElement('a');
      b.textContent = opts[k];
      b.href = location.pathname + '?vt=' + k;
      b.setAttribute('style', 'padding:7px 10px;border-radius:7px;text-decoration:none;color:' + (k === pick ? '#14141a;background:#fff' : '#fff'));
      box.appendChild(b);
    });
    if (sessionStorage.getItem('vtSlow')) { var t = document.createElement('span'); t.id = 'vt-ran'; t.textContent = ran; t.setAttribute('style', 'color:#fff;padding:7px 6px'); box.appendChild(t); }
    document.body.appendChild(box);
  });
})();

/* Page changes between Work and the other pages (Pearl, 2026-12-31).
   Loaded in <head> without defer, so it runs before the first paint.

   Chrome, Edge and Safari 18.2+ (and Firefox 162+) animate the change with
   cross-document view transitions: styles.css says what moves, and this file
   tells the new page where the bar started and which way to go.
   Older Firefox gets a lighter version of the same motion on arrival.
   With Reduce motion on, pages just change, with nothing moving. */
(function () {
  var html = document.documentElement;
  var page = html.getAttribute('data-page') || '';
  var KEY = 'vtFrom';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var crossDoc = 'onpagereveal' in window;
  if (crossDoc) html.classList.add('vt-cross');

  function q(sel) { return document.querySelector(sel); }
  function heroNameShowing() {
    var bar = q('.bar'), name = q('.hname .hn');
    if (!bar || !name) return false;
    return name.getBoundingClientRect().bottom > bar.getBoundingClientRect().height;
  }
  function clearVt() {
    html.classList.remove('vt-from-work', 'vt-to-work', 'vt-name-hero', 'vt-name-bar');
    html.style.removeProperty('--vt-drop');
    html.style.removeProperty('--vt-scroll');
  }

  if (crossDoc) {
    // Old page, just before the browser takes its picture of it.
    window.addEventListener('pageswap', function (e) {
      if (!e.viewTransition) return;
      var bar = q('.bar');
      var info = { from: page, t: Date.now(), drop: 0, scroll: 0 };
      if (page === 'work' && bar) {
        info.drop = Math.max(0, Math.round(bar.getBoundingClientRect().top));
        info.scroll = Math.max(0, Math.round(window.scrollY || 0));
        // The name that flies: the big one if it's on screen, else the small one in the bar.
        html.classList.add(heroNameShowing() ? 'vt-name-hero' : 'vt-name-bar');
      }
      try { sessionStorage.setItem(KEY, JSON.stringify(info)); } catch (err) {}
      // If the user comes back to this page from the back/forward cache, start clean.
      e.viewTransition.finished.then(clearVt, clearVt);
    });

    // New page, before its first frame.
    window.addEventListener('pagereveal', function (e) {
      var info = null;
      try { info = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (err) {}
      if (!e.viewTransition) return;
      if (!info || Date.now() - info.t > 6000) info = { from: '' };
      var bar = q('.bar');
      if (page === 'work' && info.from !== 'work' && bar) {
        html.style.setProperty('--vt-drop', Math.max(0, Math.round(bar.getBoundingClientRect().top)) + 'px');
        html.style.setProperty('--vt-scroll', Math.max(0, Math.round(window.scrollY || 0)) + 'px');
        html.classList.add('vt-to-work', heroNameShowing() ? 'vt-name-hero' : 'vt-name-bar');
      } else if (info.from === 'work' && page !== 'work') {
        html.style.setProperty('--vt-drop', (info.drop || 0) + 'px');
        html.style.setProperty('--vt-scroll', (info.scroll || 0) + 'px');
        html.classList.add('vt-from-work');
      }
      e.viewTransition.finished.then(clearVt, clearVt);
    });
    return;
  }

  // Browsers without cross-document view transitions: animate the arrival only.
  if (reduce || !document.referrer) return;
  try {
    var ref = new URL(document.referrer);
    if (ref.origin !== location.origin || ref.href === location.href) return;
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'reload') return;
    var fromWork = /\/(index\.html)?$/.test(ref.pathname);
    if (page === 'work' && !fromWork) html.classList.add('arrive-work');
    else if (page !== 'work') html.classList.add('arrive-page');
    setTimeout(function () { html.classList.remove('arrive-work', 'arrive-page'); }, 900);
  } catch (err) {}
})();
