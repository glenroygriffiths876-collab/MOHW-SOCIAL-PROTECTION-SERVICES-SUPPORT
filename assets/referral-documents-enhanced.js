/* Case details stay in this document. Export libraries are loaded locally on demand. */
(() => {
  'use strict';
  const SITE = 'https://socialsupport.beginningconcepts.org/';
  const LOGO = 'assets/mohw-official-logo.png';
  const NOTICE = 'Demonstration draft. Confirm the receiving agency, documents and appointment before use.';
  const TITLES = { referral: 'Client Support Referral', summary: 'Your Visit Summary & Next Steps' };
  const libraries = new Map();
  function loadLibrary(file) {
    if (!libraries.has(file)) {
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/vendor/referrals/' + file;
        script.onload = resolve;
        script.onerror = () => { script.remove(); reject(Error('The document library could not load. Please retry.')); };
        document.head.append(script);
      }).catch(error => { libraries.delete(file); throw error; });
      libraries.set(file, promise);
    }
    return libraries.get(file);
  }
  function safeUrl(value, directions = false) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) return '';
      if (directions && !(
        url.hostname === 'maps.app.goo.gl' ||
        (['www.google.com','google.com','goo.gl'].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname)) ||
        url.hostname === 'maps.google.com'
      )) return '';
      return url.href;
    } catch { return ''; }
  }
  function today() {
    return new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Jamaica'}).format(new Date());
  }
  function liveClaims(meta) {
    const now = today();
    return (meta?.publishedClaims || []).filter(c =>
      typeof c.value === 'string' && c.value.trim() && safeUrl(c.sourceUrl) &&
      /^\d{4}-\d{2}-\d{2}$/.test(c.reviewedOn) && c.reviewedOn <= now &&
      /^\d{4}-\d{2}-\d{2}$/.test(c.expiresOn) && c.expiresOn >= now
    );
  }
  function fields(d) {
    return [
      ['Client', d.client], ['Parish', d.parish], ['Date of referral', d.referralDate],
      ['Programme or service', d.programme], ['Support area', d.category],
      ['Receiving organisation', d.agency], ['Public intake contact or office', d.location],
      ['Official source', d.source], ['Referral instructions', d.instructions],
      ['Documents to bring', d.bring], ['Public office directions', d.maplink],
      ['Reason for referral', d.kind === 'referral' && d.reason],
      ['What we discussed', d.discussed], ['Next step', d.nextstep], ['Appointment', d.appointment],
      ['Communication preference', d.communicationPreference], ['Accessibility arrangements', d.communicationSupport],
      ['Assistance requested', d.support], ['Referring officer', d.officer],
      ['Referring organisation', d.organisation], ['Officer telephone', d.officerPhone]
    ].filter(([,v]) => typeof v === 'string' && v.trim());
  }
  function save(blob, d, extension) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob); a.href = url;
    a.download = 'Social_Support_' + (d.kind === 'referral' ? 'Referral' : 'Visit_Summary') + '_DRAFT.' + extension;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  async function publicQR() {
    await loadLibrary('qrcodejs-1.0.0.js');
    const el = document.createElement('div');
    new window.QRCode(el, {text:SITE,width:140,height:140,correctLevel:window.QRCode.CorrectLevel.M});
    return el.querySelector('canvas').toDataURL('image/png');
  }
  async function logo() {
    const response = await fetch(LOGO);
    if (!response.ok) throw Error('Guide logo unavailable.');
    return new Uint8Array(await response.arrayBuffer());
  }
  async function exportPdf(d) {
    const [_, mark, qr] = await Promise.all([loadLibrary('jspdf-4.2.1.js'),logo(),publicQR()]);
    const pdf = new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
    pdf.setProperties({title:TITLES[d.kind]+' (draft)'});
    const left=17, width=176;
    pdf.setFillColor(23,48,88); pdf.rect(0,0,210,37,'F');
    const props=pdf.getImageProperties(mark), logoWidth=Math.min(41,24*props.width/props.height);
    pdf.addImage(mark,'PNG',left,6,logoWidth,logoWidth*props.height/props.width);
    pdf.setTextColor(255); pdf.setFont('helvetica','bold'); pdf.setFontSize(16);
    pdf.text(TITLES[d.kind],65,18); pdf.setFontSize(9); pdf.text('SOCIAL PROTECTION SERVICES SUPPORT  |  JAMAICA',65,25);
    let y=48;
    const room = height => { if(y+height>272){pdf.addPage(); y=21;} };
    pdf.setTextColor(125,65,24);pdf.setFontSize(9);pdf.text('DEMONSTRATION DRAFT',left,y);y+=10;
    for (const [label,value] of fields(d)) {
      room(17); pdf.setFont('helvetica','bold');pdf.setFontSize(9);pdf.setTextColor(27,73,122);
      pdf.text(label.toUpperCase(),left,y);y+=6;
      pdf.setFont('helvetica','normal');pdf.setFontSize(10);pdf.setTextColor(24,42,66);
      const url=['Official source','Public office directions'].includes(label) && safeUrl(value);
      for (const line of pdf.splitTextToSize(value,width)) {
        room(5);pdf.text(line,left,y);if(url)pdf.link(left,y-4,Math.min(width,pdf.getTextWidth(line)),5,{url});y+=5;
      }
      y+=4;
    }
    room(31);pdf.addImage(qr,'PNG',left,y,22,22);
    pdf.setFontSize(10);pdf.textWithLink('Open the public Social Support Hub',left+28,y+9,{url:SITE});
    pdf.setFontSize(8);pdf.text(pdf.splitTextToSize(NOTICE,width-28),left+28,y+16);
    const pages=pdf.getNumberOfPages();
    for(let i=1;i<=pages;i++){pdf.setPage(i);pdf.setFontSize(8);pdf.setTextColor(70);pdf.text('Draft  |  '+i+' / '+pages,193,286,{align:'right'});}
    return pdf.output('blob');
  }
  async function exportWord(d) {
    const [_, mark, qr] = await Promise.all([loadLibrary('docx-9.16.1.js'),logo(),publicQR()]);
    const X=window.docx;
    const para=(children,opts={})=>new X.Paragraph({children,spacing:{after:100},...opts});
    const run=(text,opts={})=>new X.TextRun({text,...opts});
    const link=(text,url)=>new X.ExternalHyperlink({link:url,children:[run(text,{style:'Hyperlink'})]});
    const bitmap=await createImageBitmap(new Blob([mark],{type:'image/png'}));
    const width=Math.min(180,68*bitmap.width/bitmap.height), height=width*bitmap.height/bitmap.width;
    bitmap.close();
    const children=[
      para([new X.ImageRun({type:'png',data:mark,transformation:{width,height}})]),
      para([run(TITLES[d.kind])],{heading:X.HeadingLevel.HEADING_1}),
      para([run('DEMONSTRATION DRAFT',{bold:true,color:'87451B'})])
    ];
    for(const [label,value] of fields(d)){
      children.push(para([run(label,{bold:true,color:'1B497A'})],{keepNext:true}));
      if(['Official source','Public office directions'].includes(label) && safeUrl(value))
        children.push(para([link(value,value)]));
      else for(const line of value.split(/\r?\n/))children.push(para([run(line)]));
    }
    children.push(para([new X.ImageRun({type:'png',data:qr,transformation:{width:82,height:82}})]),
      para([link('Open the public Social Support Hub',SITE)]),para([run(NOTICE,{italics:true})]));
    return X.Packer.toBlob(new X.Document({title:TITLES[d.kind],sections:[{children}]}));
  }

  function init() {
    const form=document.querySelector('#refgen-form');
    if(!form) return;
    const el=name=>form.elements.namedItem(name);
    const panel=document.querySelector('#refgen-preview'), preview=document.querySelector('#refgen-text');
    const status=document.querySelector('#refgen-status');
    const controls=document.createElement('div');
    controls.className='refgen-directory';
    controls.innerHTML=`<div class="refgen-grid">
      <label class="full">Programme or service<select id="refgen-programme" name="programme"><option value="">Enter receiving organisation manually</option></select></label>
      <p id="refgen-directory-note" class="full" aria-live="polite"></p>
      <label class="full">Public office directions (optional)<input name="maplink" type="url" placeholder="Google Maps link to a public intake office"></label>
      <label class="full">Documents to bring<textarea name="bring" maxlength="650" placeholder="Include only requirements confirmed for this referral"></textarea></label>
      <label class="full">Referral instructions<textarea name="instructions" maxlength="850" placeholder="Include confirmed intake steps"></textarea></label>
    </div>`;
    form.prepend(controls);
    const mode=document.createElement('div');mode.className='refgen-modes';
    mode.innerHTML='<button type="button" data-refgen-mode="referral">Referral document</button><button type="button" data-refgen-mode="summary">Client visit summary</button>';
    form.before(mode);
    const extra=document.createElement('div');extra.className='refgen-grid refgen-extra';
    extra.innerHTML=`<label class="full">Client summary / what was discussed<textarea name="discussed" maxlength="800"></textarea></label>
      <label class="full">Next step<textarea name="nextstep" maxlength="600"></textarea></label>
      <label>Confirmed appointment (optional)<input name="appointment" maxlength="140"></label>`;
    form.querySelector('.refgen-consent').before(extra);
    const program=el('programme'), note=document.querySelector('#refgen-directory-note');
    const byName=new Map();
    let kind='referral', draft=null, source='', pending=null;
    const invalidate=()=>{draft=null;panel.hidden=true;preview.textContent='';status.textContent='';};
    const setMode=value=>{
      invalidate();kind=value;
      for(const b of mode.querySelectorAll('button')){
        const selected=b.dataset.refgenMode===kind;
        b.setAttribute('aria-pressed',String(selected));b.classList.toggle('selected',selected);
      }
      const summary=kind==='summary';
      el('discussed').required=summary;el('nextstep').required=summary;
      el('reason').required=!summary;el('reason').closest('label').hidden=summary;
      document.querySelector('#refgen-title').textContent=summary?'Client Visit Summary':'Smart Referral Generator';
      form.querySelector('button[type=submit]').textContent=summary?'Preview visit summary':'Preview referral';
    };
    const selectProgramme=()=>{
      invalidate();source='';
      const record=byName.get(program.value), claims=liveClaims(record);
      const claim=field=>claims.find(c=>c.field===field);
      // This selector offers only current evidence-backed names. The public source
      // can establish a listing without confirming intake for a particular person.
      el('agency').value=claim('agency')?.value||'';
      el('location').value=[claim('phone')?.value,claim('email')?.value].filter(Boolean).join(' · ');
      el('instructions').value=claim('referral')?.value||claim('application')?.value||'';
      el('bring').value=claim('documents')?.value||'';
      el('maplink').value='';el('maplink').setCustomValidity('');
      if(record) source=(claim('existence')||claim('scope')||claims[0]).sourceUrl;
      note.textContent=record?'Published listing. Confirm the receiving office and current intake. Only source-supported details have been filled in.':'Enter a receiving organisation you have confirmed. Use public intake contacts only.';
    };
    program.addEventListener('change',selectProgramme);
    el('parish').addEventListener('change',()=>{
      el('location').value='';el('maplink').value='';el('maplink').setCustomValidity('');invalidate();
    });
    el('maplink').addEventListener('input',()=>{
      el('maplink').setCustomValidity(el('maplink').value && !safeUrl(el('maplink').value,true) ? 'Enter an HTTPS Google Maps link to a public intake office.' : '');
    });
    fetch('data/guide-content.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(g=>{
      for(const p of g.programmes){
        const meta=g.serviceMetadata?.[p.name];
        const claims=liveClaims(meta);
        if (meta?.verification?.status==='historical' || meta?.publicationStatus==='quarantined' ||
            claims.some(c=>c.field==='status' && /closed|suspended|discontinued/i.test(c.value)) ||
            !claims.some(c=>['existence','scope'].includes(c.field))) continue;
        byName.set(p.name,meta);program.add(new Option(p.name,p.name));
      }
      if(!byName.size)note.textContent='No current evidence-backed service listings are available here. Enter an independently confirmed receiving organisation.';
    }).catch(()=>{note.textContent='The directory could not load. Enter an independently confirmed receiving organisation.';});
    mode.addEventListener('click',event=>{const b=event.target.closest('[data-refgen-mode]');if(b)setMode(b.dataset.refgenMode);});
    el('referralDate').defaultValue=today();setMode('referral');selectProgramme();
    form.addEventListener('input',invalidate);form.addEventListener('change',invalidate);
    document.querySelector('#refgen-clear').addEventListener('click',()=>{
      form.reset();setMode('referral');selectProgramme();el('client').focus();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();if(!form.reportValidity())return;
      draft={...Object.fromEntries(new FormData(form)),kind,source};
      draft.maplink=safeUrl(draft.maplink,true);
      preview.textContent=[TITLES[kind],NOTICE,...fields(draft).map(([key,val])=>key+'\n'+val)].join('\n\n');
      panel.querySelector('h3').textContent=kind==='referral'?'Referral preview':'Visit summary preview';
      panel.hidden=false;panel.tabIndex=-1;panel.focus();
      status.textContent='Review this local preview before downloading.';
    });
    const exportDocument=async extension=>{
      if(!draft||pending)return;
      const selected=draft;pending=selected;
      try {
        status.textContent='Preparing your document…';
        const blob=await (extension==='pdf'?exportPdf(selected):exportWord(selected));
        if(draft!==selected)return;
        save(blob,selected,extension);status.textContent='Download prepared.';
      } catch(error){ if(draft===selected)status.textContent='Download unavailable. '+error.message; }
      finally{pending=null;}
    };
    document.querySelector('#refgen-word').addEventListener('click',()=>exportDocument('docx'));
    document.querySelector('#refgen-pdf').addEventListener('click',()=>exportDocument('pdf'));
    document.querySelector('#refgen-share').addEventListener('click',async()=>{
      if(!draft)return;
      // Share public service information only. Free-text fields may contain case information.
      const message=[draft.programme,draft.source,SITE].filter(Boolean).join('\n');
      try {
        if(navigator.share)await navigator.share({title:'Public social support service',text:message});
        else if(navigator.clipboard)await navigator.clipboard.writeText(message);
        else {status.textContent='Device sharing unavailable. The public guide is at '+SITE;return;}
        status.textContent='The reminder contains public guide information only.';
      } catch(e){if(e.name!=='AbortError')status.textContent='Device sharing unavailable.';}
    });
    // Daemon-free session: clear even when navigation stores this page in the back/forward cache.
    window.addEventListener('pagehide',()=>{form.reset();selectProgramme();setMode('referral');});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
