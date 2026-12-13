/* The comparison link keeps the previous ribbon background available. */
(() => {
  const ribbon = new URLSearchParams(window.location.search).get('background') === 'ribbon';
  document.documentElement.dataset.background = ribbon ? 'ribbon' : 'midnight';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = ribbon ? '#091f2b' : '#0a131d';
  if (!ribbon) return;
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href]').forEach(link => {
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || link.hasAttribute('download')) return;
      url.searchParams.set('background','ribbon');
      link.href = url.pathname + url.search + url.hash;
    });
  });
})();
