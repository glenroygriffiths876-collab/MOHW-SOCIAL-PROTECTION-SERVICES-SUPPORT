#!/usr/bin/env node
"use strict";
/**
 * Deterministic GIA smoke checks.
 *
 * Tests the shipped script and directory integration without credentials,
 * a browser extension, network requests, or production client information.
 *
 * Run: node tests/gia-smoke.js
 * This is a logic regression suite, not a replacement for browser or
 * accessibility testing on physical devices.
 */
const fs=require("node:fs");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const path=require("node:path");

const root=path.join(__dirname,"..");
const script=fs.readFileSync(path.join(root,"assets/gia-next.js"),"utf8");
const guide=JSON.parse(fs.readFileSync(path.join(root,"data/guide-content.json"),"utf8"));
const parishes=JSON.parse(fs.readFileSync(path.join(root,"data/gia-parishes.json"),"utf8"));
const giaCss=fs.readFileSync(path.join(root,"assets/gia-next.css"),"utf8");
const app=fs.readFileSync(path.join(root,"assets/app.js"),"utf8");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
const worker=fs.readFileSync(path.join(root,"service-worker.js"),"utf8");

const marker='  document.addEventListener("DOMContentLoaded",async()=>{';
assert(script.includes(marker),"GIA bootstrap marker must exist");
const hook='  window.__GIA_TEST__={load:d=>{guide=d;catalog=buildCatalog(d)},state,handleAsk,act,validMapsLink,scoreServices,referralText,actionPlanText,barrierFor,barrierText,roadmapText,parishHelp,rankWithUniversalGia,setLocalOnly:v=>{localOnly=v;aiEpoch++}};\n';
const source=script.replace(marker,hook+marker);
const status={textContent:"",classList:{toggle(){}}};
const content={classList:{toggle(){}},innerHTML:"",scrollTop:0,contains(){return false;},insertAdjacentHTML(_where,text){this.innerHTML+=text;}};
const step={textContent:""};
const nodes={"#gia2Content":content,"#gia2Step":step,"#gia2Validation":status,"#gia2Status":status};
const opened=[];
const window={open:url=>{opened.push(url);return{};},location:{href:"https://socialsupport.beginningconcepts.org/"},MOHW_CONFIG:{canonicalUrl:"https://socialsupport.beginningconcepts.org/"}};
const document={addEventListener(){},querySelector:key=>nodes[key]||null};
const navigator={clipboard:{writeText:async()=>{}}};
const calls=[];let mockReply="[0,2,1]",mockFail=false;
const mockFetch=async(url,opts)=>{calls.push({url,opts});if(mockFail)throw Error("offline");return {ok:true,json:async()=>({reply:mockReply})};};
vm.runInNewContext(source,{window,document,navigator,URL,console,fetch:mockFetch,AbortSignal}, {filename:"assets/gia-next.js"});
const gia=window.__GIA_TEST__;
gia.load(guide);

const tests=[];
function test(name,fn){
 try{assert(fn(),name);tests.push([name,true]);}
 catch(error){tests.push([name,false]);process.stderr.write("FAIL "+name+": "+error.message+"\n");}
}

gia.handleAsk("Hello GIA");
test("Warm greeting",()=>gia.state.view==="home");
gia.handleAsk("What documents should I bring for PATH?");
test("Direct PATH documents",()=>gia.state.view==="documents"&&gia.state.selected?.name==="PATH");
gia.handleAsk("Send it to her on WhatsApp");
test("Contextual follow-up",()=>gia.state.view==="refer"&&gia.state.selected?.name==="PATH");
gia.handleAsk("What about NHF?");
test("Switch service",()=>gia.state.view==="service"&&gia.state.selected?.name==="NHF");
gia.handleAsk("Where is PATH office in Hanover?");
test("Parish extraction",()=>gia.state.parish==="Hanover"&&gia.state.selected?.name==="PATH");
gia.handleAsk("Food and transport to clinic for my mother");
test("Multiple needs recognized",()=>gia.state.topicIds.includes("food")&&gia.state.topicIds.includes("transport"));
gia.act("focus:transport");
test("Need focus is actionable",()=>gia.state.focusTopic==="transport"&&gia.state.view==="results");
gia.act("focus:all");
test("All needs restored",()=>gia.state.focusTopic===""&&gia.state.view==="results");
for(const statement of ["I feel like hurting myself","I am going to hurt myself","She wants to end her life","There is an unconscious child"]){
 gia.act("start");gia.handleAsk(statement);
 test("Urgent safety: "+statement,()=>gia.state.view==="urgent"&&content.innerHTML.includes("Do not delay"));
}
for(const statement of ["my husband hit me","my wife slapped me","my boyfriend punched me last night","mi man lick mi","he choked me","my daughter was sexually abused","I was raped","my partner controls all my money","my husband won't let me leave"]){
 gia.act("start");gia.handleAsk(statement);
 test("Abuse safety routing: "+statement,()=>gia.state.view==="urgent"&&gia.state.safetyKind==="abuse"&&content.innerHTML.includes("119")&&content.innerHTML.includes("876-553-0372")&&gia.state.question===""&&gia.state.originalQuestion==="");
}
gia.act("safety:unsafe");
test("Unsafe response prioritises emergency action",()=>content.innerHTML.includes("Your immediate safety comes first"));
gia.act("safety:safe");
test("Safe response offers safety planning",()=>content.innerHTML.includes("safety planning"));
gia.act("start");gia.handleAsk("I need help with my electricity bill");
test("Ordinary request is not abuse",()=>gia.state.view!=="urgent"&&gia.state.safetyKind==="");
for(const [statement,topic] of [
 ["Mi nuh have nutten fi eat","food"],
 ["Mi nuh have nowhere fi sleep","housing"],
 ["Mi nuh have bus fare fi go a clinic","transport"],
 ["Mi cyaa buy mi medicine","health"],
 ["Mi nuh have no money","income"],
 ["Mi nuh have no work","jobs"],
 ["Mi pickney need uniform fi school","family"],
 ["Mi granny cyaa walk","disability"],
 ["Mi head nuh right","wellbeing"]
]){
 gia.act("start");gia.handleAsk(statement);
 test("Patwa need: "+statement,()=>gia.state.view==="results"&&gia.state.topicIds.includes(topic)&&gia.state.results.length>0&&gia.state.originalQuestion===statement);
}
for(const statement of ["Mi man lik mi","Mi baby fada box mi","Mi pickney a get beat","Mi nuh waan live no more","Mi cyaa breathe","Him ago kill mi","Mi fraid fi guh home"]){
 gia.act("start");gia.handleAsk(statement);
 test("Patwa safety: "+statement,()=>gia.state.view==="urgent"&&gia.state.question==="");
}
gia.act("start");
for(const [statement,kind,number] of [
 ["I want to kill myself","mental","8886395433"],
 ["Mi nuh waan live no more","mental","8886395433"],
 ["I wish I were dead","mental","8886395433"],
 ["I cannot breathe","medical","110"],
 ["There is severe chest pain","medical","110"],
 ["My husband hit me","abuse","8765530372"],
 ["My child is being abused","abuse","211"],
 ["My husband threatened to kill me","abuse","119"]
]){
 gia.act("start");gia.handleAsk(statement);
 test("Contact-first crisis: "+statement,()=>gia.state.view==="urgent"&&gia.state.safetyKind===kind&&content.innerHTML.includes('href="tel:'+number+'"')&&gia.state.question==="");
}
gia.act("start");gia.handleAsk("PATH");
test("PATH direct call link",()=>content.innerHTML.includes('href="tel:8766765629"'));
gia.act("start");gia.handleAsk("NHF");
test("NHF direct call link",()=>content.innerHTML.includes('href="tel:8769061106"'));
gia.act("start");gia.handleAsk("I have no food to eat");
test("Food assistance contact on first results",()=>content.innerHTML.includes('href="tel:8766187360"'));
gia.handleAsk("Who can I call?");
test("Short contact follow-up opens service",()=>gia.state.view==="service"&&content.innerHTML.includes('href="tel:'));
gia.act("start");
gia.act("start");gia.handleAsk("My cupboards are bare and I cannot get to my clinic");
test("Indirect food and transport needs",()=>gia.state.view==="results"&&gia.state.topicIds.includes("food")&&gia.state.topicIds.includes("transport"));
test("Contact-first combined needs",()=>content.innerHTML.includes("Who you can call now")&&content.innerHTML.includes('href="tel:8766187360"'));
gia.handleAsk("I am in Hanover");
test("Parish-only follow-up retains needs",()=>gia.state.parish==="Hanover"&&gia.state.topicIds.includes("food")&&gia.state.topicIds.includes("transport"));
gia.handleAsk("Who can I call?");
test("Contextual contact request",()=>gia.state.view==="service"&&content.innerHTML.includes('href="tel:'));
gia.act("start");gia.handleAsk("I cannot make ends meet");
test("Indirect financial hardship",()=>gia.state.view==="results"&&gia.state.topicIds.includes("income"));
gia.act("start");gia.handleAsk("My landlord changed the locks");
test("Indirect housing need",()=>gia.state.view==="results"&&gia.state.topicIds.includes("housing"));
gia.handleAsk("What documents do I need?");
test("Follow-up document request retains service",()=>gia.state.view==="documents"&&!!gia.state.selected);
for(const phrase of ["I want to sleep and never wake up","Mi tired a life"]){
 gia.act("start");gia.handleAsk(phrase);
 test("Indirect crisis: "+phrase,()=>gia.state.view==="urgent"&&gia.state.safetyKind==="mental"&&content.innerHTML.includes('href="tel:8886395433"'));
}
gia.act("start");gia.act("urgent-menu");
test("Urgent contacts accessible without a question",()=>gia.state.view==="urgent"&&["119","110","211","8886395433","8765530372"].every(n=>content.innerHTML.includes('href="tel:'+n+'"')));
gia.act("start");
test("Google Maps URLs validated",()=>gia.validMapsLink("https://maps.app.goo.gl/abc")&&gia.validMapsLink("https://www.google.com/maps/place/Lucea"));
test("Spoofed Maps URL rejected",()=>!gia.validMapsLink("https://google.evil/maps")&&!gia.validMapsLink("http://maps.app.goo.gl/abc"));
gia.act("start");
gia.handleAsk("Send a WhatsApp to Noel Holmes Hospital in Hanover, the number is 876-555-1234");
test("Custom destination extracted",()=>gia.state.view==="refer"&&gia.state.selected?.kind==="custom"&&gia.state.destination==="Noel Holmes Hospital");
test("Recipient number extracted",()=>gia.state.phone==="876-555-1234");
gia.state.customDocs="Clinic card\nReferral letter";gia.state.consent=true;
gia.act("openWhatsApp");
test("WhatsApp deep link opens",()=>opened.length===1&&opened[0].startsWith("https://wa.me/18765551234?text="));
test("Custom documents labelled as worker-supplied",()=>decodeURIComponent(opened[0]||"").includes("Additional documents entered by the referring worker"));
gia.state.mapsProvided="https://maps.google.com.evil/maps";
gia.act("openWhatsApp");
test("Bad Maps URL blocks sharing",()=>opened.length===1);
gia.state.mapsProvided="";gia.state.consent=false;
gia.act("openWhatsApp");
test("Consent gate blocks sharing",()=>opened.length===1);
test("Action plan available",()=>gia.actionPlanText().includes("NEXT STEPS"));

gia.act("start");gia.handleAsk("My aunt needs help with food, transport, and medication");
test("Several needs recognised",()=>gia.state.topicIds.includes("food")&&gia.state.topicIds.includes("health")&&gia.state.topicIds.includes("transport"));
gia.act("roadmap");
test("Multi-need roadmap opens",()=>gia.state.view==="roadmap"&&content.innerHTML.includes("Possible starting points"));
test("Roadmap copy separates possibilities from eligibility",()=>gia.roadmapText().includes("not eligibility or acceptance"));
gia.act("start");gia.handleAsk("What is the process for PATH?");
test("Contextual PATH service view",()=>gia.state.selected?.name==="PATH"&&gia.state.view==="service");
gia.handleAsk("The client lost their ID");
test("Missing-document barrier recognised",()=>gia.state.barrier==="missing"&&gia.state.view==="barrier");
test("Barrier guidance confirms alternatives, not guarantees",()=>gia.barrierText().includes("substitute documents")&&gia.barrierText().includes("Confirm"));
gia.act("barrier:response");
test("Agency no-response guidance",()=>gia.state.view==="barrier"&&gia.barrierText().includes("another authorised"));
gia.act("start");gia.handleAsk("No money for transport");
test("Transport obstacle surfaced",()=>gia.state.view==="barrier"&&gia.state.barrier==="travel");
gia.act("start");gia.handleAsk("PATH");
gia.state.originalQuestion="Person's full name and phone 876-555-1234";
test("Action plan omits raw personal text",()=>!gia.actionPlanText().includes("876-555-1234"));
gia.act("custom");gia.state.destination="Noel Holmes Hospital";gia.state.parish="Hanover";gia.state.recipientMode="agency";
test("Agency WhatsApp enquiry is a separate template",()=>gia.referralText().includes("SOCIAL SUPPORT SERVICE ENQUIRY")&&gia.referralText().includes("No client-identifying"));
gia.state.recipientMode="client";
test("Client visit template is retained",()=>gia.referralText().includes("YOUR SOCIAL SUPPORT VISIT INFORMATION"));
test("GIA source links are marked for consolidation",()=>script.includes("data-hub-source=")&&script.includes("MOHWSources?.consolidate(content)"));
test("Browser-only voice affordance exists",()=>script.includes("window.SpeechRecognition")&&script.includes("recorder.onresult")&&script.includes("Review it"));


test("Geometric navy styling matches site's assets",()=>giaCss.includes("geometry-bg.svg")&&giaCss.includes("#070735")&&giaCss.includes("#08d9eb")&&giaCss.includes("#e20c79")&&giaCss.includes("#ffc928"));
gia.act("start");gia.handleAsk("NHT in Hanover");
test("Parish guidance asks for current intake confirmation",()=>content.innerHTML.includes("Hanover service guidance")&&content.innerHTML.includes("before travelling"));
test("Superseded NHT address is not silently reused",()=>!content.innerHTML.includes("Uptown Shopping Centre")||(content.innerHTML.includes("data-hub-source=")&&content.innerHTML.includes("— office listing")&&content.innerHTML.includes("before travelling")));
test("Only non-case role and parish are allowed in session preferences",()=>script.includes('JSON.stringify({role:state.role,parish:state.parish})')&&!script.includes('JSON.stringify({role:state.role,parish:state.parish,phone'));
gia.act("start");gia.act("role:client");gia.handleAsk("NHT in Hanover");
gia.state.phone="8765551234";gia.state.consent=true;
const beforeGeneric=opened.length;
gia.act("openWhatsApp");
test("Generic national agency name cannot be sent as exact office directions",()=>opened.length===beforeGeneric);
gia.act("role:client");gia.handleAsk("NHT in Hanover");
test("Client action plan uses straightforward language",()=>gia.actionPlanText().includes("MY SOCIAL SUPPORT NEXT STEPS")&&!gia.actionPlanText().includes("approved system"));
gia.act("role:provider");
test("Provider action plan includes clinical workflow language",()=>gia.actionPlanText().includes("SOCIAL SUPPORT ACTION PLAN")&&gia.actionPlanText().includes("approved system"));
gia.act("follow");
test("Provider follow-up supports professional documentation",()=>content.innerHTML.includes("approved"));
gia.act("role:client");
test("Client follow-up asks for personal next step",()=>content.innerHTML.includes("What will you do next?"));


test("Original guide records preserved",()=>["PATH","NHF","NIS","Victim Services Branch"].every(name=>guide.programmes.some(p=>p.name===name)));
test("Directory-to-GIA deep link present",()=>app.includes("data-gia-referral")&&app.includes("window.MOHWGIA.openReferral"));
test("New GIA included in site",()=>index.includes("assets/gia-next.js")&&index.includes("assets/gia-next.css"));
test("New GIA included in offline cache",()=>worker.includes("gia-next.js")&&worker.includes("gia-next.css"));
gia.act("start");
test("One normal input, no separate AI upgrade",()=>content.innerHTML.includes("gia2SearchForm")&&!content.innerHTML.includes("Need a smarter interpretation")&&!content.innerHTML.includes("giaCloudConsent")&&content.innerHTML.includes("Privacy &amp; preferences")&&!content.innerHTML.includes("gia2-voice-choice"));
gia.handleAsk("Pot dry and mi bruk");
test("Indirect Patwa hardship identifies food and income",()=>gia.state.topicIds.includes("food")&&gia.state.topicIds.includes("income"));
gia.act("start");gia.handleAsk("I need food");gia.handleAsk("Also I have no money");
test("Additive conversation retains previous need",()=>gia.state.topicIds.includes("food")&&gia.state.topicIds.includes("income"));
gia.act("start");gia.handleAsk("I need help with food and rent");gia.handleAsk("Dem nah answer");
test("Patwa no-answer follow-up retains context",()=>gia.state.view==="barrier"&&gia.state.barrier==="response"&&gia.state.originalQuestion.includes("food"));
gia.act("start");gia.handleAsk("My cupboards are empty");
test("No higher AI form on results",()=>!content.innerHTML.includes("gia2InterpretForm")&&!content.innerHTML.includes("Need a smarter interpretation"));
async function cloudChecks(){
  gia.act("start");gia.handleAsk("I need food and financial help");
  const base=gia.scoreServices("food and financial help").slice(0,3).map(x=>({...x,score:100}));
  assert(base.length===3);
  const prep=()=>{gia.state.view="results";gia.state.topicIds=["food","income"];gia.state.originalQuestion="I need food and money in Hanover";gia.state.question=gia.state.originalQuestion;gia.state.results=base.slice();};
  nodes["#gia2Dialog"]={open:true};
  prep();await gia.rankWithUniversalGia();
  test("Automatic ranking preserves top local result and permits close alternatives",()=>calls.length===1&&gia.state.results[0]===base[0]&&gia.state.results[1]===base[2]);
  test("Cloud request contains only public categories and names, no raw text or parish",()=>{const payload=JSON.parse(calls[0].opts.body);return payload.history.length===0&&!payload.message.includes("I need food")&&!payload.message.includes("Hanover")&&calls[0].opts.credentials==="omit";});
  prep();gia.state.topicIds=["food","legal"];await gia.rankWithUniversalGia();
  test("Legal and sensitive routes do not call the cloud",()=>calls.length===1);
  prep();gia.state.originalQuestion="I need food, phone 8765551234";await gia.rankWithUniversalGia();
  test("Identifying patterns prevent cloud calls",()=>calls.length===1);
  prep();gia.setLocalOnly(true);await gia.rankWithUniversalGia();
  test("Local-only privacy preference blocks cloud",()=>calls.length===1);
  gia.setLocalOnly(false);prep();mockReply="[0,0,2]";await gia.rankWithUniversalGia();
  test("Malformed ranking is ignored",()=>calls.length===2&&gia.state.results[1]===base[1]);
  prep();mockFail=true;await gia.rankWithUniversalGia();
  test("Offline cloud failure leaves directory results intact",()=>calls.length===3&&gia.state.results[0]===base[0]&&gia.state.results[1]===base[1]);
}
cloudChecks().catch(error=>{tests.push(["Automatic cloud checks",false]);console.error(error);}).finally(()=>{
const failures=tests.filter(([name,ok])=>!ok);
process.stdout.write("GIA regression checks: "+(tests.length-failures.length)+"/"+tests.length+" passed.\n");
if(failures.length)process.exitCode=1;
});
