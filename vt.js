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
