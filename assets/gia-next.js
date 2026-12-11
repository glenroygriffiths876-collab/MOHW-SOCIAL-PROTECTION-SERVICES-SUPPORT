/* GIA 6.0: unified privacy-first guided social-support and referral companion.
 * Uses the November 2026 guide data. Does not determine eligibility, store case data,
 * authenticate users, contact agencies, send messages, or verify live availability.
 */
(() => {
  "use strict";
  const GUIDE_URL = "./data/guide-content.json";
  const PARISHES = ["Not selected","Hanover","St. James","Westmoreland","Trelawny","St. Elizabeth","Manchester","Clarendon","St. Ann","St. Mary","Portland","St. Thomas","St. Catherine","St. Andrew","Kingston"];
  const LEGAL_ROUTES=[
    [/\b(?:hiv.{0,45}(?:discriminat\w*|stigma|rights|denied)|discriminat\w*.{0,40}hiv)\b/i,["JASL – HIV-related discrimination and human rights","Jamaicans for Justice – human rights legal support"]],
    [/\b(?:asylum|refugee|international protection)\b/i,["UNHCR – asylum information and referral in Jamaica"]],
    [/\b(?:arrest(?:ed|ing)?|detain(?:ed|tion)?|police custody|police lock(?:ed)? up|police tek|police hold|lockup|lock up mi|charged with|duty counsel)\b/i,["Legal Aid Council – duty counsel for arrest and detention","Legal Aid Council"]],
    [/\b(?:police misconduct|police brutality|police abuse|police mistreat\w*|police beat|police box|police lick|police harassment|security force misconduct|indecom|unlawful detention)\b/i,["INDECOM – security force misconduct complaints","Jamaicans for Justice – human rights legal support"]],
    [/\b(?:evict\w*|lock(?:ed)? (?:me|mi|us) out|chang(?:ed|ing) the locks|notice to quit|illegal rent increase|security deposit|tenant dispute|landlord.{0,35}(?:dash\w*|throw\w*|kick\w*|put|lock\w*|tek|threat\w*|deposit|evict\w*))\b/i,["Rent Services Unit / Rent Assessment Board","Legal Aid Council"]],
    [/\b(?:unfair dismissal|wrongful dismissal|dismissed unfairly|unpaid wages|unpaid salary|unpaid overtime|employment dispute|(?:boss|employer|workplace).{0,45}(?:fire|fired|dismiss\w*|refus\w*|nuh pay|nah pay|not pay|won.t pay|owe\w*|pay me|pay mi)|redundancy pay|salary (?:was |is )?withheld|wages (?:were |are )?withheld)\b/i,["Labour Relations services","Legal Aid Council"]],
    [/\b(?:child maintenance|child support|maintenance order|child custody|custody of|family court|baby fada.{0,35}(?:mind|support|pay)|baby father.{0,35}(?:mind|support|pay)|(?:other parent|child.s father|child.s mother|children.s father).{0,40}(?:support\w*|maintenance|provid\w*|pay)|protection order|occupation order|restraining order)\b/i,["Family Court – maintenance, custody and protection orders","Legal Aid Council"]],
    [/\b(?:hiv.{0,45}(?:discriminat\w*|stigma|rights|denied)|discriminat\w*.{0,40}hiv|discrimination|human rights|constitutional rights|unfair treatment by government|public defender|state abuse)\b/i,["Jamaicans for Justice – human rights legal support","Public Defender complaint","Legal Aid Council"]],
    [/\b(?:disabilit\w*.{0,50}(?:discriminat\w*|denied|refus\w*|rights|access)|discriminat\w*.{0,45}disabilit\w*|(?:denied|refus\w*).{0,50}disabilit\w*|wheelchair.{0,35}(?:denied|refus\w*)|disabilities rights tribunal)\b/i,["JCPD – disability discrimination complaints","Jamaicans for Justice – human rights legal support"]],
    [/\b(?:inheritance|intestate|probate|estate administration|deceased relative.s estate|died without (?:a |leaving a )?will|dead lef|dead left|letters of administration)\b/i,["Administrator-General’s Department – intestate estate enquiries","Legal Aid Council","Norman Manley Law School Legal Aid Clinic"]],
    [/\b(?:family land|land dispute|land ownership|land title|land boundary|tek weh mi land|take away my land|take my land|take our land)\b/i,["Legal Aid Council","Land tenure assistance pathway","Norman Manley Law School Legal Aid Clinic"]],
    [/\b(?:criminal record|expung\w*|clear mi record|clear my record)\b/i,["Expungement services","Legal Aid Council"]],
    [/\b(?:consumer dispute|consumer complaint|faulty product|shop refuse|refund dispute|business refuses.{0,30}complaint)\b/i,["Consumer Affairs Commission – consumer complaint resolution"]],
    [/\b(?:restorative justice|community dispute|neighbour dispute|neighbor dispute)\b/i,["Restorative Justice","Justice centres – legal advice referral"]],
    [/\b(?:mobile justice|mobile legal|community legal clinic|justice cent(?:re|er)|legal advice near me)\b/i,["Legal Aid Council – Mobile Justice Unit","Justice centres – legal advice referral"]],
    [/\b(?:civil legal|civil case|affordable civil|civil lawyer)\b/i,["Legal Aid Council","Norman Manley Law School Legal Aid Clinic"]],
    [/\b(?:lawyer|lawya|attorney|legal aid|legal advice|legal help|legal support|legal assistance|legal rights|know mi rights|know my rights|help mi wid court|help with court|court help)\b/i,["Legal Aid Council","Norman Manley Law School Legal Aid Clinic"]]
  ];
  function legalRouteNames(query){
    const hits=LEGAL_ROUTES.filter(([pattern])=>pattern.test(query));
    // Specific routes take precedence over generic advice; retain additional distinct needs.
    const specific=hits.filter(x=>x!==LEGAL_ROUTES[LEGAL_ROUTES.length-1]);
    const ordered=specific.sort((a,b)=>Number(b[1][0].startsWith("JCPD"))-Number(a[1][0].startsWith("JCPD")));
    return [...new Set((ordered.length?ordered:hits).flatMap(([,names])=>names))];
  }
  const TOPICS = [
    {id:"legal",label:"Legal advice, rights & justice",pattern:{test:q=>legalRouteNames(q).length>0},terms:"legal advice rights justice lawyer"},
    {id:"food",label:"Food & essentials",pattern:/nothing to eat|empty cupboard|food|hungr|meal|grocer|basic need|school feed|clothing/i,terms:"food meal school feeding poor relief assistance"},
    {id:"health",label:"Medication & care",pattern:/medic(?:in|at)|\bmeds\b|pharmac|nhf|prescri|treatment|medical|medicine|insulin|sickle.cell|HIV|surg|scan|diagnos|dialysis|hospital|clinic|health/i,terms:"NHF compassionate treatment diagnostic medical health"},
    {id:"transport",label:"Getting to appointments",pattern:/transport|bus fare|taxi fare|travel to|getting to|can't get to|cannot get to|reach the clinic/i,terms:"poor relief emergency assistance transport appointment"},
    {id:"income",label:"Financial support",pattern:/cash|money|financial|benefit|path|nis|pension|unemploy|income|bill|poverty|poor|social pension/i,terms:"PATH NIS social pension cash poor relief assistance"},
    {id:"housing",label:"Housing & shelter",pattern:/hous|homeless|sleeping outside|rough sleep|nowhere to sleep|shelter|roof|rent|landlord|accommodation|home repairs|building/i,terms:"housing NHT new social housing poor relief"},
    {id:"disability",label:"Disability & caregiving",pattern:/disabil|deaf|blind|hearing|wheelchair|autis|special need|caregiv|wheelchair|elderly|older person|senior|infirmary/i,terms:"disability senior caregiver infirmary support"},
    {id:"family",label:"Children & family",pattern:/child|baby|pregnan|teen|young mother|school|educat|family|parent|youth/i,terms:"child family protection school education support"},
    {id:"jobs",label:"Skills & employment",pattern:/job|work|employ|heart|training|skill|business|farmer|farm|rada|grant/i,terms:"HEART skills employment grants RADA JBDC"},
    {id:"wellbeing",label:"Emotional support",pattern:/mental|stress|counsel|anxiet|depress|substance|addict|drug use|psycholog/i,terms:"mental health NCDA counselling wellbeing"},
    {id:"safety",label:"Safety & protection",pattern:/abuse|violence|unsafe|neglect|victim|protection|crime|harass|gender.based|domestic|police/i,terms:"victim services child protection bureau gender safety"}
  ];
  const DANGER = /(?:suicid|kill myself|hurt(?:ing)?\s+(?:myself|himself|herself|themselves)|harm(?:ing)?\s+(?:myself|himself|herself|themselves)|(?:want|planning)\s+to\s+die|(?:do not|don.t)\s+want\s+to\s+live|end\s+(?:my|his|her)\s+life|self[ -]?harm|take (?:my|his|her) life|overdos|immediate danger|life[ -]?threatening|unconscious|not breathing|severe bleeding|being attacked|right now.*(?:abuse|violence)|child.*(?:in danger|being abused)|abuse.*(?:happening now|right now))/i;
  const ALIASES = {"poor relief":"local government assistance","national health fund card":"nhf","heart nsta trust":"heart / nsta","nht home grant":"national housing trust (nht)","compassionate fund programme":"mohw compassionate fund programme","chase medical assistance":"chase / compassionate medical assistance"};
  const $ = (selector,root=document) => root.querySelector(selector);
  const $$ = (selector,root=document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const normal = value => String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  // Local Jamaican Creole intent expansion. Keep the user's words unchanged on screen.
  // These are meaning cues, not a full translation or a substitute for human review.
  const PATWA_RULES=[
    [/\b(?:mi|me|wi|we|dem|di pickney dem)\s+(?:nuh|no|nah|neva|don't|dont)\s+(?:have|av|hav|get)\s+(?:nutten|nuttin|nothing|no food|any food)\s*(?:fi|to)?\s*(?:eat|nyam)?\b|\b(?:nutten|nuttin|nothing)\s+(?:fi|to)\s+(?:eat|nyam)\b|\b(?:mi|wi|di pickney dem)\s+(?:a\s+)?(?:hungry|hongry|starve|starving)\b/i,"no food nothing to eat food assistance"],
    [/\b(?:nyam|yam)\s+nutten\b|\b(?:food|meal|dinner)\s+fi\s+(?:mi|di)\s+(?:pickney|pickni|pikni|yute)\b/i,"food assistance school meals"],
    [/\b(?:noweh|nowhere|no weh|no place|nuh weh|nuh have nowhere)\s+(?:fi|to)\s+(?:stay|sleep|live|go)\b|\b(?:sleep|sleeping|siddung)\s+(?:a|pon|pan|inna)\s+(?:road|street|outside)\b|\b(?:kick|kicked|put|throw|threw|dash|dash out)\s+(?:mi|me|wi|us)\s+out\b/i,"homeless nowhere to stay shelter"],
    [/\b(?:mi|wi|me)\s+(?:nuh|nah|no|cyaa|cyan|cyah|caan|can't|cant)\s+(?:have|get|pay|afford|find)\s+(?:no\s+)?(?:rent|house rent)\b|\b(?:landlord|landlady)\b.{0,35}\b(?:put|kick|throw|dash)\b.{0,20}\bout\b/i,"cannot pay rent rent arrears housing"],
    [/\b(?:nuh|no|nah)\s+(?:have|av|hav|get)\s+(?:no\s+)?(?:bus|taxi|car)\s+fare\b|\b(?:fare|money)\s+fi\s+(?:go|reach|get to)\s+(?:a\s+|di\s+)?(?:clinic|hospital|health centre|dialysis)\b/i,"transport fare to clinic hospital"],
    [/\b(?:nuh|no|nah)\s+(?:have|av|hav|get)\s+(?:no\s+)?(?:bus|taxi|car)\s+fare\b.{0,50}\bschool\b|\b(?:pickney|pickni|pikni|yute)\b.{0,40}\b(?:fare|bus)\b.{0,30}\bschool\b/i,"school bus fare school transport"],
    [/\b(?:cyaa|cyan|cyah|caan|can't|cant|nuh able fi)\s+(?:buy|get|pay fi|pay for)\s+(?:mi\s+|di\s+|my\s+)?(?:meds|medicine|medicin|tablet|tablets|pill|pills|prescription)\b|\b(?:sugar|pressure)\s+(?:tablet|tablets|pill|pills|medicine)\b/i,"medication medicine prescription assistance"],
    [/\b(?:mi|me|wi)\s+(?:nuh|no|nah)\s+(?:have|av|hav|get)\s+(?:no\s+)?(?:money|moni|cash|dolla|dollar)\b|\b(?:bruk|broke)\s+(?:and|an|bad|right now)\b|\b(?:light|wata|water)\s+bill\b/i,"financial support money bills"],
    [/\b(?:mi|me)\s+(?:nuh|no|nah)\s+(?:have|av|hav|get)\s+(?:no\s+)?(?:work|job)\b|\b(?:a|mi)\s+(?:look|looking|search)\s+(?:fi|for)\s+(?:work|job)\b|\b(?:want|waan|wah)\s+(?:fi|to)\s+learn\s+(?:a\s+)?trade\b/i,"find work job skills training learn a trade"],
    [/\b(?:pickney|pickni|pikni|yute|bwoy|gyal)\b.{0,40}\b(?:school|uniform|book|books|lunch|pregnant|breed)\b/i,"child school family support"],
    [/\b(?:uniform|book|books)\s+fi\s+(?:mi|di|my)\s+(?:pickney|pickni|pikni|yute)\b/i,"school uniform and books assistance"],
    [/\b(?:pickney|pickni|pikni|gyal|daughter|schoolgirl)\b.{0,30}\b(?:breed|pregnant)\b/i,"teen pregnancy adolescent mother"],
    [/\b(?:mi|me|di|my)\s+(?:mada|madda|mama|moda|fada|fadda|papa|granny|granma|grandmada|grandfather)\b.{0,45}\b(?:cyaa|cyan|caan|can't|cant|cannot)\s+(?:walk|see|hear|manage|move)\b/i,"elderly disability caregiving assistance"],
    [/\b(?:cyaa|cyan|cyah|caan|can't|cant)\s+walk\b|\b(?:wheel chair|wheelchair|crutch|crutches)\b/i,"mobility disability wheelchair assistance"],
    [/\b(?:cyaa|cyan|cyah|caan|can't|cant)\s+see\b/i,"blind visual disability"],
    [/\b(?:cyaa|cyan|cyah|caan|can't|cant)\s+hear\b/i,"deaf hearing disability hearing aid"],
    [/\b(?:mi|me)\s+(?:head|mind)\s+(?:nuh|no|nah)\s+(?:right|good)\b|\b(?:mi|me)\s+(?:feel|feeling)\s+(?:down|low|depressed|hopeless)\b|\b(?:stress|stressed)\s+out\b/i,"emotional support mental health counselling"],
    [/\b(?:mi|me)\s+(?:a\s+)?(?:drink|drinking|smoke|smoking)\s+(?:too much|whole heap|nuff)\b/i,"substance use drinking problem counselling"],
    [/\b(?:mi|me|wi)\s+(?:nuh|no|nah)\s+(?:have|av|hav|get)\s+(?:no\s+)?(?:birth paper|birth papers|birth cert|birth certificate)\b/i,"birth certificate application"],
    [/\b(?:hurricane|storm|flood)\b.{0,45}\b(?:blow|blew|tek|take|wash|washed|mash|mash up)\b|\b(?:roof|house)\b.{0,30}\b(?:blow off|blew off|mash up|wash weh)\b/i,"hurricane disaster roof damage emergency assistance"],
    [/\b(?:waan|wah|want)\s+(?:fi|to)\s+(?:bury|berri)\b|\b(?:money|moni)\s+fi\s+(?:bury|funeral)\b/i,"funeral burial assistance"],
    [/\b(?:mi|me)\s+(?:nuh|no|nah)\s+(?:waan|wah|want)\s+(?:fi|to)?\s*(?:live|live no more)\b|\b(?:mi|me)\s+(?:waan|wah|want)\s+(?:fi|to)?\s*(?:dead|die|kill miself|kill myself)\b|\b(?:mi|me)\s+(?:a\s+)?(?:go|guh|going)\s+(?:kill|hurt)\s+(?:miself|meself|myself)\b/i,"want to die self harm"],
    [/\b(?:mi|me)\s+(?:cyaa|cyan|cyah|caan|can't|cant|cannot)\s+breathe\b|\b(?:mi|me|him|har|im|she)\s+(?:a\s+)?bleed\s+(?:bad|badly|nuff|whole heap)\b|\b(?:him|har|im|she)\s+(?:nah|nuh|no)\s+breathe\b/i,"cannot breathe severe bleeding"],
    [/\b(?:mi|me|di)\s+(?:man|husband|wife|woman|bwoyfriend|boyfriend|gyalfriend|girlfriend|baby fada|baby fada|baby father|baby mada|baby mother|fada|mada|madda|fadda)\b.{0,40}\b(?:lick|lik|box|beat|beating|hit|slap|choke|kick|punch|bruise|bruk)\b.{0,30}\b(?:mi|me|har|him|im|wi|us|pickney|pickni|pikni)\b|\b(?:him|im|har|she|dem)\s+(?:a\s+)?(?:lick|lik|box|beat|hit|slap|choke|kick|punch)\s+(?:mi|me|har|him|im|wi|us)\b/i,"my partner hit me domestic violence"],
    [/\b(?:pickney|pickni|pikni|likkle yute|likkle bwoy|likkle gyal)\b.{0,40}\b(?:a get|get|getting|was|is being)\s+(?:lick|box|beat|beaten|abuse|abused|molest|molested)\b/i,"child abuse"],
    [/\b(?:him|im|har|she|mi man|mi husband)\b.{0,35}\b(?:a go|ago|guh|going|waan|wah)\s+(?:kill|shoot|stab)\s+(?:mi|me|har|him|im|wi|us)\b/i,"threatened to kill me"],
    [/\b(?:mi|me)\s+(?:fraid|afraid|scared)\s+(?:fi|to)\s+(?:go|guh)\s+(?:back\s+)?home\b|\b(?:him|im|har|she|mi man)\s+(?:nuh|nah|no)\s+(?:mek|let|allow)\s+(?:mi|me)\s+(?:leave|go out|guh out)\b/i,"not safe at home abusive relationship"],
    [/\b(?:him|im|har|she|dem)\s+(?:a\s+)?(?:force|forced|forcing)\s+(?:mi|me)\s+(?:fi|to)\s+(?:have sex|sex)\b/i,"forced me to have sex"]
  ];
  function patwaCues(value){
    const text=String(value||"").replace(/[’‘]/g,"'");
    return PATWA_RULES.filter(([re])=>re.test(text)).map(([,cue])=>cue).join(". ");
  }
  function withPatwa(value){
    const cue=patwaCues(value);
    return cue?String(value)+". "+cue:String(value||"");
  }
  // Local meaning cues for indirect disclosures and practical hardship.
  const CONTEXT_CUES=[
    [/\b(?:not a ting fi nyam|nuh got nutten fi nyam|nuh have a ting fi eat|pot empty|pot dry|nuttin inna di pot|no groceries|ran out of groceries|skipping meals)\b/i,"no food nothing to eat food assistance"],
    [/\b(?:mi bruk|mi pockets? empty|nuh dollar|nuh have a cent|pay cheque done|paycheck gone|cannot stretch (?:my |the )?budget|light cut off|water cut off|utility disconnection)\b/i,"financial support money bills"],
    [/\b(?:mi boss fire mi|boss fired me|lose mi work|lost mi work|work done|mi out a work|no work coming in)\b/i,"lost job employment financial support"],
    [/\b(?:couch surfing|sofa surfing|sleep inna car|sleep pon di road|house insecure|no fixed address|cannot stay here much longer)\b/i,"homeless shelter housing"],
    [/\b(?:landlord (?:a )?(?:put|dash|kick|throw) (?:mi|me|wi|us) out|rent due|behind on rent)\b/i,"rent housing"],
    [/\b(?:cyaa find fare|nuh have fare|no fare fi go|no lift to the clinic|cannot get a ride)\b/i,"transport assistance"],
    [/\b(?:what can i do to get by|things hard financially|things rough financially|hard times financially)\b/i,"financial support income"],

    [/\b(?:cupboards? (?:are |is )?(?:bare|empty)|haven.t eaten|not eaten (?:today|since|in)|no meal|children (?:are |a )?hungry|nothing in (?:the|my) fridge|nuttin inna di fridge)\b/i,"no food nothing to eat"],
    [/\b(?:nowhere (?:to|fi) (?:go|live|stay|sleep)|sleeping (?:in|at) (?:a |the )?(?:car|bus stop|park)|put out of (?:my|the) house|evicted|thrown out|landlord (?:changed|changing) the locks)\b/i,"homeless nowhere to stay shelter"],
    [/\b(?:cannot|can.t|couldn.t|cyaa|cyan)\s+(?:afford|pay for|get|buy)\s+(?:my |the |mi )?(?:insulin|meds|medication|medicine|prescription|tablets|pills)\b/i,"medicine financial assistance"],
    [/\b(?:laid off|lost (?:my|mi) job|out of a job|no job|work dried up|redundant|company (?:closed|shut down))\b/i,"find work job employment"],
    [/\b(?:unable to make ends meet|make ends meet|no income|not getting paid|no pay|no wages|money running out|bruk pocket|empty pocket)\b/i,"financial support money"],
    [/\b(?:can.t get (?:to|there for) (?:my |the )?(?:appointment|clinic|hospital)|missed (?:my |the )?(?:appointment|dialysis) (?:because|due to)|no ride to (?:the )?clinic)\b/i,"transport to clinic appointment"],
    [/\b(?:cannot cope|can.t cope|overwhelmed|feel alone|lonely|grieving|lost someone|can.t stop crying|crying all the time|feel worthless|mi tired a everything)\b/i,"emotional support mental health counselling"],
    [/\b(?:no birth certificate|birth not registered|never registered (?:my |the )?birth|born without papers)\b/i,"birth certificate application"],
    [/\b(?:can.t (?:read|write)|cannot (?:read|write)|learning difficulty|special education)\b/i,"education disability support"],
    [/\b(?:cannot look after|can.t look after|struggling to care for|care for (?:my|mi) elderly)\b/i,"caregiver elderly disability support"]
  ];
  function contextualText(value){
    const raw=String(value||"");
    const extra=CONTEXT_CUES.filter(([re])=>re.test(raw)).map(([,cue])=>cue);
    return [withPatwa(raw),...extra].join(". ");
  }
  const words = value => normal(value).split(" ").filter(t=>t.length>2 && !["the","and","for","with","from","who","how","can","are","this","that","need","help","someone","please","about","support","have","would","like","want"].includes(t));
  const phone = value => {
    let p=String(value||"").replace(/[^\d]/g,"");
    if(p.length===10 && /^(876|658)/.test(p))p="1"+p;
    return p.length>=8 && p.length<=15 && p[0]!=="0" ? p : "";
  };
  // Only genuine Google Maps hosts/paths are accepted as confirmed destination links.
  // A general Google Maps SEARCH is generated when no verified pin is provided.
  const validMapsLink = value => {
    try {
      const u=new URL(String(value||"").trim());
      if(u.protocol!=="https:" || u.username || u.password) return false;
      const host=u.hostname.toLowerCase();
      if(host==="maps.app.goo.gl") return true;
      if(host==="goo.gl") return u.pathname.startsWith("/maps/");
      const exactHosts=["google.com","google.com.jm","google.co.uk","google.ca","google.com.au"];
      const base=host.replace(/^(?:www\.|maps\.)/,"");
      return exactHosts.includes(base)&&(/(?:^\/maps(?:\/|$))/.test(u.pathname)||host.startsWith("maps."));
    } catch {return false;}
  };
  const mapsUrl = (destination,parish,provided) => {
    const exact=String(provided||"").trim();
    if(exact && validMapsLink(exact))return exact;
    return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent([destination,parish==="Not selected"?"":parish,"Jamaica"].filter(Boolean).join(", "));
  };
  const cleanDocs = value => {
    const input=String(value||"").replace(/\s*[•●]\s*/g,";").replace(/\n+/g,";");
    if(!input.trim()||/not specified/i.test(input))return [];
    return [...new Set(input.split(/;\s*/).map(s=>s.trim().replace(/\.$/,"")).filter(Boolean))].slice(0,18);
  };
  let guide=null, catalog=[];
  const state={
    view:"home", question:"", tone:"", topicIds:[], results:[], page:0, selected:null,
    parish:"Not selected", destination:"", mapsProvided:"", phone:"", ready:new Set(),
    consent:false, outcome:"", next:"", followDate:"", sessionRef:"", lastSource:"",
    recipientMode:"client", customDocs:"", focusTopic:"", originalQuestion:"", guidePage:"", barrier:"", documentNotes:"", role:"", localOfficeUsed:""
  };
  const key = value => {
    const n=normal(value);return normal(ALIASES[n]||n).replace(/\s/g,"");
  };
  function publishedClaims(meta){
    const today=new Date().toISOString().slice(0,10);
    return (meta.publishedClaims||[]).filter(c=>typeof c.value==="string" && /^https:\/\//.test(c.sourceUrl)
      && /^\d{4}-\d{2}-\d{2}$/.test(c.reviewedOn) && c.reviewedOn<=today && c.expiresOn>=today);
  }
  // Direct contacts are restricted to source-backed, date-current public agency records.
  function currentContact(c){
    const today=new Date().toISOString().slice(0,10);
    return /^https:\/\//.test(c.sourceUrl||c.officialUrl||"")&&/^\d{4}-\d{2}-\d{2}$/.test(c.reviewedOn||"")&&c.reviewedOn<=today&&c.expiresOn>=today;
  }
  function publicNumbers(value){
    return [...new Set((String(value||"").match(/(?:\+?1[\s().-]*)?\(?\b(?:876|658|888|800)\)?[\s.-]*\d{3}[\s.-]*\d{4}/g)||[]).map(v=>v.replace(/\D/g,"")).filter(v=>v.length===10||v.length===11))];
  }
  function contactKey(value){return normal(value).replace(/\b(?:the|of|and|for|jamaica|jm|nhf|mlss|mohw|jcpd|nht|mlgcd|mlgrd|nira|ncda|wrha|srha|nerha|serha)\b/g,"").replace(/\s+/g," ").trim()}
  function serviceContacts(data,p,meta,claims){
    const targets=[...(meta.contactAgencies||[]),meta.agency,...claims.filter(c=>["agency","administrator","listedProvider"].includes(c.field)).map(c=>c.value)].filter(Boolean);
    const alias=normal(p.name);
    const extra=/^nhf\b|^jadep\b/.test(alias)?"National Health Fund":/poor relief|homeless|drop.in centre|drop.in services/.test(alias)?"Ministry of Local Government and Community Development":/^path\b|^nis\b|social pension|emergency assistance grant|rehabilitation assistance grant/.test(alias)?"Ministry of Labour and Social Security":/mental health clinic|primary health care/.test(alias)?"Ministry of Health and Wellness":"";
    if(extra)targets.push(extra);
    const matched=(data.contacts||[]).filter(c=>currentContact(c)&&targets.some(t=>{
      const a=contactKey(t),b=contactKey(c.agency);return a&&b&&(a===b||(a.length>15&&b.startsWith(a+" ")));
    }));
    return [...claims.filter(c=>["phone","telephone","email","hotline"].includes(c.field)).map(c=>({agency:meta.agency||p.name,details:c.value,officialUrl:c.sourceUrl,reviewedOn:c.reviewedOn,expiresOn:c.expiresOn})),...matched];
  }
  function buildCatalog(data){
    return (data.programmes||[]).map(p=>{
      const meta=data.serviceMetadata?.[p.name]||{};
      const claims=publishedClaims(meta);
      const value=(...fields)=>claims.filter(c=>fields.includes(c.field)).map(c=>c.value).join(" ");
      return {id:key(p.name),name:p.name,kind:"programme",agency:value("agency","administrator")||p.name,
        support:value("scope","support"),where:value("applicationLocation"),bring:value("documents"),
        process:value("application","procedure"),targets:[],categories:(data.categories||[])
          .filter(c=>c.programme===p.name).map(c=>c.category),aliases:[],contacts:serviceContacts(data,p,meta,claims),claims,meta};
    });
  }
  // These phrases describe needs. Matching them selects directory records, never facts or eligibility.
  const NEED_ROUTES=[
    [/sickle[ -]?cell/i,["CAIHR Sickle Cell Unit","Sickle Cell Support Foundation of Jamaica"]],
    [/lost (?:my|her|his) sight|blind|low vision|cannot see|can't see|white cane|braille/i,["Jamaica Society for the Blind – Adjustment to blindness","Jamaica Society for the Blind – Low vision assessment and support"]],
    [/hearing aid|hard of hearing|deaf|cannot hear|can't hear|hearing loss/i,["JAD Hearing Assessment","JAD Hearing Aid Services"]],
    [/sign language|sign interpreter/i,["JAD Jamaican Sign Language Interpreting"]],
    [/autis/i,["Jamaica Autism Support Association – family advocacy and workshops","Early Stimulation Programme"]],
    [/wheelchair|mobility aid|crutches|prosthe|walking frame/i,["JCPD Assistive Aid Grant","Food For The Poor – Mobility aid"]],
    [/HIV|antiretroviral|living with the virus/i,["JASL Clinical Care","JASL Psychosocial Counselling"]],
    [/homeless|rough sleep|sleeping (?:outside|on the street|in my car)|nowhere to (?:stay|sleep)|drop.in centre|no place to sleep/i,["Homeless drop-in services","Homeless shelter services"]],
    [/rent arrears|evict|behind on rent|rent is due|cannot pay (?:my |the )?rent|landlord/i,["Parish Poor Relief Department – Rental assistance","Poor Relief Programme"]],
    [/funeral|bury |burial/i,["Parish Poor Relief Department – Burial assistance","NIS Funeral Grant"]],
    [/school.{0,20}(?:bus|fare|transport)|bus fare.{0,18}school/i,["Parish Poor Relief Department – School transport assistance"]],
    [/school.{0,22}(?:lunch|meal|breakfast)|hungry.{0,30}school/i,["School Feeding Programme"]],
    [/school.{0,20}(?:book|uniform)|uniform.{0,15}school/i,["Parish Poor Relief Department – School uniform and book assistance"]],
    [/clinic|dialysis|hospital/i,["Primary Health Care Services"]],
    [/(?:fare|transport).{0,35}(?:dialysis|clinic|hospital|appointment)|(?:dialysis|clinic|hospital).{0,30}(?:fare|transport)/i,["Parish Poor Relief Department – Medical transport assistance"]],
    [/medicine|medication|prescription|tablets|insulin/i,["NHF","Parish Poor Relief Department – Medication and hospital fee assistance"]],
    [/mammogram/i,["NHF Mammogram subsidy"]],
    [/echocardiogram/i,["NHF Echocardiogram subsidy"]],
    [/pregnan.{0,25}(?:school|teen|student)|(?:teen|student|schoolgirl|daughter|1[3-7]).{0,25}pregnan/i,["Women's Centre Programme for Adolescent Mothers"]],
    [/child.{0,24}(?:neglect|abuse)|(?:neglect|abuse).{0,24}child/i,["Child abuse and neglect response"]],
    [/domestic violence|abusive partner|partner violence|my (?:partner|husband|boyfriend) (?:hits|beats|hurts) me|battered|safe house|women.s shelter|confidential shelter/i,["Bureau of Gender Affairs – Gender-based violence helpline referral","Bureau of Gender Affairs – National Shelter Unit referral"]],
    [/traffick|passport.{0,15}taken|forced to work/i,["Government anti-trafficking referral network – Protected accommodation referral"]],
    [/foster/i,["Foster care"]],
    [/adopt(?:ion| a child)/i,["Adoption services"]],
    [/no food|hungr|empty cupboard|nothing to eat|food parcel/i,["Parish Poor Relief Department – Food and special needs assistance"]],
    [/elderly|older person|housebound/i,["Senior Citizen Services / Meals on Wheels"]],
    [/hurricane|flood|disaster|storm damage/i,["Emergency Assistance Grant","Food For The Poor – Disaster relief"]],
    [/national insurance|pension contributions|retirement pension/i,["NIS Retirement Pension"]],
    [/social pension|no pension/i,["Social Pension Programme"]],
    [/laid off|out of work|job hunt|find work|job search/i,["Labour Market Information System","HEART / NSTA"]],
    [/vocational|learn a trade|skills training/i,["HEART / NSTA","NVQJ Certification"]],
    [/fisher(?:man|woman|folk|ies)|fishing gear/i,["Fishing livelihood support"]],
    [/farmer|farm supplies|farm damaged/i,["Agricultural extension services"]],
    [/small business|start a business/i,["MSME business advisory support"]],
    [/birth (?:certificate|paper)|birth was never registered/i,["National Identification and Registration Authority – Birth certificate application","National Identification and Registration Authority – Late birth registration"]],
    [/trauma|panic attack|mental health|depress|counselling for anxiety/i,["Community Mental Health Clinics"]],
    [/drug use|addict|drinking problem|substance use/i,["NCDA Drug Counselling"]],
    [/court.{0,20}(?:witness|victim)|witness.{0,20}court/i,["Victim Services Unit – Court preparation and support"]],
    [/lawyer|legal representation|legal aid/i,["Legal Aid Council"]],
    [/criminal record|expung/i,["Expungement services"]],
    [/released from prison|former offender/i,["Planning Institute of Jamaica – Former offender reintegration guide"]],
    [/returned migrant|deported|repatriat/i,["Planning Institute of Jamaica – Returned migrant reintegration guide"]],
    [/braille/i,["Jamaica Society for the Blind – Braille training"]],
    [/home repair|roof blown off/i,["New Social Housing Programme (NSHP)","Emergency Assistance Grant"]]
  ];
  const protectedRoute=s=>/protected accommodation|shelter unit|shelter-linked|trafficking|gender-based violence|domestic violence/i.test((s?.name||"")+" "+state.destination);
  const namedServiceAliases = [
    ["PATH",["path","programme of advancement through health"]],
    ["NHF",["nhf","national health fund"]],
    ["NIS",["nis","national insurance scheme"]],
    ["National Housing Trust (NHT)",["nht","national housing trust"]],
    ["HEART / NSTA",["heart","heart nsta","heart trust"]],
    ["Local Government Assistance",["poor relief","municipal corporation assistance"]],
    ["Child Protection and Family Services Agency (CPFSA)",["cpfsa","child protection agency"]],
    ["Victim Services Branch",["victim services","victim support"]],
    ["NCDA Support",["ncda","national council on drug abuse"]],
    ["New Social Housing Programme (NSHP)",["nshp","new social housing"]]
  ];
  function serviceInParish(s){if(!parishChosen())return true;const scope=s.meta?.parish;if(scope&&!String(scope).split(/\s*(?:,|&|\band\b|;|\|)\s*/i).some(p=>normal(p)===normal(state.parish)))return false;return window.MOHWReferralDirectory?.serves?.(s.name,s.meta,state.parish)!==false;}
  function explicitService(query,anyParish=false){
    const q=" "+normal(query)+" ";
    const matches=catalog.filter(s=>(anyParish||serviceInParish(s))&&q.includes(" "+normal(s.name)+" ")).sort((a,b)=>b.name.length-a.name.length);
    if(matches.length && (matches.length===1 || matches.slice(1).every(s=>normal(matches[0].name).includes(normal(s.name)))))return matches[0];
    for(const [name,aliases] of namedServiceAliases){
      if(aliases.some(a=>q.includes(" "+normal(a)+" "))){
        const match=catalog.find(s=>(anyParish||serviceInParish(s))&&key(s.name)===key(name));
        if(match)return match;
      }
    }
    const named=catalog.filter(s=>(anyParish||serviceInParish(s))&&s.kind!=="decision" && s.name.length>6 &&
      q.includes(" "+normal(s.name)+" "));
    return named.length===1?named[0]:null;
  }
  const parishWords=value=>normal(value).replace(/\bsaint\b/g,"st");
  function extractParish(query){
    const q=" "+parishWords(query)+" ";
    const choices=PARISHES.slice(1);
    return choices.find(p=>q.includes(" in "+normal(p)+" "))||choices.find(p=>q.includes(" "+normal(p)+" "))||null;
  }
  const friendlyNeeds = ids => ids.map(id=>TOPICS.find(t=>t.id===id)?.label.toLowerCase()).filter(Boolean);
  function sayNeeds(ids){
    const labels=friendlyNeeds(ids);
    if(labels.length===0)return "the person's situation";
    if(labels.length===1)return labels[0];
    if(labels.length===2)return labels.join(" and ");
    return labels.slice(0,-1).join(", ")+", and "+labels.at(-1);
  }
  function topicFocus(id){
    state.focusTopic=id;
    const selected=TOPICS.find(t=>t.id===id);
    const context=(state.originalQuestion||state.question).match(/\b(?:elderly|senior|older person|child|children|student|pregnant|wheelchair|autism|disabled)\b/ig)?.join(" ")||"";
    state.results=scoreServices(id==="legal"?(state.originalQuestion||state.question||selected?.terms):((selected?.terms||"")+" "+context));
    state.page=0;
    show("results");
  }

  // These are safe process-navigation suggestions, not promises that an agency will accommodate them.
  const BARRIERS = [
    {id:"missing",label:"Missing documents",pattern:/(?:no|missing|lost|lack|without|don.t have|do not have|can.t find|cannot find|expired|stolen).{0,36}(?:id|identification|documents?|paperwork|trn|certificate|passport)|(?:documents?|id).{0,24}(?:missing|lost|expired|stolen)/i,
      advice:"Ask the receiving agency which documents are essential, which alternatives may be accepted, and whether an initial assessment can start while replacements are being obtained.",
      questions:["Which documents are essential for this particular service?","Are substitute documents accepted, and must originals be presented?","Can an initial enquiry or assessment begin before the replacement is ready?"]},
    {id:"travel",label:"Cannot travel",pattern:/(?:can.t|cannot|unable to|no way to|cannot afford to|can.t afford to).{0,25}(?:travel|attend|come|visit|get there)|(?:no|lack of|cannot afford|can.t afford).{0,20}(?:transport|bus fare|taxi fare|wheelchair access)/i,
      advice:"Ask about the nearest appropriate office, accessible appointments, telephone enquiries, authorised representatives, and any locally available transport support. Confirm what is actually offered.",
      questions:["Is there a nearer or accessible point of service?","Is telephone intake or an authorised representative possible?","Does a social worker or community support service know of suitable assistance?"]},
    {id:"cost",label:"Cannot afford costs",pattern:/(?:cannot|can.t|unable to).{0,20}(?:pay|afford)|(?:no money|too expensive|cost too much|fees? too high)/i,
      advice:"Confirm every cost, any existing subsidy or fee-waiver arrangement, and whether the facility social worker can identify appropriate support. Do not promise funding.",
      questions:["What are the actual application, travel, and service costs?","Is any subsidy or fee reduction available for this situation?","Who can assess hardship and suggest another referral route?"]},
    {id:"response",label:"Agency not responding",pattern:/(?:no response|not answering|phone unanswered|phone keeps ringing|no one answered|nobody answers|nobody answered|they don.t answer|dem nah answer|dem nuh answer|dem never answer|no answer|can't reach|cannot reach|contact not working|office closed|never called back)/i,
      advice:"Confirm the current phone number and hours through an official source. Document contact attempts in the approved record, try an alternative authorised channel, or ask the facility social worker to assist with escalation.",
      questions:["What are the current contact details and hours?","Is there another authorised telephone or email contact?","Who is the appropriate supervisor or referral contact for escalation?"]},
    {id:"unavailable",label:"Service unavailable",pattern:/(?:service unavailable|no space|no vacancies|not taking applicants|application refused|turned away|not eligible|rejected|not accepting|service not offered)/i,
      advice:"Clarify whether the barrier is eligibility, capacity, catchment area or missing documents. Consider another guide-listed option and confirm its suitability before redirecting the person.",
      questions:["Why could the application not proceed?","Is this a temporary capacity issue, catchment restriction or eligibility decision?","Is there another appropriate service or a formal review or appeal route?"]},
    {id:"communication",label:"Communication or accessibility",pattern:/(?:cannot read|can.t read|can't hear|deaf|blind|needs an interpreter|communication difficulty|needs a caregiver|language barrier|cannot understand)/i,
      advice:"Ask the person how they want information provided, whether they consent to caregiver involvement, and what accessibility or interpretation arrangements the receiving service can confirm.",
      questions:["What communication format works best for the person?","May an authorised caregiver or supporter be involved?","Can the agency provide accessible communication or a reasonable accommodation?"]}
  ];
  const barrierFor = (query) => BARRIERS.find(b=>b.pattern.test(query));
  const barrierById = id => BARRIERS.find(b=>b.id===id);
  function alternateRoutes(){
    const query=state.originalQuestion||"";
    const scored=state.results.length?state.results:(query?scoreServices(query):[]);
    const primary=state.selected||scored[0]?.service;
    const seen=new Set([primary?.id]);
    const originalNumbers=new Set((primary?.contacts||[]).filter(currentContact).flatMap(c=>publicNumbers(c.details)).map(n=>n.replace(/^1(?=\d{10}$)/,"")));
    const choices=[];
    for(const entry of scored){
      const v=entry.service;
      if(seen.has(v.id)||v.kind==="agency"||protectedRoute(v))continue;
      if(entry.score<scored[0].score*0.35)continue;
      const contacts=(v.contacts||[]).filter(currentContact);
      const c=contacts.find(c=>publicNumbers(c.details).some(n=>!originalNumbers.has(n.replace(/^1(?=\d{10}$)/,""))));
      if(!c)continue;
      const number=publicNumbers(c.details).find(n=>!originalNumbers.has(n.replace(/^1(?=\d{10}$)/,"")));
      originalNumbers.add(number.replace(/^1(?=\d{10}$)/,""));seen.add(v.id);
      choices.push('<article class="gia2-service"><h4>'+esc(v.name)+'</h4>'+callCard(c.agency,number,c.officialUrl||c.sourceUrl,"Ask whether this service can help with the original need.")+ '<button type="button" class="gia2-choose" data-service="'+esc(v.id)+'">Check this option</button></article>');
      if(choices.length===2)break;
    }
    return choices.length?'<section class="gia2-local-panel"><h4>Other contacts to try</h4><p>Contact these agencies to ask about other options.</p>'+choices.join("")+'</section>':"";
  }
  function viewBarrier(){
    const b=barrierById(state.barrier);
    if(!b) return viewService();
    const name=state.selected?.name||"the service";
    return say("<strong>We can work around this step by step.</strong><p>"+esc(b.advice)+"</p>")+
      "<div class=\"gia2-barrier-panel\"><h4>"+esc(b.label)+" · "+esc(name)+"</h4><p>Questions to ask the receiving agency:</p><ol>"+b.questions.map(q=>"<li>"+esc(q)+"</li>").join("")+"</ol></div>"+
      (["response","unavailable"].includes(b.id)?alternateRoutes():"")+
      "<div class=\"gia2-primary-actions\">"+pill("copyBarrier","Copy questions for agency","gia2-primary")+
      (state.selected?pill("refer","Prepare a referral"):pill("services","Browse services"))+
      pill("follow","Record follow-up")+"</div>"+
      "<div class=\"gia2-actions\">"+pill("service","Return to service")+pill("start","New request")+"</div>";
  }
  function barrierText(){
    const b=barrierById(state.barrier);
    return b?["REFERRAL BARRIER — QUESTIONS TO CONFIRM","Service: "+(state.selected?.name||"To be confirmed"),"Barrier: "+b.label,
      "Suggested approach: "+b.advice,"Questions:",...b.questions.map((q,i)=>(i+1)+". "+q),
      "Confirm any alternatives and arrangements directly with the receiving agency before making promises to a patient."].join("\n"):"No barrier chosen.";
  }
  const NEED_ORDER=["safety","health","legal","food","housing","transport","disability","family","income","wellbeing","jobs"];
  function roadmap(){
    const ids=[...new Set(state.topicIds)].sort((a,b)=>NEED_ORDER.indexOf(a)-NEED_ORDER.indexOf(b));
    return ids.map(id=>{
      const t=TOPICS.find(x=>x.id===id);
      const results=scoreServices(id==="legal"?(state.originalQuestion||state.question||t?.terms):t?.terms||"").filter(x=>x.service.kind!=="decision").slice(0,2);
      return {id,label:t?.label||id,results:results.map(x=>x.service)};
    });
  }
  function roadmapText(){
    const r=roadmap();
    return [
      "SOCIAL SUPPORT — MULTIPLE NEEDS PLAN (DRAFT)",
      "Discuss priorities with the person. If anyone is in immediate danger follow emergency or safeguarding procedures first.",
      ...r.flatMap((x,i)=>["\n"+(i+1)+". "+x.label,"Potential starting points: "+(x.results.map(p=>p.name).join(" / ")||"Seek a medical social work assessment"),"Action: Confirm the correct service, local point of contact, documents and availability with the receiving agency."]),
      "\nThis plan suggests enquiries, not eligibility or acceptance. Record actual referrals in the approved system."
    ].join("\n");
  }
  function viewRoadmap(){
    const steps=roadmap();
    return say("<strong>Here’s a simple way to organise the different needs.</strong><p>This is a draft starting sequence—not a clinical assessment or a decision about eligibility. Discuss the priorities with the person and confirm each referral.</p>")+
      "<div class=\"gia2-roadmap\">"+steps.map((x,i)=>"<article><span>"+(i+1)+"</span><div><h4>"+esc(x.label)+"</h4><p>Possible starting points: "+esc(x.results.map(s=>s.name).join(" · ")||"Ask a medical social worker")+"</p><button class=\"gia2-choose\" type=\"button\" data-action=\"focus:"+esc(x.id)+"\">Explore this need →</button></div></article>").join("")+"</div>"+
      "<div class=\"gia2-primary-actions\">"+pill("copyRoadmap","Copy the plan","gia2-primary")+pill("backResults","Back to options")+"</div>";
  }


  const roleIsProvider = ()=>state.role==="provider";
  const contextRole = ()=>roleIsProvider()?"Healthcare or social-service provider":state.role==="client"?"Individual or caregiver":"Choose your role";
  const parishChosen = ()=>state.parish!=="Not selected";
  function linkTo(url,title){
    if(!/^https:\/\//.test(url||""))return "";
    return "<a class=\"gia2-local-link\" data-hub-source=\""+esc(title)+"\" href=\""+esc(url)+"\" target=\"_blank\" rel=\"noopener noreferrer\">"+esc(title)+" ↗</a>";
  }
  function contextBar(){
    const options=PARISHES.map(p=>"<option value=\""+esc(p)+"\" "+(p===state.parish?"selected":"")+">"+esc(p==="Not selected"?"Select parish":p)+"</option>").join("");
    return "<div class=\"gia2-context\" id=\"gia2Context\"><div class=\"gia2-context-field\"><label for=\"gia2Role\">I am...</label><select id=\"gia2Role\"><option value=\"\" "+(!state.role?"selected":"")+">Choose my role</option><option value=\"client\" "+(state.role==="client"?"selected":"")+">Seeking help</option><option value=\"provider\" "+(state.role==="provider"?"selected":"")+">Health/social worker</option></select></div>"+
      "<div class=\"gia2-context-field\"><label for=\"gia2ContextParish\">Parish</label><select id=\"gia2ContextParish\">"+options+"</select></div></div>";
  }
  function publishedOffice(s){
    if(!s || protectedRoute(s)||!parishChosen()||!serviceInParish(s))return null;
    const shared=window.MOHWReferralDirectory?.findOffice?.(s.name,s.meta,state.parish);if(shared)return shared;
    const name=normal(s.name), today=new Date().toISOString().slice(0,10);
    const kind=/^family court/.test(name)?"familyCourt":/national housing trust|^nht /.test(name)?"nht":/^path\b|^nis\b|^social pension/.test(name)?"mlss":
      /^(?:nhf|jadep)\b/.test(name)?"drugServ":/^(?:rha diagnostic support|primary health care services)$/.test(name)?"healthDept":"";
    return (guide?.parishOffices||[]).find(o=>o.kind===kind && o.parishes.includes(state.parish) &&
      /^https:\/\//.test(o.sourceUrl) && o.reviewedOn<=today && o.expiresOn>=today);
  }
  function parishHelp(s){
    const parish=state.parish;
    if(protectedRoute(s))return caption("For a safe referral, contact the public intake agency privately. Shelter locations and directions are withheld.");
    if(!parishChosen())return caption("Choose a parish to check the directory for local evidence.");
    const office=publishedOffice(s);
    const local=s?.claims?.filter(c=>c.field==="parishAccess" && c.value.toLowerCase().includes(parish.toLowerCase()))||[];
    return '<section class="gia2-local-panel"><h4>'+esc(parish)+' service guidance</h4>'+
      (local.length?local.map(c=>line("Published parish information",c.value)+linkTo(c.sourceUrl,s.name+" — parish information")).join(""):
        '<p>Current intake and an office serving '+esc(parish)+' need agency confirmation. Ask which office serves your community before travelling.</p>')+
      (office?line(office.accessOnly?"National or telephone enquiry route":"Published agency location for enquiries",[office.name,office.address].filter(Boolean).join(" · "))+linkTo(office.sourceUrl,office.name+" — office listing")+
        caption(office.sourceNote||"Confirm that this location handles the specific service before visiting.")+linkTo(office.accessSourceUrl,"Service access information")+linkTo(office.enquirySourceUrl,"Enquiry contact"):"")+'</section>';
  }
  // Only generic (non-case) context is retained on the device, for this tab.
  // Never persist questions, numbers, documents, case details or messages.
  function storeContext(){
    try{window.sessionStorage?.setItem("mohw-gia-context",JSON.stringify({role:state.role,parish:state.parish}));}catch{}
  }
  function restoreContext(){
    try{
      const saved=JSON.parse(window.sessionStorage?.getItem("mohw-gia-context")||"{}");
      if(saved.role==="client"||saved.role==="provider")state.role=saved.role;
      if(PARISHES.includes(saved.parish))state.parish=saved.parish;
    }catch{}
  }
  function genericDestination(){
    const s=state.selected;
    return s&&s.kind!=="custom"&&!state.localOfficeUsed&&
      [s.agency,s.name].some(v=>v&&normal(v)===normal(state.destination));
  }

  function topicMatches(query){
    const expanded=contextualText(query);
    return TOPICS.filter(t=>t.pattern.test(expanded)).map(t=>t.id);
  }
  function scoreServices(query){
    query=contextualText(query);
    const tokens=words(query);
    const q=normal(query);
    const topics=topicMatches(query);
    const legalRoutes=legalRouteNames(query);
    const routes=NEED_ROUTES.filter(([pattern])=>pattern.test(query)).flatMap(([,names])=>names);
    const extra=topics.flatMap(id=>words(TOPICS.find(t=>t.id===id).terms));
    const scored=catalog.map(s=>{
      const title=normal(s.name+" "+s.aliases.join(" "));
      const exactNames=[s.name,...s.aliases].map(normal);
      const agency=normal(s.agency);
      const categories=normal(s.categories.join(" "));
      const other=normal([s.support,s.where,s.process,s.bring,s.targets.join(" "),...s.contacts.map(c=>c.agency)].join(" "));
      let score=0, why=[];
      if(q&&exactNames.includes(q)){score+=110;why.push("Exact programme match");}
      if(q&&q.length>3&&(title.includes(q)||agency.includes(q))){score+=52;why.push("Name matches your request");}
      tokens.forEach(t=>{
        if(title.split(" ").includes(t)){score+=15;}
        else if(agency.split(" ").includes(t)){score+=10;}
        else if(categories.split(" ").includes(t)){score+=7;}
        else if(other.split(" ").includes(t)){score+=2;}
      });
      extra.forEach(t=>{
        if(title.split(" ").includes(t))score+=5;
        else if(categories.includes(t))score+=3;
        else if(other.includes(t))score+=0.5;
      });
      // Situational matching favours a specific route over generic mentions.
      const n=normal(s.name);
      if(topics.includes("transport") && n==="local government assistance")score+=48;
      if(topics.includes("transport") && n==="mlss emergency assistance")score+=16;
      if(topics.includes("food") && /elderly|older|senior/.test(q) && /meals on wheels/.test(n))score+=48;
      if(topics.includes("food") && /student|school|child/.test(q) && n==="school feeding")score+=46;
      if(topics.includes("food") && /elderly|older|senior/.test(q) && n==="school feeding")score-=25;
      if(topics.includes("disability") && n==="economic empowerment grant")score+=45;
      if(topics.includes("food") && /elderly|older|senior/.test(q) && n==="economic empowerment grant")score-=38;
      if(topics.includes("disability") && n==="local government assistance")score+=24;
      if(topics.includes("disability") && topics.includes("family") && !topics.includes("safety") && n.includes("child protection"))score-=28;
      if(topics.includes("wellbeing") && /substance|addict|drug use/.test(q) && /ncda/.test(n))score+=45;
      if(topics.includes("wellbeing") && /mental|psycholog|depress|anxiet/.test(q) && s.kind==="decision" && /mental health/.test(n))score+=55;
      const route=routes.indexOf(s.name);
      if(route>=0)score+=220-route;
      const legalRank=legalRoutes.indexOf(s.name);
      if(legalRank>=0)score+=650-legalRank*45;
      if(!serviceInParish(s))return {service:s,score:0,why:[]};
      if(parishChosen()&&publishedOffice(s))score+=score>1.5?12:0;
      if(s.meta.parish && parishChosen() && normal(s.meta.parish)===normal(state.parish) && topics.includes("housing") && /drop.in|shelter|homeless|care centre/i.test(s.name))score+=170;
      if(s.kind==="agency")score*=0.65;
      if(s.kind==="decision")score*=0.90;
      return {service:s,score,why};
    }).filter(v=>v.score>1.5).sort((a,b)=>b.score-a.score);
    return scored.slice(0,20);
  }
  function composeDocs(s){
    const list=guideDocs(s);
    const additions=String(state.customDocs||"").split(/\n|;/).map(x=>x.trim()).filter(Boolean);
    return [...new Set([...list,...additions])].slice(0,24);
  }
  const heading = value => "<h3 class=\"gia2-title\">"+esc(value)+"</h3>";
  const caption = value => "<p class=\"gia2-muted\">"+esc(value)+"</p>";
  const pill = (action,label,klass="") => "<button type=\"button\" class=\"gia2-pill "+klass+"\" data-action=\""+esc(action)+"\">"+esc(label)+"</button>";
  const line = (label,value) => value ? "<div class=\"gia2-fact\"><b>"+esc(label)+"</b><p>"+esc(value)+"</p></div>" : "";
  const short = (value,max=160) => String(value||"").length>max?String(value).slice(0,max-1)+"…":String(value||"");
  function subject(){
    return state.selected?.name||"the selected service";
  }
  function say(v){
    return "<div class=\"gia2-assistant\"><img src=\"./assets/gia-avatar.jpg\" alt=\"\" class=\"gia2-small-avatar\"><div class=\"gia2-bubble\">"+v+"</div></div>";
  }
  function options(){
    return "<div class=\"gia2-actions\">"+pill("start","New request")+pill("services","Browse services")+pill("documents","Documents")+pill("follow","Follow up")+"</div>";
  }
  function guidesource(){
    return "<small class=\"gia2-source\">Contact the agency to confirm availability.</small>";
  }

  const voiceAvailable=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  const voiceButton=()=>voiceAvailable()?'<button type="button" class="gia2-voice" data-action="voice" aria-label="Dictate a question using your microphone" title="Speak your request"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="22" height="22"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg></button>':"";
  let spokenMode=null, voicePrompt=false, activeRecorder=null, lastSpoken="", speechRun=0;
  const spokenAvailable=()=>!!(window.speechSynthesis&&window.SpeechSynthesisUtterance&&window.MOHWAudio?.read);
  function stopSpoken(){speechRun++;window.MOHWAudio?.stop("gia");}
  function stopDictation(){const r=activeRecorder;activeRecorder=null;$(".gia2-voice")?.removeAttribute?.("aria-busy");if(r){r.onresult=null;r.onerror=null;r.onend=null;try{r.abort()}catch{}}}
  function replyBlocks(){
    const content=$("#gia2Content");if(!content?.querySelectorAll)return [];
    const bubbles=content.querySelectorAll(".gia2-assistant .gia2-bubble");
    const bubble=state.view==="urgent"&&state.safetyKind==="abuse"&&state.safetyStep!=="initial"?bubbles[bubbles.length-1]:bubbles[0];
    const elements=bubble?[...bubble.children]:state.view==="home"?[...content.querySelectorAll(".gia2-simple-welcome p")]:[];
    return elements.filter(e=>e.matches("strong,p,div")&&!e.querySelector("button,a,details,input,select,textarea,svg")).map(element=>({element,text:element.textContent.replace(/\s+/g," ").trim()})).filter(b=>b.text);
  }
  function speakReply(force=false){
    if(!spokenAvailable()||!$("#gia2Dialog")?.open||document.hidden||activeRecorder)return;
    if(!force&&spokenMode!==true)return;
    const blocks=replyBlocks(),text=blocks.map(b=>b.text).join(" ");if(!text||(!force&&text===lastSpoken))return;
    lastSpoken=text;const run=++speechRun;
    window.MOHWAudio.read(blocks,"gia").then(ok=>{if(run===speechRun&&!ok&&$("#gia2Dialog")?.open)message("Audio stopped or unavailable. You can use the written response or replay it.");}).catch(()=>{if(run===speechRun)message("Audio unavailable. Please use the written response.");});
  }
  function voiceControls(){
    if(!spokenAvailable())return "";
    if(voicePrompt&&spokenMode===null)return '<div class="gia2-voice-choice" role="group" aria-label="Spoken replies"><strong>Would you like me to speak my responses?</strong><small>Choose voice only if it is safe for others nearby to hear.</small><div>'+pill("spoken:yes","Yes, speak to me")+pill("spoken:no","Text only")+'</div></div>';
    if(spokenMode===null)return "";
    return '<div class="gia2-spoken-controls" role="group" aria-label="GIA audio controls">'+pill("spoken:toggle",spokenMode?"Mute GIA":"Enable voice replies")+(state.view!=="home"?pill("spoken:replay","Replay"):"")+'</div>';
  }
  function updateVoiceControls(){
    const content=$("#gia2Content");if(!content?.querySelector)return;
    content.querySelector(".gia2-voice-choice")?.remove();content.querySelector(".gia2-spoken-controls")?.remove();
    const html=voiceControls();if(!html)return;
    const form=content.querySelector("#gia2SearchForm");if(form&&(state.view==="home"||(voicePrompt&&spokenMode===null)))form.insertAdjacentHTML("afterend",html);else content.insertAdjacentHTML("afterbegin",html);
  }
  function dictate(){
    stopSpoken();stopDictation();window.MOHWAudio?.stop();
    const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Engine){message("Voice input is not supported by this browser. You can still type your request.");return;}
    const field=$("#gia2Question");
    if(!field){message("Return to Find help to speak a question.");return;}
    let recorder;
    try{
      recorder=new Engine();activeRecorder=recorder;
      recorder.lang="en-JM";
      recorder.interimResults=false;
      recorder.maxAlternatives=3;
      const button=$(".gia2-voice");
      if(button)button.setAttribute("aria-busy","true");
      recorder.onresult=event=>{
        if(activeRecorder!==recorder||!$("#gia2Dialog")?.open)return;
        const transcript=event.results?.[0]?.[0]?.transcript||"";
        if(transcript.trim()){
          field.value=transcript.trim();
          state.question=transcript.trim();
          voicePrompt=true;updateVoiceControls();
          message("Review the words I heard, then send your question.");
        }
      };
      recorder.onerror=()=>message("Voice input did not finish. Try again, type in Patwa or English, or choose a support category.");
      recorder.onend=()=>{if(activeRecorder===recorder)activeRecorder=null;if(button)button.removeAttribute("aria-busy");};
      recorder.start();
      message("Listening. Voice transcription may be handled by your browser's speech provider; avoid names and private medical details.");
    }catch{activeRecorder=null;$(".gia2-voice")?.removeAttribute("aria-busy");message("Microphone input could not start. You can type instead.");}
  }

  function searchForm(){
    return "<form id=\"gia2SearchForm\" class=\"gia2-inputbar\"><label class=\"gia2-visually-hidden\" for=\"gia2Question\">Ask GIA</label><input id=\"gia2Question\" name=\"question\" autocomplete=\"off\" maxlength=\"320\" placeholder=\""+esc(parishChosen()?"e.g. Help with transport to clinic":"Say or type your parish")+"\" value=\""+esc(state.question)+"\" required>"+voiceButton()+"<button class=\"gia2-send\" type=\"submit\" aria-label=\"Find support\">➜</button></form>";
  }
  let localOnly=false;
  let aiEpoch=0;
  let pendingParishQuestion="", pendingParishView="", parishMismatch=null;
  function viewHome(){
    const prompt={services:"Which service or parish would you like help with?",referrals:"What kind of support are you preparing a referral for?",decision:"What would you like help choosing?",manual:"What support would you like to look up in the directory?"}[document.documentElement?.dataset?.adPage];

    const parishPrompt=roleIsProvider()?"Which parish is the person you’re helping in?":"Which parish are you in?";
    const parishPicker='<div class="gia2-parish-first"><label for="gia2HomeParish">Parish</label><select id="gia2HomeParish"><option value="">Choose a parish</option>'+PARISHES.slice(1).map(p=>'<option value="'+esc(p)+'" '+(state.parish===p?'selected':'')+'>'+esc(p)+'</option>').join("")+'</select></div>';
    return '<div class="gia2-simple-welcome"><h3>Hi, I’m Gia.</h3><p>'+ (!parishChosen()?parishPrompt:("You’re looking for support in "+esc(state.parish)+". "+(prompt || (roleIsProvider()?"What does the person need help with?":"How can I help you today?"))))+'</p></div>'+parishPicker+searchForm()+
      '<p class="gia2-simple-privacy">Speak or type in English or Jamaican Patwa. Please avoid sharing personal details.</p>'+
      pill("urgent-menu","Urgent help and crisis numbers","gia2-primary gia2-urgent-home")+'<details class="gia2-simple-more"><summary>Directory and referral tools</summary><div class="gia2-simple-tools">'+pill("refer","Prepare a referral")+pill("documents","Documents")+pill("follow","Next steps")+
      '</div></details>'+privacyPanel();
  }
  function quickConnections(){
    const topics=[...new Set(state.topicIds||[])].sort((a,b)=>NEED_ORDER.indexOf(a)-NEED_ORDER.indexOf(b));
    const seen=new Set(),links=[];
    const question=contextualText(state.originalQuestion||state.question);
    const routes={
      food:["Parish Poor Relief Department – Food and special needs assistance","Poor Relief Programme"],
      housing:/homeless|nowhere|shelter|sleeping/.test(question.toLowerCase())?["Homeless drop-in services","Homeless shelter services","Poor Relief Programme"]:["Parish Poor Relief Department – Rental assistance","Poor Relief Programme"],
      health:/medicine|medication|insulin|prescription|tablets|pills/i.test(question)?["NHF","Parish Poor Relief Department – Medication and hospital fee assistance"]:["Primary Health Care Services"],
      transport:["Parish Poor Relief Department – Medical transport assistance","Poor Relief Programme"],
      income:["Emergency Assistance Grant","PATH","Parish Poor Relief Department – Monthly monetary assistance"],
      disability:["JCPD Assistive Aid Grant"],
      family:["School Feeding Programme","Parish Poor Relief Department – School uniform and book assistance"],
      wellbeing:["Community Mental Health Clinics"],
      jobs:["HEART / NSTA","Labour Market Information System"]
    };
    const candidates=topics.map(id=>({label:TOPICS.find(x=>x.id===id)?.label,results:(routes[id]||[]).map(name=>catalog.find(v=>v.name===name)).filter(Boolean).map(service=>({service}))}));
    for(const group of candidates){
      for(const entry of group.results.slice(0,4)){
        const v=entry.service;if(!serviceInParish(v))continue;
        const local=publishedOffice(v);if(local?.phone||local?.enquiryPhone){const n=publicNumbers(local.phone||local.enquiryPhone)[0];if(n&&!seen.has(n)){seen.add(n);links.push(callCard(local.enquiryPhone&&!local.phone?"Provider enquiry":local.name,n,local.enquirySourceUrl||local.sourceUrl,local.sourceNote||group.label+" · Confirm local intake."));continue;}}
        const c=(v.contacts||[]).filter(currentContact).find(c=>publicNumbers(c.details).length);
        if(!c)continue;
        const n=publicNumbers(c.details)[0],dedup=n.replace(/^1(?=\d{10}$)/,"");
        if(seen.has(dedup))continue;
        seen.add(dedup);
        links.push(callCard(c.agency,n,c.officialUrl||c.sourceUrl,group.label+" · published agency enquiry; ask about the appropriate local service."));
        break;
      }
      if(links.length>=3)break;
    }
    return links.length?'<section class="gia2-local-panel"><h4>Who you can call now</h4>'+links.join("")+'</section>':"";
  }
  function firstSteps(){
    const topics=[...new Set(state.topicIds||[])].sort((a,b)=>NEED_ORDER.indexOf(a)-NEED_ORDER.indexOf(b));
    if(!topics.length)return "";
    const steps={
      legal:"Contact the relevant service promptly, especially if detained or facing a court deadline. Gia provides navigation, not legal advice; confirm eligibility and costs with the provider.",
      food:"If food is needed today, ask Poor Relief or a medical social worker about emergency food support.",
      housing:"If you have nowhere safe to sleep, contact the responsible municipal office about shelter and intake before travelling.",
      health:"If treatment or medication is running out, contact your clinic or the relevant programme promptly.",
      transport:"Ask the clinic or social worker about the nearest service and available transport assistance.",
      income:"Ask the appropriate agency about assessment for financial or emergency assistance.",
      disability:"Ask about accessibility, assistive devices and support for caregivers.",
      family:"Ask about child or family support and current application arrangements.",
      wellbeing:"You can speak to a mental health support service while exploring longer-term assistance.",
      jobs:"Ask about job placement or skills training and current enrolment.",
      safety:"If anyone is in immediate danger, call police 119 if safe to do so."
    };
    return '<section class="gia2-local-panel"><h4>What to do next</h4><ol>'+topics.slice(0,3).map(id=>'<li>'+esc(steps[id])+'</li>').join("")+'</ol>'+(topics.length>1?pill("roadmap","See a plan for all needs"):"")+'</section>';
  }
  function privacyPanel(){
    return '<details class="gia2-expand gia2-privacy-disclosure"><summary>Privacy &amp; preferences</summary><p>For general requests, only broad categories and public service names may be sent for matching. Your words, parish, phone number, role and chat history are not sent by Gia. Private and urgent requests stay on your device. Voice transcription may use your browser’s speech provider.</p><label><input type="checkbox" id="gia2LocalOnly" '+(localOnly?"checked":"")+'> Keep service matching on this device only for this session</label></details>';
  }
  function viewResults(){
    if(parishMismatch){const s=parishMismatch;return say("<strong>"+esc(s.name)+" is not listed as a local facility for "+esc(state.parish)+".</strong><p>"+(s.meta.parish?"Its listed location is "+esc(s.meta.parish)+". ":"")+"It may still accept enquiries or referrals from other parishes. Let’s confirm the appropriate route rather than assume a local office. Tell me what kind of support you need.</p>")+searchForm()+pill("start","Start a new request");}
    if(state.results.length===0&&state.topicIds.includes("jobs")){return say("<strong>I can help you prepare for work.</strong><p>Use the free career preparation tools to create your résumé, application letter or practise an interview. You can also browse local employment and training services.</p>")+careerTools()+options();}
    if(state.results.length===0){
      return say("<strong>I need a little more information to find the right help.</strong><p>Is this about safety, health, food, housing, money, or another need? You can explain in Patwa or English. If you are in immediate danger, use the emergency options below.</p>")+
      '<details class="gia2-expand"><summary>Urgent help and crisis numbers</summary>'+crisisCall("police")+crisisCall("ambulance")+crisisCall("mental")+crisisCall("abuse")+crisisCall("child")+'</details>'+
      searchForm()+privacyPanel()+"<div class=\"gia2-actions\">"+TOPICS.slice(0,5).map(t=>pill("topic:"+t.id,t.label)).join("")+"</div>"+
      "<details class=\"gia2-expand\"><summary>More types of support</summary><div class=\"gia2-actions\">"+TOPICS.slice(5).map(t=>pill("topic:"+t.id,t.label)).join("")+"</div></details>"+options();
    }
    const multi=state.topicIds.length>1;
    const introRole=roleIsProvider()?"Referral possibilities":"Support options";
    const shown=state.results.slice(0,state.page?9:3);
    const narrative=multi?
      "You mentioned "+sayNeeds(state.topicIds)+". These may involve different services, so we can work through them one at a time.":
      (roleIsProvider()?"I found possible referral routes for the need you described.":"I found some possible services to ask about.");
    const chips=multi?
      "<div class=\"gia2-focus\"><p>Which would you like to work on first?</p><div class=\"gia2-actions\">"+
      state.topicIds.map(id=>pill("focus:"+id,TOPICS.find(t=>t.id===id)?.label||id,state.focusTopic===id?"gia2-focus-active":"")).join("")+
      pill("focus:all","All needs",!state.focusTopic?"gia2-focus-active":"")+"</div><div class=\"gia2-plan-row\">"+pill("roadmap","Organise all needs into a plan","gia2-primary")+"</div></div>":"";
    return "<div class=\"gia2-user-bubble\">"+esc(state.originalQuestion||state.question)+"</div>"+
      say("<strong>"+narrative+"</strong><p>These are options to explore, not a determination of eligibility. I’ll help you prepare once you choose one.</p>")+
      needContacts()+quickConnections()+firstSteps()+chips+(state.topicIds.includes("jobs")?careerTools():"")+
      "<div class=\"gia2-parish-results\">"+(parishChosen()?"📍 Showing guidance for "+esc(state.parish)+". Check each service for local offices and contacts.":"📍 Choose a parish above to see relevant local office listings; the options below are national or guide-based.")+"</div>"+
      "<div class=\"gia2-service-list\">"+shown.map(({service:v})=>{
        const status=v.claims.find(c=>c.field==="status");
        const title=status?esc(status.value):v.meta?.verification?.status==="historical"?"Historical listing · confirm current service":v.claims.length?"Directory entry with published evidence":"Directory lead · confirm with provider";
        return "<article class=\"gia2-service\"><div><span class=\"gia2-tag\">"+title+"</span><h4>"+esc(v.name)+"</h4><p>"+esc(short(v.support||"Ask the provider to confirm current intake and arrangements.",180))+"</p></div>"+contactActions(v,1)+"<button type=\"button\" class=\"gia2-choose\" data-service=\""+esc(v.id)+"\">"+(roleIsProvider()?"View referral route":"See how to get help")+" <span>→</span></button></article>";
      }).join("")+"</div>"+
      (state.results.length>3&&!state.page?pill("more","Show more options"):"")+
      "<div class=\"gia2-subtools\">"+pill("ask","Explain a different need")+pill("refer","Prepare a referral")+"</div>"+privacyPanel()+guidesource();
  }
    function careerTools(){return '<article class="gia2-service"><div><span class="gia2-tag">Free career preparation</span><h4>Employment &amp; career support</h4><p>Build a résumé, write an application letter or practise an interview. Your documents are prepared on your device.</p></div><div class="gia2-actions">'+pill("career:builder","Create résumé")+pill("career:cover","Application letter")+pill("career:interview","Interview coach")+'</div></article>';}
  function callCard(label,number,source,detail=""){
    const dial=String(number).replace(/\D/g,"");
    if(!/^(?:110|119|211|(?:1)?(?:876|658|888|800)\d{7})$/.test(dial))return "";
    const display=dial.length===10?dial.replace(/(\d{3})(\d{3})(\d{4})/,"$1-$2-$3"):dial.length===11?dial.replace(/(\d)(\d{3})(\d{3})(\d{4})/,"$1-$2-$3-$4"):dial;
    return '<div class="gia2-call-card" style="display:grid;gap:5px;padding:10px;margin:8px 0;border:1px solid #acc3dc;border-radius:12px;background:#f1f6fc;color:#173657;min-width:0"><strong>'+esc(label)+'</strong><a href="tel:'+esc(dial)+'" style="display:flex;align-items:center;justify-content:center;min-height:44px;padding:8px 10px;background:#194e91;color:white;border-radius:9px;text-decoration:none;font-weight:750">Call '+esc(display)+'</a>'+(detail?'<small>'+esc(detail)+'</small>':"")+(source?linkTo(source,label+" — contact details"):"")+'</div>';
  }
  function contactActions(s,limit=3){
    if(!s)return "";
    const seen=new Set(),cards=[];
    const local=publishedOffice(s);
    if(local?.phone||local?.enquiryPhone){const number=publicNumbers(local.phone||local.enquiryPhone)[0];if(number){seen.add(number);cards.push(callCard(local.enquiryPhone&&!local.phone?"Provider enquiry":local.name,number,local.enquirySourceUrl||local.sourceUrl,local.sourceNote||"Published parish office; confirm before visiting."));}}
    for(const c of (s.contacts||[]).filter(currentContact)){
      for(const number of publicNumbers(c.details)){
        if(seen.has(number)||seen.has("1"+number)||seen.has(number.replace(/^1(?=\d{10}$)/,"")))continue;
        seen.add(number);
        cards.push(callCard(c.agency,number,c.officialUrl||c.sourceUrl,"Published agency enquiry number; confirm intake and availability."));
      }
    }
    if(cards.length)return '<div class="gia2-contact-actions">'+cards.slice(0,limit).join("")+'</div>';
    const email=(s.contacts||[]).filter(currentContact).map(c=>({c,mail:String(c.details).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)})).find(v=>v.mail);
    return email?'<p><a class="gia2-small-link" href="mailto:'+esc(email.mail[0])+'">Email '+esc(email.c.agency)+'</a> '+linkTo(email.c.officialUrl||email.c.sourceUrl,email.c.agency+" — contact details")+'</p>':"";
  }
  function contactFirst(s){
    return contactActions(s,2)||caption("I don’t have a current phone number for this service. You can visit the agency’s website or ask a medical social worker for help.");
  }
  function viewService(){
    const s=state.selected;
    if(!s)return viewHome();
    const docs=composeDocs(s),contact=s.contacts[0];
    const facts=(s.claims||[]).filter(c=>!protectedRoute(s)||!["address","location","parishAccess","applicationLocation"].includes(c.field));
    const isPathway=s.kind==="decision";
    const guidance=state.tone==="cost"?"The guide does not establish every fee or eligibility rule. Please confirm current conditions with the receiving agency.":state.tone==="apply"?"Here are the application steps described in the guide. The agency should confirm the current process.":state.tone==="maps"?"I can help you search for the office, but I cannot confirm which local branch is operating.":null;
    return say("<strong>"+esc(s.name)+"</strong><p>"+(isPathway?
      "The guide suggests these possible providers. We should confirm which agency or programme can meet the person's need.":
      (guidance||(roleIsProvider()?"Here is the relevant guide information and local referral route to verify.":"This may be a helpful place to start. Here is what the guide says and how to make enquiries locally.")))+"</p>")+
      contactFirst(s)+"<div class=\"gia2-detail\">"+
      (facts.length?facts.map(c=>line(c.field.replace(/([A-Z])/g," $1"),c.value)+linkTo(c.sourceUrl,s.name+" — "+c.field+" · checked "+c.reviewedOn)).join(""):
        caption("This directory lead needs independent confirmation. Ask the agency about its services, eligibility, documents, fees and current intake."))+
      (contact?"<details class=\"gia2-expand\"><summary>Contact details from the guide</summary><p>"+esc(contact.details)+"</p></details>":"")+
      (s.meta.officialUrl&&/^https:\/\//.test(s.meta.officialUrl)?"<a class=\"gia2-link\" href=\""+esc(s.meta.officialUrl)+"\" target=\"_blank\" rel=\"noopener noreferrer\">Agency website ↗</a>":"")+
      "</div>"+(protectedRoute(s)?contactRoutes(["crisis"]):"")+parishHelp(s)+"<div class=\"gia2-primary-actions\">"+
      pill("refer",roleIsProvider()?"Prepare referral":"Prepare visit details","gia2-primary")+pill("checklist",roleIsProvider()?"Check documents":"What to bring")+pill("plan",roleIsProvider()?"Copy action plan":"Copy next steps")+(protectedRoute(s)?"":pill("directions","Find location on Maps"))+"</div>"+
      "<details class=\"gia2-barriers\"><summary>Having trouble completing the referral?</summary><div class=\"gia2-actions\">"+BARRIERS.map(b=>pill("barrier:"+b.id,b.label)).join("")+"</div></details>"+
      "<div class=\"gia2-actions\">"+pill("follow","Follow up later")+pill("backResults","Other options")+pill("start","New request")+"</div>"+
      guidesource();
  }
  function guideDocs(s){
    return cleanDocs(s?.bring);
  }
  function workerDocs(){
    return [...new Set(String(state.customDocs||"").split(/\n|;/).map(x=>x.trim()).filter(Boolean))].slice(0,16);
  }
  function viewDocs(){
    const s=state.selected;
    if(!s){
      return say("<strong>"+(roleIsProvider()?"Let’s check the referral paperwork.":"Let’s see what you need to bring.")+"</strong><p>Search the name of a programme or explore how to obtain a common Jamaican document. Choose your parish above for more relevant local guidance.</p>")+
      searchForm()+"<div class=\"gia2-document-directory\"><h4>Document application guidance in the booklet</h4>"+
      (guide?.documents||[]).map(d=>"<p>"+esc(d.document)+"</p>").join("")+"</div>"+caption("Ask the issuing agency for current document requirements, fees and application instructions.")+options();
    }
    const base=guideDocs(s),extras=workerDocs(),docs=composeDocs(s);
    return say("<strong>Here’s the preparation list for "+esc(s.name)+".</strong><p>"+(roleIsProvider()?"Check what the person has available and clarify accepted alternatives with the receiving agency.":"Tick what you already have. Ask the agency what you really need to bring, and whether other identification can be used.")+"</p>")+
      (docs.length?"<div class=\"gia2-checklist\">"+
        (base.length?"<div class=\"gia2-check-head\">From the support guide</div>"+base.map((d,i)=>"<label><input type=\"checkbox\" data-doc=\""+i+"\" "+(state.ready.has(i)?"checked":"")+"><span>"+esc(d)+"</span></label>").join(""):"")+
        (extras.length?"<div class=\"gia2-check-head\">Added by the referring worker</div>"+extras.map((d,i)=>"<label><input type=\"checkbox\" data-doc=\""+(base.length+i)+"\" "+(state.ready.has(base.length+i)?"checked":"")+"><span>"+esc(d)+"</span></label>").join(""):"")+
        "</div>":"<p class=\"gia2-muted\">No individual document list is specified for this option in the guide. Ask the receiving agency.</p>")+
      "<div class=\"gia2-checkline\" id=\"gia2DocProgress\">"+state.ready.size+" of "+docs.length+" marked available</div>"+
      "<div class=\"gia2-primary-actions\">"+pill("refer","Prepare WhatsApp information","gia2-primary")+pill("service","Back to service")+"</div>"+
      "<details class=\"gia2-expand\"><summary>Where can I get missing documents?</summary>"+(guide?.documents||[]).map(d=>"<div class=\"gia2-mini-doc\"><b>"+esc(d.document)+"</b><p>"+"Ask the issuing agency about current arrangements."+"</p></div>").join("")+"</details>";
  }

  function referralText(){
    const s=state.selected;
    const name=state.destination.trim()||(s?.agency||"Receiving service to confirm");
    const office=publishedOffice(s);const map=office?.accessOnly&&!state.mapsProvided?"":mapsUrl(name,state.parish,state.mapsProvided);
    const officialOffice=office?[office.name,office.phone||office.enquiryPhone,office.sourceNote].filter(Boolean).join(" · "):"", officialLink=office?.sourceUrl||"";
    const base=guideDocs(s),extra=workerDocs();
    const list=(arr,offset)=>arr.map((d,i)=>(state.ready.has(offset+i)?"☑ ":"☐ ")+d);
    const locationLine=protectedRoute(s)?"Use a confidential intake channel. Location withheld.":office?.accessOnly&&!state.mapsProvided?"Telephone enquiry only; confirm receiving location before travel.":(state.mapsProvided.trim()&&validMapsLink(state.mapsProvided)?
      "Google Maps link supplied by worker (check destination): ":
      "Google Maps search (confirm exact destination): ")+map;
    if(state.recipientMode==="agency"){
      return [
        "SOCIAL SUPPORT SERVICE ENQUIRY",
        "Good day. I am seeking general referral information about "+(s?.kind==="custom"?name:(s?.name||"your service"))+".",
        "",
        "Proposed destination: "+name,
        "Parish: "+(state.parish==="Not selected"?"To be confirmed":state.parish),
        locationLine,
        officialOffice,

        "",
        "Could you please confirm:",
        "• Whether this is the appropriate service and office",
        "• The current referral/application process and documents required",
        "• Office hours, appointment arrangements, accessibility and any fees",
        base.length?"The support guide lists: "+base.join("; ")+". Please confirm these requirements.":"",
        "",
        "No client-identifying or clinical information is included in this initial enquiry.",
        "Thank you."
      ].filter(Boolean).join("\n");
    }
    return [
      "YOUR SOCIAL SUPPORT VISIT INFORMATION",
      "Hello. Here is the information to help you prepare.",
      "",
      "Service: "+(s?.kind==="custom"?name:(s?.name||"Service to confirm")),
      "Office or destination: "+name,
      "Parish: "+(state.parish==="Not selected"?"Please confirm":state.parish),
      locationLine,
      officialOffice,

      "",
      "DOCUMENT CHECKLIST",
      ...(base.length?["Listed in the support guide (confirm current requirements):",...list(base,0)]:[]),
      ...(extra.length?["Additional documents entered by the referring worker:",...list(extra,base.length)]:[]),
      ...(!base.length&&!extra.length?["Contact the receiving office to confirm the documents required."]:[]),
      "",
      "Before travelling, please confirm the correct office, opening hours, eligibility, appointment arrangements and any costs.",
      s?.meta?.officialUrl ? "Agency website: "+s.meta.officialUrl : "",
      "MOHW Social Support guide: " + (window.MOHW_CONFIG?.canonicalUrl || new URL("./", window.location.href).href),
      "",
      "Information for preparation only; no appointment, eligibility or benefit has been confirmed."
    ].filter(v=>v!=="").join("\n");
  }
  function actionPlanText(){
    const s=state.selected;
    if(!s)return "Choose a service before preparing next steps.";
    const base=guideDocs(s),extra=workerDocs();
    if(!roleIsProvider()){
      return [
        "MY SOCIAL SUPPORT NEXT STEPS",
        "Parish: "+(parishChosen()?state.parish:"Please choose a parish"),
        "Programme or agency to ask about: "+s.name,
        "Possible help: "+(s.support||"Ask the receiving agency about its services"),
        "Where to start: "+(s.where||"Ask for the correct local office"),
        "What the guide says to bring: "+(base.length?base.join("; "):"Ask the agency"),
        "Other documents noted: "+(extra.length?extra.join("; "):"None"),
        "Before going: Confirm the correct office, documents, opening hours, any costs and whether you need an appointment.",
        "I can ask for help from a trusted person or healthcare worker if needed.",
        "The agency decides eligibility and availability. This is a guide, not an approval."
      ].join("\n\n");
    }
    return [
      "SOCIAL SUPPORT ACTION PLAN — DRAFT",
      "Needs discussed: "+sayNeeds(state.topicIds),
      "Parish: "+(parishChosen()?state.parish:"To establish"),
      "Programme/service to confirm: "+s.name,
      "Relevant agency: "+(s.agency||"Confirm with programme"),
      "Possible assistance described: "+(s.support||"See responsible agency"),
      "Guide application process: "+(s.process||"Confirm process with agency"),
      "Guide-listed documents: "+(base.length?base.join("; "):"Not specified"),
      "Worker-entered additional documents: "+(extra.length?extra.join("; "):"None"),
      "Next step: Confirm suitability, parish catchment, accessible location, documentation, service capacity and consent.",
      "Document actual contact, referral and outcome in the approved system.",
      "Source: Social Protection Hub directory. Confirm arrangements with the receiving agency."
    ].join("\n\n");
  }
  function viewRefer(){
    const s=state.selected;
    if(protectedRoute(s))return say("<strong>Confidential intake</strong><p>Contact the public referral agency from a safe device to discuss access privately.</p>")+linkTo(s?.meta?.officialUrl,"Public agency information")+pill("start","New request");
    if(!s){
      return say("<strong>Who are we connecting the person with?</strong><p>Search a programme, or choose any destination—including a hospital, clinic, police station, PATH office, NHT or NHF service point.</p>")+
      searchForm()+"<div class=\"gia2-actions\">"+pill("custom","Any other destination","gia2-primary")+
      pill("topic:income","PATH / income")+pill("topic:health","NHF / health")+pill("topic:family","Child and family support")+"</div>"+options();
    }
    const base=guideDocs(s),extras=workerDocs(),docs=[...base,...extras];
    const displayName=s.kind==="custom"?(state.destination||"your destination"):s.name;
    return say("<strong>"+(roleIsProvider()?"Let’s prepare a clear referral.":"Let’s prepare your visit information.")+"</strong><p>"+(roleIsProvider()?"Choose who will receive the message, confirm the parish office and review the details before sharing.":"I’ll help you find the right office and prepare a message with directions and documents.")+"</p>")+
      "<div class=\"gia2-form\">"+
      "<label for=\"gia2To\">Recipient’s WhatsApp number</label><input id=\"gia2To\" type=\"tel\" inputmode=\"tel\" autocomplete=\"off\" placeholder=\"876 555 1234\" value=\""+esc(state.phone)+"\">"+
      "<label for=\"gia2Parish\">Destination parish (required)</label><select id=\"gia2Parish\">"+PARISHES.map(p=>"<option "+(p===state.parish?"selected":"")+">"+esc(p)+"</option>").join("")+"</select>"+
      "<label for=\"gia2Destination\">Exact office, clinic or destination</label><input id=\"gia2Destination\" maxlength=\"160\" placeholder=\"e.g. Lucea PATH Office, Hanover\" value=\""+esc(state.destination||"")+"\">"+
      "<details class=\"gia2-expand gia2-optional\"><summary>Location link and document options <span>optional</span></summary>"+
      "<label for=\"gia2Map\">Paste a confirmed Google Maps pin (if you have one)</label><input id=\"gia2Map\" type=\"url\" maxlength=\"650\" placeholder=\"https://maps.app.goo.gl/...\" value=\""+esc(state.mapsProvided)+"\">"+
      "<p class=\"gia2-muted\">Otherwise GIA includes a Google Maps search. It is not a verified office address.</p>"+
      "<label for=\"gia2RecipientMode\">Who will receive this message?</label><select id=\"gia2RecipientMode\"><option value=\"client\" "+(state.recipientMode==="client"?"selected":"")+">Person or caregiver — visit instructions</option><option value=\"agency\" "+(state.recipientMode==="agency"?"selected":"")+">Receiving agency — general enquiry</option></select>"+
      "<label for=\"gia2CustomDocs\">Additional documents confirmed by the agency (one per line)</label><textarea id=\"gia2CustomDocs\" rows=\"2\" maxlength=\"1200\" placeholder=\"e.g. Referral letter\">"+esc(state.customDocs)+"</textarea>"+
      pill("refreshDocs","Update checklist")+
      "</details>"+
      (docs.length?
        "<details class=\"gia2-expand gia2-optional\"><summary>Document checklist <span>"+state.ready.size+" of "+docs.length+" available</span></summary><div class=\"gia2-compact-checks\">"+
        (base.length?"<div class=\"gia2-check-head\">Listed in the support guide</div>"+base.map((d,i)=>"<label><input type=\"checkbox\" data-doc=\""+i+"\" "+(state.ready.has(i)?"checked":"")+"> "+esc(d)+"</label>").join(""):"")+
        (extras.length?"<div class=\"gia2-check-head\">Added by referring worker</div>"+extras.map((d,i)=>"<label><input type=\"checkbox\" data-doc=\""+(base.length+i)+"\" "+(state.ready.has(base.length+i)?"checked":"")+"> "+esc(d)+"</label>").join(""):"")+
        "</div></details>"
        :"<p class=\"gia2-muted\">No programme-specific checklist is available here; ask the receiving agency before travel.</p>")+
      "<details class=\"gia2-expand gia2-parish-referral\"><summary>Local office guidance for "+esc(state.parish==="Not selected"?"your parish":state.parish)+"</summary>"+parishHelp(s)+"</details>"+
      "<label class=\"gia2-consent\"><input id=\"gia2Consent\" type=\"checkbox\" "+(state.consent?"checked":"")+"><span>The recipient agrees to receive this information on WhatsApp, and I have reviewed it for confidential details.</span></label>"+
      "<details class=\"gia2-expand\"><summary>Read the WhatsApp message before sharing</summary><pre id=\"gia2Preview\">"+esc(referralText())+"</pre></details>"+
      "<p class=\"gia2-error\" id=\"gia2Validation\" role=\"status\"></p>"+
      "<div class=\"gia2-primary-actions\">"+pill("openWhatsApp","Open WhatsApp to review","gia2-primary")+pill("copyReferral","Copy message")+pill("map","Check destination on Maps")+"</div>"+
      "<p class=\"gia2-muted\">The message opens inside WhatsApp for you to review and send. GIA does not send it automatically.</p>"+
      "</div><div class=\"gia2-actions\">"+pill("checklist","View full document guidance")+(s.kind==="custom"?"":pill("service","Back to service"))+pill("start","New request")+"</div>";
  }
  function followText(){
    const selected=state.selected?.name||"Service to confirm";
    if(!roleIsProvider()){
      return [
        "MY SUPPORT FOLLOW-UP NOTES",
        "Parish: "+(parishChosen()?state.parish:"Not chosen"),
        "Service: "+selected,
        "What happened: "+(state.outcome||"To confirm"),
        "My next step: "+(state.next||"Decide whom to contact"),
        "Date to check again: "+(state.followDate||"Choose a date"),
        "Keep these notes somewhere safe. GIA does not save cases or set reminders."
      ].join("\n");
    }
    return [
      "SOCIAL SUPPORT FOLLOW-UP NOTE (DRAFT)",
      "Parish: "+(parishChosen()?state.parish:"Not yet selected"),
      "Service: "+selected,
      "Non-identifying reference: "+(state.sessionRef||"Not entered"),
      "Outcome: "+(state.outcome||"To confirm"),
      "Next step and responsible role: "+(state.next||"To be agreed"),
      "Follow-up date: "+(state.followDate||"To be agreed"),
      "Transfer relevant details to the approved record. GIA does not store case records or set reminders."
    ].join("\n");
  }
  function followAdvice(outcome){
    return ({
      "Received assistance":"Confirm the service was useful and record the outcome in your approved system. Further referral may not be necessary.",
      "Appointment arranged":"Confirm the appointment details and whether the person needs help with transport or documents.",
      "Awaiting response":"Check with the receiving agency, note the person contacted and agree when to follow up again.",
      "Could not access service":"Ask whether documents, transport, eligibility, costs or availability prevented access; consider an alternative option.",
      "Declined assistance":"Respect the person's choice. Explain available options without pressure and document appropriately.",
      "Needs changed":"Reassess the current priorities, including any urgent health or safety issues, before redirecting."
    })[outcome]||"Record what happened, the responsible role and the next contact date.";
  }
  function viewFollow(){
    return say("<strong>"+(roleIsProvider()?"Let’s complete the follow-up.":"Let’s see what happened next.")+"</strong><p>"+(roleIsProvider()?"Choose the outcome and a responsible next step. Copy the note into your approved system.":"What happened when you contacted the agency? I can help you write down what to do next.")+"</p>")+
      "<div class=\"gia2-form\">"+
      (roleIsProvider()?"<label for=\"gia2CaseRef\">Reference without identifying details (optional)</label><input id=\"gia2CaseRef\" maxlength=\"50\" placeholder=\"e.g. Referral 014\" value=\""+esc(state.sessionRef)+"\">":"")+
      "<label for=\"gia2Outcome\">What happened?</label><select id=\"gia2Outcome\"><option value=\"\">Choose an outcome</option>"+["Received assistance","Appointment arranged","Awaiting response","Could not access service","Declined assistance","Needs changed"].map(v=>"<option "+(state.outcome===v?"selected":"")+">"+v+"</option>").join("")+"</select>"+
      "<div class=\"gia2-next-tip\" id=\"gia2FollowAdvice\">"+esc(followAdvice(state.outcome))+"</div>"+
      "<label for=\"gia2Next\">"+(roleIsProvider()?"Next step and responsible person/role":"What will you do next?")+"</label><textarea id=\"gia2Next\" maxlength=\"700\" rows=\"3\" placeholder=\"e.g. Referring worker to confirm appointment\">"+esc(state.next)+"</textarea>"+
      "<label for=\"gia2Date\">Date to check again</label><input id=\"gia2Date\" type=\"date\" value=\""+esc(state.followDate)+"\">"+
      "<details class=\"gia2-expand\"><summary>Preview your follow-up note</summary><pre id=\"gia2FollowPreview\">"+esc(followText())+"</pre></details>"+
      "<div class=\"gia2-primary-actions\">"+pill("copyFollow","Copy follow-up note","gia2-primary")+pill("printFollow","Print note")+"</div>"+
      "<p class=\"gia2-muted\">"+(roleIsProvider()?"GIA does not create a case record or reminder. Use your approved record and follow-up system.":"GIA does not save these notes or set a reminder. Keep a copy somewhere safe.")+"</p></div>"+
      "<div class=\"gia2-actions\">"+pill("service","Back to service")+pill("start","New request")+"</div>";
  }
  const CRISIS_CONTACTS={
    police:{label:"Police emergency",number:"119",source:"https://jcf.gov.jm/contact/"},
    ambulance:{label:"Ambulance / fire emergency",number:"110",source:"https://www.jcf.gov.jm/"},
    child:{label:"CPFSA · Child abuse reporting",number:"211",source:"https://jis.gov.jm/ministry-encourages-parents-and-guardians-to-ensure-the-safety-of-children/"},
    mental:{label:"Mental Health and Suicide Prevention Helpline · 24 hours",number:"888-639-5433",source:"https://ncdip.moh.gov.jm/non-communicable-disease/depression/"},
    abuse:{label:"National domestic violence helpline · 24 hours",number:"876-553-0372",source:"https://mcges.gov.jm/index.php/gender/item/1210-third-government-shelter-for-women-completed"}
  };
  function crisisCall(id,detail=""){const c=CRISIS_CONTACTS[id];return c?callCard(c.label,c.number,c.source,detail):""}
  function contactRoutes(kinds){
    return (guide?.emergencyRoutes||[]).filter(r=>kinds.includes(r.kind)&&currentContact(r)).map(r=>callCard(r.label,r.number,r.sourceUrl)).join("");
  }
  function needContacts(){
    const ids=state.topicIds||[];
    if(ids.includes("legal")){const seen=new Set();const routes=legalRouteNames(contextualText(state.originalQuestion||state.question));const cards=[];for(const name of routes){const service=catalog.find(v=>v.name===name);if(!service)continue;const office=publishedOffice(service);if(office?.phone||office?.enquiryPhone){const n=publicNumbers(office.phone||office.enquiryPhone)[0];if(n&&!seen.has(n)){seen.add(n);cards.push(callCard(office.enquiryPhone&&!office.phone?"Provider enquiry":office.name,n,office.enquirySourceUrl||office.sourceUrl,office.sourceNote||"Published parish office; confirm current arrangements."));if(cards.length>=3)break;continue;}}const c=service.contacts.filter(currentContact).find(c=>publicNumbers(c.details).some(n=>!seen.has(n)));if(!c)continue;const n=publicNumbers(c.details).find(n=>!seen.has(n));seen.add(n);cards.push(callCard(c.agency,n,c.officialUrl||c.sourceUrl,"Published contact; confirm current intake, eligibility and fees."));if(cards.length>=3)break;}if(cards.length)return '<section class="gia2-local-panel"><h4>Legal help — who to call now</h4>'+cards.join("")+'<p>Gia is a service navigator, not an attorney. Free advice does not guarantee free representation.</p></section>';}
    if(ids.includes("wellbeing")&&/\b(?:depress|hopeless|mental health|anxiet|counsel|panic|feel down|emotional support)\b/i.test(withPatwa(state.originalQuestion||state.question)))return crisisCall("mental","For confidential emotional support. If immediate danger, call 110 or go to an emergency department.");
    return "";
  }
  function viewAbuse(){
    const emergency=crisisCall("police","Call if there is immediate danger and it is safe to do so.");
    const hotline=crisisCall("abuse","Ask for confidential support, safety planning or shelter referral.");
    const support='<p><a href="https://jcf.gov.jm/domestic-violence-intervention-centers/" target="_blank" rel="noopener noreferrer">Domestic Violence Intervention Centres</a> · <a href="https://moj.gov.jm/victim-services-division" target="_blank" rel="noopener noreferrer">Victim Services</a></p>';
    const child=state.safetyChild?'<p>If a child may be at risk, contact the child protection authorities and follow safeguarding procedures.</p>':"";
    const medical=state.safetyMedical?'<p><strong>Seek urgent medical care</strong>, even if there are no visible injuries. Strangulation, head injuries and sexual assault can need time-sensitive care.</p>':'<p>If you are injured, seek medical attention as soon as it is safe.</p>';
    const intro=roleIsProvider()?'<strong>This disclosure needs a safety-first response.</strong><p>Listen without judgement, assess immediate danger privately, follow your safeguarding procedures and offer confidential referral options. Do not confront the person causing harm.</p>':'<strong>I’m sorry this happened. You deserve to be safe.</strong><p>No one has the right to hurt you. Are you somewhere safe right now?</p>';
    const next=state.safetyStep==="unsafe"?'<p><strong>Your immediate safety comes first.</strong> If you can safely move away from the person hurting you, go to a safe place or trusted person. If you are in immediate danger, call 119 if it is safe to do so. Do not confront them.</p>':state.safetyStep==="safe"?'<p><strong>I’m glad you have some safety right now.</strong> You can speak privately with a domestic violence support service about safety planning, counselling and possible shelter referrals. You do not have to decide everything today.</p>':state.safetyStep==="unsure"?'<p>If you are unsure whether it is safe, avoid confronting the person hurting you. Use a trusted person’s device or seek help privately if you can.</p>':'<p>If you are in immediate danger, call 119 if it is safe to do so. If you can safely move away, seek help from someone you trust.</p>';
    return say(intro)+
      '<div class="gia2-urgent">'+emergency+hotline+(state.safetyChild?crisisCall("child"):"")+(state.safetyMedical?crisisCall("ambulance"):"")+'</div>'+say(next+medical+child)+support+
      '<p class="gia2-muted">Use a safe device if someone may monitor your phone. Gia cannot call or notify anyone for you. Closing Gia clears this request from the chat, but does not erase device or browser activity.</p>'+
      '<div class="gia2-actions">'+pill("safety:unsafe","I am not safe")+pill("safety:safe","I am safe for now")+pill("safety:unsure","I am not sure")+pill("safety:exit","Close privately")+'</div>';
  }
  function viewUrgent(){
    if(state.safetyKind==="abuse")return viewAbuse();
    const type=state.safetyKind;
    if(type==="policeMisconduct"){const service=catalog.find(s=>s.name==="INDECOM – security force misconduct complaints");return say("<strong>I’m sorry this happened. Your safety comes first.</strong><p>Move somewhere safe if possible. If you are injured, seek urgent medical care. If you are in immediate danger, contact emergency services if safe. INDECOM independently receives complaints about security force conduct; contact them when it is safe.</p>")+crisisCall("ambulance","Serious injury")+crisisCall("police","Immediate danger, if safe to call")+contactFirst(service)+pill("start","Back to Gia")+pill("safety:exit","Close privately");}
    if(type==="directory")return say("<strong>Who to call in Jamaica</strong><p>If there is immediate danger, do not wait for a directory search.</p>")+crisisCall("police")+crisisCall("ambulance")+crisisCall("mental")+crisisCall("abuse")+crisisCall("child")+pill("start","Back to Gia")+pill("safety:exit","Close privately");
    const provider=roleIsProvider();
    const intro=type==="mental"?"I’m glad you told me. You deserve support right now.":type==="medical"?"This may be a medical emergency.":type==="child"?"A child’s safety comes first.":"Your immediate safety comes first.";
    const detail=type==="mental"?"If you may act on thoughts of suicide, have already hurt yourself or taken something dangerous, call 110 or go to the nearest emergency department now. If possible, stay with someone you trust.":type==="medical"?"Call an ambulance now if the person is seriously ill, injured or struggling to breathe.":type==="child"?"If the child is in immediate danger, call police. You can also report abuse or neglect to CPFSA.":"If you or someone else is in immediate danger, call police now if it is safe to do so.";
    const calls=type==="mental"?crisisCall("ambulance","Immediate danger, injury or overdose")+crisisCall("mental","Speak with a trained support service"):type==="medical"?crisisCall("ambulance"):type==="child"?crisisCall("police","Immediate danger")+crisisCall("child"):crisisCall("police")+crisisCall("ambulance","If anyone is injured");
    return say("<strong>"+intro+"</strong><p>"+(provider?"Follow your facility’s emergency and safeguarding procedures. ":"")+detail+" Do not delay for a directory search.</p>")+
      '<div class="gia2-urgent">'+calls+'</div>'+
      (type==="mental"?'<p>Are you safe right now? If you can, ask someone you trust to stay with you while you contact support.</p>':"")+
      '<p class="gia2-muted">Gia cannot place calls or dispatch help. Use a safe device where appropriate.</p>'+
      '<div class="gia2-actions">'+pill("start","Back to GIA")+pill("safety:exit","Close privately")+'</div>';
  }
  function render(){
    const content=$("#gia2Content");
    if(!content)return;
    const context=$("#gia2ContextMount");if(context)context.innerHTML=["home","urgent"].includes(state.view)?"":contextBar();
    const names={home:"Here to help",results:"Suggested support",service:"Service details",documents:"Document guidance",refer:"Prepare a referral",follow:"Follow-up",urgent:"Urgent support",barrier:"Solve a referral problem",roadmap:"Plan next steps"};
    $("#gia2Step").textContent=names[state.view]||"Here to help";
    content.innerHTML=state.view==="home"?viewHome():state.view==="results"?viewResults():state.view==="service"?viewService():
      state.view==="documents"?viewDocs():state.view==="refer"?viewRefer():state.view==="follow"?viewFollow():state.view==="urgent"?viewUrgent():state.view==="barrier"?viewBarrier():state.view==="roadmap"?viewRoadmap():viewHome();
    if(["results","service","barrier","roadmap","urgent"].includes(state.view)||(state.view==="documents"&&state.selected)){
      if(!content.querySelector?.("#gia2SearchForm"))content.insertAdjacentHTML("beforeend","<div class=\"gia2-chat-follow\"><label for=\"gia2Question\">Another question? Just ask.</label><form id=\"gia2SearchForm\" class=\"gia2-inputbar\"><input id=\"gia2Question\" name=\"question\" autocomplete=\"off\" maxlength=\"320\" placeholder=\"e.g. What documents do I bring?\" value=\"\">"+voiceButton()+"<button type=\"submit\" class=\"gia2-send\" aria-label=\"Ask GIA\">➜</button></form></div>");
    }
    window.MOHWSources?.consolidate(content);
    if(spokenMode!==null||voicePrompt)updateVoiceControls();
    content.classList.toggle("gia-conversation-mode",state.view==="home");content.scrollTop=0;
  }
  function open(view="home"){
    if(!guide){alert("The service directory is unavailable. For immediate danger call police 119; for ambulance call 110; mental health support 888-639-5433; domestic violence support 876-553-0372; child abuse reporting 211. Please refresh the page for other services.");return;}
    if(view!=="home"&&view!=="urgent"&&!parishChosen()){pendingParishView=view;view="home";}
    state.view=view;
    const dialog=$("#gia2Dialog");
    if(!dialog.open){window.MOHWAudio?.stop();document.querySelectorAll("video,audio").forEach(media=>media.pause());dialog.showModal();}
    $("#gia2Launcher").setAttribute("aria-expanded","true");
    document.body.classList.add("gia2-open");
    render();
    $("#gia2Close")?.focus();
  }
  function show(view){stopDictation();stopSpoken();if(view!=="home"&&view!=="urgent"&&!parishChosen()&&$("#gia2Dialog")?.open){pendingParishView=view;view="home";}state.view=view;render();if(spokenMode===true){lastSpoken="";speakReply();}}
  function chooseService(id){
    aiEpoch++;
    const s=catalog.find(c=>c.id===id);
    if(!s||!serviceInParish(s))return;
    state.selected=s;state.ready=new Set();state.destination=s.kind==="decision"?"":(s.agency||s.name);state.mapsProvided="";state.consent=false;state.tone="";state.localOfficeUsed="";
    show("service");
  }
  // Automatic ranking shares only fixed broad categories and public directory names; never generated prose or original chat.
  async function rankWithUniversalGia(){
    if(localOnly || state.view!=="results" || !$("#gia2Dialog")?.open || !state.topicIds.length || state.results.length<3)return;
    // Sensitive and high-stakes requests must never use this cloud pathway.
    const safeTopics=new Set(["food","housing","income","jobs"]);
    if(state.topicIds.some(id=>!safeTopics.has(id)))return;
    const original=state.originalQuestion||state.question;
    if(/\b(?:child|children|pickney|baby|pregnan\w*|health|clinic|hospital|medical|medication|hiv|aids|disabil\w*|mental|abuse|violence|police|legal|court|arrest\w*|suicid\w*|kill|rape|threat\w*|assault\w*|unsafe|address|trn|passport|diagnos\w*)\b/i.test(original)||/\d{3,}|@|https?:/i.test(original))return;
    if(state.topicIds.length===1 && state.results[2].score<state.results[0].score*0.85)return;
    const epoch=aiEpoch, candidates=state.results.slice(0,6), topics=state.topicIds.slice(), parish=state.parish;
    const eligible=candidates.slice(1).filter(v=>v.score>=candidates[0].score*0.85);
    if(eligible.length<2)return;
    const message="Rank these public Jamaican service options for these broad needs: "+topics.join(", ")+
      ". Reply with a JSON array of the supplied integer positions only. "+
      candidates.map(({service},i)=>i+". "+service.name).join("; ");
    try{
      const response=await fetch("https://universal-gia-staging.glenroygriffiths876.workers.dev/v1/social-protection",
        {method:"POST",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json"},
         body:JSON.stringify({message,history:[]}),signal:AbortSignal.timeout(8000)});
      if(!response.ok)return;
      const body=await response.json(), order=JSON.parse(body.reply);
      if(!Array.isArray(order)||order.length!==candidates.length||new Set(order).size!==order.length||
        !order.every(i=>Number.isInteger(i)&&i>=0&&i<candidates.length))return;
      if(epoch!==aiEpoch || localOnly || parish!==state.parish || state.view!=="results" || !$("#gia2Dialog")?.open || candidates.some((v,i)=>state.results[i]!==v))return;
      // Keep the highest-confidence local route first and allow sorting only among close alternatives.
      const sorted=order.map(i=>candidates[i]).filter(v=>eligible.includes(v));
      if(sorted.length<2 || sorted.every((v,i)=>v===eligible[i]) || spokenMode===true)return;
      if($("#gia2Question")?.value || $("#gia2Content")?.scrollTop>20 || $("#gia2Content")?.contains(document.activeElement))return;
      state.results=state.results.map(v=>eligible.includes(v)?sorted.shift():v);
      render();
    }catch{/* Local results remain available if the worker is offline or returns prose. */}
  }
  // Safety disclosures are recognised locally before directory matching or cloud ranking.
  function abuseDisclosure(question){
    const q=normal(question);
    const person="(?:my |her |his |their |mi )?(?:husband|wife|partner|boyfriend|girlfriend|ex(?: partner| husband| wife)?|spouse|man|woman|father|mother|stepfather|stepmother|dad|mum|mom|parent|uncle|aunt|brother|sister|caregiver|relative|baby father|baby mother|babydaddy|babymama|bwoyfriend|boy fren|gyal fren|man friend)";
    const harm="(?:hit|hits|hitting|beat|beats|beating|beaten|slap|slaps|slapped|slapping|punch|punches|punched|punching|kick|kicks|kicked|kicking|choke|chokes|choked|choking|strangle|strangles|strangled|strangling|attack|attacks|attacked|attacking|hurt|hurts|hurting|abus(?:e|es|ed|ing)|assault(?:s|ed|ing)?|box|box(?:es|ed|ing)|lick|licks|licked|licking|threaten(?:s|ed|ing)?|rape(?:s|d)?|raping|force(?:s|d)?|forcing)";
    const target="(?:me|mi|her|him|us|them|the child|my child|my children|our children)";
    return new RegExp("\\b"+person+"\\b.{0,65}\\b"+harm+"\\b.{0,35}\\b"+target+"\\b","i").test(q)
      || /\b(?:he|she|dem|him|har|im)\b.{0,35}\b(?:hit|hits|hitting|beat|beats|beating|slap|slapped|punch|punched|kick|kicked|choke|choked|strangle|strangled|attack|attacked|hurt|hurts|abuse|abused|rape|raped|box|boxed|lick|licked)\b.{0,25}\b(?:me|mi|her|him|us|them)\b/i.test(q)
      || /\b(?:domestic violence|intimate partner violence|gender based violence|sexual assault|sexual abuse|child abuse|elder abuse|abusive relationship|abusive partner|being abused|being beaten|being hit|was assaulted|was raped|got raped|forced me to have sex|forced to have sex|forced me into sex|sex without my consent|touch(?:ed|es|ing) me inappropriately|afraid of my partner|scared of my husband|scared to go home|not safe at home|unsafe at home|controls all my money|won t let me leave|won t let me go out|threatened to hurt me|threatens to hurt me|put his hands on me|put her hands on me|laid hands on me|lick mi|box mi|beat mi)\b/i.test(q)
      || /\b(?:my child|my daughter|my son|the child|my mother|my father|my sister|my brother|my friend)\b.{0,50}\b(?:was|is being|has been|gets|got)\b.{0,25}\b(?:hit|beaten|slapped|punched|kicked|abused|assaulted|raped|molested|threatened)\b/i.test(q);
  }
  function safetyStart(question){
    const q=normal(question);
    const child=/\b(?:child abuse|my child|my children|my daughter|my son|the child|a child)\b/.test(q);
    const medical=/\b(?:chok(?:e|ed|ing)|strangl(?:e|ed|ing)|head injury|hit my head|hit me in the head|rape|raped|sexual assault|forced me to have sex|forced to have sex)\b/.test(q);
    aiEpoch++;
    Object.assign(state,{question:"",originalQuestion:"",selected:null,results:[],topicIds:[],destination:"",phone:"",customDocs:"",documentNotes:"",mapsProvided:"",localOfficeUsed:"",ready:new Set(),consent:false,safetyKind:"abuse",safetyChild:child,safetyMedical:medical,safetyStep:"initial"});
    message("");
    show("urgent");
  }
  function urgent(question){
    const text=question.replace(/(?:not|no longer) (?:suicidal|in immediate danger|being attacked)\b/ig,"");
    return DANGER.test(text)||/can(?:not|'t) breathe|choking|bleeding (?:badly|heavily)|won.t wake up|collapsed and|house is on fire|threaten(?:s|ing|ed) to (?:kill|shoot|stab)|(?:hitting|beating|attacking) (?:me|her|him|us|a child) (?:now|right now)|holding (?:a |me at )?(?:knife|gun)(?:point)?|locked (?:me|her|us) (?:in|inside)|trying to kill|took (?:all|a bottle of) (?:my |the )?(?:pills|tablets)/i.test(text);
  }
  function routeSafety(question){
    const safetyText=contextualText(question);
    if(/\b(?:police|officer|soldier)\b.{0,30}\b(?:lick|box|beat|hit|kick|shoot|attack)\w*\s+(?:mi|me|us)\b/i.test(question)){
      aiEpoch++;Object.assign(state,{question:"",originalQuestion:"",selected:null,results:[],topicIds:[],destination:"",phone:"",customDocs:"",documentNotes:"",mapsProvided:"",localOfficeUsed:"",ready:new Set(),consent:false,safetyKind:"policeMisconduct",safetyChild:false,safetyMedical:false,safetyStep:"initial"});message("");show("urgent");return true;
    }
    if(/\b(?:mi man|mi husband|mi boyfriend|mi partner|my husband|my boyfriend|my partner|my wife|mi wife)\b.{0,35}\b(?:threaten\w*|a threaten|a go kill|a guh kill)\b/i.test(safetyText)||abuseDisclosure(safetyText)||/\b(?:afraid to go back|scared of (?:him|her)|he won.t let me out|she won.t let me out|he takes all my money|she takes all my money|he put a knife to my|someone touched me without consent|he keeps hitting me|she keeps hitting me)\b/i.test(question)){safetyStart(safetyText);return true;}
    if(urgent(safetyText)||/\b(?:i want to end it all|i can.t go on|everyone would be better without me|i don.t want to wake up|i want to sleep and never wake up|i can.t take life anymore|mi waan dead|mi tired a life|i wish i were dead|i wish i was dead|i want to disappear forever|no reason to live|better off dead|overdosed|took too many pills|severe chest pain|stroke symptoms|can.t move one side|child is being neglected)\b/i.test(safetyText)){
      const q=normal(safetyText);
      const type=/\b(?:child|pickney|pikni)\b.{0,40}\b(?:abuse|neglect|danger|harmed)\b/.test(q)?"child":/\b(?:suicid\w*|self harm|kill myself|hurt myself|want to die|want to end it all|everyone would be better without me|don t want to wake up|want to sleep and never wake up|can t take life anymore|mi waan dead|mi tired a life|wish i (?:were|was) dead|no reason to live|better off dead|can t go on|want to disappear forever|end (?:my|his|her) life|want to live|hurting myself)\b/.test(q)?"mental":/\b(?:breath\w*|unconscious|bleed\w*|chok\w*|overdos\w*|pills|tablets|collapsed|chest pain|stroke|wake up|medical emergency)\b/.test(q)?"medical":"danger";
      aiEpoch++;Object.assign(state,{question:"",originalQuestion:"",selected:null,results:[],topicIds:[],destination:"",phone:"",customDocs:"",documentNotes:"",mapsProvided:"",localOfficeUsed:"",ready:new Set(),consent:false,safetyKind:type,safetyChild:false,safetyMedical:false,safetyStep:"initial"});message("");show("urgent");return true;
    }
    return false;
  }
  function handleAsk(raw){
    const question=String(raw||"").trim();
    if(!question)return;
    parishMismatch=null;
    aiEpoch++;
    const lower=normal(question);
    if(routeSafety(question))return;
    if(state.view==="urgent"&&state.safetyKind==="abuse"){
      if(/^(?:yes|yes i am|i am safe|i m safe|safe|safe for now|mi safe|mi alright|i am safe for now)$/.test(lower)){state.safetyStep="safe";show("urgent");return;}
      if(/^(?:no|not safe|i am not safe|i m not safe|mi nuh safe|mi not safe|no i am not)$/.test(lower)){state.safetyStep="unsafe";show("urgent");return;}
      if(/^(?:unsure|not sure|i am not sure|mi nuh know|i don t know)$/.test(lower)){state.safetyStep="unsure";show("urgent");return;}
    }
    if(/\b(?:medicaid|snap benefits|section 8|universal credit|food stamps|canada child benefit)\b/i.test(question)){
      state.selected=null;state.results=[];state.topicIds=[];state.question="";show("results");
      message("Gia covers Jamaica. Tell me the need and your Jamaican parish so I can look for a local starting point.");return;
    }
    if(/^(?:(?:hi|hello|hey)(?: gia)?|good morning(?: gia)?|good afternoon(?: gia)?|good evening(?: gia)?|what can you do)[!. ]*$/.test(lower)){show("home");return;}
    if(/^(?:start again|reset|new request)$/.test(lower)){act("start");return;}
    const parish=extractParish(question);
    if(!parishChosen()&&!parish&&$("#gia2Dialog")?.open){
      pendingParishQuestion=question;state.question="";show("home");message("Choose or say your parish first so I can find local support.");return;
    }
    if(parish&&parish!==state.parish){
      state.parish=parish;storeContext();
      if(state.localOfficeUsed){state.localOfficeUsed="";state.destination=state.selected?.agency||"";state.mapsProvided="";state.consent=false;}
      if(state.selected&&!serviceInParish(state.selected)){state.selected=null;state.destination="";state.mapsProvided="";state.consent=false;}
      if(state.results.length)state.results=scoreServices(state.originalQuestion||state.question);
    }
    const parishOnly=parish&&parishWords(question).replace(/^(?:(?:i am|i m|mi deh|mi live|i live|i reside|i am from|i m from|in|from|a|inna) )?/,"").replace(/^(?:in|a|inna) /,"")===normal(parish);
    if(parishOnly&&pendingParishQuestion){const pending=pendingParishQuestion;pendingParishQuestion="";handleAsk(pending);return;}
    if(parishOnly&&pendingParishView){const pending=pendingParishView;pendingParishView="";show(pending);return;}
    if(parishOnly&&state.view==="home"){state.question="";show("home");return;}
    if(parish&&(state.results.length||state.selected)&&parishWords(question).replace(/^(?:(?:i am|i m|mi deh|mi live|i live|i reside|i am from|i m from|in|from|a|inna) )?/,"").replace(/^(?:in|a|inna) /,"")===normal(parish)){
      if(state.selected){show("service");return;}
      state.results=scoreServices(state.originalQuestion||state.question);state.page=0;show("results");return;
    }
    if(/\b(?:resume|résumé|curriculum vitae|cv|cover letter|application letter|interview practice|interview coach|prepare for (?:a |my )?(?:job )?interview)\b/i.test(question)&&!topicMatches(question).some(t=>["safety","health","legal","food","housing"].includes(typeof t==="string"?t:t.id))){state.selected=null;state.originalQuestion=question;state.question=question;state.topicIds=["jobs"];state.results=scoreServices("employment job skills training");state.page=0;state.focusTopic="";show("results");return;}
    const numberInText=question.match(/(?:\+?1[\s().-]*)?(?:876|658)[\s().-]*\d{3}[\s().-]*\d{4}/);
    if(numberInText)state.phone=numberInText[0];
    const named=explicitService(question,true);
    if(named&&!serviceInParish(named)){parishMismatch=named;state.selected=null;state.results=[];state.destination="";state.mapsProvided="";state.question="";state.consent=false;show("results");return;}
    const direct=explicitService(question);
    const wantsContact=/\b(?:phone|telephone|number|contact|call|who can i call|who to call|who fi call|weh fi call|numba)\b/i.test(question);
    if(wantsContact&&!direct&&/^(?:what(?: is| s)? (?:the|their|his|her) (?:phone )?number|(?:who|where) (?:can|should|do) i call|(?:a )?who (?:mi )?(?:to|fi) call|weh fi call|(?:give|send|tell) me (?:the |a )?(?:phone )?number|(?:the |their )?(?:phone number|contact number|number|numba))$/.test(lower)){
      const target=state.selected||state.results.find(x=>x.service.contacts?.some(c=>publicNumbers(c.details).length))?.service||state.results[0]?.service;
      if(target){chooseService(target.id);return;}
    }
    const wantsDocs=/\b(?:document|documents|paperwork|papers|bring|requirements|application form|birth certificate|trn|passport|national id|identification)\b/i.test(question);
    const obstacle=barrierFor(question);
    if(obstacle&&["response","unavailable"].includes(obstacle.id)&&(state.selected||state.results.length)&&!direct&&!topicMatches(question).length){state.barrier=obstacle.id;show("barrier");return;}
    const wantsReferral=/\b(?:whats\s?app|send (?:this|that|it|information|referral)|message (?:her|him|them|the client)|share (?:this|it|that)|refer(?:ral)?)\b/i.test(question);
    const wantsFollow=/\b(?:follow[- ]?up|followup|check (?:again|on the referral)|what happened next)\b/i.test(question);
    const wantsMaps=/\b(?:where is|address|directions|location|map|nearest office|closest office)\b/i.test(question);
    const wantsCost=/\b(?:fee|fees|cost|costs|price|free|eligible|eligibility|qualify)\b/i.test(question);
    const wantsApply=/\b(?:apply|application|process|register|sign up|how do i get|how can i get)\b/i.test(question);
    const knownDocument=(guide?.documents||[]).find(d=>{
      const norm=normal(d.document);
      const search=normal(question);
      const term=norm.split(" (")[0];
      return term.length>3 && (" "+search+" ").includes(" "+term+" ");
    });
    if(direct){
      if(state.selected?.id!==direct.id){
        state.selected=direct;state.destination=direct.kind==="decision"?"":direct.agency;state.mapsProvided="";state.ready=new Set();state.customDocs="";state.consent=false;state.localOfficeUsed="";
      }
      state.question=question;
      if(!state.originalQuestion)state.originalQuestion=question;
      if(obstacle){state.barrier=obstacle.id;show("barrier");return;}
      if(wantsReferral){show("refer");return;}
      if(wantsDocs){show("documents");return;}
      if(wantsFollow){show("follow");return;}
      state.tone=wantsCost?"cost":wantsApply?"apply":wantsMaps?"maps":"";
      show("service");return;
    }
    if(wantsReferral && !direct && !state.selected){
      const target=question.match(/\b(?:to|for)\s+(.+?)(?:(?:\s+(?:at|in)\s+)(?:Hanover|St\.? James|Westmoreland|Trelawny|St\.? Elizabeth|Manchester|Clarendon|St\.? Ann|St\.? Mary|Portland|St\.? Thomas|St\.? Catherine|St\.? Andrew|Kingston))?\s*$/i);
      const candidate=(target?.[1]||"")
        .replace(/(?:\+?1[\s().-]*)?(?:876|658)[\s().-]*\d{3}[\s().-]*\d{4}/g,"")
        .replace(/[,;]?\s*(?:and\s+)?(?:the\s+)?(?:phone\s+)?(?:number|telephone|contact)\s*(?:is|:)?\s*$/i,"")
        .replace(/[,;]?\s+(?:in|at)\s+(?:Hanover|St\.?\s*James|Westmoreland|Trelawny|St\.?\s*Elizabeth|Manchester|Clarendon|St\.?\s*Ann|St\.?\s*Mary|Portland|St\.?\s*Thomas|St\.?\s*Catherine|St\.?\s*Andrew|Kingston)\s*$/i,"")
        .trim();
      const useful=/(?:hospital|clinic|health centre|health center|police station|office|infirmary|laboratory|pharmacy|nht|nhf|path|nis)/i.test(candidate);
      if(useful){
        state.selected={id:"custom",name:"Custom destination",kind:"custom",agency:"",support:"",where:"",bring:"",process:"",targets:[],categories:[],contacts:[],meta:{}};
        state.destination=candidate;state.ready=new Set();state.customDocs="";state.mapsProvided="";state.consent=false;state.localOfficeUsed="";
      }
      state.question=question;show("refer");return;
    }
    if(knownDocument && !state.selected && !legalRouteNames(contextualText(question)).length && !NEED_ROUTES.some(([pattern])=>pattern.test(question))){
      state.question=knownDocument.document;show("documents");return;
    }
    if(obstacle && !legalRouteNames(contextualText(question)).length && (state.selected || (!(obstacle.id==="cost" && topicMatches(question).includes("income") && !topicMatches(question).includes("transport")) && !NEED_ROUTES.some(([pattern])=>pattern.test(withPatwa(question)))))){state.question=question;state.barrier=obstacle.id;show("barrier");return;}
    if(wantsFollow && !/another service/.test(lower)){show("follow");return;}
    if(state.selected && !legalRouteNames(contextualText(question)).length){
      state.question=question;
      if(wantsContact&&!topicMatches(question).length){show("service");return;}
      if(wantsReferral){show("refer");return;}
      if(wantsDocs){show("documents");return;}
      if(wantsMaps||wantsCost||wantsApply||/^(tell me more|more details|how does it work|what about it)$/.test(lower)){
        state.tone=wantsCost?"cost":wantsApply?"apply":wantsMaps?"maps":"";
        show("service");return;
      }
    }
    if((state.selected||state.results.length)&&/^(?:what else|what else can i do|any other options|another service|anyone else|who else can i call|a who else mi fi call|who else mi fi call|dem nah help|dem nuh help)$/.test(lower)){
      state.barrier="unavailable";show("barrier");return;
    }
    // A short follow-up can refine the current recommendation without losing the need.
    if(!direct&&state.results.length&&!state.selected&&!topicMatches(question).length&&(wantsDocs||wantsMaps||wantsApply||wantsCost)){
      chooseService(state.results[0].service.id);
      if(wantsDocs){show("documents");return;}
      state.tone=wantsMaps?"maps":wantsApply?"apply":"cost";show("service");return;
    }
    // A new need starts a fresh search without clearing the last selection prematurely.
    const additive=/^(?:also\b|and (?:also|i|mi|we|wi|my|me|the)\b|another thing\b|one more thing\b)/i.test(question)&&state.originalQuestion&&topicMatches(question).length;
    const combined=additive?(state.originalQuestion+". "+question).slice(0,640):question;
    state.originalQuestion=combined;
    state.question=question;
    state.tone="";state.focusTopic="";
    state.topicIds=topicMatches(combined);
    state.results=scoreServices(combined);
    state.page=0;state.selected=null;state.ready=new Set();state.destination="";
    show("results");
    void rankWithUniversalGia();
  }
  function ensureServiceForReferral(){
    if(state.selected){show("refer");return;}
    state.question="";state.topicIds=[];state.results=[];show("refer");
  }
  async function copy(value){
    try{
      await navigator.clipboard.writeText(value);
      message("Copied. Review it before sharing.");
    }catch{
      const text=document.createElement("textarea");text.value=value;text.style.cssText="position:fixed;opacity:0;left:-9999px";
      document.body.append(text);text.select();
      try{document.execCommand("copy");message("Copied. Review it before sharing.");}
      catch{message("Unable to copy on this device. Use the preview to select the text.");}
      text.remove();
    }
  }
  function message(value,error=false){
    const el=$("#gia2Validation")||$("#gia2Status");
    if(el){el.textContent=value;el.classList.toggle("gia2-error",error);}
  }
  function preserveInputs(){
    const get=id=>$("#"+id)?.value;
    if(get("gia2To")!==undefined)state.phone=get("gia2To");
    if(get("gia2Parish")!==undefined && state.parish!==get("gia2Parish")){
      state.parish=get("gia2Parish");
      if(state.localOfficeUsed){state.destination=state.selected?.agency||"";state.localOfficeUsed="";state.mapsProvided="";}
    }
    if(get("gia2Destination")!==undefined){
      if(state.localOfficeUsed && state.destination!==get("gia2Destination"))state.localOfficeUsed="";
      state.destination=get("gia2Destination");
    }
    if(get("gia2Map")!==undefined)state.mapsProvided=get("gia2Map");
    if($("#gia2Consent"))state.consent=$("#gia2Consent").checked;
    if(get("gia2Outcome")!==undefined)state.outcome=get("gia2Outcome");
    if(get("gia2Next")!==undefined)state.next=get("gia2Next");
    if(get("gia2Date")!==undefined)state.followDate=get("gia2Date");
    if(get("gia2CaseRef")!==undefined)state.sessionRef=get("gia2CaseRef");
    if(get("gia2CustomDocs")!==undefined)state.customDocs=get("gia2CustomDocs");
    if(get("gia2RecipientMode")!==undefined)state.recipientMode=get("gia2RecipientMode");
    if(get("gia2Question")!==undefined && get("gia2Question").trim())state.question=get("gia2Question");
  }
  function updatePreview(){
    const p=$("#gia2Preview");if(p)p.textContent=referralText();
    const f=$("#gia2FollowPreview");if(f)f.textContent=followText();
    const progress=$("#gia2DocProgress");if(progress)progress.textContent=state.ready.size+" of "+composeDocs(state.selected).length+" marked available";
    const advice=$("#gia2FollowAdvice");if(advice)advice.textContent=followAdvice(state.outcome);
  }
  function launchWhatsApp(){
    preserveInputs();
    if(protectedRoute(state.selected)){message("Use a confidential agency intake channel.",true);return;}
    const digits=phone(state.phone);
    if(!digits){message("Enter a valid phone number, including the area or country code.",true);$("#gia2To")?.focus();return;}
    if(!parishChosen()){message("Please choose the destination parish first, so the referral does not point to the wrong place.",true);$("#gia2Parish")?.focus();return;}
    if(!state.destination.trim()){message("Enter the office or facility you want the recipient to find.",true);$("#gia2Destination")?.focus();return;}
    if(state.recipientMode==="client"&&genericDestination()){
      message("Please confirm the specific local office before sending travel directions. Select a verified parish listing when available, or enter the confirmed office name/address. You can also send a general enquiry to the agency.",true);
      $("#gia2Destination")?.focus();return;
    }
    if(state.mapsProvided.trim()&&!validMapsLink(state.mapsProvided)){message("That is not a supported Google Maps link. Correct the link or leave it blank to use a Maps search.",true);$("#gia2Map")?.focus();return;}
    if(!state.consent){message("Please confirm the recipient agrees to receive this information and that you have reviewed its contents.",true);$("#gia2Consent")?.focus();return;}
    const url="https://wa.me/"+digits+"?text="+encodeURIComponent(referralText());
    const opened=window.open(url,"_blank","noopener,noreferrer");
    message("WhatsApp should open with the prepared message. Review it there and tap Send yourself. If it did not open, use Copy message.");
  }
  function doPrint(){
    const pre=document.createElement("pre");pre.id="gia2Print";pre.textContent=followText();
    document.body.append(pre);document.body.classList.add("gia2-print");
    try{window.print();}finally{document.body.classList.remove("gia2-print");pre.remove();}
  }
  function act(action){
    if(action.startsWith("career:")){const page=action.slice(7);if(["builder","cover","interview"].includes(page)){stopDictation();stopSpoken();location.href="career/#"+page;}return;}
    if(action.startsWith("spoken:")){const mode=action.slice(7);if(mode==="stop"){stopSpoken();return;}if(mode==="replay"){speakReply(true);return;}spokenMode=mode==="yes"||(mode==="toggle"&&spokenMode!==true);voicePrompt=false;if(!spokenMode)stopSpoken();updateVoiceControls();if(spokenMode&&!$("#gia2Question")?.value.trim())speakReply(true);return;}
    aiEpoch++;
    preserveInputs();
    if(action.startsWith("safety:")){const step=action.slice(7);if(step==="exit"){ $("#gia2Dialog").close();return;}if(["safe","unsafe","unsure"].includes(step)){state.safetyStep=step;show("urgent");}return;}
    if(action==="start"){
      parishMismatch=null;pendingParishQuestion="";pendingParishView="";aiEpoch++;
      Object.assign(state,{safetyKind:"",safetyStep:"",safetyChild:false,safetyMedical:false,view:"home",question:"",tone:"",topicIds:[],results:[],page:0,selected:null,parish:state.parish,destination:"",mapsProvided:"",phone:"",ready:new Set(),consent:false,outcome:"",next:"",followDate:"",sessionRef:"",customDocs:"",focusTopic:"",originalQuestion:"",barrier:"",recipientMode:"client",localOfficeUsed:""});
      show("home");return;
    }
    if(action==="urgent-menu"){aiEpoch++;state.safetyKind="directory";state.question="";state.originalQuestion="";show("urgent");return;}
    if(action==="ask"){state.question="";show("home");$("#gia2Question")?.focus();return;}
    if(action.startsWith("role:")){
      state.role=action.slice(5)==="provider"?"provider":"client";storeContext();render();return;
    }
    if(action==="voice"){dictate();return;}
    if(action==="custom"){
      state.recipientMode="client";
      state.selected={id:"custom",name:"Custom destination",kind:"custom",agency:"",support:"",where:"",bring:"",process:"",targets:[],categories:[],contacts:[],meta:{}};
      state.ready=new Set();state.destination="";state.customDocs="";state.mapsProvided="";state.consent=false;state.localOfficeUsed="";show("refer");return;
    }
    if(action==="refreshDocs"){show("refer");return;}
    if(action==="services"){document.querySelector('[data-nav="services"]')?.click();$("#gia2Dialog").close();return;}
    if(action==="documents"||action==="checklist"){show("documents");return;}
    if(action==="refer"){ensureServiceForReferral();return;}
    if(action==="service"){show(state.selected?"service":"home");return;}
    if(action==="follow"){show("follow");return;}
    if(action==="backResults"){show("results");return;}
    if(action==="more"){state.page=1;show("results");return;}
    if(action==="plan"){copy(actionPlanText());return;}
    if(action==="roadmap"){show("roadmap");return;}
    if(action==="copyRoadmap"){copy(roadmapText());return;}
    if(action==="copyBarrier"){copy(barrierText());return;}
    if(action.startsWith("barrier:")){state.barrier=action.slice(8);show("barrier");return;}
    if(action.startsWith("focus:")){
      const id=action.slice(6);
      if(id==="all"){state.focusTopic="";state.results=scoreServices(state.originalQuestion||state.question);state.page=0;show("results");}
      else topicFocus(id);
      return;
    }
    if(action.startsWith("topic:")){
      const topic=TOPICS.find(t=>t.id===action.slice(6));if(topic)handleAsk(topic.terms);return;
    }
    if(action==="directions"||action==="map"){
      if(protectedRoute(state.selected)){message("Location withheld for confidential intake.",true);return;}
      if(!parishChosen()){message("Choose the parish above before looking up a local destination.",true);return;}
      if(state.mapsProvided.trim()&&!validMapsLink(state.mapsProvided)){message("That Google Maps link needs correcting. Remove it to use a location search.",true);return;}
      const name=state.destination||state.selected?.agency||"social services";
      const url=mapsUrl(name,state.parish,state.mapsProvided);
      window.open(url,"_blank","noopener,noreferrer");
      message(state.mapsProvided.trim()?"Opening the supplied Maps link.":"Opening a Maps search. Confirm the exact office before travel.");
      return;
    }
    if(action==="openWhatsApp"){launchWhatsApp();return;}
    if(action==="copyReferral"){
      if(state.recipientMode==="client"&&genericDestination()){message("Please confirm the exact local office before sharing visit directions. Agency enquiries can be prepared without one.",true);return;}
      if(!parishChosen()){message("Choose a parish to create parish-specific referral directions.",true);return;}
      if(state.mapsProvided.trim()&&!validMapsLink(state.mapsProvided)){message("Correct or remove the invalid Google Maps link first.",true);return;}
      copy(referralText());return;
    }
    if(action==="copyFollow"){copy(followText());return;}
    if(action==="printFollow"){doPrint();return;}
  }
  function mount(){
    if($("#gia2Launcher"))return;
    const button=document.createElement("button");
    button.type="button";button.id="gia2Launcher";button.className="gia2-launcher";
    button.setAttribute("aria-label","Open GIA social support assistant");button.setAttribute("aria-expanded","false");
    button.innerHTML="<img src=\"./assets/gia-avatar.jpg\" alt=\"\"><span><b>Ask GIA</b><small>I'm here to help</small></span>";
    const dialog=document.createElement("dialog");
    dialog.id="gia2Dialog";dialog.className="gia2-dialog";dialog.setAttribute("aria-labelledby","gia2Heading");
    dialog.innerHTML="<header class=\"gia2-header\"><img class=\"gia2-avatar\" src=\"./assets/gia-avatar.jpg\" alt=\"\"><div class=\"gia2-heading\"><h2 id=\"gia2Heading\">GIA <span>· Your support guide</span></h2><p id=\"gia2Step\">Here to help</p></div><button type=\"button\" class=\"gia2-close\" id=\"gia2Close\" aria-label=\"Close GIA\">×</button></header><div id=\"gia2ContextMount\"></div><main id=\"gia2Content\" class=\"gia2-content\"></main><footer class=\"gia2-footer\"><span><i class=\"gia2-online\"></i> Guided by the MOHW Social Support directory</span><span class=\"gia2-note\" id=\"gia2Status\" role=\"status\"></span></footer>";
    document.body.append(button,dialog);
    button.addEventListener("click",()=>open());
    $("#gia2Close").addEventListener("click",()=>dialog.close());
    dialog.addEventListener("close",()=>{stopDictation();stopSpoken();spokenMode=null;voicePrompt=false;lastSpoken="";pendingParishQuestion="";pendingParishView="";aiEpoch++;act("start");window.MOHWParish?.prefill?.();document.body.classList.remove("gia2-open");button.setAttribute("aria-expanded","false");(document.getElementById("gia-floating-global")||button).focus();});
    document.addEventListener("visibilitychange",()=>{if(document.hidden){stopDictation();stopSpoken();}});
    window.addEventListener("pagehide",()=>{stopDictation();stopSpoken();});
    dialog.addEventListener("submit",e=>{
      if(e.target.id!=="gia2SearchForm")return;
      e.preventDefault();
      const question=$("#gia2Question")?.value.trim()||"";
      if(!question)return;
      preserveInputs();
      stopDictation();stopSpoken();lastSpoken="";handleAsk(question);

    });
    dialog.addEventListener("click",e=>{
      const service=e.target.closest("[data-service]");
      if(service){preserveInputs();chooseService(service.dataset.service);return;}
      const action=e.target.closest("[data-action]");if(action)act(action.dataset.action);
    });
    dialog.addEventListener("change",e=>{
      if(e.target.id==="gia2HomeParish"){const p=e.target.value;if(!PARISHES.slice(1).includes(p))return;stopSpoken();state.parish=p;storeContext();state.question="";const q=pendingParishQuestion,v=pendingParishView;pendingParishQuestion="";pendingParishView="";if(q)handleAsk(q);else show(v||"home");return;}
      if(e.target.id==="gia2LocalOnly"){localOnly=e.target.checked;aiEpoch++;return;}
      if(e.target.id==="gia2Role"){
        preserveInputs();state.role=e.target.value;storeContext();render();return;
      }
      if(e.target.id==="gia2Parish"){
        preserveInputs();storeContext();render();return;
      }
      if(e.target.id==="gia2ContextParish"){
        preserveInputs();
        const before=state.parish;
        state.parish=e.target.value;
        if(before!==state.parish && state.localOfficeUsed){
          state.destination=state.selected?.agency||"";
          state.mapsProvided="";state.localOfficeUsed="";state.consent=false;
        }
        if(state.selected&&!serviceInParish(state.selected)){state.selected=null;state.destination="";state.mapsProvided="";state.view="home";}
        if(state.results.length)state.results=scoreServices(state.originalQuestion||state.question);
        storeContext();stopSpoken();render();return;
      }
      if(e.target.matches("[data-doc]")){
        const i=Number(e.target.dataset.doc);
        if(e.target.checked)state.ready.add(i);else state.ready.delete(i);
        updatePreview();return;
      }
      preserveInputs();updatePreview();
    });
    dialog.addEventListener("input",e=>{
      if(e.target.matches("#gia2To,#gia2Destination,#gia2Map,#gia2Parish,#gia2RecipientMode,#gia2CustomDocs,#gia2CaseRef,#gia2Next,#gia2Date,#gia2Outcome")){
        preserveInputs();updatePreview();
      }
    });
    window.MOHWGIA={
      setInterfaceRole:(role)=>{
        if(!["","client","provider"].includes(role))return;
        if(state.role!==role){
          stopDictation();stopSpoken();spokenMode=null;voicePrompt=false;lastSpoken="";aiEpoch++;
          Object.assign(state,{view:"home",question:"",tone:"",topicIds:[],results:[],page:0,selected:null,parish:"Not selected",destination:"",mapsProvided:"",phone:"",ready:new Set(),consent:false,outcome:"",next:"",followDate:"",sessionRef:"",lastSource:"",recipientMode:"client",customDocs:"",focusTopic:"",originalQuestion:"",guidePage:"",barrier:"",documentNotes:"",localOfficeUsed:"",role});
          storeContext();
          render();
        }
      },
      setParish:(parish)=>{
        if(!PARISHES.includes(parish)||parish==="Not selected")return;
        if(state.parish!==parish && state.localOfficeUsed){
          state.localOfficeUsed="";state.destination=state.selected?.agency||"";
          state.mapsProvided="";state.consent=false;
        }
        if(state.parish===parish)return;
        state.parish=parish;storeContext();
        if(state.selected&&!serviceInParish(state.selected)){state.selected=null;state.destination="";state.mapsProvided="";state.consent=false;state.view="home";}
        if(state.results.length)state.results=scoreServices(state.originalQuestion||state.question);
        if($("#gia2Dialog")?.open){stopSpoken();render();}
      },
      getParish:()=>state.parish,
      open:()=>open("home"),
      openReferral:(name)=>{
        const wanted=catalog.find(s=>serviceInParish(s)&&(key(s.name)===key(name)||s.aliases?.some(a=>key(a)===key(name))));
        if(wanted){
          state.selected=wanted;state.destination=wanted.kind==="decision"?"":(wanted.agency||wanted.name);
          state.ready=new Set();state.customDocs="";state.mapsProvided="";state.consent=false;
        }
        open("refer");
      },
      openNeed:(need)=>{open("home");handleAsk(need);}
    };
    render();
  }
  document.addEventListener("DOMContentLoaded",async()=>{
    try{
      const response=await fetch(GUIDE_URL,{cache:"no-store"});
      if(!response.ok)throw new Error("Guide unavailable");
      guide=await response.json();catalog=buildCatalog(guide);
    }catch(error){console.warn("GIA could not load guide data",error);}
    restoreContext();
    mount();
  },{once:true});
})();
