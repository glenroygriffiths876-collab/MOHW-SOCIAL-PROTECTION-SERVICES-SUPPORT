/* APPROVED DESIGN PREVIEW, independent branch. Existing programme/decision/GIA/manual logic stays active. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const views=['about','services','referrals','decision','manual','programmes','categories','contacts'];
const names={about:'Home',services:'Find services',referrals:'Referrals',decision:'Decision guide',manual:'Digital manual',programmes:'Programmes',categories:'Categories',contacts:'Contacts'};
const coords={'Hanover':[18.44,-78.15],'St. James':[18.47,-77.92],'Westmoreland':[18.22,-78.13],'Trelawny':[18.49,-77.65],'St. Elizabeth':[18.04,-77.83],'Manchester':[18.04,-77.50],'Clarendon':[17.97,-77.24],'St. Ann':[18.43,-77.20],'St. Mary':[18.36,-76.89],'Portland':[18.18,-76.45],'St. Thomas':[17.88,-76.41],'St. Catherine':[17.99,-76.96],'St. Andrew':[18.02,-76.80],'Kingston':[17.97,-76.79]};
const kindNames={mlss:'NIS offices',nht:'Housing',drugServ:'Medication',healthDept:'Health departments',healthCentre:'Health centres',hospital:'Hospitals',police:'Police stations',court:'Courts',familyCourt:'Family courts & family matters',legal:'Legal assistance offices',fire:'Fire stations',municipal:'Municipal corporations',poorRelief:'Poor relief offices',homeless:'Drop-in centres & shelters',disability:'Disability & rehabilitation','Victim Services':'Victim services',CPFSA:'Child protection (CPFSA)',nhfCard:'NHF card offices',RADA:'Agricultural support (RADA)',SDC:'Community development (SDC)',ncdaClinic:'Substance use community clinics',ncdaOffice:'Substance use support offices',heart:'HEART education & training',nira:'Civil registration (NIRA)',jbdc:'Business development (JBDC)',deaf:'Deaf & hearing support',womensCentre:'Adolescent mothers (Women’s Centre)',hivTreatment:'HIV treatment services',justice:'Justice & restorative justice centres',mentalHealth:'Mental health enquiries',childMentalHealth:'Child mental health enquiries',publicAssistance:'MLSS public assistance',charity:'Charitable support',senior:'Senior citizen support',earlyStimulation:'Early stimulation (child development)'};
let offices=[],accessRoutes=[],map=null,markers=null,parish='all',kind='all',search='',expanded=false,selectedOffice=null;
const path={
 accessibility:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="6" r="1.2"/><path d="M5 10h14m-7 0v7m0 0-4 4m4-4 4 4"/>',
 play:'<path d="M8 5v14l11-7Z" fill="currentColor" stroke="none"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',
 download:'<path d="M12 2v15m0 0-5-5m5 5 5-5M4 19v3h16v-3"/>',
 feedback:'<path d="M5 4h14a2 2 0 0 1 2 2v11H9l-6 4V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10m-10 4h6"/>',
 share:'<circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5m-8 8 8 4"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 book:'<path d="M12 6C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 2Zm0 0v15"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
};
const svg=(name,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(path[name]||path.arrow)+'</svg>';
const threeD={
 pin:'<svg viewBox="0 0 180 150" class="ad-3d-icon" aria-hidden="true"><defs><linearGradient id="gpin" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff39c"/><stop offset=".4" stop-color="#ffc113"/><stop offset="1" stop-color="#eb8c00"/></linearGradient><filter id="dpin"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-opacity=".3"/></filter></defs><g filter="url(#dpin)"><path d="M12 100 58 86 102 92 160 75l-12 46-45 14-43-10-48 15Z" fill="#f6f5ff" stroke="#b6bdd5" stroke-width="3"/><path d="m18 106 41-12 2 28-42 13m49-37 33 6-2 24-33-7m42-14 43-16-9 28-36 13" fill="#9ee1a9"/><path d="M88 9c-30 0-47 21-47 45 0 27 47 68 47 68s47-41 47-68c0-24-17-45-47-45Z" fill="url(#gpin)" stroke="#ec9900" stroke-width="3"/><circle cx="88" cy="52" r="19" fill="#f5f3ff" stroke="#d89c00" stroke-width="3"/><path d="M69 28q10-12 24-11" fill="none" stroke="#fff5ad" stroke-width="6" stroke-linecap="round"/></g></svg>',
 referral:'<svg viewBox="0 0 180 150" class="ad-3d-icon" aria-hidden="true"><defs><linearGradient id="paperR" x1="0" y1="0" x2="1" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#cdd0da"/></linearGradient><linearGradient id="personR" x1="0" x2=".9" y1="0" y2="1"><stop stop-color="#fff48a"/><stop offset=".5" stop-color="#ffcc06"/><stop offset="1" stop-color="#e98f00"/></linearGradient><filter id="dref"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-opacity=".27"/></filter></defs><g filter="url(#dref)"><rect x="24" y="16" width="100" height="116" rx="12" transform="rotate(7 74 74)" fill="url(#paperR)" stroke="#c1c2cf" stroke-width="3"/><path d="M45 45h58M48 60h45M50 76h40M49 92h40" stroke="#9ba0b0" stroke-width="7" stroke-linecap="round"/><path d="m24 117 29-2v-13l32 19-32 20v-13l-29 4Z" fill="#287dcc" stroke="#1c5999" stroke-width="2"/><circle cx="132" cy="76" r="19" fill="url(#personR)" stroke="#d69d00" stroke-width="2"/><path d="M98 136v-11c0-20 12-32 34-32s35 12 35 32v11Z" fill="url(#personR)" stroke="#df9900" stroke-width="2"/></g></svg>',
 decision:'<svg viewBox="0 0 180 150" class="ad-3d-icon" aria-hidden="true"><defs><linearGradient id="poleD" x1="0" x2="1"><stop stop-color="#92989b"/><stop offset=".5" stop-color="#fafafa"/><stop offset="1" stop-color="#7f868c"/></linearGradient><linearGradient id="grnD" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a7d4ff"/><stop offset=".45" stop-color="#328add"/><stop offset="1" stop-color="#1b5596"/></linearGradient><linearGradient id="ylwD" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff5a1"/><stop offset=".5" stop-color="#ffd01d"/><stop offset="1" stop-color="#d48b00"/></linearGradient><linearGradient id="prpD" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e5bcff"/><stop offset=".5" stop-color="#b563f9"/><stop offset="1" stop-color="#8738ba"/></linearGradient><filter id="dd"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-opacity=".26"/></filter></defs><g filter="url(#dd)"><rect x="85" y="8" width="18" height="137" rx="6" fill="url(#poleD)"/><path d="M30 28h100l25 18-25 19H30q-8 0-8-8V36q0-8 8-8Z" fill="url(#grnD)" stroke="#1c5794" stroke-width="2"/><path d="M52 70h92q8 0 8 8v16q0 7-8 8H52L17 86Z" fill="url(#ylwD)" stroke="#cf9000" stroke-width="2"/><path d="M31 105h103l26 19-26 19H31q-7 0-7-9v-20q0-9 7-9Z" fill="url(#prpD)" stroke="#7b2ab2" stroke-width="2"/></g></svg>',
 manual:'<svg viewBox="0 0 180 150" class="ad-3d-icon" aria-hidden="true"><defs><linearGradient id="pageM" x1="0" y1="0" x2="1" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#bcbeca"/></linearGradient><linearGradient id="coverM" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ff67b5"/><stop offset=".6" stop-color="#e50078"/><stop offset="1" stop-color="#990058"/></linearGradient><filter id="dm"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-opacity=".3"/></filter></defs><g filter="url(#dm)"><path d="M12 44Q53 30 90 46q41-17 78-2v88q-41-15-78 3-37-19-78-3Z" fill="url(#coverM)" stroke="#ba0068" stroke-width="3"/><path d="M18 35q38-12 72 6 35-19 72-6v82q-35-13-72 6-35-20-72-6Z" fill="url(#pageM)" stroke="#d9d6e2" stroke-width="2"/><path d="M90 40v83" stroke="#b2b4be" stroke-width="3"/><g stroke="#aaaebd" stroke-width="5" stroke-linecap="round"><path d="M34 55q20-6 41 5M34 71q20-6 41 5M34 87q20-6 41 5M34 103q20-6 41 5M105 59q19-11 39-5M105 76q19-11 39-5M105 92q19-11 39-5M105 108q19-11 39-5"/></g></g></svg>'
};
function nav(view){if(!views.includes(view))return;const b=$('#mainNav button[data-nav="'+view+'"]');if(b)b.click();else if(typeof window.showView==='function')window.showView(view);else{$('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+view));location.hash=view;}setMenuOpen(false);window.scrollTo({top:0,behavior:'instant'});state();if(view==='services')setTimeout(loadMap,140);}
function action(type){if(type==='gia'){if(window.MOHWGIA?.open)window.MOHWGIA.open();else $('#gia2Launcher')?.click();return;}
 if(type==='access'){$('[data-p2="access"]')?.click();return;}
 if(type==='video'){const v=$('#gia-inline-video');v?.scrollIntoView({block:'center'});v?.play()?.catch(()=>{});return;}
 if(type==='download'){window.MOHWInstall?.open();return;}
 const native=$('#guideActionDock [data-action="'+(type==='report'?'issue':type)+'"]');native?.click();
}
function mountHeader(){
 const back=document.createElement('nav');back.className='ad-backbar';back.id='ad-backbar';back.hidden=true;back.innerHTML='<button data-ad-nav="about" type="button">‹ Home</button><strong id="ad-page-name">Guide</strong><button type="button" data-ad-menu aria-label="Browse pages">'+svg('menu')+'</button>';
 $('#main').before(back);
}
function mountHome(){
 const v=$('#view-about');const el=document.createElement('section');el.id='ad-home';el.className='ad-home';
 el.innerHTML='<div class="ad-home-wrap"><figure class="ad-home-community"><img src="assets/about-community.webp" alt="Community members connecting with social support in Jamaica" loading="lazy"></figure>'+ 
 '<div class="ad-home-intro"><h1>Find the support you need.</h1><span class="ad-underline" aria-hidden="true"></span></div>'+
 '<div class="ad-home-tiles" role="navigation" aria-label="Choose what to do">'+
 '<button type="button" class="ad-home-tile ad-lavender" data-ad-nav="services">'+threeD.pin+'<strong>Find a service</strong></button>'+
 '<button type="button" class="ad-home-tile ad-cream" data-ad-nav="referrals">'+threeD.referral+'<strong>Make a referral</strong></button>'+
 '<button type="button" class="ad-home-tile ad-blue" data-ad-nav="decision">'+threeD.decision+'<strong>Help me choose</strong></button>'+
 '<button type="button" class="ad-home-tile ad-rose" data-ad-nav="manual">'+threeD.manual+'<strong>Read the manual</strong></button>'+
 '</div><div class="ad-more"><button type="button" data-ad-nav="programmes">Programme directory ↗</button><button type="button" data-ad-nav="categories">Categories ↗</button><button type="button" data-ad-nav="contacts">Agency contacts ↗</button></div>'+
 '<p class="ad-home-note">Contact the relevant agency for current eligibility requirements.</p></div>';
 v.prepend(el);
}
function mountDock(){
 const d=document.createElement('nav');d.id='ad-action-dock';d.className='ad-action-dock';d.setAttribute('aria-label','Guide quick actions');
 d.innerHTML='<button type="button" data-ad-action="download">'+svg('download')+'<span>Install app</span></button>'+
 '<button type="button" data-ad-action="feedback">'+svg('feedback')+'<span>Give feedback</span></button>'+
 '<button type="button" data-ad-action="share">'+svg('share')+'<span>Share</span></button>'+
 '<button type="button" data-ad-action="gia" class="ad-gia-action"><img src="assets/gia-avatar.jpg" alt=""><span>Ask GIA</span></button>';
 document.body.append(d);

}
function state(){
 const id=location.hash.slice(1)||'about';const active=views.includes(id)?id:'about';
 document.documentElement.dataset.adPage=active;
 const dock=$('#ad-action-dock');
 const dockParent=active==='about'?$('#ad-home .ad-home-wrap'):$('#view-'+active);
 if(dock&&dockParent&&dock.parentNode!==dockParent)dockParent.append(dock);
 if($('#ad-backbar')){$('#ad-backbar').hidden=active==='about';$('#ad-page-name').textContent=names[active];}
 $$('[data-ad-nav]').forEach(b=>{b.classList.toggle('active',b.dataset.adNav===active);if(b.dataset.adNav===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(active==='services')setTimeout(loadMap,150);
 if(active==='decision')setTimeout(decisionSelect,80);
}
function mountMap(){
 const main=$('#view-services .page-content');if(!main)return;
 const e=document.createElement('section');e.className='ad-directory';e.id='ad-directory';
 e.innerHTML='<div class="ad-map-heading"><span>Explore Jamaica</span><h2>Find support across the island.</h2><p>Browse listed offices by parish or service type. Open directions for a specific address.</p></div>'+
 '<div class="ad-map-tabs" role="group" aria-label="List or map"><button class="selected" data-ad-map-mode="map" aria-pressed="true" type="button">'+svg('map')+' Map</button><button type="button" data-ad-map-mode="list" aria-pressed="false">'+svg('list')+' List</button></div>'+
 '<div class="ad-filters"><label>Parish<select id="ad-parish"><option value="all">All parishes</option></select></label><label>Service<select id="ad-kind"><option value="all">All services</option>'+Object.entries(kindNames).map(([key,label])=>'<option value="'+esc(key)+'">'+esc(label)+'</option>').join('')+'</select></label></div>'+
 '<label class="ad-filter-search">'+svg('search')+'<input id="ad-search" type="search" placeholder="Search agency, parish or address" aria-label="Search office directory"></label>'+
 '<div id="ad-map-panel"><div id="ad-map" aria-label="Interactive Jamaica parish map"></div><div id="ad-map-fallback" hidden>Map tiles are unavailable. Please use the searchable office list. <a href="https://www.openstreetmap.org/#map=8/18.13/-77.30" target="_blank" rel="noopener noreferrer">Open OpenStreetMap</a></div><p>Numbered markers show parish groups. Selecting a facility shows its verified pin when available, or a clearly labelled parish-area marker. Tap the selected marker to search Google Maps.</p></div>'+
 '<div class="ad-offices-header"><h3 id="ad-offices-title">Listed offices</h3><span role="status" aria-live="polite" id="ad-office-count">Loading…</span></div>'+
 '<div id="ad-office-list" class="ad-office-list"></div><button type="button" id="ad-more-offices" hidden>Show more offices ↓</button>'+
 '<div class="ad-directory-links"><button data-ad-nav="programmes" type="button">Programmes →</button><button data-ad-nav="categories" type="button">Categories →</button><button data-ad-nav="contacts" type="button">Contacts →</button></div>'+
 '<div id="ad-access-routes" aria-live="polite"></div><div id="ad-office-sources"></div><p class="ad-directory-note">Listings are drawn from agency directories and may not reflect recent changes. Confirm the destination, intake and opening hours before travelling. Exact pins are shown only when coordinates have been verified.</p>';
 main.prepend(e);
 Promise.all([fetch('data/guide-content.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}),fetch('data/service-locations.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>null),fetch('data/referral-offices.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>null)]).then(([data,extra,referral])=>{
  const today=new Date().toISOString().slice(0,10);
  offices=(data.parishOffices||[]).filter(o=>o.reviewedOn<=today && o.expiresOn>=today && /^https:\/\//.test(o.sourceUrl));
  const valid=o=>kindNames[o.kind]&&Array.isArray(o.parishes)&&o.parishes.length&&o.parishes.every(p=>coords[p])&&/^https:\/\//.test(o.sourceUrl); const additional=(referral||[]).filter(o=>valid(o)&&o.reviewedOn<=today&&o.expiresOn>=today); accessRoutes=additional.filter(o=>o.accessOnly===true);const candidates=offices.concat((extra?.records||[]).filter(valid),additional.filter(o=>!o.accessOnly)); const unique=new Map(); const keyFor=o=>o.name.toLowerCase().replace(/[^a-z0-9]/g,'')+'|'+[...o.parishes].sort().join('|')+'|'+(o.kind==='deaf'||o.kind==='heart'?o.address:''); candidates.forEach((o,i)=>{if(!valid(o))return; const key=keyFor(o),prev=unique.get(key); if(prev){prev.kinds=[...new Set([...prev.kinds,o.kind])];if(!prev.phone&&o.phone)prev.phone=o.phone;if(!prev.enquiryPhone&&o.enquiryPhone){prev.enquiryPhone=o.enquiryPhone;prev.enquirySourceUrl=o.enquirySourceUrl;}prev.notes=[...new Set([...prev.notes,...(o.sourceNote?[o.sourceNote]:[])])];}else unique.set(key,{...o,id:o.id||'directory-office-'+i,kinds:[o.kind],notes:o.sourceNote?[o.sourceNote]:[]});}); offices=[...unique.values()];if(!extra||!referral){const note=$('.ad-directory-note');if(note)note.textContent+=' Additional facility listings could not be loaded. Reload when online.';} Object.keys(coords).sort().forEach(p=>$('#ad-parish').add(new Option(p,p)));
  renderOffices();if($('#view-services').classList.contains('active'))loadMap();
 }).catch(()=>{$('#ad-office-count').textContent='Office directory unavailable';$('#ad-office-list').innerHTML='<p>Try the Agency Contacts directory or reload the page.</p>';});
}
const filtered=()=>offices.filter(o=>(parish==='all'||o.parishes.includes(parish))&&(kind==='all'||o.kinds.includes(kind))&&(!search||[...o.parishes,o.name,o.address,...o.kinds.map(k=>kindNames[k])].join(' ').toLowerCase().includes(search.toLowerCase())));
const mapUrl=o=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([o.name,o.address,...o.parishes,'Jamaica'].filter(Boolean).join(', '));
function renderOffices(){
 const list=filtered();$('#ad-office-count').textContent=list.length+' '+(list.length===1?'location':'locations');
 $('#ad-offices-title').textContent=parish==='all'?'Facilities across Jamaica':parish+' facilities';
 $('#ad-office-list').innerHTML=list.length?list.slice(0,expanded?list.length:4).map(o=>'<article class="ad-office"><span class="ad-office-type">'+esc(o.parishes.join(' / '))+' • '+esc(o.kinds.map(k=>kindNames[k]).join(' / '))+'</span><h4>'+esc(o.name)+'</h4><p>'+svg('pin')+esc(o.address||'Street address not published')+'</p><div class="ad-office-buttons">'+(o.enquiryPhone?'<a href="tel:'+esc(o.enquiryPhone.replace(/[^\d+]/g,''))+'">Enquiry contact: '+esc(o.enquiryPhone)+'</a>':'')+(o.phone?'<a href="tel:'+esc(o.phone.replace(/[^\d+]/g,''))+'">'+esc(o.phone)+'</a>':'')+'<a target="_blank" rel="noopener noreferrer" href="'+esc(mapUrl(o))+'">Google Maps ↗</a><button type="button" data-ad-office="'+esc(o.id)+'">Show on map</button></div><small>Confirm current location and hours before travelling.'+(o.notes?.length?' '+esc(o.notes.join(' ')):'')+'</small></article>').join(''):'<p class="ad-empty">No published matching office is listed for these filters. This does not mean the service is unavailable. Check Agency contacts or Ask Gia for the serving office before travelling.</p>';
 $('#ad-more-offices').hidden=expanded||list.length<=4;$('#ad-more-offices').textContent='Show all '+list.length+' offices ↓';
 const refs=$('#ad-office-sources');if(refs)refs.innerHTML=window.MOHWSources?.markup(list.slice(0,expanded?list.length:4).map(o=>({url:o.sourceUrl,label:o.name})))||'';
 const routes=kind==='all'?[]:accessRoutes.filter(o=>o.kind===kind&&(parish==='all'||o.parishes.includes(parish))&&(!search||[o.name,kindNames[o.kind],o.agency].join(' ').toLowerCase().includes(search.toLowerCase())));const routePanel=$('#ad-access-routes');if(routePanel)routePanel.innerHTML=routes.length?'<h3>Telephone & national enquiries</h3>'+routes.map(o=>'<article class="ad-office"><span class="ad-office-type">Access route — not a local facility</span><h4>'+esc(o.name)+'</h4><p>'+esc(o.sourceNote)+'</p><div class="ad-office-buttons"><a href="tel:'+esc(o.phone.replace(/[^\d+]/g,''))+'">Call '+esc(o.phone)+'</a><a href="'+esc(o.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Provider information</a></div></article>').join(''):'';
 refreshPins(list);
}
function exactPoint(o){return o.locationVerified===true&&Number.isFinite(o.latitude)&&Number.isFinite(o.longitude)&&o.latitude>=17.6&&o.latitude<=18.6&&o.longitude>=-78.5&&o.longitude<=-76? [o.latitude,o.longitude]:null;}
function motionOK(){return document.documentElement.dataset.motion==='full'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
function refreshPins(list){
 if(!map||!markers)return;markers.clearLayers();
 const active=selectedOffice&&list.find(o=>o.id===selectedOffice.id);
 if(active){
  const exact=exactPoint(active),point=exact||coords[active.parishes[0]];if(!point)return;
  const title=active.name+(exact?' — open Google Maps':' — approximate parish area; open Google Maps');
  const marker=L.marker(point,{title,alt:title,icon:L.divIcon({className:'ad-pin-marker ad-selected-marker'+(exact?'':' ad-approx-marker'),html:'<span>'+svg('pin')+'</span>',iconAnchor:[22,46],iconSize:[44,50]})});
  marker.addTo(markers);marker.on('click',()=>window.open(mapUrl(active),'_blank','noopener,noreferrer'));
  marker.bindTooltip(esc(active.name)+(exact?'':' · parish area only'),{direction:'top',permanent:true,offset:[0,-45]});
  return;
 }
 const counts={};list.forEach(o=>o.parishes.forEach(p=>{if(parish==='all'||p===parish)counts[p]=(counts[p]||0)+1}));
 for(const p of Object.keys(counts)){const point=coords[p];if(!point)continue;
  const marker=L.marker(point,{title:p+' — '+counts[p]+' listed facilities',icon:L.divIcon({className:'ad-pin-marker ad-group-marker',html:'<span>'+counts[p]+'</span>',iconAnchor:[18,36],iconSize:[36,38]})});
  marker.bindPopup('<div class="ad-map-popup"><b>'+esc(p)+'</b><span>'+counts[p]+' listed facilities</span><button type="button" data-ad-pop-parish="'+esc(p)+'">View listings →</button></div>');marker.addTo(markers);
 }
}
function fitResults(){
 if(!map)return;
 const list=filtered();if(list.length===1){selectedOffice=list[0];refreshPins(list);focusSelected();return;}
 const points=[...new Set(list.flatMap(o=>o.parishes))].map(p=>coords[p]).filter(Boolean);
 if(points.length===1)map.setView(points[0],10,{animate:motionOK()});
 else if(points.length>1)map.fitBounds(points,{padding:[30,35],maxZoom:10,animate:motionOK()});
}
function focusSelected(){
 if(!map||!selectedOffice)return;
 const exact=exactPoint(selectedOffice),point=exact||coords[selectedOffice.parishes[0]];if(!point)return;
 map.invalidateSize();if(motionOK())map.flyTo(point,exact?16:10,{duration:.55});else map.setView(point,exact?16:10,{animate:false});
}
function selectOffice(id){
 const o=offices.find(x=>x.id===id);if(!o)return;selectedOffice=o;
 $('#ad-map-panel').hidden=false;$$('[data-ad-map-mode]').forEach(b=>{const yes=b.dataset.adMapMode==='map';b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes));});
 loadMap();refreshPins(filtered());focusSelected();
 $('#ad-map-panel').scrollIntoView({block:'start',behavior:motionOK()?'smooth':'instant'});
}
function loadMap(){
 if(!$('#view-services')?.classList.contains('active')||$('#ad-map-panel')?.hidden)return;
 if(map){setTimeout(()=>map.invalidateSize(),140);return;}
 if(typeof L==='undefined'){$('#ad-map').hidden=true;$('#ad-map-fallback').hidden=false;return;}
 try{map=L.map('ad-map',{zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,scrollWheelZoom:false,minZoom:7,maxZoom:18}).setView([18.12,-77.30],8);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
 markers=L.layerGroup().addTo(map);refreshPins(filtered());setTimeout(()=>{map.invalidateSize();if(selectedOffice)focusSelected();else fitResults();},250);}
 catch(e){console.warn(e);$('#ad-map').hidden=true;$('#ad-map-fallback').hidden=false;}
}
function focusParish(p){if(p!=='all'&&!coords[p])return;parish=p;selectedOffice=null;$('#ad-parish').value=p;expanded=false;renderOffices();if(map){if(p==='all')map.setView([18.12,-77.30],8);else if(document.documentElement.dataset.motion==='full')map.flyTo(coords[p],10,{duration:.6});else map.setView(coords[p],10,{animate:false});}if(p!=='all')window.MOHWGIA?.setParish?.(p);fitResults();}
function decisionSelect(){
 const native=$('#decisionSituations');if(!native||$('#ad-decision-select'))return;const b=$$('button',native);if(!b.length)return;
 const wrap=document.createElement('label');wrap.className='ad-decision-chooser';wrap.innerHTML='<span>Select a situation</span><select id="ad-decision-select" aria-label="Select a situation"><option value="">Choose a situation</option>'+b.map((v,i)=>'<option value="'+i+'">'+esc(v.textContent.trim().replace(/\s+/g,' '))+'</option>').join('')+'</select>';native.before(wrap);native.classList.add('ad-hide-decision');
 $('#ad-decision-select').addEventListener('change',e=>{const n=Number(e.target.value);if(e.target.value!==''&&b[n])b[n].click();});
}
let menuTrigger;
function setMenuOpen(open,trigger){
 const menu=$('#ad-menu');
 if(!menu)return;
 menu.hidden=!open;
 $$('[data-ad-menu]').forEach(button=>{
  button.setAttribute('aria-controls','ad-menu');
  button.setAttribute('aria-expanded',String(open));
 });
 if(open){menuTrigger=trigger;menu.querySelector('button')?.focus();}
}
function listen(){
 setMenuOpen(false);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!$('#ad-menu').hidden&&!document.querySelector('dialog[open]')){
   setMenuOpen(false);menuTrigger?.focus();
  }
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ad-nav]');if(b){e.preventDefault();nav(b.dataset.adNav);return;}
  const a=e.target.closest('[data-ad-action]');if(a){e.preventDefault();action(a.dataset.adAction);return;}
  const m=e.target.closest('[data-ad-menu]');if(m){setMenuOpen($('#ad-menu').hidden,m);return;}
  const mode=e.target.closest('[data-ad-map-mode]');if(mode){let show=mode.dataset.adMapMode==='map';$('#ad-map-panel').hidden=!show;$$('[data-ad-map-mode]').forEach(b=>{b.classList.toggle('selected',b===mode);b.setAttribute('aria-pressed',String(b===mode));});if(show)loadMap();return;}
  const pin=e.target.closest('[data-ad-pop-parish]');if(pin){focusParish(pin.dataset.adPopParish);$('#ad-offices-title')?.scrollIntoView({block:'nearest'});return;}
  const office=e.target.closest('[data-ad-office]');if(office){selectOffice(office.dataset.adOffice);return;}
  const zoom=e.target.closest('[data-ad-zoom]');if(zoom){$('#ad-map-panel').hidden=false;$$('[data-ad-map-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.adMapMode==='map'));loadMap();focusParish(zoom.dataset.adZoom);$('#ad-map-panel').scrollIntoView({block:'start',behavior:document.documentElement.dataset.motion==='full'?'smooth':'instant'});return;}
  if(e.target.closest('#ad-more-offices')){expanded=true;renderOffices();return;}
  if(e.target.closest('[data-ad-video-close]')){$('#ad-video-dialog')?.close();}
 });
 $('#ad-video-dialog')?.addEventListener('click',e=>{if(e.target===$('#ad-video-dialog'))e.target.close();});
 $('#ad-video-dialog')?.addEventListener('close',()=>$('#ad-video')?.pause());
 $('#ad-parish')?.addEventListener('change',e=>focusParish(e.target.value));
 $('#ad-kind')?.addEventListener('change',e=>{kind=e.target.value;selectedOffice=null;expanded=false;renderOffices();fitResults();});
 $('#ad-search')?.addEventListener('input',e=>{search=e.target.value.trim();selectedOffice=null;expanded=false;renderOffices();fitResults();});
 window.addEventListener('hashchange',state);
 window.addEventListener('resize',()=>{if(map&&$('#view-services')?.classList.contains('active'))map.invalidateSize();});
 const v=$('#view-services');if(v)new MutationObserver(()=>{if(v.classList.contains('active'))loadMap();}).observe(v,{attributes:true,attributeFilter:['class']});
}
function start(){document.documentElement.classList.add('ad-preview');document.body.classList.add('ad-preview');
 views.filter(x=>x!=='about').forEach(x=>$('#view-'+x)?.classList.add('ad-inner-page'));mountHeader();mountHome();mountDock();mountMap();listen();state();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();