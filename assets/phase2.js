(()=>{'use strict';
const $=s=>document.querySelector(s),root=document.documentElement;
const defaults={size:'normal',contrast:false,motion:false,links:false,spacing:false,rate:1,voice:'',highlight:true,ambient:true,animation:'device'};
let prefs={...defaults};try{prefs={...prefs,...JSON.parse(localStorage.getItem('mohw-access-v1')||'{}')}}catch(_){}
if(prefs.motion && prefs.animation==='device')prefs.animation='reduced';
const media=matchMedia('(prefers-reduced-motion: reduce)');
function motion(){
 const level=prefs.animation==='device'?(media.matches?'reduced':'full'):prefs.animation;
 root.dataset.motion=level;
 root.dataset.ambient=prefs.ambient&&level==='full'?'on':'off';
 root.classList.toggle('p2-motion',level!=='full');
}
media.addEventListener('change',motion);
function visibility(){root.toggleAttribute('data-paused',document.hidden)}
visibility();document.addEventListener('visibilitychange',visibility);
const synth=window.speechSynthesis;let current=null,token=0;
const supported=()=>!!(synth&&window.SpeechSynthesisUtterance);
function status(t){const e=$('#p2-audio-status');if(e)e.textContent=t;const w=$('#p2-welcome-status');if(w&&$('#p2-welcome-dialog')?.open)w.textContent=t}
function audioControls(){document.querySelectorAll('[data-p2="pause"],[data-p2="resume"]').forEach(b=>{b.disabled=!current||(b.dataset.p2==='pause'?current.paused:!current.paused)})}
function stop(owner){if(owner&&current?.owner!==owner)return;clearReading();token++;const old=current;current=null;if(synth){synth.cancel();if(synth.paused)synth.resume()}old?.resolve(false);const bar=$('#p2-audio-bar');if(bar)bar.hidden=true;status('Audio stopped');audioControls()}
function speakNext(state){
 if(current!==state||state.paused)return;
 if(!state.chunk)state.chunk=state.chunks.shift();
 if(!state.chunk){clearReading();current=null;status('Reading finished');audioControls();if(state.owner==='gia'&&$('#p2-audio-bar'))$('#p2-audio-bar').hidden=true;state.resolve(true);return}
 const chunk=state.chunk, id=++token, u=new SpeechSynthesisUtterance(chunk.text);
 state.utterance=u;
 u.onstart=()=>{if(id===token&&prefs.highlight){markReading(chunk.element);if(state.owner==='gia'){const range=rangeForSpeech(chunk.element,chunk.text,0,chunk.text.length,chunk.offset);if(range){if(window.CSS?.highlights&&typeof Highlight==='function')CSS.highlights.set('hub-reading-word',new Highlight(range));followRange(range,chunk.element)}}}};
 u.onboundary=event=>{if(id!==token||!prefs.highlight)return;if(readingElement!==chunk.element)markReading(chunk.element);markWord(chunk.element,u,event,chunk.offset)};
 u.rate=Number(prefs.rate)||1;const voices=synth.getVoices();const voice=voices.find(v=>/^en/i.test(v.lang)&&v.voiceURI===prefs.voice)||voices.find(v=>/^en-JM$/i.test(v.lang))||voices.find(v=>/^en-GB$/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='en-JM';
 u.onend=()=>{if(id!==token||current!==state||state.paused)return;state.chunk=null;speakNext(state)};
 u.onerror=()=>{if(id===token&&current===state&&!state.paused){clearReading();current=null;status('Audio interrupted or unavailable. Try again.');audioControls();state.resolve(false)}};
 try{synth.speak(u)}catch{if(id===token){current=null;status('Audio unavailable. Try again.');audioControls();state.resolve(false)}}
}
function pauseReading(){if(!current||current.paused)return;current.paused=true;token++;synth.cancel();status('Paused · Resume restarts this sentence');audioControls()}
function resumeReading(){if(!current||!current.paused)return;current.paused=false;if(synth.paused)synth.resume();status('Reading aloud');audioControls();speakNext(current)}
function read(text,owner='guide'){stop();document.querySelectorAll('video,audio').forEach(m=>m.pause());if(!supported()){status('Audio unavailable in this browser. Use the written text.');const bar=$('#p2-audio-bar');if(bar)bar.hidden=false;return Promise.resolve(false)}const blocks=Array.isArray(text)?text:[{text:speechClean(text),element:null}];const chunks=blocks.flatMap(b=>[...b.text.matchAll(/[^.!?]+[.!?]*/g)].map(m=>({text:m[0].trim(),element:b.element,offset:m.index+(m[0].length-m[0].trimStart().length)}))).filter(b=>b.text);if(!chunks.length)return Promise.resolve(false);return new Promise(resolve=>{const state={owner,resolve,chunks,chunk:null,paused:false,utterance:null};current=state;$('#p2-audio-bar').hidden=owner==='gia';status('Reading aloud');audioControls();speakNext(state)})}
window.MOHWAudio={read,stop,pause:pauseReading,resume:resumeReading,readPage:node=>read(visibleText(node),'guide'),active:()=>!!current};
function apply(){motion();for(const k of ['contrast','links','spacing'])root.classList.toggle('p2-'+k,!!prefs[k]);root.classList.toggle('p2-large',prefs.size==='large');root.classList.toggle('p2-xlarge',prefs.size==='xlarge');try{localStorage.setItem('mohw-access-v1',JSON.stringify(prefs))}catch(_){}}
apply();
const welcome='Welcome to MOHW Social Support, your guide to accessing social protection and support services in Jamaica. Whether you are looking for assistance for yourself, helping a family member, or supporting a client as a healthcare professional, this platform is here to help. Choose Find Services to explore programmes and parishes. Choose Referral Procedures to learn the steps. Use the Digital Manual to read or listen to the booklet. Ask GIA for help finding a starting point. Always confirm current requirements with the responsible agency.';
function speechClean(t){return String(t||'').replace(/[\u2190-\u21ff\u25a0-\u27bf\u{1f300}-\u{1faff}\ufe0f\u200d]/gu,' ').replace(/\s+/g,' ').trim()}
let readingElement=null;
function followRange(range,element){
 const scroller=element?.closest('#gia2Content');if(!scroller)return;
 const bounds=scroller.getBoundingClientRect(),r=range?.getBoundingClientRect()||element.getBoundingClientRect();
 if(r.bottom>bounds.bottom-36||r.top<bounds.top+12)scroller.scrollTop+=r.top-bounds.top-24;
}
function rangeForSpeech(element,text,index,length,offset=0){
 if(!element?.isConnected)return null;
 const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT),chars=[];let node;
 while((node=walker.nextNode())){if(!node.parentElement.getClientRects().length||node.parentElement.closest('[hidden],[aria-hidden=true],svg'))continue;for(let n=0;n<node.length;n++){const ch=node.data[n];if(/\s/.test(ch)){if(chars.length&&chars.at(-1).ch!==' ')chars.push({ch:' ',node,n});}else chars.push({ch,node,n});}}
 const joined=chars.map(v=>v.ch).join('');let start=joined.indexOf(text,Math.max(0,offset));if(start<0)start=joined.indexOf(text);if(start<0)return null;
 const a=chars[start+index],b=chars[Math.min(chars.length-1,start+index+Math.max(1,length)-1)];if(!a||!b)return null;
 const range=new Range();range.setStart(a.node,a.n);range.setEnd(b.node,b.n+1);return range;
}
function markWord(element,utterance,event,offset=0){
 if(!element||event.name!=='word')return;
 const length=event.charLength||utterance.text.slice(event.charIndex).match(/^\S+/)?.[0].length||1;
 const range=rangeForSpeech(element,utterance.text,event.charIndex,length,offset);if(!range)return;
 if(window.CSS?.highlights&&typeof Highlight==='function')CSS.highlights.set('hub-reading-word',new Highlight(range));
 followRange(range,element);
}
function clearReading(){window.CSS?.highlights?.delete('hub-reading-word');if(readingElement)readingElement.classList.remove('p2-reading-now');readingElement=null}
function markReading(e){clearReading();if(!e?.isConnected)return;readingElement=e;e.classList.add('p2-reading-now');const r=e.getBoundingClientRect();if(e.closest('#gia2Content'))followRange(null,e);else if(r.top<0||r.bottom>innerHeight)e.scrollIntoView({block:'center',behavior:'instant'})}
function visibleText(node){const selector='h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,button,a,label,summary';return [...node.querySelectorAll(selector)].filter(e=>!e.closest('[hidden],[aria-hidden="true"],.p2-manual,.p2-welcome,#p2-audio-bar')&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.parentElement.closest(selector)).map(e=>{const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);const words=[];while(walker.nextNode()){const parent=walker.currentNode.parentElement;if(parent.getClientRects().length&&!parent.closest('[aria-hidden=true],[hidden],svg,.icon')&&getComputedStyle(parent).visibility==='visible')words.push(walker.currentNode.textContent)}return {element:e,text:speechClean(e.getAttribute('aria-label')||words.join(' '))}}).filter(x=>x.text)}
const readingStyle=document.createElement('style');readingStyle.textContent='::highlight(hub-reading-word){background:#ffc74f;color:#172348} #gia2Dialog .p2-reading-now{outline:none!important;background:#fff3ca!important;border-radius:4px} .p2-reading-now{outline:3px solid #b77900!important;outline-offset:3px!important;background:#fff0a6!important;color:#172348!important}.p2-reading-now *{color:#172348!important}';document.head.append(readingStyle);
window.addEventListener('hashchange',()=>stop());document.addEventListener('play',e=>{if(e.target instanceof HTMLMediaElement){if(current)stop();document.querySelectorAll('video,audio').forEach(m=>{if(m!==e.target)m.pause()});}},true);
function mount(){if($('#p2-access-dialog'))return;
const header=document.createElement('button');header.type='button';header.className='p2-access-trigger';header.dataset.p2='access';header.textContent='Accessibility & listening';document.querySelector('.site-header')?.append(header);
const a=document.createElement('dialog');a.id='p2-access-dialog';a.className='p2-dialog';a.setAttribute('aria-labelledby','p2-access-title');a.innerHTML='<h2 id="p2-access-title">Accessibility & listening</h2><p>Adjust how you read and listen. No personal information is needed.</p><label>Text size <select data-pref="size"><option value="normal">Standard</option><option value="large">Large</option><option value="xlarge">Extra large</option></select></label>'+[['contrast','High contrast'],['motion','Reduce motion'],['spacing','Increase text spacing'],['links','Underline links']].map(([k,t])=>'<label><input type="checkbox" data-pref="'+k+'"> '+t+'</label>').join('')+'<label>Reading speed <select data-pref="rate"><option value="0.75">Slower</option><option value="1">Normal</option><option value="1.25">Faster</option></select></label><label>Reading voice <select data-pref="voice"><option value="">Automatic English voice</option></select></label><div class="p2-actions"><button data-p2="read-page">Read current page</button><button data-p2="read-guide">Read the guide content</button><button data-p2="stop">Stop audio</button><button data-p2="reset">Reset preferences</button></div><h3>Deaf and hard-of-hearing access</h3><p>Use typed questions in GIA and written instructions throughout the guide. The welcome introduction has a written transcript. Jamaican Sign Language resources require qualified interpreter and community review before publication.</p><div id="p2-jsl"></div><button data-p2="close">Close settings</button>';
const w=document.createElement('dialog');w.id='p2-welcome-dialog';w.className='p2-dialog';w.setAttribute('aria-labelledby','p2-welcome-title');w.innerHTML='<img class="p2-avatar" src="assets/gia-avatar.jpg" alt="Illustrated GIA virtual guide"><h2 id="p2-welcome-title">Welcome! I’m your virtual guide.</h2><p id="p2-welcome-transcript"></p><p id="p2-welcome-status" role="status"></p><div class="p2-actions"><button data-p2="listen-welcome">Play introduction</button><button data-p2="pause">Pause</button><button data-p2="resume">Resume</button><button data-p2="stop">Stop</button><button data-p2="close">Skip / close</button></div><div id="p2-intro-media"></div>';
const bar=document.createElement('div');bar.id='p2-audio-bar';bar.className='p2-audio-bar';bar.hidden=true;bar.innerHTML='<span id="p2-audio-status" role="status"></span><button data-p2="pause">Pause</button><button data-p2="resume">Resume</button><button data-p2="stop">Stop</button>';
document.body.append(a,w,bar);audioControls();$('#p2-welcome-transcript').textContent=welcome;
const cfg=window.MOHW_CONFIG||{};function video(parent,item){if(!item?.src||!item?.captions||!item?.transcript)return;const v=document.createElement('video');v.controls=true;v.preload='metadata';v.src=item.src;const t=document.createElement('track');t.kind='captions';t.src=item.captions;t.srclang='en';t.label='English';t.default=true;v.append(t);const p=document.createElement('p');p.textContent=item.transcript;parent.append(v,p);v.addEventListener('play',()=>stop())}if(cfg.welcomeVideo)video($('#p2-intro-media'),{src:cfg.welcomeVideo,captions:cfg.welcomeCaptions,transcript:welcome});for(const item of cfg.jslVideos||[]){if(item.validated===true){const h=document.createElement('h4');h.textContent=item.title||'Jamaican Sign Language';$('#p2-jsl').append(h);video($('#p2-jsl'),item)}}
function sync(){a.querySelectorAll('[data-pref]').forEach(e=>{const val=prefs[e.dataset.pref];if(e.type==='checkbox')e.checked=!!val;else e.value=String(val)})}
function voices(){const sel=a.querySelector('[data-pref=voice]');sel.replaceChildren(new Option('Automatic English voice',''));for(const v of synth?.getVoices()||[]){if(/^en/i.test(v.lang))sel.add(new Option(v.name+' ('+v.lang+')',v.voiceURI))}sel.value=prefs.voice||''}
window.addEventListener('hub-settings-mounted',sync);voices();synth?.addEventListener?.('voiceschanged',voices);sync();
a.addEventListener('change',e=>{const k=e.target.dataset.pref;if(!k)return;if(k==='highlight'&&!e.target.checked)clearReading();prefs[k]=e.target.type==='checkbox'?e.target.checked:k==='rate'?Number(e.target.value):e.target.value;apply()});w.addEventListener('close',()=>{stop('welcome');w.querySelectorAll('video').forEach(v=>v.pause())});a.addEventListener('close',()=>a.querySelectorAll('video').forEach(v=>v.pause()));
document.addEventListener('click',e=>{const skip=e.target.closest('.p2-skip');if(skip){e.preventDefault();$('main').focus();$('main').scrollIntoView({block:'start'});return}const b=e.target.closest('[data-p2]');if(!b)return;const op=b.dataset.p2;switch(op){case'access':sync();if(!a.open)a.showModal();break;case'welcome':if(!w.open)w.showModal();break;case'close':b.closest('dialog')?.close();break;case'gia':$('#gia2Launcher')?.click();break;case'listen-welcome':w.querySelectorAll('video').forEach(v=>v.pause());read(welcome,'welcome');break;case'read-page':a.close();if($('#view-manual')?.classList.contains('active'))$('#p2-manual-page')?.click();else read(visibleText(document.querySelector('#ae-home:not([hidden])')?.getClientRects().length&&$('#view-about')?.classList.contains('active')?$('#ae-home'):($('.view.active')||$('main')||document.body)),'guide');break;case'read-guide':a.close();if($('#view-manual')?.classList.contains('active')){$('#p2-manual-all')?.click();break}fetch('data/guide-content.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{const vals=[];function collect(v){if(typeof v==='string'){if(!/^https?:|^[\d+() -]{7,}$/.test(v))vals.push(v)}else if(Array.isArray(v))v.forEach(collect);else if(v&&typeof v==='object')Object.values(v).forEach(collect)}collect(data);read(vals.join('. '),'guide')}).catch(()=>read(visibleText($('.view.active')||$('main')||document.body),'guide'));break;case'reset':prefs={...defaults};apply();sync();break;case'pause':pauseReading();break;case'resume':resumeReading();break;case'stop':stop();break}});
document.addEventListener('click',e=>{if(e.target.closest('[data-nav]'))stop()});window.addEventListener('pagehide',()=>stop());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
