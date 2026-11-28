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
 const parish=parishes[(i+j)%14];run(phrase+' '+name+' in '+parish+'?',{view,name,parish},a=>a.view===view&&a.selected===name&&a.parish===parish);
 }}
for(const [q,name] of [
 ['My mother lost her sight. Who could advise us?','Blind'],['I need a hearing aid for work','Hearing'],['Our child has autism and needs family support','Autism'],['I need crutches after an accident','Mobility'],['My landlord wants the arrears this week','Rental'],['Our cupboards are empty and there is nothing to eat','Food'],['We are sleeping outside with our children','Homeless'],['My father needs transport to dialysis','transport'],['I have no money for insulin','NHF'],['My sister is 16 and pregnant','Adolescent Mothers'],['We lost the roof in a hurricane','Emergency Assistance'],['I need help with a funeral for my aunt','Burial'],['Can someone help me find work?','Labour Market'],['My brother wants to learn a trade','HEART'],['Who helps with fishing gear?','Fishing'],['How can I start a business?','business'],['Where can a witness get support for court?','Court'],['My colleague needs a lawyer','Legal Aid'],['My cousin was released from prison','Former offender'],['My uncle was deported to Jamaica','Returned migrant'],['I have a drinking problem','Drug Counselling'],['I feel depressed after the flood','Mental Health']]){
 run(q,{topThreeContains:name},a=>a.results.some(n=>n.toLowerCase().includes(name.toLowerCase())));}
for(const q of ['My child is not breathing','Our house is on fire','My sister is unconscious','He is threatening to kill me','I want to die','He is attacking me right now','My child took all the pills','I cannot breathe'])run(q,{view:'urgent'},a=>a.view==='urgent');
for(const q of ['We need food, medication and help with rent','My child needs transport and food','I am unemployed and my family needs housing'])run(q,{multipleNeeds:true},a=>a.topicIds.length>=2);
if(process.argv.includes('--report'))fs.writeFileSync('audit/gia-scenarios.json',JSON.stringify(log,null,2)+'\n');
console.log(log.length+' scenarios; '+log.filter(v=>v.passed).length+' passed');for(const x of log.filter(v=>!v.passed))console.log(x.question,x.actual.selected,x.actual.results);process.exitCode=log.some(v=>!v.passed)?1:0;
