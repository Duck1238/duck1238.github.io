/* Counts visits with Google Analytics, so I know which projects people open.
   It loads after the page is done, never shows ads, and leaves out visitors in Europe (no cookie pop-up needed).
   To leave out your own visits, open gloriagoh.com/?me once on each device. gloriagoh.com/?me=off counts you again. */
window.Count = (() => {
  const ID = 'G-C0S810GLM6', q = new URLSearchParams(location.search), off = { page() {}, event() {} };
  let mine = false, zone = '';
  try { if (q.has('me')) q.get('me') === 'off' ? localStorage.removeItem('not-counted') : localStorage.setItem('not-counted', '1'); mine = !!localStorage.getItem('not-counted'); } catch { mine = q.has('me') && q.get('me') !== 'off'; }
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { }
  if (mine || !/^(www\.)?gloriagoh\.com$/.test(location.hostname) || /^(Europe|Arctic)\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Fa)|^Asia\/(Nicosia|Famagusta)|^Africa\/Ceuta/.test(zone)) return off;

  window.dataLayer = window.dataLayer || []; function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const load = () => { const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s); };
  const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 1500)))(load, { timeout: 4000 });
  document.readyState === 'complete' ? soon() : addEventListener('load', soon);

  /* every page here is a # address, so each one is counted as its own page: gloriagoh.com/fleet, gloriagoh.com/about */
  const from = new URLSearchParams([...q].filter(([k]) => k.startsWith('utm_'))).toString(); let last = null;
  /* links like gloriagoh.com/fleet/ pass through a small forwarding page, which remembers where the visitor came from */
  let came = document.referrer; try { const f = sessionStorage.getItem('from'); if (f !== null && (!came || came.startsWith(location.origin))) came = f; sessionStorage.removeItem('from'); } catch { }
  const event = (name, more) => gtag('event', name, more || {});
  const page = id => {
    const at = location.origin + '/' + (id === 'work' ? '' : id) + (last === null && from ? '?' + from : '');
    const p = { page_location: at, page_title: document.title, page_referrer: last === null ? came : last }; last = at; gtag('set', p); event('page_view', p);
  };
  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="linkedin.com/in/"],a[href^="mailto:"],[data-copy]');
    if (a) event(a.matches('[data-copy]') ? 'copy_email' : a.protocol === 'mailto:' ? 'click_email' : 'click_linkedin');
  }, true);
  return { page, event };
})();
