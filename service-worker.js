const CACHE="mohw-social-support-wellbeing-v14";
const shell=[
  "./",
  "index.html",
  "assets/hub-icons.svg",
  "assets/take-a-break.css?v=1",
  "assets/take-a-break.js?v=7",
  "support-plan.html",
  "manifest.webmanifest",
  "manifest.webmanifest?v=blue-v3",
  "assets/social-support-install-192-v2.png",
  "assets/social-support-install-512-v2.png",
  "data/guide-content.json",
  "data/service-locations.json",
  "data/referral-offices.json",
  "assets/app-icon.svg",
  "assets/mohw-eehcsd-icon-192.png",
  "assets/mohw-eehcsd-icon-512.png",
  "assets/co-branding.css?v=20261210",
  "assets/download-centre.css?v=1",
  "assets/download-centre.js?v=1",
  "assets/pwa-install.js?v=20261210",
  "assets/pwa-install.css?v=1",
  "assets/public-language.css?v=1",
  "assets/source-disclosures.js?v=2",
  "assets/parish-context.js?v=1",
  "assets/social-support-qr.svg",
  "assets/mohw-eehcsd-lockup.png",
  "assets/eehcsd-official-logo.jpg",
  "assets/gia-avatar.jpg",
  "assets/about-community.webp",
  "assets/referral-support-journey.webp",
  "assets/styles.css?v=vibrant-map-responsive-1&blue=20261210",
  "assets/guide-tools.css?gia-guided-5&v=gia-guided-5&blue=20261210",
  "assets/identity.css?v=official-mohw-3&blue=20261210",
  "assets/gia-next.css?v=gia-v5-geometric-2&blue=20261210",
  "assets/manual-reader.css?v=3-responsive&blue=20261210",
  "assets/phase2.css?v=5-responsive&blue=20261210",
  "assets/referrals-premium-v2.css?v=1&blue=20261210",
  "assets/accessibility-premium.css?v=2-landscape-fit&blue=20261210",
  "assets/vendor/leaflet/leaflet.css",
  "assets/approved-design.css?v=visible-bc-13&blue=20261210",
  "assets/clean-interiors.css?v=compact-mobile-menu-3&blue=20261210",
  "assets/referral-generator-preview.css?v=1",
  "assets/accessibility-clean-preview.css?v=1",
  "assets/gia-clean-preview.css?v=parish-voice-20261210",
  "assets/referral-documents-enhanced.css?v=service-picker-2",
  "assets/deaf-access-preview.css?v=isolated-modal-11",
  "assets/adaptive-experiences.css?v=20261205-flagship2&blue=20261210",
  "assets/phase2-config.js?v=2-custom-domain",
  "assets/approved-preview-config.js?v=canonical-20261210",
  "assets/phase2.js?v=parish-voice-20261210",
  "assets/accessibility-premium.js?v=hub-1",
  "assets/app.js?v=national-coverage-20261210b",
  "assets/guide-tools.js?v=install-20261210",
  "assets/gia-next.js?v=national-coverage-20261210b",
  "assets/manual-reader.js?v=hub-1",
  "assets/vendor/leaflet/leaflet.js",
  "assets/approved-design.js?v=national-coverage-20261210b&palette=3",
  "assets/clean-interiors.js?v=national-coverage-20261210b",
  "assets/referral-generator-preview.js?v=parish-referrals-20261210b",
  "assets/referral-documents-enhanced.js?v=national-coverage-20261210b",
  "assets/deaf-access-preview.js?v=compact-support-12",
  "assets/adaptive-experiences.js?v=worker-journey-20261210c",
  "assets/hub.css?v=locator-blue-1&blue=20261210&palette=3",
  "assets/hub-shell.js?v=access-20261210"
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Missing optional assets must never prevent the security update from activating.
 await Promise.allSettled(shell.map(async path=>{const request=new Request(new URL(path,self.location.href),{cache:'reload'});const response=await fetch(request);if(response.ok)await cache.put(request,response)}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('mohw-social-support-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data==='SPH_REVIEW_CACHE_CHECK')event.ports[0]?.postMessage('SPH_REVIEW_CACHE_SAFE_V1')});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(url.pathname.startsWith('/review-api/')||url.pathname.endsWith('/review.html')||url.pathname.endsWith('/assets/stakeholder-review.js')||url.searchParams.get('review')==='1'||request.cache==='no-store')return;
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('range')||url.pathname.endsWith('.mp4'))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const freshInstallAsset=/\/manifest\.webmanifest$|\/social-support-install-\d+-v2\.png$/.test(url.pathname);
   const live=await fetch(request,freshInstallAsset?{cache:'reload'}:undefined);
   if(live.ok)await cache.put(request,live.clone());
   return live;
  }catch{
   const saved=await cache.match(request)||await cache.match(request,{ignoreSearch:true});
   if(saved)return saved;
   if(request.mode==='navigate')return (await cache.match(url.pathname.endsWith('/support-plan.html')?'support-plan.html':'index.html'))||Response.error();
   return Response.error();
  }
 })());
});
