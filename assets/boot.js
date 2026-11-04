/* Runs in <head> before first paint: lite mode, theme and language are set here so nothing flashes */
(function () {
  var n = navigator, r = document.documentElement, get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var forced = get('ah-lite'), c = n.connection || {};
  // Only count a device as weak when it says so clearly; iPhones report 4 cores and no memory, so cores alone are not enough
  var weak = (n.deviceMemory && n.deviceMemory < 4) ||
    (n.hardwareConcurrency && n.hardwareConcurrency < 4) ||
    (n.deviceMemory && n.deviceMemory <= 4 && n.hardwareConcurrency <= 4) ||
    c.saveData || /2g/.test(c.effectiveType || '');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (forced ? forced === '1' : (weak || reduced)) r.classList.add('lite');
  if (reduced) r.classList.add('reduced');
  if (forced) r.classList.add('lite-forced');

  // Theme: saved choice, else the style's own default
  r.dataset.theme = get('ah-theme') || r.dataset.defaultTheme || 'light';

  // Language: saved choice, else Arabic. English hides the page until core.js has swapped the text
  if (get('ah-lang') === 'en') { r.lang = 'en'; r.dir = 'ltr'; r.classList.add('i18n-wait'); }
  r.classList.add('js');
})();
