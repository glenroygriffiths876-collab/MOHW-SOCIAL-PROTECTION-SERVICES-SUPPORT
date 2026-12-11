(()=>{'use strict';
function mount(){
 const el=id=>document.getElementById(id),field=el('sr-comment'),mic=el('sr-mic'),cancelButton=el('sr-mic-cancel'),label=el('sr-mic-label'),status=el('sr-voice-status'),submit=el('sr-submit'),count=el('sr-char-count');
 if(!field||!mic)return null;
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 let session=null;
 const idle='Speak naturally in English or Jamaican Patwa, then check your words before submitting.';
 const say=t=>status.textContent=t;
 const updateCount=()=>count.textContent=field.value.length+' / '+field.maxLength;
 const join=(a,b)=>[a.trim(),b.trim()].filter(Boolean).join(' ');
 function render(s,includeInterim=true){const parts=[...s.results.values()];const final=parts.filter(x=>x.final).map(x=>x.text).join(' ');const interim=includeInterim?parts.filter(x=>!x.final).map(x=>x.text).join(' '):'';field.value=join(s.base,join(final,interim)).slice(0,field.maxLength);updateCount();}
 function setBusy(active,stopping=false){mic.setAttribute('aria-pressed',String(active));mic.classList.toggle('sr-listening',active);label.textContent=stopping?'Finishing…':active?'Stop recording':'Speak feedback';mic.disabled=stopping;cancelButton.hidden=!active;field.readOnly=active;submit.disabled=active;}
 function finish(s,message,keep=true){if(session!==s)return;clearTimeout(s.timer);session=null;s.engine.onresult=s.engine.onerror=s.engine.onend=s.engine.onstart=null;if(keep)render(s,false);else{field.value=s.base;updateCount();}setBusy(false);say(message);}
 function cancel(){const s=session;if(!s)return;finish(s,'Dictation cancelled. Your previous text is unchanged.',false);try{s.engine.abort()}catch{}}
 function stop(){const s=session;if(!s||s.stopping)return;s.stopping=true;setBusy(true,true);say('Finishing transcription…');s.timer=setTimeout(()=>{finish(s,'Check your feedback. Tap the microphone again to continue.');try{s.engine.abort()}catch{}},5000);try{s.engine.stop()}catch{finish(s,'Check your feedback before submitting.');}}
 function begin(){
  if(!Engine){say('Voice input is not available in this browser. Try Chrome or use your keyboard microphone.');return;}
  if(field.value.length>=field.maxLength){say('The feedback box is full. Edit the text before adding more.');return;}
  let engine;try{engine=new Engine()}catch{say('Microphone could not start. You can type your feedback.');return;}
  const s={engine,base:field.value,results:new Map(),stopping:false,timer:null};session=s;
  engine.lang='en-JM';engine.continuous=true;engine.interimResults=true;engine.maxAlternatives=3;
  engine.onstart=()=>{if(session===s&&!s.stopping)say('Listening… Speak naturally. Tap Stop recording when finished.');};
  engine.onresult=e=>{if(session!==s)return;for(let i=e.resultIndex||0;i<e.results.length;i++){const r=e.results[i];s.results.set(i,{text:(r[0]?.transcript||'').trim(),final:r.isFinal===true});}for(const k of s.results.keys())if(k>=e.results.length)s.results.delete(k);render(s);if(field.value.length>=field.maxLength)stop();};
  engine.onerror=e=>{if(session!==s)return;const messages={'not-allowed':'Microphone permission was denied. Allow microphone access in your browser and try again.','service-not-allowed':'Speech recognition is unavailable. Try Chrome or your keyboard microphone.','no-speech':'No speech was detected. Tap the microphone and try again.','audio-capture':'No microphone is available. Check your device settings.','network':'The speech service could not connect. Try again when connected.'};finish(s,messages[e.error]||'Dictation stopped. Check your text and try again.');};
  engine.onend=()=>finish(s,'Check your feedback. You can edit it or tap the microphone to add more.');
  setBusy(true);say('Starting microphone…');try{engine.start()}catch{finish(s,'Microphone could not start. Check permissions or type your feedback.');}
 }
 mic.addEventListener('click',()=>session?stop():begin());cancelButton.addEventListener('click',cancel);field.addEventListener('input',updateCount);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&session)stop()});window.addEventListener('pagehide',cancel);
 if(!Engine){mic.disabled=true;say('Voice input is not supported by this browser. Use your keyboard microphone or type your feedback.');}
 updateCount();
 return {active:()=>!!session,cancel,reset(){cancel();updateCount();if(Engine)say(idle);}};
}
window.MOHWReviewerDictation={mount};
})();