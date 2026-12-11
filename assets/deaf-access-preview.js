/* Communication support: local written tools and clearly labelled external resources. */
(()=>{'use strict';
const groups={
 'Everyday':['Yes','No','I need help','I do not understand','Please write it down','Please explain again','I prefer to communicate in writing','I need a sign-language interpreter','I use Jamaican Sign Language','I use American Sign Language','Hello. How can I help you?','Thank you'],
 'Health':['I feel unwell','I am in pain','I need a doctor','I need medication','I need urgent medical help','Where is my appointment?','When is my appointment?','Please write down the instructions'],
 'Social support':['I need food','I need somewhere to stay','I need financial help','I need transportation','I need legal assistance','I need help completing this form','What documents should I bring?','Where is the office?'],
 'Safety':['I do not feel safe','I need privacy','Someone is hurting me','I need protection','I need the police','I need to speak to someone privately']
};
const $=(s,p=document)=>p.querySelector(s);
const el=(tag,txt='',cls='')=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n};
const icons={board:'<path d="M4 5h16v12H9l-5 4zM8 9h8M8 13h5"/>',asl:'<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1c-3 0-5-2-7-5l-2-3a1.5 1.5 0 0 1 2-2z"/>',gia:'<path d="M4 4h16v13H9l-5 4zM8 9h8M8 13h5"/><circle cx="17" cy="13" r=".5"/>',resources:'<path d="M12 6C8 3 5 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-5-1-9 2zm0 0v15"/>'};
const items=[
 ['board','Communication board','Choose or type a message to show someone.'],
 ['asl','ASL dictionary','American Sign Language reference (external).'],
 ['gia','Chat with GIA','Ask for guidance in writing.'],
 ['resources','Jamaican communication resources','Find existing local resources and contacts.']
];
const css=el('style');css.id='hub-communication-style';css.textContent=`
.hc-section,.hc-dialog{--hc-ink:#173653;--hc-blue:#174b83;--hc-line:#8b9eb3;--hc-bg:#fff;--hc-soft:#eff5fb;color:var(--hc-ink)}
.hc-section{box-sizing:border-box;margin:18px 0;padding:clamp(12px,2.5vw,22px);border:1px solid var(--hc-line);border-radius:20px;background:var(--hc-bg);min-width:0;text-align:left}
.hc-section h2,.hc-section h3,.hc-dialog h2{margin:0 0 6px;color:var(--hc-ink);line-height:1.3;overflow-wrap:anywhere}
.hc-section p,.hc-dialog p{color:var(--hc-ink);margin:0 0 12px;line-height:1.5;overflow-wrap:anywhere}
.hc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px}
.hc-section button.hc-tile,.hc-dialog button,.hc-dialog a.hc-link{box-sizing:border-box;min-height:48px;min-width:0;max-width:100%;height:auto;white-space:normal;text-align:left;overflow-wrap:anywhere;line-height:1.4;color:var(--hc-blue);background:var(--hc-bg);border:1px solid var(--hc-line);border-radius:12px;padding:10px 12px;font:inherit;cursor:pointer}
.hc-section button.hc-tile{display:flex;align-items:center;gap:10px}
.hc-tile svg{width:24px;height:24px;flex:none;stroke:currentColor}
.hc-tile span{display:grid;gap:3px;min-width:0}
.hc-tile strong,.hc-tile small{color:inherit;white-space:normal;overflow-wrap:anywhere;line-height:1.35}
.hc-tile small{font-size:.85em}
.hc-dialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(700px,calc(100% - 24px));max-width:calc(100% - 24px);max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;background:var(--hc-bg);border:1px solid var(--hc-line);border-radius:18px;padding:clamp(12px,3vw,24px);font-size:1rem;line-height:1.5;scroll-padding:12px}
.hc-dialog::backdrop{background:rgba(10,25,42,.7)}
.hc-dialog header{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:12px}
.hc-dialog header h2{flex:1 1 180px;margin:0;font-size:1.4em}
.hc-dialog button.hc-primary{background:var(--hc-blue);color:var(--hc-bg);font-weight:700}
.hc-dialog button[aria-pressed=true]{background:var(--hc-soft);border:2px solid var(--hc-blue);font-weight:700}
.hc-dialog label{display:block;color:var(--hc-ink);font-weight:700;margin:12px 0 4px}
.hc-dialog textarea{box-sizing:border-box;width:100%;min-height:96px;max-width:100%;resize:vertical;border:1px solid var(--hc-line);border-radius:12px;padding:10px;background:var(--hc-bg);color:var(--hc-ink);font:inherit;line-height:1.5}
.hc-categories,.hc-actions{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}
.hc-phrases{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:8px}
.hc-dialog .hc-large-message{white-space:pre-wrap;overflow-wrap:anywhere;font-size:clamp(1.5em,5vw,3em);line-height:1.4;text-align:center;padding:16px 0}
.hc-dialog iframe{width:100%;height:min(58dvh,500px);border:1px solid var(--hc-line);border-radius:8px;background:#fff}
.hc-dialog a.hc-link{display:block;margin:8px 0;text-decoration:underline}
.hc-section :focus-visible,.hc-dialog :focus-visible{outline:3px solid var(--hc-blue)!important;outline-offset:3px!important;box-shadow:none!important}
html.p2-large .hc-dialog{font-size:1.125rem}html.p2-xlarge .hc-dialog{font-size:1.25rem}
html.p2-contrast :is(.hc-section,.hc-dialog){--hc-ink:#fff;--hc-blue:#ffef88;--hc-line:#fff;--hc-bg:#000;--hc-soft:#202020;background:#000;color:#fff}
html.p2-spacing .hc-dialog,html.p2-spacing .hc-section{letter-spacing:.12em;word-spacing:.16em;line-height:1.5}
@media(max-width:480px){.hc-grid{grid-template-columns:minmax(0,1fr)}.hc-dialog{border-radius:12px}.hc-phrases{grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr))}}
`;
document.head.append(css);
function btn(t,fn,cls=''){const b=el('button',t,cls);b.type='button';b.addEventListener('click',fn);return b}
function link(t,url){const a=el('a',t,'hc-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function dialog(id,title){const d=el('dialog','','hc-dialog');d.id=id;d.setAttribute('aria-labelledby',id+'-title');const head=el('header');const h=el('h2',title);h.id=id+'-title';head.append(h,btn('Close',()=>d.close()));d.append(head);document.body.append(d);let origin=null;d.addEventListener('close',()=>{if(origin?.isConnected&&origin.getClientRects().length)origin.focus();else $('#hub-communication-home button')?.focus()});d.present=trigger=>{if(d.open)return;origin=trigger||document.activeElement;d.showModal();head.querySelector('button').focus()};return d}
const board=dialog('hc-board','Communication board');
board.append(el('p','Choose a phrase or type your own message. Show the text to the other person. Messages are not saved by this tool.'));
const cats=el('div','','hc-categories');cats.setAttribute('role','group');cats.setAttribute('aria-label','Message categories');
const phrases=el('div','','hc-phrases');phrases.setAttribute('role','group');phrases.setAttribute('aria-label','Suggested messages');
const field=el('textarea');field.id='hc-message';field.rows=3;field.maxLength=600;field.placeholder='Choose a phrase or type here';
const label=el('label','Message to show');label.htmlFor=field.id;
const status=el('p');status.setAttribute('role','status');
let current='Everyday';
function choose(group){current=group;for(const b of cats.children)b.setAttribute('aria-pressed',String(b.textContent===group));phrases.replaceChildren(...groups[group].map(p=>btn(p,()=>{field.value=p;status.textContent='Message selected. Choose Show large text, or edit the message.'})))}
for(const g of Object.keys(groups))cats.append(btn(g,()=>choose(g)));
choose(current);
const large=dialog('hc-large','Message to show');const output=el('p','','hc-large-message');large.append(output);
const actions=el('div','','hc-actions');
const hasMessage=()=>{if(field.value.trim())return true;status.textContent='Choose or type a message first.';field.focus();return false};
actions.append(btn('Show large text',e=>{if(!hasMessage())return;output.textContent=field.value;large.present(e.currentTarget)},'hc-primary'),btn('Copy message',async()=>{if(!hasMessage())return;try{await navigator.clipboard.writeText(field.value);status.textContent='Message copied.'}catch{field.focus();field.select();status.textContent='Select and copy the message using your device.'}}),btn('Clear message',()=>{field.value='';status.textContent='Message cleared.';field.focus()}));
board.append(cats,phrases,label,field,actions,status);
board.addEventListener('close',()=>{field.value='';status.textContent='';choose('Everyday')});
large.addEventListener('close',()=>{output.textContent=''});
const dictionary=dialog('hc-asl','American Sign Language (ASL) dictionary');
dictionary.append(el('p','Start ASL is an external learning resource. ASL and Jamaican Sign Language (JSL) are distinct. This dictionary is not an interpretation service.'));
const url='https://www.startasl.com/asl-dictionary/';
dictionary.append(link('Open Start ASL in a new tab',url));
const embed=el('div');dictionary.append(embed);
dictionary.addEventListener('close',()=>embed.replaceChildren());
const resources=dialog('hc-resources','Jamaican communication resources');
resources.append(el('p','Explore publicly available resources from independent organisations. Contact the organisation directly for current information, costs and availability. The Hub does not arrange or provide interpreters.'));
resources.append(link('Jamaica Association for the Deaf — services', 'https://jamdeaf.org.jm/services'),link('Jamaica Association for the Deaf — contact information','https://jamdeaf.org.jm/about-us/contact-data'),link('Convey — Jamaican Sign Language learning resources','https://www.conveytoolkit.com/'));
function openTool(key,trigger){
 if(key==='board'){board.present(trigger);return}
 if(key==='asl'){dictionary.present(trigger);if(!embed.firstChild){const f=el('iframe');f.title='Start ASL external dictionary';f.src=url;f.referrerPolicy='no-referrer';embed.append(f)}return}
 if(key==='resources'){resources.present(trigger);return}
 if(key==='gia'){const access=$('#p2-access-dialog');if(access?.open)access.close();if(window.MOHWGIA?.open)window.MOHWGIA.open();else $('#gia2Launcher')?.click()}
}
function section(id,headingTag){const s=el('section','','hc-section');s.id=id;const h=el(headingTag,'Communication support');h.id=id+'-title';s.setAttribute('aria-labelledby',h.id);const grid=el('div','','hc-grid');for(const [key,title,desc] of items){const b=btn('',e=>openTool(key,e.currentTarget),'hc-tile');if(key!=='gia')b.setAttribute('aria-haspopup','dialog');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';const copy=el('span');copy.append(el('strong',title),el('small',desc));b.append(copy);grid.append(b)}s.append(h,el('p','Choose a way to communicate that works for you.'),grid);return s}
function referralFields(){
 const form=document.querySelector('#refgen-form');
 if(form&&!form.querySelector('[name=communicationPreference]')){
 const section=document.createElement('div');section.className='deaf-referral-fields';section.innerHTML='<h3>Communication and accessibility (optional)</h3><div class="refgen-grid"><label>Preferred communication<select name="communicationPreference"><option value="">Not specified</option><option>Written English / text</option><option>Jamaican Sign Language (JSL)</option><option>American Sign Language (ASL)</option><option>Speech / other</option></select></label><label>Communication support or arrangements<input name="communicationSupport" maxlength="300" placeholder="e.g. Request qualified JSL interpreter; confirm by SMS"></label></div><p>Ask the client about their preference. Do not assume an interpreter is available.</p>';
 const officer=form.querySelector('[name=officer]');if(officer?.closest('label'))officer.closest('label').before(section);else form.append(section);
 }
}
let pending=false;
function place(){
 const panel=$('#ax-panel-support');
 if(panel&&!$('#hub-communication-settings')){const s=section('hub-communication-settings','h3');panel.prepend(s);panel.querySelector('.ax-support-note')?.setAttribute('hidden','');const oldGia=panel.querySelector('[data-ax-action="gia"]')?.closest('article');if(oldGia)oldGia.hidden=true}
 const root=$('#ae-home');const wrap=$('#ad-home .ad-home-wrap');
 if(root&&wrap){let home=$('#hub-communication-home');if(!home){home=section('hub-communication-home','h2')}
 if(root.hidden){if(home.parentNode!==wrap||root.nextElementSibling!==home)root.after(home)}
 else {const anchor=root.dataset.experience==='welcome'?root.querySelector('.ae-grid'):root.querySelector('.ae-editorial-header');if(anchor&&(home.parentNode!==root||anchor.nextElementSibling!==home))anchor.after(home)}
 }
 referralFields();
}
function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;place()})}
function init(){place();const observer=new MutationObserver(schedule);const home=$('#view-about');if(home)observer.observe(home,{childList:true,subtree:true});const ref=$('#view-referrals');if(ref)observer.observe(ref,{childList:true,subtree:true});const settings=$('#p2-access-dialog');if(settings)observer.observe(settings,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
