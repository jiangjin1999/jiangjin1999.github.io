/* Load the owner's MapMyVisitors image once, only on the published hostname. */
(() => {
  const section = document.querySelector('[data-visitor-key]');
  if (!section) return;
  const hosts = section.dataset.visitorHosts.split(',');
  if (location.protocol !== 'https:' || !hosts.includes(location.hostname)) {
    section.dataset.visitorState = 'preview';
    return;
  }

  const source = new URL('https://mapmyvisitors.com/map.png');
  source.search = new URLSearchParams({
    d: section.dataset.visitorKey,
    cl: 'c2d5e2', co: 'fcfcfa', cmo: '35638b', cmn: 'ce7545', ct: '667078'
  });

  // The image request itself records the visit, even before the footer is visible.
  // Keep the local map and statistics link in place if the provider is blocked.
  const map = new Image();
  map.alt = 'Visitor locations on a world map';
  map.onerror = () => { section.dataset.visitorState = 'unavailable'; };
  map.onload = () => {
    if (map.naturalWidth <= 1 || map.naturalHeight <= 1) {
      section.dataset.visitorState = 'unavailable';
      return;
    }
    section.querySelector('.visitor-stats-link img').replaceWith(map);
    section.querySelector('.eyebrow').textContent = 'Visitors';
    section.dataset.visitorState = 'ready';
  };
  // A slow map server must not hold the page's load event open.
  window.addEventListener('load', () => {
    section.dataset.visitorState = 'loading';
    map.src = source.href;
  }, { once: true });
})();
