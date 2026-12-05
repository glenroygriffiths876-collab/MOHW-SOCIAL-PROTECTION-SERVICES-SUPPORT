// Run locally on an authorised administrator's computer, never in a shared CI log.
// node provision.mjs <existing-dedicated-D1-UUID> [Cloudflare-account-ID]
// Requires Node 22+, Wrangler installed locally and authorised Cloudflare access.
// Does not change DNS, create a billing plan, enable review, or merge the PR.
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url));
const dbId=process.argv[2],account=process.argv[3];
if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(dbId||'')||(account&&!/^[a-f0-9]{32}$/i.test(account)))throw Error('Supply the dedicated D1 database UUID and optionally the Cloudflare account ID.');
const cfg=JSON.parse(readFileSync(join(dir,'wrangler.example.json'),'utf8'));
cfg.d1_databases[0].database_id=dbId;if(account)cfg.account_id=account;
const config=join(dir,'.wrangler-local-'+randomUUID()+'.json'),scratch=mkdtempSync(join(tmpdir(),'sph-review-'));
const exe=process.platform==='win32'?'npx.cmd':'npx';
function run(args,capture=false){
 const r=spawnSync(exe,['--no-install','wrangler',...args],{cwd:dir,encoding:'utf8',stdio:capture?['ignore','pipe','pipe']:'inherit',shell:process.platform==='win32'});
 if(r.error||r.status!==0)throw Error('Wrangler failed at '+args.slice(0,2).join(' ')+'. Check the account, permissions, or database. No automatic retry.');
 return r.stdout;
}
try{
 writeFileSync(config,JSON.stringify(cfg),{mode:0o600,flag:'wx'});
 run(['whoami','--config',config]);
 run(['d1','execute','REVIEW_DB','--remote','--config',config,'--file',join(dir,'schema.sql'),'--yes']);
 const info=JSON.parse(run(['d1','execute','REVIEW_DB','--remote','--config',config,'--command','SELECT COUNT(*) AS n FROM reviewers','--json'],true));
 if(info?.[0]?.results?.[0]?.n!==0)throw Error('Database is not empty; refusing first-admin bootstrap. Use the existing authorised administrator or approved recovery process.');
 // Fresh 256-bit one-time code; only its hash is written to the database.
 const code=randomBytes(32).toString('hex'),hash=createHash('sha256').update(code).digest('hex'),id=randomUUID(),expiry=Math.floor(Date.now()/1000)+7*86400;
 const sql=join(scratch,'bootstrap.sql');
 writeFileSync(sql,"INSERT INTO reviewers(id,name,organisation,role) VALUES('"+id+"','Initial administrator','Beginning Concepts','admin');\nINSERT INTO invitations(hash,reviewer_id,expires) VALUES('"+hash+"','"+id+"',"+expiry+");\n",{mode:0o600,flag:'wx'});
 // Display the code before inserting so an interrupted deploy cannot strand the initial administrator.
 process.stdout.write('\nSave this one-time code privately now; do not paste it into ChatGPT or GitHub:\n'+code+'\n');
 run(['d1','execute','REVIEW_DB','--remote','--config',config,'--file',sql,'--yes']);
 run(['deploy','--config',config]);
 const origin=cfg.vars.REVIEW_ORIGIN;
 const check=await fetch(origin+'/review-api/availability',{cache:'no-store',redirect:'error'});
 const availability=await check.json();
 if(!check.ok||availability.active!==false||Object.keys(availability).length!==1)throw Error('Live closed-campaign test failed. Do not merge or open the campaign.');
 for(const endpoint of ['feedback','reviewers','audit','session']){
  const r=await fetch(origin+'/review-api/'+endpoint,{cache:'no-store',redirect:'error'});
  if(r.status!==401)throw Error('Unauthenticated '+endpoint+' returned '+r.status+'. Do not merge or open the campaign.');
 }
 console.log('Closed-campaign and unauthenticated access smoke tests passed. Complete the documented security and browser tests before opening the campaign.');
}finally{rmSync(config,{force:true});rmSync(scratch,{recursive:true,force:true})}
