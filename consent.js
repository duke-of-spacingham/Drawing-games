/* Google Analytics with a consent banner, shared by every page.
   Analytics only loads after the visitor taps "אישור". The choice is kept in this browser. */
(function () {
  var ID = 'G-BVH445KF03', KEY = 'dg-analytics-consent';

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadAnalytics() {
    if (window.__dgAnalytics) return;
    window.__dgAnalytics = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID);
  }

  function clearAnalyticsCookies() {
    var host = location.hostname, parts = host.split('.');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      for (var i = 0; i < parts.length; i++) {
        var d = parts.slice(i).join('.');
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
      }
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
  }

  function showBanner() {
    if (document.getElementById('dg-consent')) return;
    var css = document.createElement('style');
    css.textContent =
      '#dg-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;' +
      'background:#fff;color:#1d2350;border:3px solid #1d2350;border-radius:18px;padding:14px 16px;' +
      'box-shadow:0 10px 30px rgba(29,35,80,.35);font:15px/1.45 Rubik,"Arial Hebrew",system-ui,sans-serif;' +
      'direction:rtl;text-align:right;touch-action:manipulation;user-select:none;-webkit-user-select:none}' +
      '#dg-consent p{margin:0 0 10px}' +
      '#dg-consent .b{display:flex;gap:8px;flex-wrap:wrap}' +
      '#dg-consent button{font:inherit;font-weight:700;min-height:44px;padding:8px 18px;border-radius:99px;cursor:pointer;border:2px solid #1d2350}' +
      '#dg-consent .y{background:#14a37f;color:#fff;border-color:#14a37f}' +
      '#dg-consent .n{background:#fff;color:#1d2350}' +
      '#dg-consent button:focus-visible{outline:3px solid #ff8a3d;outline-offset:2px}';
    document.head.appendChild(css);
    var box = document.createElement('div');
    box.id = 'dg-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'הסכמה לעוגיות');
    box.innerHTML =
      '<p>אנחנו רוצים להשתמש ב-Google Analytics כדי לדעת כמה אנשים משחקים בכל משחק. ' +
      'זה שומר עוגיות (cookies) בדפדפן שלכם. מסכימים?</p>' +
      '<div class="b"><button type="button" class="y">אישור</button><button type="button" class="n">לא תודה</button></div>';
    var done = false;
    function choose(yes, e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      if (done) return; done = true;
      set(yes ? 'yes' : 'no');
      if (yes) loadAnalytics();
      if (box.parentNode) box.parentNode.removeChild(box);
    }
    // Some games block touches on the page, so answer on pointerdown as well as click.
    ['pointerdown', 'click'].forEach(function (ev) {
      box.querySelector('.y').addEventListener(ev, function (e) { choose(true, e); });
      box.querySelector('.n').addEventListener(ev, function (e) { choose(false, e); });
    });
    // Keep taps and keys on the banner from reaching the game underneath.
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'keydown'].forEach(function (ev) {
      box.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    document.body.appendChild(box);
  }

  // Lets a page offer "change cookie settings".
  window.dgConsentReset = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    clearAnalyticsCookies();
    location.reload();
  };

  var v = get();
  if (v === 'yes') { loadAnalytics(); return; }
  if (v === 'no') return;
  if (document.body) showBanner();
  else document.addEventListener('DOMContentLoaded', showBanner);
})();
