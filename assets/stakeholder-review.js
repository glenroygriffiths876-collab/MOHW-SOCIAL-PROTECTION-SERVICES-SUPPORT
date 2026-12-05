(() => {
'use strict';
const sections={about:'Home & welcome',services:'Find services',referrals:'Referral procedures',decision:'Decision guide',manual:'Digital manual',programmes:'Programme profiles',categories:'Support categories',contacts:'Agency contacts',map:'Interactive map',gia:'Gia virtual assistant',accessibility:'Accessibility',client:'Client experience',professional:'Professional experience',general:'General feedback'};
const types=['Addition','Removal','Adjustment','Correction','Functionality','Accessibility','Design','Approval recommendation','Other'];
const statuses=['Submitted','Under review','Clarification requested','Accepted','In development','Ready for verification','Verified','Completed','Deferred','Duplicate','Not accepted','Reopened'];
const el=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
async function safeCache(){if(!navigator.serviceWorker?.controller)return;const worker=navigator.serviceWorker.controller;await new Promise((resolve,reject)=>{const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});reject(new Error('A security update is required. Reload the hub and reopen this review page.'))},1200);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();if(e.data==='SPH_REVIEW_CACHE_SAFE_V1')resolve();else reject(new Error('Reload the hub to apply the security update.'))};worker.postMessage('SPH_REVIEW_CACHE_CHECK',[channel.port2])})}
async function api(path,data){await safeCache();const res=await fetch('/review-api/'+path,{method:data===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',redirect:'error',headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});let obj;try{obj=await res.json()}catch{throw new Error('Private review service is not available. Contact the project administrator.')}if(!res.ok)throw new Error(obj.error||'Request failed');return obj}
const option=(v,t=v)=>{const n=node('option',t);n.value=v;return n};
const ref=id=>'SPH-'+String(id).padStart(6,'0');
const portal=Boolean(el('sr-login'));
if(!portal){
 if(params.get('review')!=='1')return;
 api('session').then(s=>{
  if(!s.active)return;
  const link=document.createElement('link');link.rel='stylesheet';link.href='assets/stakeholder-review.css';document.head.append(link);
  const banner=node('aside',undefined,'sr-review-banner');banner.setAttribute('aria-label','Private stakeholder review');
  const label=node('span','Private stakeholder review · Development');const open=node('a','Feedback register');open.href='review.html';
  const button=node('button','Review this section','sr-context-btn');button.type='button';
  button.addEventListener('click',()=>{const active=document.querySelector('main .view.active');const key=active?.id?.replace('view-','')||'general';const p=new URLSearchParams({section:sections[key]?key:'general',version:document.querySelector('meta[name="mohw-release"]')?.content||''});location.href='review.html?'+p.toString()});
  banner.append(label,button,open);document.body.prepend(banner);
 }).catch(()=>{});return;
}
let user=null,items=[];
const msg=t=>el('sr-message').textContent=t||'';
const show=(id,v)=>el(id).hidden=!v;
const run=async(fn,button)=>{if(button?.disabled)return;if(button)button.disabled=true;try{await fn()}catch(e){msg(e.message||'Request failed')}finally{if(button)button.disabled=false}};
const bind=(id,fn)=>el(id).addEventListener('click',e=>run(fn,e.currentTarget));
const form=(id,fn)=>el(id).addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;run(()=>fn(Object.fromEntries(new FormData(f)),f),f.querySelector('button[type="submit"],button:not([type])'))});
function render(){
 const query=el('sr-search').value.trim().toLowerCase(),filter=el('sr-filter').value;
 const visible=items.filter(x=>(!filter||x.section===filter)&&(!query||[ref(x.id),x.comment,x.reviewer,x.organisation,x.status,x.context].join(' ').toLowerCase().includes(query)));
 el('sr-count').textContent=visible.length+' matching feedback item'+(visible.length===1?'':'s');const target=el('sr-items');target.replaceChildren();
 for(const x of visible){const article=node('article',undefined,'sr-item');article.append(node('h3',ref(x.id)+' · '+(sections[x.section]||x.section)),node('p',[x.category,x.priority,x.status,x.created_at].join(' · '),'sr-meta'),node('p',x.context||''),node('p',x.comment));
 if(user.role==='admin')article.append(node('p',x.reviewer+' · '+x.organisation,'sr-meta'));
 if(x.response)article.append(node('p','Development response: '+x.response));
 if(user.role==='admin'){
  const editor=node('form');const fields=[['Status','status','select'],['Assigned to','assignee','input'],['Response','response','textarea'],['GitHub PR / implementation reference','pr','input']];
  for(const [label,key,tag] of fields){const lab=node('label',label);const input=node(tag);input.name=key;if(tag==='select')for(const s of statuses)input.append(option(s));input.value=x[key]||'';if(tag==='input')input.maxLength=key==='pr'?300:120;if(tag==='textarea')input.maxLength=6000;lab.append(input);editor.append(lab)}
  const save=node('button','Save development update');editor.append(save);editor.addEventListener('submit',e=>{e.preventDefault();run(async()=>{await api('update',{id:x.id,...Object.fromEntries(new FormData(editor))});await load();msg(ref(x.id)+' updated.')},save)});article.append(editor);
 }else if(x.status==='Ready for verification'){for(const [label,status] of [['Confirm resolved','Verified'],['Request further adjustment','Reopened']]){const b=node('button',label);b.type='button';b.addEventListener('click',()=>run(async()=>{await api('verify',{id:x.id,status});await load();msg(ref(x.id)+' updated.')},b));article.append(b)}}
 target.append(article)}
}
async function load(){items=(await api('feedback')).items;render()}
function invite(code){el('sr-invite-code').value=code;show('sr-invitation',true);el('sr-invite-code').focus();el('sr-invite-code').select()}
async function reviewers(){const list=(await api('reviewers')).items;const target=el('sr-reviewers');target.replaceChildren();for(const r of list){const row=node('div',undefined,'sr-item');row.append(node('p',r.name+' · '+r.organisation+' · '+r.role+(r.revoked?' · Revoked':'')));if(!r.revoked){const b=node('button','Issue new code');b.type='button';b.addEventListener('click',()=>run(async()=>invite((await api('reissue',{id:r.id})).code),b));row.append(b);const c=node('button','Revoke access');c.type='button';c.addEventListener('click',()=>run(async()=>{if(!confirm('Revoke access for '+r.name+'?'))return;await api('revoke',{id:r.id});await reviewers();msg('Access revoked.')},c));row.append(c)}target.append(row)}}
async function start(){
 try{user=await api('session')}catch(e){user=null;show('sr-workspace',false);show('sr-login',true);if(e.message!=='Sign in required')msg(e.message);return}
 show('sr-login',false);show('sr-workspace',true);el('sr-greeting').textContent='Welcome, '+user.name;el('sr-campaign').textContent=user.active?'Development review is open.':'Development review is closed.';
 const admin=user.role==='admin';show('sr-admin',admin);show('sr-submit-panel',user.active);show('sr-register',admin||user.active);show('sr-export',admin);
 el('sr-toggle').textContent=user.active?'Close stakeholder review':'Open stakeholder review';
 el('sr-register-title').textContent=admin?'Consolidated feedback register':'My feedback';
 if(admin||user.active)await load();else{items=[];el('sr-items').replaceChildren()}
 if(admin)await reviewers();
}
for(const [k,v] of Object.entries(sections)){el('sr-section').append(option(k,v));el('sr-filter').append(option(k,v))}
for(const t of types)el('sr-category').append(option(t));if(sections[params.get('section')])el('sr-section').value=params.get('section');
el('sr-search').addEventListener('input',render);el('sr-filter').addEventListener('change',render);
form('sr-login-form',async(b,f)=>{await api('login',b);f.reset();msg('Signed in.');await start()});
form('sr-feedback-form',async(b,f)=>{const r=await api('feedback',{...b,version:(params.get('version')||'').slice(0,100)});el('sr-comment').value='';el('sr-context').value='';await load();msg('Feedback received. Reference: '+r.reference)});
form('sr-invite-form',async(b,f)=>{const r=await api('invite',b);f.reset();invite(r.code);await reviewers();msg('Invitation generated. Share privately.')});
bind('sr-copy',async()=>{await navigator.clipboard.writeText(el('sr-invite-code').value);msg('Invitation code copied.')});
bind('sr-toggle',async()=>{if(user.active&&!confirm('Close the campaign and stop all new submissions?'))return;await api('campaign',{active:!user.active});await start();msg(user.active?'Campaign opened.':'Campaign closed.')});
bind('sr-logout',async()=>{await api('logout',{});items=[];el('sr-items').replaceChildren();el('sr-reviewers').replaceChildren();el('sr-invite-code').value='';show('sr-invitation',false);el('sr-feedback-form').reset();await start();msg('Signed out.')});
bind('sr-export',async()=>{const keys=['id','created_at','reviewer','organisation','section','context','version','category','priority','comment','status','assignee','response','pr','updated_at'];const cell=x=>{let s=String(x??'');if(/^[\s\uFEFF]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};const lines=[keys.join(','),...items.map(x=>keys.map(k=>cell(k==='id'?ref(x.id):x[k])).join(','))];const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=url;a.download='SPH-private-feedback-register.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);msg('Register exported. Keep the file private.')});
start().catch(e=>msg(e.message));
})();
