/* Shared review step for the worker passport and GIA. No message URLs or persistence. */
(()=>{
  'use strict';
  let active;
  function close(){
    if(active){active.close();active.remove();active=null;}
  }
  function review(message,number='',agency=false){
    close();
    const box=active=document.createElement('dialog');
    box.id='passport-review';
    box.setAttribute('aria-labelledby','passport-heading');
    box.innerHTML=`<style>
      #passport-review{box-sizing:border-box;width:min(94vw,35rem);max-height:90dvh;overflow:auto;border:1px solid #aac6e5;border-radius:20px;padding:clamp(14px,4vw,26px);background:white;color:#133454;font:inherit;line-height:1.5;margin:auto}
      #passport-review::backdrop{background:#071f40ad}
      #passport-review h2{font-size:1.3em;margin:0 0 8px;color:inherit}
      #passport-review pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#eef6ff;padding:14px;border-radius:12px;font:inherit;max-height:30dvh;overflow:auto}
      #passport-review label{display:flex;gap:10px;align-items:start;padding:8px 0;color:inherit}
      #passport-review input{width:1.3em;height:1.3em;flex:none;accent-color:#145aa0}
      #passport-review button,#passport-review a{display:block;box-sizing:border-box;text-align:center;width:100%;margin:8px 0 0;border:1px solid #245e9a;padding:12px;border-radius:12px;background:#145aa0;color:white;font:inherit;font-weight:bold;cursor:pointer}
      #passport-review button:disabled{background:#e3eaf2;color:#445768;cursor:default}
      #passport-review [hidden]{display:none}
      #passport-review .back{background:white;color:#174775}
      #passport-review :focus-visible{outline:3px solid #996000;outline-offset:2px}
    </style>
    <h2 id="passport-heading">Review before sharing</h2>
    <p>Use fictional details in this preview. If someone else checks the phone, cancel and discuss a safer option.</p>
    <pre tabindex="0" aria-label="Exact message"></pre>
    <label><input type="checkbox">The recipient agrees to receive this message.</label>
    <label><input type="checkbox"><span></span></label>
    <label><input type="checkbox">I reviewed the text and removed private details.</label>
    <p class="how"></p>
    <button class="native" disabled>Choose WhatsApp or another app</button>
    <button class="copy" disabled>Copy reviewed message</button>
    <p role="status"></p>
    <a hidden target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"></a>
    <button class="back">Close without sharing</button>`;
    const get=s=>box.querySelector(s), native=get('.native'), copy=get('.copy'), link=get('a'), status=get('[role=status]');
    get('pre').textContent=message;
    get('h2').textContent=agency?'Review agency enquiry':'Review client message';
    const digits=/^[1-9]\d{7,14}$/.test(number)?number:'';
    get('span').textContent='I verified the recipient'+(digits?' (+'+digits+')':'')+' and it is safe to use this phone.';
    native.hidden=!navigator.share;
    get('.how').textContent=(native.hidden?'':'In the share menu, select WhatsApp and check the chat yourself. ')+
      (digits?'To open the verified number, copy first. Opening the chat shares the number with WhatsApp. ':'You can also copy and paste into a verified chat. ')+
      'Copies may remain on the clipboard. Check the recipient before pressing Send.';
    let revision=0;
    const valid=()=>active===box && !get('input:not(:checked)');
    box.onchange=()=>{revision++;native.disabled=copy.disabled=!valid();link.hidden=true;status.textContent='';};
    native.onclick=async()=>{
      if(!valid())return;
      try{await navigator.share({text:message});if(active===box)close();}
      catch(e){status.textContent=e.name==='AbortError'?'Sharing cancelled.':'Sharing unavailable. Try copying the message.';}
    };
    copy.onclick=async()=>{
      if(!valid())return;
      const version=revision;
      try{
        await navigator.clipboard.writeText(message);
        if(!valid()||version!==revision)return;
        status.textContent='Copied. Check the chat, paste the message and review it before sending.';
        get('.back').textContent='Close';
        if(digits){
          link.href='https://wa.me/'+digits;
          link.textContent='Open WhatsApp chat · +'+digits;
          link.hidden=false;link.focus();
        }
      }catch{status.textContent='Copy unavailable. Select the message above and copy it manually.';}
    };
    get('.back').onclick=close;
    box.oncancel=e=>{e.preventDefault();close();};
    document.body.append(box);box.showModal();
  }
  window.addEventListener('pagehide',close);
  window.HubPassport={review,close};
})();
