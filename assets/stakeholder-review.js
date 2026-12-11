(() => {
'use strict';
const sections={about:'Home & welcome',services:'Find services',referrals:'Referral procedures',decision:'Decision guide',manual:'Digital manual',programmes:'Programme profiles',categories:'Support categories',contacts:'Agency contacts',map:'Interactive map',gia:'Gia virtual assistant',accessibility:'Accessibility',client:'Client experience',professional:'Professional experience',general:'General feedback'};
const types=['Addition','Removal','Adjustment','Correction','Functionality','Accessibility','Design','Approval recommendation','Other'];
const statuses=['Submitted','Under review','Clarification requested','Accepted','In development','Ready for verification','Verified','Completed','Deferred','Duplicate','Not accepted','Reopened'];
const el=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
let cacheCheck=null;
function checkController(){
 const worker=navigator.serviceWorker?.controller;
 if(!worker)return Promise.resolve(true);
 return new Promise(resolve=>{const channel=new MessageChannel();let timer;const done=ok=>{clearTimeout(timer);channel.port1.close();resolve(ok)};timer=setTimeout(()=>done(false),800);channel.port1.onmessage=e=>done(e.data==='SPH_REVIEW_CACHE_SAFE_V1');try{worker.postMessage('SPH_REVIEW_CACHE_CHECK',[channel.port2])}catch{done(false)}});
}
async function safeCache(){
 if(!navigator.serviceWorker?.controller)return;
 if(cacheCheck)return cacheCheck;
 cacheCheck=(async()=>{
  if(await checkController())return;
  const sw=navigator.serviceWorker;
  const registration=await sw.getRegistration();
  if(!registration)throw Error('Open this page in a new browser tab and try again.');
  // Update directly from the review page and retry after the new worker claims it.
  registration.update().catch(()=>{});
  for(let i=0;i<12;i++){await new Promise(resolve=>setTimeout(resolve,500));if(await checkController())return}
  throw Error('The offline security update has not activated. Open the dashboard in a new private browser tab and try again.');
 })();
 try{await cacheCheck}finally{cacheCheck=null}
}
async function api(path,data){await safeCache();const res=await fetch('/review-api/'+path,{method:data===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',redirect:'error',headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});let obj;try{obj=await res.json()}catch{throw new Error('Private review service is not available. Contact the project administrator.')}if(!res.ok)throw new Error(obj.error||'Request failed');return obj}
const option=(v,t=v)=>{const n=node('option',t);n.value=v;return n};
const ref=id=>'SPH-'+String(id).padStart(6,'0');
const portal=Boolean(el('sr-login'));
if(!portal){
 // One shared hub link. Display the entry only after the server confirms development review is open.
 let strip=null,style=null,inFlight=false,poll=null;
 const gate=el('sr-access-gate'),root=document.documentElement,held=new Set();
 const canonical=location.origin==='https://socialsupport.beginningconcepts.org';
 function setGate(on,message){if(!gate||!canonical)return;root.classList.toggle('sr-gated',on);gate.hidden=!on;if(on){if(message)el('sr-gate-status').textContent=message;for(const item of document.body.children){if(item!==gate&&!item.inert){item.inert=true;held.add(item)}}}else{for(const item of held)item.inert=false;held.clear()}}
 if(gate&&canonical)setGate(true,'Checking development access…');
 if(gate&&!canonical){root.classList.remove('sr-gated');gate.hidden=true}
 if(gate&&canonical){el('sr-gate-retry').addEventListener('click',()=>refresh());}
 const clear=()=>{strip?.remove();strip=null;};
 function reviewUrl(){
  const active=document.querySelector('main .view.active');const key=active?.id?.replace('view-','')||(location.pathname.endsWith('/support-plan.html')?'services':'general');
  const p=new URLSearchParams({section:sections[key]?key:'general',version:document.querySelector('meta[name="mohw-release"]')?.content||''});
  return 'review.html?'+p.toString();
 }
 function draw(signedIn){
  if(!style){style=document.createElement('link');style.rel='stylesheet';style.href='assets/stakeholder-review.css?v=resolution-20261210';document.head.append(style)}
  if(strip?.dataset.signed===String(signedIn))return;
  strip?.remove();strip=node('aside',undefined,'sr-development-entry');strip.dataset.signed=String(signedIn);strip.setAttribute('aria-label','Development stakeholder review');
  const copy=node('div',undefined,'sr-entry-copy');copy.append(node('strong',signedIn?'Share your feedback':'Stakeholder review'),node('small',signedIn?'Tell us what you think about this section.':'Sign in with your access code.'));
  const actions=node('div',undefined,'sr-entry-actions');
  const open=node('a',signedIn?'My feedback':'Sign in','sr-entry-button');open.href='review.html';actions.append(open);
  if(signedIn){const b=node('button','Give feedback on this page','sr-entry-button sr-entry-secondary');b.type='button';b.addEventListener('click',()=>{location.href=reviewUrl()});actions.prepend(b)}
  strip.append(copy,actions);const anchor=document.querySelector('.ae-top')||el('ad-header');if(anchor)anchor.insertAdjacentElement('afterend',strip);else document.body.prepend(strip);
 }
 async function refresh(){
  if(inFlight)return;inFlight=true;
  try{
   const availability=await api('availability');
   if(typeof availability.active!=='boolean')throw Error('Invalid access state');
   if(!availability.active){clear();setGate(false);return}
   let signedIn=false;try{const s=await api('session');signedIn=s.active===true&&['admin','reviewer'].includes(s.role)}catch{}
   if(canonical&&gate&&!signedIn){clear();setGate(true,'This hub is currently in development. Please sign in with your individual access code.');return}
   setGate(false);draw(signedIn);
  }catch{clear();if(canonical&&gate)setGate(true,'Access could not be checked. Please retry or sign in.');}finally{inFlight=false;if(!poll)poll=setInterval(()=>{if(!document.hidden)refresh()},30000)}
 }
 window.addEventListener('pageshow',refresh);window.addEventListener('focus',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 refresh();return;
}
let user=null,items=[],resolutionFilter='open',pendingImport=null,loadingRegister=false;const resolution=window.MOHWReviewResolution;
const msg=t=>el('sr-message').textContent=t||'';
const show=(id,v)=>el(id).hidden=!v;
const run=async(fn,button)=>{if(button?.disabled)return;if(button)button.disabled=true;try{await fn()}catch(e){msg(e.message||'Request failed')}finally{if(button)button.disabled=false}};
const bind=(id,fn)=>el(id).addEventListener('click',e=>run(fn,e.currentTarget));
const form=(id,fn)=>el(id).addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;run(()=>fn(Object.fromEntries(new FormData(f)),f),f.querySelector('button[type="submit"],button:not([type])'))});
function render(){
 if(!user)return;
 const query=el('sr-search').value.trim().toLowerCase(),filter=el('sr-filter').value;
 const counts={open:0,ready:0,resolved:0};for(const x of items)counts[resolution.group(x.status)]++;
 for(const k of Object.keys(counts))el('sr-'+k+'-count').textContent=counts[k];
 const visible=items.filter(x=>(resolutionFilter==='all'||resolution.group(x.status)===resolutionFilter)&&(!filter||x.section===filter)&&(!query||[ref(x.id),x.comment,x.reviewer,x.organisation,x.status,x.context,resolution.label(x.status)].join(' ').toLowerCase().includes(query)));
 el('sr-count').textContent=visible.length+' matching feedback item'+(visible.length===1?'':'s');const target=el('sr-items');target.replaceChildren();
 if(!visible.length)target.append(node('p','No feedback in this view.','sr-meta'));
 for(const x of visible){const article=node('article',undefined,'sr-item');const head=node('div',undefined,'sr-feedback-heading');head.append(node('h3',ref(x.id)+' · '+(sections[x.section]||x.section)),node('span',resolution.label(x.status),'sr-resolution-label sr-resolution-'+resolution.group(x.status)));article.append(head,node('p',[x.category,x.priority,x.created_at].join(' · '),'sr-meta'));if(x.context)article.append(node('p',x.context));article.append(node('p',x.comment));
 if(user.role==='admin')article.append(node('p',x.reviewer+' · '+x.organisation+' · '+x.status,'sr-meta'));
 if(x.response)article.append(node('p','Response: '+x.response,'sr-response'));
 if(user.role==='admin'){
  const actions=node('div',undefined,'sr-resolution-actions');const update=(label,status)=>{const b=node('button',label);b.type='button';b.addEventListener('click',()=>run(async()=>{const current=(await api('feedback')).items.find(y=>y.id===x.id);if(!current||current.updated_at!==x.updated_at||current.status!==x.status){await load();throw Error('This feedback has changed. Review its current status first.');}await api('update',{id:x.id,status,assignee:current.assignee||'',response:current.response||'',pr:current.pr||''});await load();msg(ref(x.id)+' updated.')},b));actions.append(b);};
  if(resolution.group(x.status)==='open')update('Mark fixed','Ready for verification');else{if(resolution.group(x.status)==='ready')update('Mark resolved','Completed');update('Reopen','Reopened');}article.append(actions);
  const details=node('details',undefined,'sr-item-details');details.append(node('summary','More options'));const editor=node('form');const fields=[['Status','status','select'],['Assigned to','assignee','input'],['Response','response','textarea'],['Implementation reference','pr','input']];
  for(const [label,key,tag] of fields){const lab=node('label',label);const input=node(tag);input.name=key;if(tag==='select')for(const s of statuses)input.append(option(s));input.value=x[key]||'';if(tag==='input')input.maxLength=key==='pr'?300:120;if(tag==='textarea')input.maxLength=6000;lab.append(input);editor.append(lab)}
  const save=node('button','Save update');editor.append(save);editor.addEventListener('submit',e=>{e.preventDefault();run(async()=>{await api('update',{id:x.id,...Object.fromEntries(new FormData(editor))});await load();msg(ref(x.id)+' updated.')},save)});details.append(editor);article.append(details);
 }else if(x.status==='Ready for verification'){article.append(node('p','Please check the updated feature and confirm whether the issue has been addressed.','sr-meta'));const actions=node('div',undefined,'sr-resolution-actions');for(const [label,status] of [['Confirm resolved','Verified'],['Still unresolved','Reopened']]){const b=node('button',label);b.type='button';b.addEventListener('click',()=>run(async()=>{await api('verify',{id:x.id,status});await load();msg(ref(x.id)+' updated.')},b));actions.append(b)}article.append(actions)}
 target.append(article)}
}
async function load(){if(loadingRegister)return;loadingRegister=true;const account=user;try{const fresh=(await api('feedback')).items;if(account!==user)return;items=fresh;render()}finally{loadingRegister=false}}
function invite(code){el('sr-invite-code').value=code;show('sr-invitation',true);el('sr-invite-code').focus();el('sr-invite-code').select()}
async function reviewers(){const list=(await api('reviewers')).items;const target=el('sr-reviewers');target.replaceChildren();for(const r of list){const row=node('div',undefined,'sr-item');row.append(node('p',r.name+' · '+r.organisation+' · '+r.role+(r.revoked?' · Revoked':'')));if(!r.revoked){const b=node('button','Issue new code');b.disabled=user.reusableCodes!==true;b.type='button';b.addEventListener('click',()=>run(async()=>invite((await api('reissue',{id:r.id})).code),b));row.append(b);const c=node('button','Revoke access');c.type='button';c.addEventListener('click',()=>run(async()=>{if(!confirm('Revoke access for '+r.name+'?'))return;await api('revoke',{id:r.id});await reviewers();msg('Access revoked.')},c));row.append(c)}target.append(row)}}
async function start(){
 try{user=await api('session')}catch(e){user=null;show('sr-workspace',false);show('sr-login',true);if(e.message!=='Sign in required')msg(e.message);return}
 show('sr-login',false);show('sr-workspace',true);el('sr-greeting').textContent='Welcome, '+user.name;el('sr-campaign').textContent=user.active?'Share your feedback as you explore the hub.':'Feedback is closed.';
 const admin=user.role==='admin';el('sr-toggle').textContent=user.active?'End development review & open public access':'Start restricted development review';show('sr-admin',admin);show('sr-access-settings',admin);el('sr-access-description').textContent=user.active?'Ending the review opens the hub to everyone, removes reviewer access and preserves feedback records.':'Starting a restricted review requires visitors to sign in before browsing.';el('sr-toggle').classList.toggle('sr-end-action',user.active);show('sr-submit-panel',user.active);show('sr-register',admin||user.active);show('sr-export',admin);show('sr-csv-tools',admin);
 el('sr-toggle').textContent=user.active?'End development review & open public access':'Start restricted development review';
 el('sr-register-title').textContent=admin?'Consolidated feedback register':'My feedback';
 if(admin||user.active)await load();else{items=[];el('sr-items').replaceChildren()}
 if(admin){el('sr-invite-form').hidden=user.reusableCodes!==true;el('sr-code-policy').textContent=user.reusableCodes===true?'Access codes remain valid until you revoke them or end reviewer access.':'The Worker update is required before creating reusable access codes.';await reviewers();}
}
for(const [k,v] of Object.entries(sections)){el('sr-section').append(option(k,v));el('sr-filter').append(option(k,v))}
for(const t of types)el('sr-category').append(option(t));el('sr-category').value='Other';el('sr-section').value=sections[params.get('section')]?params.get('section'):'general';
const dictation=window.MOHWReviewerDictation?.mount();
el('sr-search').addEventListener('input',render);el('sr-filter').addEventListener('change',render);
for(const b of document.querySelectorAll('[data-resolution]'))b.addEventListener('click',()=>{resolutionFilter=b.dataset.resolution;for(const tab of document.querySelectorAll('[data-resolution]'))tab.setAttribute('aria-pressed',String(tab===b));render()});
bind('sr-refresh-register',async()=>{await load();msg('Feedback updated.')});
window.addEventListener('focus',()=>{if(user&&!document.hidden&&!document.querySelector('#sr-items details[open]'))load().catch(()=>{})});
function saveCSV(filename,text){const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
bind('sr-export-worklist',async()=>{if(user?.role!=='admin')return;await load();const keys=['id','section','context','comment','status','updated_at','resolution_action','implementation_response','implementation_reference'];const rows=items.filter(x=>resolution.group(x.status)==='open').map(x=>[ref(x.id),x.section,x.context,x.comment,x.status,x.updated_at,'','','']);saveCSV('SPH-outstanding-worklist.csv',resolution.encode([keys,...rows]));msg('Worklist exported. Check comments for private details before sharing.');});
function clearImport(){pendingImport=null;el('sr-import-preview').replaceChildren();el('sr-import-apply').hidden=true;el('sr-import-status').textContent='';el('sr-import-file').value='';}
el('sr-import-file').addEventListener('change',async()=>{if(user?.role!=='admin')return;pendingImport=null;el('sr-import-apply').hidden=true;const target=el('sr-import-preview');target.replaceChildren();const file=el('sr-import-file').files[0];if(!file)return;const status=el('sr-import-status');try{if(file.size>2*1024*1024)throw Error('CSV exceeds 2 MB.');const rows=resolution.parse(await file.text());await load();const plan=resolution.plan(rows,items);pendingImport=plan.changes;status.textContent=plan.changes.length+' update(s) ready. '+plan.errors.length+' issue(s) skipped.';for(const error of plan.errors)target.append(node('p',error,'sr-meta'));for(const x of plan.changes)target.append(node('p',x.ref+' → '+resolution.label(x.status)+(x.response?' · '+x.response:''),'sr-import-row'));el('sr-import-apply').hidden=!plan.changes.length;}catch(e){status.textContent=e.message||'Unable to read CSV.';}});
bind('sr-import-apply',async()=>{if(user?.role!=='admin'||!pendingImport?.length)return;const plan=pendingImport;pendingImport=null;el('sr-import-apply').hidden=true;const status=el('sr-import-status');let done=0;const failed=[];for(const x of plan){try{if(user?.role!=='admin')throw Error('Sign in required');const current=(await api('feedback')).items.find(y=>y.id===x.id);if(!current||current.updated_at!==x.expected||current.status!==x.expectedStatus)throw Error('Record changed; export again');await api('update',{id:x.id,status:x.status,assignee:current.assignee||'',response:x.response,pr:x.pr});done++;status.textContent=done+' of '+plan.length+' updates applied…';}catch(e){failed.push(x.ref+': '+e.message);}}el('sr-import-preview').replaceChildren();for(const error of failed)el('sr-import-preview').append(node('p',error,'sr-meta'));status.textContent=done+' update(s) saved. '+failed.length+' failed or skipped.';el('sr-import-file').value='';await load();});
form('sr-login-form',async(b,f)=>{await api('login',b);f.reset();msg('Signed in.');await start();if(params.get('access')==='1'&&user?.role==='reviewer'&&user.active)location.replace('./')});
form('sr-feedback-form',async(b,f)=>{
 const status=el('sr-submit-status');if(dictation?.active()){status.textContent='Stop the microphone and check your feedback first.';return;}
 if(!b.comment?.trim()){status.textContent='Please enter or speak your feedback.';el('sr-comment').focus();return;}
 status.textContent='Submitting your feedback…';
 let r;try{r=await api('feedback',{...b,comment:b.comment.trim(),category:b.category||'Other',priority:b.priority||'Normal',version:(params.get('version')||'').slice(0,100)})}catch(e){status.textContent=e.message||'Feedback could not be submitted. Please try again.';return;}
 el('sr-comment').value='';el('sr-context').value='';el('sr-category').value='Other';el('sr-priority').value='Normal';el('sr-more-fields').open=false;dictation?.reset();status.textContent='Thank you. Your feedback has been submitted. Reference: '+r.reference;msg('');try{await load()}catch{msg('Your feedback was received. Refresh the register to view it.')}
});
form('sr-invite-form',async(b,f)=>{if(user?.reusableCodes!==true)throw Error('Update the Worker before issuing access codes.');const r=await api('invite',b);f.reset();invite(r.code);await reviewers();msg('Invitation generated. Share privately.')});
bind('sr-copy',async()=>{await navigator.clipboard.writeText(el('sr-invite-code').value);msg('Invitation code copied.')});
let changingAccess=false;async function changeCampaign(active){if(user?.role!=='admin'||changingAccess)return;changingAccess=true;el('sr-toggle').disabled=true;const status=el('sr-access-message');status.textContent='Updating access…';try{await api('campaign',{active});await start();status.textContent=active?'Restricted review started. Visitors must sign in.':'Review ended. The hub is open to the public; feedback remains private.';msg(status.textContent);}catch(e){status.textContent=e.message||'Access could not be updated. Please try again.';}finally{changingAccess=false;el('sr-toggle').disabled=false;}}
bind('sr-toggle',async()=>{if(user?.role!=='admin')return;if(user.active){const d=el('sr-end-confirm');if(typeof d.showModal==='function'){d.showModal();el('sr-end-cancel').focus();}else if(confirm('End review and open the hub to everyone? Reviewer access will be revoked.'))await changeCampaign(false);return;}if(confirm('Start restricted review? Visitors will need to sign in.'))await changeCampaign(true);});
bind('sr-end-cancel',async()=>el('sr-end-confirm').close());
bind('sr-end-proceed',async()=>{if(user?.role!=='admin'||!user.active)return;el('sr-end-confirm').close();await changeCampaign(false);});
bind('sr-logout',async()=>{dictation?.cancel();await api('logout',{});user=null;clearImport();items=[];el('sr-items').replaceChildren();el('sr-reviewers').replaceChildren();el('sr-invite-code').value='';show('sr-invitation',false);el('sr-feedback-form').reset();el('sr-category').value='Other';el('sr-section').value=sections[params.get('section')]?params.get('section'):'general';dictation?.reset();el('sr-submit-status').textContent='';await start();msg('Signed out.')});
bind('sr-export',async()=>{const keys=['id','created_at','reviewer','organisation','section','context','version','category','priority','comment','status','assignee','response','pr','updated_at'];const cell=x=>{let s=String(x??'');if(/^[\s\uFEFF]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};const lines=[keys.join(','),...items.map(x=>keys.map(k=>cell(k==='id'?ref(x.id):x[k])).join(','))];const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=url;a.download='SPH-private-feedback-register.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);msg('Register exported. Keep the file private.')});
start().catch(e=>msg(e.message));
})();
