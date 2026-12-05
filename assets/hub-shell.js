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
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./service-worker.js', {updateViaCache:'none'}).catch(() => {});
  }
})();
