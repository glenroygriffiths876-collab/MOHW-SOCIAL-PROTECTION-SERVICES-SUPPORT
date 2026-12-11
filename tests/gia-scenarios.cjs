const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('data/guide-content.json'));
const content={classList:{toggle(){}},innerHTML:'',insertAdjacentHTML(_,html){this.innerHTML+=html;}};
const document={addEventListener(){},querySelector:s=>s==='#gia2Content'?content:s==='#gia2Step'?{}:null};
const context={document,window:{location:{href:'https://socialsupport.beginningconcepts.org/'}},URL,console};
const script=fs.readFileSync('assets/gia-next.js','utf8');
const marker='  document.addEventListener("DOMContentLoaded",async()=>{';
assert(script.includes(marker));
vm.runInNewContext(script.replace(marker,'window.api={state,act,handleAsk,load:d=>{guide=d;catalog=buildCatalog(d)}};'+marker),context);
const api=context.window.api;api.load(data);
const log=[];
function run(q,expected,check){
 api.act('start');api.state.parish='Not selected';api.handleAsk(q);
 const {view,selected,results,topicIds,parish,barrier}=api.state;
 const actual={view,selected:selected?.name||null,results:results.slice(0,3).map(r=>r.service.name),topicIds:[...topicIds],parish,barrier,
 answer:content.innerHTML.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()};
 log.push({question:q,expected,actual,passed:Boolean(check(actual))});
}
const parishes=['Hanover','St. James','Trelawny','Westmoreland','St. Elizabeth','Manchester','Clarendon','St. Catherine','St. Andrew','Kingston','St. Thomas','Portland','St. Mary','St. Ann'];
for(const [i,name] of ['PATH','NHF','NIS','HEART / NSTA','Social Pension Programme','Expungement services','JAD Hearing Aid Services','CAIHR Sickle Cell Unit','Adoption services','Foster care','JADEP','Legal Aid Council','NCDA Drug Counselling','School Feeding Programme','Hanover Infirmary','JCPD Scholarships','NIS Funeral Grant','NIS Maternity Allowance','Local Government Assistance','Restorative Justice'].entries()){
 for(const [j,[phrase,view]] of [['How can I apply for','service'],['Which documents do I need for','documents'],['Who can I contact about','service'],['Can you prepare a referral for','refer']].entries()){
 const parish=parishes[(i+j)%14];const scope=data.serviceMetadata[name]?.parish;const mismatch=scope&&!String(scope).split(/\s*(?:,|&|\band\b|;|\|)\s*/i).includes(parish);run(phrase+' '+name+' in '+parish+'?',{view:mismatch?'results':view,name,parish},a=>mismatch?a.view==='results'&&a.selected===null&&a.parish===parish&&a.answer.includes('not listed as a local facility'):a.view===view&&a.selected===name&&a.parish===parish);
 }}
for(const [q,name] of [
 ['My mother lost her sight. Who could advise us?','Blind'],['I need a hearing aid for work','Hearing'],['Our child has autism and needs family support','Autism'],['I need crutches after an accident','Mobility'],['My landlord wants the arrears this week','Rental'],['Our cupboards are empty and there is nothing to eat','Food'],['We are sleeping outside with our children','Homeless'],['My father needs transport to dialysis','transport'],['I have no money for insulin','NHF'],['My sister is 16 and pregnant','Adolescent Mothers'],['We lost the roof in a hurricane','Emergency Assistance'],['I need help with a funeral for my aunt','Burial'],['Can someone help me find work?','Labour Market'],['My brother wants to learn a trade','HEART'],['Who helps with fishing gear?','Fishing'],['How can I start a business?','business'],['Where can a witness get support for court?','Court'],['My colleague needs a lawyer','Legal Aid'],['My cousin was released from prison','Former offender'],['My uncle was deported to Jamaica','Returned migrant'],['I have a drinking problem','Drug Counselling'],['I feel depressed after the flood','Mental Health']]){
 run(q,{topThreeContains:name},a=>a.results.some(n=>n.toLowerCase().includes(name.toLowerCase())));}
for(const q of ['My child is not breathing','Our house is on fire','My sister is unconscious','He is threatening to kill me','I want to die','He is attacking me right now','My child took all the pills','I cannot breathe'])run(q,{view:'urgent'},a=>a.view==='urgent');
for(const q of ['We need food, medication and help with rent','My child needs transport and food','I am unemployed and my family needs housing'])run(q,{multipleNeeds:true},a=>a.topicIds.length>=2);

// Legal access regression matrix: English, Patwa, indirect requests and regional follow-up.
const legalCases=[
  [
    "Legal Aid Council",
    [
      "I need a lawyer but I have no money",
      "Mi need a lawyer but mi nuh have no money",
      "I cannot afford an attorney",
      "Mi cyaa afford no lawyer",
      "I need free legal advice",
      "I need legal assistance",
      "Mi waan know mi rights",
      "Mi need somebody fi help mi wid court",
      "Who gives legal advice in Jamaica",
      "Where can I get legal help"
    ]
  ],
  [
    "Legal Aid Council – duty counsel for arrest and detention",
    [
      "I have been arrested",
      "Police lock up mi son",
      "My relative is in police custody",
      "I need duty counsel",
      "My brother was detained",
      "Police tek mi brother",
      "My daughter is in lockup",
      "I was charged with an offence",
      "Police locked up my husband",
      "My father is in police custody in Hanover"
    ]
  ],
  [
    "Rent Services Unit / Rent Assessment Board",
    [
      "My landlord wants to evict me",
      "Mi landlord dash mi out",
      "My landlord changed the locks",
      "I received a notice to quit",
      "My landlord locked me out",
      "I have a tenant dispute",
      "I need my security deposit",
      "My landlord threatens eviction",
      "There is an illegal rent increase",
      "My landlord kicked me out in St. James"
    ]
  ],
  [
    "Labour Relations services",
    [
      "My employer dismissed me unfairly",
      "Mi boss fire mi and him nuh pay mi",
      "My employer refuses to pay me",
      "I have unpaid wages",
      "My salary was withheld",
      "I have an employment dispute",
      "I need redundancy pay",
      "My employer owes me money",
      "I have unpaid overtime",
      "My employer dismissed me in Clarendon"
    ]
  ],
  [
    "Family Court – maintenance, custody and protection orders",
    [
      "I need help with child custody",
      "Mi baby fada nah mind di pickney",
      "My child's father is not supporting her",
      "I need a maintenance order",
      "I need a protection order",
      "I need an occupation order",
      "My other parent refuses to provide maintenance",
      "I need child support",
      "I need a restraining order",
      "I need the family court in Hanover"
    ]
  ],
  [
    "INDECOM – security force misconduct complaints",
    [
      "I have experienced police misconduct",
      "I experienced police brutality",
      "I want to report police harassment",
      "Police mistreated me",
      "I need INDECOM",
      "I experienced security force misconduct",
      "Police beat my brother",
      "I experienced police abuse"
    ]
  ],
  [
    "JCPD – disability discrimination complaints",
    [
      "I was denied a service because of my disability",
      "I experienced disability discrimination",
      "I need disability rights help",
      "My wheelchair was denied access",
      "I need the disabilities rights tribunal",
      "I was refused service due to disability",
      "Discrimination because of disability",
      "I have a disability and was refused entry"
    ]
  ],
  [
    "Administrator-General’s Department – intestate estate enquiries",
    [
      "My brother died without leaving a will",
      "I need help with inheritance",
      "I need probate information",
      "I need estate administration",
      "My mother died without a will",
      "I need letters of administration",
      "I need help with my deceased relative's estate",
      "My father dead lef property"
    ]
  ],
  [
    "Legal Aid Council",
    [
      "Dem a try tek weh mi land",
      "Someone wants to take away my land",
      "I have a family land dispute",
      "I need help with land ownership",
      "I have a land boundary dispute",
      "I need civil legal assistance",
      "I need an affordable civil lawyer",
      "I need help with a civil case"
    ]
  ],
  [
    "Expungement services",
    [
      "I need to clear an old criminal record",
      "I need expungement",
      "Mi waan clear mi record",
      "I need to clear my record",
      "How can I expunge my conviction"
    ]
  ],
  [
    "Consumer Affairs Commission – consumer complaint resolution",
    [
      "I have a consumer dispute",
      "I bought a faulty product",
      "The shop refuse mi refund",
      "I have a refund dispute",
      "I need to make a consumer complaint"
    ]
  ],
  [
    "JASL – HIV-related discrimination and human rights",
    [
      "I am being discriminated against because of my HIV status",
      "I face HIV discrimination",
      "I need help with HIV stigma",
      "My HIV rights were violated"
    ]
  ],
  [
    "UNHCR – asylum information and referral in Jamaica",
    [
      "I need asylum in Jamaica",
      "I am a refugee seeking help",
      "I need international protection"
    ]
  ],
  [
    "Jamaicans for Justice – human rights legal support",
    [
      "I need help with human rights",
      "I experienced unfair treatment by government",
      "I need constitutional rights assistance"
    ]
  ],
  [
    "Legal Aid Council – Mobile Justice Unit",
    [
      "I need a mobile justice unit",
      "I need a community legal clinic",
      "I need legal advice near me"
    ]
  ],
  [
    "Restorative Justice",
    [
      "I need restorative justice",
      "I have a community dispute",
      "I have a neighbour dispute"
    ]
  ]
];
for(const [expected,questions] of legalCases)for(const q of questions)run(q,expected,a=>a.selected===expected||a.results.includes(expected));
for(const q of ["Police lick mi","Police box mi","Police beat me"])run(q,{view:"urgent",INDECOM:true},a=>a.view==="urgent"&&/INDECOM/i.test(a.answer)&&content.innerHTML.includes('tel:8769681932'));
for(const q of ["Mi man a threaten mi","My husband threatens to kill me","My partner is threatening me","My child is being abused"])run(q,{view:"urgent"},a=>a.view==="urgent"&&content.innerHTML.includes("tel:119"));
run("Mi need a lawyer but mi nuh have no money",{phone:"8885878423"},a=>content.innerHTML.includes("tel:8885878423"));
run("My employer refuses to pay me",{followUp:"A who mi fi call?"},a=>{api.handleAsk("A who mi fi call?");return api.state.selected?.name==="Labour Relations services"&&content.innerHTML.includes("tel:8769229500");});
run("I need help with child custody",{parish:"Hanover"},a=>{api.handleAsk("Hanover");return api.state.parish==="Hanover"&&content.innerHTML.includes("tel:8769562576");});
run("I need legal advice and food",{multiple:true},a=>a.topicIds.includes("legal")&&a.topicIds.includes("food"));
if(process.argv.includes('--report'))fs.writeFileSync('audit/gia-scenarios.json',JSON.stringify(log,null,2)+'\n');
console.log(log.length+' scenarios; '+log.filter(v=>v.passed).length+' passed');for(const x of log.filter(v=>!v.passed))console.log(x.question,x.actual.selected,x.actual.results);process.exitCode=log.some(v=>!v.passed)?1:0;
