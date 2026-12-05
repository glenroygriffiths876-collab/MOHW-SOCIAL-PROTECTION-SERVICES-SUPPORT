(() => {
  const root = document.documentElement;
  if (!document.getElementById('view-about')) {
    let prefs = {};
    try { prefs = JSON.parse(localStorage.getItem('mohw-access-v1')) || {}; } catch {}
    const device = matchMedia('(prefers-reduced-motion: reduce)');
    function apply() {
      const mode = prefs.animation || (prefs.motion ? 'reduced' : 'device');
      root.dataset.motion = mode === 'device' ? (device.matches ? 'reduced' : 'full') : mode;
      root.classList.toggle('p2-xlarge', prefs.size === 'xlarge');
      root.classList.toggle('p2-large', prefs.size === 'large');
      root.classList.toggle('p2-contrast', !!prefs.contrast);
      root.classList.toggle('p2-spacing', !!prefs.spacing);
      root.classList.toggle('p2-links', !!prefs.links);
    }
    apply();
    device.addEventListener('change', apply);
  }
  const network = document.createElement('p');
  network.className = 'hub-network';
  network.setAttribute('role', 'status');
  function connection() {
    network.hidden = navigator.onLine;
    network.textContent = navigator.onLine ? '' : 'You are offline. Saved pages are available. Connect to load map tiles and resources you haven’t opened yet.';
  }
  connection();
  document.body.prepend(network);
  window.addEventListener('online', connection);
  window.addEventListener('offline', connection);
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./service-worker.js', {updateViaCache:'none'}).catch(() => {});
  }
})();
