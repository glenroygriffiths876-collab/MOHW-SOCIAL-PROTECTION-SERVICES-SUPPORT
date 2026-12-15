/* Case details stay in this document. Export libraries are loaded locally on demand. */
(() => {
  'use strict';
  const SITE = 'https://socialsupport.beginningconcepts.org/';
  const LOGO = 'assets/mohw-eehcsd-lockup.png';
  const NOTICE = 'Demonstration draft. Confirm the receiving agency, documents and appointment before use.';
  const TITLES = { referral: 'Confidential Professional Referral', summary: 'Client Support Passport' };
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
    const restrictions = {
      'Senior Citizen Services / Meals on Wheels':['Kingston','St. Andrew'],
      'Kingston Legal Aid Clinic':['Kingston'],
      'Montego Bay Legal Aid Clinic':['St. James'],
      'Norman Manley Law School Legal Aid Clinic':['St. Andrew'],
      'AHF Jamaica HIV and STI services':['Kingston','St. Ann'],
      'Parish Poor Relief Department – Optical and dental assistance':['St. James'],
      'St. Elizabeth minor water supply':['St. Elizabeth']
    };
    function serves(name,meta,parish){
      const scope=restrictions[name] || meta.parish?.split(/\s*(?:,|&|\band\b|;)\s*/i);
      return !parish || !scope || scope.includes(parish);
    }
    function acceptsReferral(name,meta,parish){
      if(!meta || ['historical','conflicting','unverified','discontinued','suspended'].includes(meta.verification?.status) || meta.publicationStatus==='quarantined')return false;
      const lastStatus=(meta.publishedClaims||[]).filter(c=>c.field==='status' && c.reviewedOn<=today()).sort((a,b)=>b.reviewedOn.localeCompare(a.reviewedOn))[0];
      return !/closed|suspended|discontinued/i.test(lastStatus?.value||'') && serves(name,meta,parish) && liveClaims(meta).some(c=>['existence','scope'].includes(c.field));
    }
    window.MOHWReferralDirectory={acceptsReferral,serves};
  function fields(d) {
    if(d.kind==='summary'){
      if(d.discreet)return [['Please assist me','I would like to speak with someone in private. Please give me time to explain or let me write down what I need.']];
      return [
        ['Why I am here',d.purpose],['How you can help me',d.help],
        ['Where I need to go',d.agency],['Parish',d.parish],['Office and contact',d.location],
        ['Programme or service',d.programme],['Next step',d.nextstep],
        ['Documents to bring',d.bring],['Appointment',d.appointment],
        ['Public office directions',d.maplink],['Office search (confirm before travelling)',d.mapSearch]
      ].filter(([,v])=>typeof v==='string' && v.trim());
    }
    const rows=[
      ['Client', d.client], ['Parish', d.parish], ['Date of referral', d.referralDate],
      ['Programme or service', d.programme], ['Support area', d.category],
      ['Receiving organisation', d.agency], ['Public intake contact or office', d.location],
      ['Referral instructions', d.instructions],
      ['Documents to bring', d.bring], ['Public office directions', d.maplink], ['Office search (confirm before travelling)', d.mapSearch],
      ['Reason for referral', d.reason],['Client’s request',d.purpose],['How to help',d.help],
      ['What we discussed', d.discussed], ['Next step', d.nextstep], ['Appointment', d.appointment],
      ['Communication preference', d.communicationPreference], ['Accessibility arrangements', d.communicationSupport],
      ['Assistance requested', d.support], ['Referring officer', d.officer],
      ['Referring organisation', d.organisation], ['Officer telephone', d.officerPhone]
    ].filter(([,v]) => typeof v === 'string' && v.trim());
    return rows;
  }
  function save(blob, d, extension) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob); a.href = url;
    a.download = 'Social_Support_' + (d.kind === 'referral' ? 'Referral' : 'Client_Passport') + '_DRAFT.' + extension;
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
    const props=pdf.getImageProperties(mark), logoWidth=106;
    pdf.addImage(mark,'PNG',left,4,logoWidth,logoWidth*props.height/props.width);
    pdf.setFillColor(23,48,88); pdf.rect(0,27,210,16,'F');
    pdf.setTextColor(255); pdf.setFont('helvetica','bold'); pdf.setFontSize(15);
    pdf.text(TITLES[d.kind],left,34); pdf.setFontSize(8); pdf.text('SOCIAL PROTECTION SERVICES SUPPORT  |  JAMAICA',left,40);
    let y=52;
    const room = height => { if(y+height>272){pdf.addPage(); y=21;} };
    pdf.setTextColor(125,65,24);pdf.setFontSize(9);pdf.text('DEMONSTRATION DRAFT',left,y);y+=10;
    for (const [label,value] of fields(d)) {
      room(17); pdf.setFont('helvetica','bold');pdf.setFontSize(9);pdf.setTextColor(27,73,122);
      pdf.text(label.toUpperCase(),left,y);y+=6;
      pdf.setFont('helvetica','normal');pdf.setFontSize(10);pdf.setTextColor(24,42,66);
      const url=['Official source','Office listing','Public office directions','Office search (confirm before travelling)'].includes(label) && safeUrl(value);
      for (const line of pdf.splitTextToSize(value,width)) {
        room(5);pdf.text(line,left,y);if(url)pdf.link(left,y-4,Math.min(width,pdf.getTextWidth(line)),5,{url});y+=5;
      }
      y+=4;
    }
    room(31);pdf.addImage(qr,'PNG',left,y,22,22);
    pdf.setFontSize(10);pdf.textWithLink('Open the public Social Support Hub',left+28,y+9,{url:SITE});
    pdf.setFontSize(8);pdf.text(pdf.splitTextToSize(NOTICE,width-28),left+28,y+16);
    const pages=pdf.getNumberOfPages();
    for(let i=1;i<=pages;i++){pdf.setPage(i);pdf.addImage(mark,'PNG',left,276,57,57*props.height/props.width);pdf.setFontSize(8);pdf.setTextColor(70);pdf.text('Draft  |  '+i+' / '+pages,193,286,{align:'right'});}
    return pdf.output('blob');
  }
  async function exportWord(d) {
    const [_, mark, qr] = await Promise.all([loadLibrary('docx-9.16.1.js'),logo(),publicQR()]);
    const X=window.docx;
    const para=(children,opts={})=>new X.Paragraph({children,spacing:{after:100},...opts});
    const run=(text,opts={})=>new X.TextRun({text,...opts});
    const link=(text,url)=>new X.ExternalHyperlink({link:url,children:[run(text,{style:'Hyperlink'})]});
    const bitmap=await createImageBitmap(new Blob([mark],{type:'image/png'}));
    const width=340, height=width*bitmap.height/bitmap.width;
    bitmap.close();
    const children=[
      para([run(TITLES[d.kind])],{heading:X.HeadingLevel.HEADING_1}),
      para([run('DEMONSTRATION DRAFT',{bold:true,color:'87451B'})])
    ];
    for(const [label,value] of fields(d)){
      children.push(para([run(label,{bold:true,color:'1B497A'})],{keepNext:true}));
      if(['Official source','Office listing','Public office directions','Office search (confirm before travelling)'].includes(label) && safeUrl(value))
        children.push(para([link(value,value)]));
      else for(const line of value.split(/\r?\n/))children.push(para([run(line)]));
    }
    children.push(para([new X.ImageRun({type:'png',data:qr,transformation:{width:82,height:82}})]),
      para([link('Open the public Social Support Hub',SITE)]),para([run(NOTICE,{italics:true})]));
    return X.Packer.toBlob(new X.Document({title:TITLES[d.kind],sections:[{headers:{default:new X.Header({children:[para([new X.ImageRun({type:'png',data:mark,transformation:{width,height}})])]})},children}]}));
  }

  function init() {
    const form=document.querySelector('#refgen-form');
    if(!form) return;
    const el=name=>form.elements.namedItem(name);
    const panel=document.querySelector('#refgen-preview'), preview=document.querySelector('#refgen-text');
    if(panel&&!panel.querySelector('.hub-referral-preview-brand')){const mark=document.createElement('img');mark.src=LOGO;mark.alt='Ministry of Health & Wellness and Enabling Environment in Health and Client Services Division (EEHCSD)';mark.className='hub-referral-preview-brand';panel.prepend(mark);}
    const status=document.querySelector('#refgen-status');
    const controls=document.createElement('div');
    controls.className='refgen-directory';
    controls.innerHTML=`<div class="refgen-grid">
      <label class="full">Programme or service<select id="refgen-programme" name="programme"><option value="">Enter receiving organisation manually</option></select></label>
      <p id="refgen-directory-note" class="full" aria-live="polite"></p>
      <label class="full">Public office directions<input name="maplink" type="url" placeholder="Google Maps link to a public intake office"></label><p id="refgen-map-note" class="full" aria-live="polite"></p>
      <label class="full">Documents to bring<textarea name="bring" maxlength="650" placeholder="Include only requirements confirmed for this referral"></textarea></label>
      <label class="full">Referral instructions<textarea name="instructions" maxlength="850" placeholder="Include confirmed intake steps"></textarea></label>
    </div>`;
    form.prepend(controls);
    const parish=el('parish');
    controls.firstElementChild.prepend(parish.closest('label'));
    const oldLocation=el('location');
    const location=document.createElement('textarea');
    location.name=oldLocation.name;location.required=oldLocation.required;location.maxLength=650;location.rows=3;
    location.placeholder='Receiving office and public intake telephone';oldLocation.replaceWith(location);
    const contactActions=document.createElement('div');contactActions.className='refgen-contact-actions full';contactActions.setAttribute('aria-label','Public intake contact actions');
    const contactStyle=document.createElement('style');contactStyle.textContent='.refgen-contact-actions{display:flex;flex-wrap:wrap;gap:8px;min-width:0}.refgen-contact-actions:empty{display:none}.refgen-contact-actions a{display:inline-flex;align-items:center;min-height:44px;border:1px solid #abc4df;border-radius:10px;padding:9px 12px;background:white;color:#164e82;text-decoration:underline;font-weight:700;overflow-wrap:anywhere}.refgen #refgen-form textarea[name=location]{min-height:96px;height:auto;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.refgen #refgen-form textarea[name=bring],.refgen #refgen-form textarea[name=instructions]{line-height:1.5;min-height:108px}.refgen #refgen-form .refgen-contact-actions a:focus-visible{outline:3px solid #a66b00;outline-offset:3px}';
    document.head.append(contactStyle);
    const contactLink=(label,url)=>{const a=document.createElement('a');a.textContent=label;a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}contactActions.append(a)};
    
    controls.querySelector('#refgen-directory-note').after(el('agency').closest('label'),location.closest('label'),contactActions);
    const extra=document.createElement('div');extra.className='refgen-grid refgen-extra';
    extra.innerHTML=`<label class="full">What was discussed (private)<textarea name="discussed" maxlength="800"></textarea></label>
      <div class="full"><h3>Client Support Passport</h3><p>Write this with the client. Include only what they want to show at the office. Leave out names, diagnoses and case history. The passport also shows the office, parish, programme, directions and documents above.</p></div>
      <label class="full">Why I am here<textarea name="purpose" required maxlength="400" placeholder="I need help applying for food assistance."></textarea></label>
      <label class="full">How you can help me<textarea name="help" maxlength="350" placeholder="Please help me fill out the form."></textarea></label>
      <label class="full">Next step<textarea name="nextstep" maxlength="600"></textarea></label>
      <label>Confirmed appointment (optional)<input name="appointment" maxlength="140"></label>`;
    form.querySelector('.refgen-consent').before(extra);
    const program=el('programme'), note=document.querySelector('#refgen-directory-note');
    const references=document.createElement('div');references.id='refgen-sources';form.append(references);
    const byName=new Map();
    let draft=null, source='', officeSource='', pending=null, offices=[], locations=[], contacts=[], incoming='';
    const byId=id=>document.getElementById(id);
    const phone=byId('passport-phone'), mode=byId('passport-mode');
    const invalidate=()=>{panel.querySelectorAll('iframe').forEach(f=>f.remove());if(draft)window.HubPassport.close();phone.value='';phone.setCustomValidity('');mode.value='full';draft=null;panel.hidden=true;preview.textContent='';status.textContent='';};
    let fallbackSearch='',autoMapNeedsCheck=false,generatedMap='';
    const mapNote=document.querySelector('#refgen-map-note');
    const normalize=s=>String(s||'').toLowerCase().replace(/\([^)]*\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    const mapsQuery=(...parts)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([...new Set(parts.filter(Boolean))].join(', '));
    function findOffice(name,meta,selectedParish=parish.value){
      if(!selectedParish||!serves(name,meta,selectedParish))return null;
      const serving=offices.filter(o=>o.parishes.includes(selectedParish)); const local=serving.filter(o=>!o.accessOnly); const central=kind=>serving.find(o=>o.kind===kind&&o.accessOnly); const route=kind=>local.find(o=>o.kind===kind&&o.phone)||local.find(o=>o.kind===kind)||central(kind);
      const places=locations.filter(o=>o.parishes.includes(selectedParish));
      const aliases={'St. James Care Centre':'St. James Care Centre / Open Heart','Refuge of Hope':'Refuge of Hope Transitional Facility','Desmond McKenzie Transitional Centre':'Desmond McKenzie Transitional Facility','Candle in the Dark':'Candle in the Dark Drop-in Centre'};
      const exact=[...local,...places].find(o=>o.name===name || o.name===aliases[name]);
      if(exact)return exact;
      const agency=String(meta.agency||'');
      if(/^Early Stimulation Programme$/i.test(name))return route('earlyStimulation');
      if(/National Council for Senior Citizens/i.test(agency))return route('senior');
      if(/^PATH\b|^(?:Rehabilitation|Compassionate|Emergency|Education and Social Intervention) Assistance Grant$|^Education and Social Intervention Grant$|^Social Pension Programme$|^Steps to Work$|^Social Intervention Programme$/i.test(name))return route('publicAssistance');
      if(/HEART\/NSTA|HEART \/ NSTA/i.test(agency+' '+name)||/^(?:Career Advancement Programme|High School Diploma Equivalency|NVQJ Certification)$/i.test(name))return route('heart');
      if(/National Identification and Registration Authority/i.test(agency+' '+name))return route('nira');
      if(/JBDC|Jamaica Business Development Corporation/i.test(agency)&&!/RADA/.test(agency))return route('jbdc');
      if(/^JCPD\b|Jamaica Council for Persons with Disabilities/i.test(agency+' '+name))return local.find(o=>o.kind==='disability'&&/JCPD|Jamaica Council for Persons with Disabilities/i.test(o.name+' '+o.agency))||central('disability');
      if(/^JAD\b|Jamaica Association for the Deaf/i.test(agency+' '+name)){const match=/hearing/i.test(name)?/Hearing Services/:/sign language/i.test(name)?/JSL Training/:/Social Services/;return local.find(o=>o.kind==='deaf'&&match.test(o.name))||central('deaf');}
      if(/Women.s Centre of Jamaica Foundation/i.test(agency))return local.find(o=>o.kind==='womensCentre'&&o.phone)||central('womensCentre')||route('womensCentre');
      if(/^Community Mental Health Clinics$/i.test(name))return route('mentalHealth');
      if(/^Child and Adolescent Mental Health Services$/i.test(name))return route('childMentalHealth');
      if(/^HIV treatment site directory$/i.test(name))return central('hivTreatment')||route('hivTreatment');
      if(/^Restorative Justice$/i.test(name))return route('justice');
      if(/^National Child Diversion Programme$|^Justice centres – legal advice referral$/i.test(name))return central('justice');
      if(/^Legal Aid Council(?:$| –)/i.test(name))return central('legal');
      if(/Food For The Poor/i.test(agency+' '+name))return route('charity');
      if(/^PATH(?:$| )|^(?:Rehabilitation|Compassionate|Emergency) Assistance Grant$|^Social Pension Programme$|^Steps to Work$/.test(name) || meta.agency==='National Council for Senior Citizens'){
        if(['Kingston','St. Andrew'].includes(selectedParish))return {name:'MLSS Public Assistance Division',address:'108 Harbour Street, Kingston',phone:'876-967-0889',sourceUrl:'https://www.mlss.gov.jm/contact-us-3/'};
        const o=local.find(o=>o.kind==='mlss');
        if(o)return {...o,name:'MLSS '+selectedParish+' Parish Office',phone:selectedParish==='St. James'?'876-971-4193':o.phone};
      }
      if(/\bCPFSA\b/.test(meta.agency))return local.find(o=>o.kind==='CPFSA');
      if(/^NCDA(?: |$)/i.test(name)||/national council on drug abuse/i.test(meta.agency||'')){
        const clinic=/^NCDA (?:Support|Drug Counselling)$/i.test(name)&&local.find(o=>o.kind==='ncdaClinic');
        return local.find(o=>o.kind==='ncdaOffice')||clinic||central('ncdaOffice');
      }
      if(/^Victim Services (Branch|Unit)/.test(name))return local.find(o=>o.kind==='Victim Services');
      if(/^(?:NHF(?: |$)|JADEP$)/.test(name))return local.find(o=>o.kind==='nhfCard');
      if(/\bRADA\b/.test(meta.agency))return route('RADA');
      if(['SDC','Social Development Commission'].includes(meta.agency))return local.find(o=>o.kind==='SDC');
      if(meta.agency==='Municipal corporations' || meta.agency===selectedParish+' Municipal Corporation')return places.find(o=>o.kind==='municipal');
      if(/^NIS(?: |$)/.test(name))return local.find(o=>o.kind==='mlss');
      if(/\bNHT\b/.test(name))return local.find(o=>o.kind==='nht');
      if(/Poor Relief|^Local Government Assistance$/.test(name))return places.find(o=>o.kind==='poorRelief');
      if(name==='Tuberculosis exposure assessment referral')return local.find(o=>o.kind==='healthDept');
      if(name==='Rent Services Unit / Rent Assessment Board')return local.find(o=>o.name==='Rent Assessment Board');
      if(name==='Homeless drop-in services'){
        return places.find(o=>o.kind==='homeless' && /drop.in/i.test(o.name)) || places.find(o=>o.kind==='poorRelief') || central('homeless');
      }
      if(name.startsWith('Family Court –'))return local.find(o=>o.kind==='familyCourt');
      if(name.startsWith('INDECOM –'))return local.find(o=>o.name.startsWith('INDECOM '));
      const agencyNames=[meta.agency,...(meta.contactAgencies||[])].map(normalize).filter(Boolean);
      const linked=[...local,...places].find(o=>o.agency&&agencyNames.includes(normalize(o.agency))&&o.name);
      if(linked)return linked;
      const named=[...local,...places].find(o=>agencyNames.includes(normalize(o.name))&&o.address);
      if(named)return named;
      if(meta.parish && meta.recordType==='facility')return {name,sourceUrl:meta.officialUrl};
    }
    window.MOHWReferralDirectory.findOffice=(name,meta,selectedParish)=>findOffice(name,meta,selectedParish);
    function selectProgramme(){
      invalidate();source='';officeSource='';fallbackSearch='';autoMapNeedsCheck=false;generatedMap='';
      const name=program.value,record=byName.get(name),claims=liveClaims(record);
      const claim=field=>claims.find(c=>c.field===field)?.value||'';
      const office=record && findOffice(name,record);
      const contact=[claim('phone'),claim('email')].filter(Boolean).join(' · ');
      const agencyNames=[record?.agency,...(record?.contactAgencies||[])].filter(Boolean);
      const directoryContact=contacts.find(c=>agencyNames.some(n=>c.agency===n || c.agency.endsWith('('+n+')')));
      const remote=contact || directoryContact?.details || claim('forms');
      const enquiry=record && !office && remote;
      const followup=record && !office && !remote;
      el('officerPhone').required=false;
      el('officerPhone').placeholder='Optional · professional referral only';
      el('agency').value=record?(claim('agency')||record.agency||name):'';
      location.value=office?[office.name,office.address,office.phone,office.enquiryPhone?'Enquiry: '+office.enquiryPhone:'',office.sourceNote].filter(Boolean).join('\n'):enquiry?'Central intake — '+parish.value+' enquiry\n'+remote:followup?'Receiving office for '+parish.value+' awaits confirmation.':'';
      el('instructions').value=claim('referral')||claim('application')||(record?(office?'Call the published contact to confirm that '+name+' is currently offered, how to arrange intake and whether a referral or appointment is needed.':enquiry?'Contact the provider to identify the receiving service for '+parish.value+'. Confirm intake, documents and appointment before travelling.':'Referring officer: confirm the receiving service and intake arrangements for '+parish.value+' before travel.'):'');
      el('bring').value=claim('documents')||(record?'No document list is verified for this service. Ask the receiving provider what, if anything, is required before attending.':'');
      el('nextstep').value=office?'Contact '+office.name+' about '+name+' before travelling. Confirm intake, documents and appointment arrangements.':enquiry?'Ask '+el('agency').value+' how to access '+name+' from '+parish.value+'. Confirm local intake before travelling.':followup?'Ask the person who referred you which office handles '+name+' for '+parish.value+' and what you need before travelling.':'';
      const query=office?.name&&!office.accessOnly?mapsQuery(office.name,office.address,parish.value,'Jamaica'):'';
      fallbackSearch=!query&&!office?.accessOnly&&record&&parish.value?mapsQuery(el('agency').value,parish.value,'Jamaica'):'';
      autoMapNeedsCheck=!!(query&&(!office.address||office.locationVerified===false||['Montego Bay','Spanish Town','Mandeville','Drax Hall, St. Ann','Portland'].includes(office.address)));
      el('maplink').value=query||fallbackSearch;generatedMap=el('maplink').value;
      mapNote.textContent=office?.accessOnly?'Telephone enquiry route — no local office or directions verified.':query?(autoMapNeedsCheck?'Published office location search; confirm its exact address and intake before travelling.':'Map link generated from the published receiving office. Confirm the result before travelling.'):fallbackSearch?'Contact the agency to confirm the nearest office before travelling.':'Select a parish and programme, or enter a confirmed public office map link.';
      el('maplink').setCustomValidity('');
      officeSource=office?.sourceUrl || (enquiry && !contact && directoryContact?.officialUrl) || '';
      source=(claims.find(c=>['existence','scope'].includes(c.field))||claims[0])?.sourceUrl||'';
      contactActions.replaceChildren();
      if(office?.phone||office?.enquiryPhone||remote){const numbers=(office?.phone||office?.enquiryPhone||remote).match(/(?:\+?1[- ]?)?(?:876|658|888|800)[- .]\d{3}[- .]\d{4}/g)||[];for(const number of [...new Set(numbers)])contactLink('Call '+number,'tel:'+number.replace(/[^0-9+]/g,''));}
      if(query||fallbackSearch)contactLink(query&&!autoMapNeedsCheck?'Find office on Google Maps':'Search office on Google Maps — confirm first',el('maplink').value);
      references.innerHTML=window.MOHWSources?.markup([...(claims||[]).map(c=>({url:c.sourceUrl,label:name+' — '+c.field})),{url:officeSource,label:office?.name||'Agency contact details'},{url:office?.accessSourceUrl,label:'Service access information'},{url:office?.enquirySourceUrl,label:'Enquiry contact'},{url:source,label:name+' — programme information'}])||'';
      note.textContent=!parish.value?'Select the client’s parish first.':office?(office.kind==='ncdaClinic'?'NCDA publishes this community clinic in '+parish.value+'. Call to confirm current drug counselling intake before travel.':(office.sourceNote||'Published office for '+parish.value+'. Confirm intake before travel.')):enquiry?'The provider publishes a central contact. Use it to confirm the receiving service for '+parish.value+'.':record?'Local intake for '+parish.value+' needs confirmation. Add a confirmed contact here, or share the follow-up instructions with the client.':'Choose a programme or enter a confirmed receiving organisation for '+parish.value+'.';

    }
    function refreshProgrammes(){
      const preferred=incoming||program.value;
      program.replaceChildren(new Option('Enter a confirmed receiving organisation',''));
      program.disabled=!parish.value;
      if(parish.value)for(const [name,meta] of byName)if(serves(name,meta,parish.value))program.add(new Option(name,name));
      if([...program.options].some(o=>o.value===preferred)){program.value=preferred;incoming='';}
      selectProgramme();
    }
    program.addEventListener('change',()=>{incoming='';el('appointment').value='';selectProgramme();});
    parish.addEventListener('change',()=>{
      el('appointment').value='';
      refreshProgrammes();
    });
    form.addEventListener('referral-service',event=>{
      el('appointment').value='';
      incoming=event.detail.name;
      parish.value=event.detail.parish||'';
      refreshProgrammes();parish.focus();
    });
    location.addEventListener('input',()=>{
      el('maplink').value='';el('maplink').setCustomValidity('');officeSource='';el('officerPhone').required=false;contactActions.replaceChildren();references.innerHTML=window.MOHWSources?.markup([{url:source,label:'Programme information'}])||'';
      fallbackSearch='';autoMapNeedsCheck=false;mapNote.textContent='Receiving office changed. Enter the confirmed office map link.';
      el('nextstep').value='Confirm the receiving contact, documents and any appointment before travelling.';
    });
    el('maplink').addEventListener('input',()=>{
      el('maplink').setCustomValidity(el('maplink').value && !safeUrl(el('maplink').value,true) ? 'Enter an HTTPS Google Maps link to a public intake office.' : '');
    });
    const getData=file=>fetch('data/'+file+'.json').then(r=>{if(!r.ok)throw Error();return r.json();});
    Promise.all([getData('guide-content'),getData('service-locations').catch(()=>({records:[]})),getData('referral-offices').catch(()=>[])]).then(([g,places,additional])=>{
      offices=g.parishOffices.concat(additional).filter(o=>o.kind!=='providerContact' && Array.isArray(o.parishes) && o.reviewedOn<=today() && o.expiresOn>=today() && safeUrl(o.sourceUrl));
      locations=places.records;
      contacts=(g.contacts||[]).concat(additional.filter(o=>o.kind==='providerContact')).filter(c=>c.reviewedOn<=today() && c.expiresOn>=today() && safeUrl(c.officialUrl) && /@|\d{3}[- ]\d{4}/.test(c.details));

      for(const p of g.programmes){
        const meta=g.serviceMetadata?.[p.name];
        if(!acceptsReferral(p.name,meta,''))continue;
        byName.set(p.name,meta);
      }
      refreshProgrammes();
      if(!byName.size)note.textContent='No current evidence-backed service listings are available here. Enter an independently confirmed receiving organisation.';
    }).catch(()=>{note.textContent='The directory could not load. Enter an independently confirmed receiving organisation.';});
    el('referralDate').defaultValue=today();refreshProgrammes();
    form.addEventListener('input',invalidate);form.addEventListener('change',invalidate);
    function reset(){
      incoming='';invalidate();form.reset();refreshProgrammes();
    }
    document.querySelector('#refgen-clear').addEventListener('click',()=>{reset();parish.focus();});
    function render(kind){
      const client=kind==='summary';
      const values=Object.fromEntries(new FormData(form));
      if(!values.purpose?.trim()){el('purpose').value='';el('purpose').reportValidity();return;}
      const discreet=client&&mode.value==='discreet';
      draft={...values,kind,source,officeSource,discreet};
      if(client&&!discreet&&!draft.help?.trim())draft.help='Please explain the next steps in simple words and give me time to respond.';
      panel.dataset.kind=kind;
      for(const id of ['passport-tools','passport-print','refgen-share','refgen-copy']){
        byId(id).hidden=!client;byId(id).style.display=client?'':'none';
      }
      if(!client){phone.value='';phone.setCustomValidity('');}
      byId('refgen-word').textContent=client?'Passport Word':'Confidential Word';
      byId('refgen-pdf').textContent=client?'Passport PDF':'Confidential PDF';
      draft.maplink=safeUrl(draft.maplink,true);
      if(draft.maplink&&(draft.maplink===fallbackSearch||(autoMapNeedsCheck&&draft.maplink===generatedMap))){draft.mapSearch=draft.maplink;draft.maplink='';}
      preview.textContent=[TITLES[kind],...fields(draft).map(([key,val])=>key+'\n'+val),NOTICE].join('\n\n');
      panel.querySelector('h3').textContent=TITLES[kind];
      document.querySelector('#refgen-summary').textContent=kind==='referral'?'View client passport':'View professional referral';
      panel.hidden=false;panel.tabIndex=-1;panel.focus({preventScroll:true});panel.style.scrollMarginTop='90px';panel.scrollIntoView({block:'start'});
      status.textContent=client?'Check this passport with the client. Printed and downloaded copies remain outside the Hub.':'Private details included. Use approved channels only. Downloads stay on this device.';
    }
    form.addEventListener('submit',event=>{
      event.preventDefault();if(form.reportValidity())render('summary');
    });
    document.querySelector('#refgen-summary').addEventListener('click',()=>{if(draft)render(draft.kind==='referral'?'summary':'referral');});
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
    mode.onchange=()=>{if(draft?.kind==='summary'){render('summary');mode.focus();}};
    function review(copyOnly=false){
      if(draft?.kind!=='summary')return;
      const digits=copyOnly?'':window.HubPassport.phone(phone.value);
      if(!copyOnly&&phone.value.trim()&&!digits){
        phone.setCustomValidity('Use 10 digits for Jamaica or + and the international number. Leave blank to choose a chat.');
        phone.reportValidity();phone.focus();return;
      }
      window.HubPassport.review(preview.textContent,digits,false,copyOnly);
    }
    phone.oninput=()=>phone.setCustomValidity('');
    byId('refgen-share').onclick=()=>review();
    byId('refgen-copy').onclick=()=>review(true);
    byId('passport-new').onclick=()=>{
      if(confirm('Clear this referral and start another? Saved files and copied text will remain on the device.')){
        reset();parish.focus();parish.scrollIntoView({block:'center'});
      }
    };
    byId('passport-print').onclick=()=>{
      if(draft?.kind!=='summary')return;
      const frame=document.createElement('iframe');
      frame.title='Print client passport';frame.style.cssText='position:fixed;left:-9999px;width:760px;height:1px;border:none';
      panel.append(frame);
      const doc=frame.contentDocument;
      doc.title=TITLES.summary;
      doc.body.style.cssText='font:14pt/1.45 Arial,sans-serif;color:#132f54;overflow-wrap:anywhere';
      const add=(tag,text)=>{const node=doc.createElement(tag);node.textContent=text;doc.body.append(node);return node;};
      add('h1',TITLES.summary);add('p',NOTICE);
      for(const [label,value] of fields(draft)){
        add('strong',label).style.cssText='display:block;break-after:avoid;color:#164e82';
        add('p',value).style.cssText='white-space:pre-wrap;margin:0 0 14pt';
      }
      frame.contentWindow.onafterprint=()=>frame.remove();
      frame.contentWindow.print();
      setTimeout(()=>frame.remove(),60000);
    };
    window.addEventListener('pagehide',reset);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
