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
    const style=document.createElement('style');
    style.textContent=`
      #hub-access-standalone{position:sticky;top:0;z-index:1000;display:flex;justify-content:flex-end;padding:8px 14px;background:#f5f9ff;border-bottom:1px solid #c1d1e2}
      #hub-access-standalone button,#hub-access-settings button{font:700 1rem/1.3 system-ui;min-height:44px;border:1px solid #174e82;border-radius:10px;padding:9px 14px;background:#174e82;color:white;cursor:pointer}
      #hub-access-settings{box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-height:85dvh;overflow:auto;border:1px solid #8ba8c6;border-radius:18px;padding:20px;background:#fff;color:#173657;font:1rem/1.5 system-ui}
      #hub-access-settings::backdrop{background:#10284299}#hub-access-settings label{display:block;margin:12px 0}#hub-access-settings select{width:100%;font:inherit;min-height:44px}#hub-access-settings input[type=checkbox]{width:20px;height:20px;vertical-align:middle}#hub-access-settings button{margin:8px 8px 0 0}
      html.p2-large:not(.ad-preview) body :is(main,header,footer) :is(p,li,label,button,input,select,textarea,a,summary){font-size:1.2rem!important;line-height:1.5!important}
      html.p2-xlarge:not(.ad-preview) body :is(main,header,footer) :is(p,li,label,button,input,select,textarea,a,summary){font-size:1.45rem!important;line-height:1.5!important}
      html.p2-xlarge:not(.ad-preview){font-size:100%!important}
      html.p2-contrast:not(.ad-preview) body,html.p2-contrast:not(.ad-preview) body :is(main,header,footer,section,article,.panel,.intro,form,label){background:#000!important;color:#fff!important;border-color:#fff!important}
      html.p2-contrast:not(.ad-preview) body :is(a,button,input,select,textarea){color:#fff!important;background:#000!important;border-color:#fff!important}
      html.p2-links:not(.ad-preview) a{text-decoration:underline!important}html.p2-spacing:not(.ad-preview) :is(p,li,label,button){letter-spacing:.06em!important;word-spacing:.12em!important;line-height:1.8!important}
      html[data-motion=reduced] *,html[data-motion=off] *{animation-duration:.001ms!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
      #hub-access-settings :focus-visible,#hub-access-standalone :focus-visible{outline:3px solid #a66b00;outline-offset:3px}
      @media print{#hub-access-standalone,#hub-access-settings{display:none!important}}
    `;
    document.head.append(style);
    const strip=document.createElement('div');strip.id='hub-access-standalone';
    const trigger=document.createElement('button');trigger.type='button';trigger.textContent='Accessibility';trigger.setAttribute('aria-haspopup','dialog');strip.append(trigger);
    document.body.prepend(strip);
    const d=document.createElement('dialog');d.id='hub-access-settings';d.setAttribute('aria-labelledby','hub-access-heading');
    d.innerHTML='<h2 id="hub-access-heading">Accessibility</h2><p>These display preferences are shared across the hub.</p><label>Text size <select data-setting="size"><option value="normal">Standard</option><option value="large">Large</option><option value="xlarge">Extra large</option></select></label><label>Motion <select data-setting="animation"><option value="device">Device preference</option><option value="full">Full</option><option value="reduced">Reduced</option><option value="off">Off</option></select></label><label><input type="checkbox" data-setting="contrast"> High contrast</label><label><input type="checkbox" data-setting="spacing"> Increase text spacing</label><label><input type="checkbox" data-setting="links"> Underline links</label><button type="button" id="hub-access-reset">Reset display settings</button><button type="button" id="hub-access-done">Done</button>';
    document.body.append(d);
    const sync=()=>{for(const field of d.querySelectorAll('[data-setting]')){const k=field.dataset.setting;if(field.type==='checkbox')field.checked=!!prefs[k];else field.value=prefs[k]||(k==='size'?'normal':'device')}};
    const save=()=>{try{localStorage.setItem('mohw-access-v1',JSON.stringify(prefs))}catch{}apply();sync()};
    trigger.addEventListener('click',()=>{sync();if(!d.open)d.showModal()});
    d.addEventListener('change',e=>{const k=e.target.dataset.setting;if(!k)return;prefs[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(k==='animation')prefs.motion=prefs.animation==='reduced'||prefs.animation==='off';save()});
    d.querySelector('#hub-access-reset').addEventListener('click',()=>{Object.assign(prefs,{size:'normal',animation:'device',motion:false,contrast:false,spacing:false,links:false});save()});
    d.querySelector('#hub-access-done').addEventListener('click',()=>d.close());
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
