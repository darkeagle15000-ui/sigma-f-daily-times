// Register the PWA service worker. The browser's own Install App prompt is used.
(() => {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .catch((error) => console.warn('SIGMA PWA registration failed:', error));
  });
})();
