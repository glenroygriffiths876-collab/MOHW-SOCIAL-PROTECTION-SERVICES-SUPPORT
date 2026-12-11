(()=>{'use strict';
let promptEvent=null,installed=false,inFlight=false;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
const dialog=()=>document.getElementById('hub-install-dialog');
const help=()=>document.getElementById('hub-install-help');
const action=()=>document.getElementById('hub-install-now');
function fallback(){
 const ua=navigator.userAgent||'';
 if(/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return 'On iPhone or iPad: open this site in Safari, tap Share (the square with an upward arrow), choose Add to Home Screen, enable Open as Web App if shown, then tap Add.';
 if(/Android/i.test(ua))return 'In Chrome on Android, open the browser menu (three dots), tap Install app or Add to Home screen, then confirm Install. If you opened this link inside another app, use its Open in Chrome option first.';
 if(/Safari/i.test(ua)&&!/Chrome|Chromium|Edg/i.test(ua))return 'In Safari on Mac, choose File → Add to Dock. On other browsers, use the browser menu to install this site if available.';
 return 'In Chrome or Edge, use the install icon in the address bar or the browser menu (Install app, Install this site as an app, or similar). If you opened this inside another app, open it in your regular browser first.';
}
function update(message){
 const h=help(),b=action();if(!h||!b)return;
 const active=installed||standalone();
 b.hidden=active||!promptEvent||inFlight;b.disabled=inFlight;
 h.textContent=message||(active?'This app is already installed or is running in standalone mode. You can open it from your home screen.':promptEvent?'Install the hub with its official MOHW and EEHCSD icon. Your browser will ask you to confirm.':fallback());
}
function show(message){const d=dialog();if(!d)return;update(message);if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','');}}
function close(){const d=dialog();if(d?.open){if(d.close)d.close();else d.removeAttribute('open');}}
async function install(){
 if(installed||standalone()){show();return;}
 if(inFlight)return;
 if(!promptEvent){show();return;}
 const event=promptEvent;promptEvent=null;inFlight=true;close();
 try{
  // Invoke the browser prompt synchronously in the user click, before awaiting anything.
  await event.prompt();const choice=await event.userChoice;
  if(choice?.outcome==='accepted'){if(!installed)show('Installation accepted. Your browser will add the app to your device.');}
  else show('Installation was cancelled. '+fallback());
 }catch(error){show('The browser could not open its install prompt. '+fallback());}
 finally{inFlight=false;if(dialog()?.open){const b=action();if(b){b.hidden=installed||standalone()||!promptEvent;b.disabled=false;}}}
}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;if(dialog()?.open)update();});
window.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;show('Social Support has been installed. Look for the MOHW and EEHCSD app icon on your home screen.');});
window.MOHWInstall={open:install};
document.addEventListener('DOMContentLoaded',()=>{
 const d=dialog();if(!d)return;action().addEventListener('click',install);
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-hub-install-close]'))close();});
 update();
},{once:true});
})();