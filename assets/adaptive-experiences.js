(()=>{"use strict";
const KEY="mohw-interface-role", GIAKEY="mohw-gia-context";
const roles=["client","provider","browse"];
const readRole=()=>{try{const r=sessionStorage.getItem(KEY);return roles.includes(r)?r:""}catch{return ""}};
const citizen=[["food","I need food","food"],["money","I need money","money"],["work","I lost my job","work"],["housing","I need somewhere to live","house"],["medicine","I need help with medicine","medicine"],["child","My child needs help","child"],["legal","I need legal help","legal"]];
const provider=[["plan","Assess support needs","Screen for several needs at once","clipboard"],["services","Find a service","Find programmes and local offices","pin"],["referrals","Prepare a referral","Follow the referral pathway and prepare documents","referral"],["decision","Choose a support pathway","Explore possible routes for a person's needs","branch"],["contacts","Find agency contacts","Published contact details and office information","phone"],["manual","Read the professional guide","Open, read or download the guide","book"]];
const icons={legal:'<path d="M12 3v18m-5 0h10M4 7h16M5 7l-3 7h6L5 7Zm14 0-3 7h6l-3-7Z"/>',food:'<path d="M3 12h18a9 9 0 0 1-18 0ZM8 20h8M8 8c-2-2 2-3 0-5m4 5c-2-2 2-3 0-5m4 5c-2-2 2-3 0-5"/>',money:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M5 9v6m14-6v6"/>',work:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12h18m-11 0v3h4v-3"/>',house:'<path d="m2 11 10-8 10 8M5 9v12h14V9m-10 12v-7h6v7"/>',medicine:'<path d="M8 20a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7L8 20Zm-2-12 7 7"/><path d="M17 16h6m-3-3v6"/>',child:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2M10 7h.01m4 0h.01"/>',clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 10h8m-8 4h8m-8 4h5"/>',pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',referral:'<path d="M3 12h17m-6-6 6 6-6 6M3 5v14"/>',branch:'<path d="M12 21v-9m0 0L5 5m7 7 7-7M5 10V5h5m4 0h5v5"/>',phone:'<path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c0 2-2 2-3 2C9 20 4 15 3 6c0-2 0-3 2-3Z"/>',book:'<path d="M12 6C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 2Zm0 0v15"/>'};
let role=readRole(),root,home,legacy=[],navOriginal=new Map();
const $=(s,p=document)=>p.querySelector(s);
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+icons[k]+'</svg>';
function saveRole(next){try{sessionStorage.setItem(KEY,next);if(next==="client"||next==="provider"){sessionStorage.setItem(GIAKEY,JSON.stringify({role:next,parish:"Not selected"}))}else sessionStorage.removeItem(GIAKEY)}catch{}}
function changeRole(next){if(!roles.includes(next))return;const previous=role;role=next;saveRole(next);if(previous!==next){window.MOHWGIA?.setInterfaceRole?.(next==="browse"?"":next)}render(true);}
function nav(id){const b=$('#mainNav [data-nav="'+id+'"]');if(b)b.click();else{const a=$('[data-ad-nav="'+id+'"]');if(a)a.click();else location.hash=id}}
function goPlan(){location.href="support-plan.html"}
function ask(text){if(window.MOHWGIA?.openNeed&&text){window.MOHWGIA.openNeed(text);return}if(window.MOHWGIA?.open){window.MOHWGIA.open();return}goPlan()}
function makeButton(text,action,cls="ae-button"){const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=text;b.addEventListener("click",action);return b}
function append(tag,text,parent,cls){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;parent.append(n);return n}
function roleCard(id,title,desc,image){const b=makeButton("",()=>changeRole(id),"ae-role-card");const picture=append("span","",b,"ae-role-photo");const img=append("img","",picture);img.src=image;img.alt="";img.decoding="async";const copy=append("span","",b,"ae-role-copy");const mark=append("span","",copy,"ae-role-mark");mark.innerHTML=svg(id==="client"?"child":"clipboard");append("strong",title,copy);append("span",desc,copy,"ae-role-description");const arrow=append("span","Continue",copy,"ae-card-arrow");arrow.setAttribute("aria-hidden","true");arrow.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>');return b}
function listen(){if(window.MOHWAudio?.readPage)window.MOHWAudio.readPage(root);}
function updateMenus(){for(const b of document.querySelectorAll("#ad-header [data-ad-nav], #ad-menu [data-ad-nav]")){const id=b.dataset.adNav;if(!b.querySelector(".nav-label"))continue;if(!navOriginal.has(b))navOriginal.set(b,b.innerHTML);b.innerHTML=navOriginal.get(b);b.hidden=false;if(role==="client"){if(id==="referrals")b.hidden=true;else if(id==="decision")b.querySelector(".nav-label").textContent="Help me choose";else if(id==="manual")b.querySelector(".nav-label").textContent="Read the guide"}else if(role==="provider"){if(id==="decision")b.querySelector(".nav-label").textContent="Support pathways";else if(id==="referrals")b.querySelector(".nav-label").textContent="Prepare a referral"}}}
let introAttempted=false, introFinished=false, introCleanup=()=>{};
function intro(parent=root){
 const panel=append("section","",parent,"ae-intro ae-video-hero");
 panel.setAttribute("aria-label","Welcome from Gia");
 const v=append("video","",panel);
 v.controls=true;v.playsInline=true;v.setAttribute("playsinline","");v.defaultMuted=true;v.muted=true;v.setAttribute("muted","");v.preload="auto";v.poster="assets/gia-avatar.jpg";v.src="assets/gia-introduction.mp4";v.loop=false;
 v.setAttribute("aria-label","Gia’s introduction to the Social Protection Hub");
 const tools=append("div","",panel,"ae-hero-controls");
 const label=append("div","",tools,"ae-hero-label");append("strong","Meet Gia",label);append("small","Your social support guide",label);
 const controls=append("div","",tools,"ae-hero-buttons");
 const status=append("span","",panel,"ae-hero-status");status.setAttribute("role","status");
 let interacted=false, pending=false, suspended=false, manuallyStarted=false, autoBlocked=false;
 function destination(){return root.hidden?home.querySelector(".ad-home-intro"):root.querySelector(".ae-editorial-header")}
 function advance(explicit=false){
   introFinished=true;suspended=true;v.pause();
   const target=destination();
   if(!target||!visibleHome()||(!explicit&&(interacted||!onScreen())))return;
   target.scrollIntoView({block:"start",behavior:document.documentElement.dataset.motion==="full"?"smooth":"auto"});
   if(explicit)target.querySelector("h1")?.focus({preventScroll:true});
 }
 function onScreen(){const b=panel.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight&&b.width>0}
 function visibleHome(){return panel.isConnected&&!document.hidden&&!document.documentElement.classList.contains("sr-gated")&&document.getElementById("view-about")?.classList.contains("active")&&!document.querySelector("dialog[open]")}
 function motionOK(){return document.documentElement.dataset.motion==="full"&&!matchMedia("(prefers-reduced-motion: reduce)").matches}
 function updateControls(){
   sound.textContent=v.ended?"Replay with sound":v.muted?"Play with sound":v.paused?"Resume introduction":"Pause introduction";
   status.textContent=v.ended?"Introduction complete. Continue below.":v.paused?(autoBlocked?"Tap Play with sound to start Gia’s introduction.":v.currentTime>0?"Introduction paused.":motionOK()?"Tap Play with sound to hear Gia.":"Play the introduction when you are ready."):(v.muted?"Playing silently. Tap Play with sound to hear Gia.":"");
 }
 const sound=makeButton("Play with sound",()=>{
   window.MOHWAudio?.stop();window.speechSynthesis?.cancel();
   manuallyStarted=true;autoBlocked=false;suspended=false;introAttempted=true;
   if(v.muted||v.ended){if(v.ended||v.muted)v.currentTime=0;v.muted=false;v.play().catch(()=>{autoBlocked=true;updateControls()})}
   else if(v.paused){v.play().catch(()=>{autoBlocked=true;updateControls()})}else{suspended=true;v.pause()}
 }, "ae-hero-sound");
 const skip=makeButton("Skip intro",()=>advance(true),"ae-hero-skip");
 controls.append(sound,skip);
 function maybePlay(){
   if(!visibleHome()){if(!v.paused){suspended=true;v.pause()}return}
   if(!motionOK()&&!manuallyStarted){if(!v.paused)v.pause();updateControls();return}
   if(introFinished||suspended||introAttempted||pending||autoBlocked||!onScreen())return;
   pending=true;v.muted=true;
   v.play().then(()=>{introAttempted=true}).catch(err=>{if(err?.name!=="AbortError"){autoBlocked=true;updateControls()}}).finally(()=>{pending=false});
 }
 const userScroll=()=>{if(!onScreen()&&!v.muted&&!v.paused){interacted=true;suspended=true;v.pause()}};
 const userAction=e=>{
   if(document.documentElement.classList.contains("sr-gated")||panel.contains(e.target))return;
   if(e.target.closest?.("button,a,input,select,textarea")){interacted=true;suspended=true;v.pause()}
 };
 v.addEventListener("play",()=>{introAttempted=true;window.MOHWAudio?.stop();window.speechSynthesis?.cancel();updateControls()});
 v.addEventListener("playing",updateControls);
 v.addEventListener("pause",updateControls);
 v.addEventListener("volumechange",updateControls);
 v.addEventListener("ended",()=>{updateControls();advance(false)});
 v.addEventListener("error",()=>{autoBlocked=true;status.textContent="The introduction is unavailable. Continue below to find support."});
 const observer=new MutationObserver(()=>requestAnimationFrame(maybePlay));
 observer.observe(document.documentElement,{attributes:true,attributeFilter:["class","data-motion"]});
 observer.observe(document.getElementById("view-about"),{attributes:true,attributeFilter:["class"]});
 const dialogs=new MutationObserver(()=>{if(document.querySelector("dialog[open]")){suspended=true;v.pause()}});
 dialogs.observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
 const intersection=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))maybePlay()}):null;intersection?.observe(panel);
 window.addEventListener("scroll",userScroll,{passive:true});document.addEventListener("visibilitychange",maybePlay);document.addEventListener("click",userAction,true);
 introCleanup=()=>{v.pause();observer.disconnect();dialogs.disconnect();intersection?.disconnect();window.removeEventListener("scroll",userScroll);document.removeEventListener("visibilitychange",maybePlay);document.removeEventListener("click",userAction,true);panel.remove()};
 updateControls();requestAnimationFrame(maybePlay);
 return panel;
}
function render(focus=false){if(!root)return;if(focus)introAttempted=true;introCleanup();introCleanup=()=>{};root.querySelector("video")?.pause();window.MOHWAudio?.stop();root.replaceChildren();if("speechSynthesis" in window)window.speechSynthesis.cancel();const active=role==="client"||role==="provider";
for(const n of legacy)n.hidden=role!=="browse";root.hidden=role==="browse";const video=$("#gia-inline-video");if(video&&role!=="browse"){video.pause();video.preload="none"}
updateMenus();const label=$("#ae-switch");if(label)label.textContent=active?(role==="client"?"I need help · Switch":"I’m helping someone · Switch"):"Choose how to use the hub";
if(role==="browse"){if(!focus&&!introFinished){const hero=intro(home);home.prepend(hero)}return;}
root.dataset.experience=role||"welcome";
if(!focus&&!introFinished)intro();
const header=append("div","",root,"ae-editorial-header");
const eyebrow=append("div",role==="client"?"PERSONAL SUPPORT":role==="provider"?"FRONTLINE SUPPORT":"JAMAICA · SOCIAL PROTECTION SERVICES",header,"ae-eyebrow");const h=append("h1",role==="client"?"What do you need help with?":role==="provider"?"How would you like to help someone?":"How can we help you today?",header);h.tabIndex=-1;
append("p",role==="client"?"Choose what is happening in your life. You can get help with more than one thing.":role==="provider"?"Find the right support and prepare the next steps.":"Find services in Jamaica for yourself, your family or someone in your care.",header,"ae-lead");
if("speechSynthesis" in window){const bar=append("div","",root,"ae-listen");bar.append(makeButton("Listen",listen,"ae-small"),makeButton("Stop",()=>window.MOHWAudio?.stop(),"ae-small"))}
const grid=append("div","",root,"ae-grid");
if(!role){grid.append(roleCard("client","I need help","For myself or my family","assets/about-community.webp"),roleCard("provider","I’m helping someone","For healthcare workers and other people helping someone","assets/referral-support-journey.webp"));root.append(makeButton("Browse all sections instead",()=>changeRole("browse"),"ae-secondary"))}
else if(role==="client"){for(const [id,title,k] of citizen){const b=makeButton("",()=>ask(title),"ae-need");const i=append("span","",b,"ae-task-icon");i.innerHTML=svg(k);append("strong",title,b);grid.append(b)}const row=append("div","",root,"ae-actions");row.append(makeButton("More things I need help with",goPlan),makeButton("I don't know where to start",()=>ask("I don't know where to start")),makeButton("Create my support plan",goPlan),makeButton("Find a service",()=>nav("services"),"ae-secondary"))}
else{for(const [id,title,desc,k] of provider){const b=makeButton("",()=>id==="plan"?goPlan():nav(id),"ae-task");const i=append("span","",b,"ae-task-icon");i.innerHTML=svg(k);append("strong",title,b);append("small",desc,b);grid.append(b)}const row=append("div","",root,"ae-actions");row.append(makeButton("Ask GIA",()=>ask()),makeButton("Create a support plan",goPlan))}
append("p","No account needed. Suggested services are starting points; the responsible organisation confirms eligibility and availability.",root,"ae-foot");if(focus)h.focus({preventScroll:true});
}
function init(){home=$("#ad-home .ad-home-wrap");if(!home||$("#ae-home"))return;legacy=[...home.children].filter(n=>n.id!=="ad-action-dock");root=document.createElement("section");root.id="ae-home";root.setAttribute("aria-label","Choose your support experience");home.prepend(root);
const header=$("#ad-header");if(header){const bar=document.querySelector(".ae-top");const switcher=bar.querySelector("#ae-switch");switcher.addEventListener("click",()=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();if(role){if(!window.confirm("Switch experience? This clears unfinished guidance and referral drafts from the page. Save anything you need first."))return;try{sessionStorage.removeItem(KEY);sessionStorage.removeItem(GIAKEY)}catch{}window.MOHWGIA?.setInterfaceRole?.("");location.hash="about";location.reload();return;}nav("about");render(true)});
const urgent=bar.querySelector(".ae-urgent");urgent.addEventListener("click",()=>{const d=$("#ae-emergency");if(d?.showModal)d.showModal();else if(d)d.setAttribute("open","")});
const d=document.createElement("dialog");d.id="ae-emergency";d.setAttribute("aria-labelledby","ae-urgent-title");const t=append("h2","Urgent help",d);t.id="ae-urgent-title";append("p","If you are in immediate danger or have a medical emergency, seek help now. Do not wait to complete a support plan.",d);for(const [name,num] of [["Police emergency","119"],["Fire or ambulance","110"]]){const a=append("a",name+" · Call "+num,d,"ae-emergency-link");a.href="tel:"+num}const source=append("a","Police emergency contact (JCF)",d);source.href="https://jcf.gov.jm/contact/";source.rel="noopener noreferrer";source.target="_blank";const source2=append("a","Ministry emergency contact source",d);source2.href="https://www.moh.gov.jm/wp-content/uploads/2025/11/CHDP-Passport-Book-V15-SAMPLE-WEB.pdf";source2.rel="noopener noreferrer";source2.target="_blank";append("p","For other urgent support, open the support plan or ask GIA. Published emergency numbers are not call-tested by this app.",d);d.append(makeButton("Other urgent support",()=>{d.close();goPlan()}),makeButton("Close",()=>d.close(),"ae-secondary"));document.body.append(d)}
render();
 const pauseHidden=()=>{const v=root.querySelector("video");if(v&&(document.hidden||!v.getClientRects().length))v.pause()};
 new MutationObserver(pauseHidden).observe(document.getElementById("view-about"),{attributes:true,attributeFilter:["class"]});
 document.addEventListener("visibilitychange",pauseHidden);
}

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();