// Dedicated same-origin Cloudflare Worker route /review-api/*; never serve public site assets.
const SECTIONS=['about','services','referrals','decision','manual','programmes','categories','contacts','map','gia','accessibility','client','professional','general'];
const TYPES=['Addition','Removal','Adjustment','Correction','Functionality','Accessibility','Design','Approval recommendation','Other'];
const STATUSES=['Submitted','Under review','Clarification requested','Accepted','In development','Ready for verification','Verified','Completed','Deferred','Duplicate','Not accepted','Reopened'];
const PRIORITIES=['Normal','High','Critical'];
const cookie='__Host-sph_review';
const now=()=>Math.floor(Date.now()/1000);
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...extra}});
const bad=(message,status=400)=>json({error:message},status);
const str=(x,max)=>typeof x==='string'&&x.length<=max?x.trim():null;
const audit=(db,actor,action,id=null,detail='')=>db.prepare('INSERT INTO audit(actor,action,feedback_id,detail) VALUES(?,?,?,?)').bind(actor,action,id,detail);
const setCookie=t=>cookie+'='+t+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800';
const clearCookie=cookie+'=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0';
async function body(req){if(!req.headers.get('content-type')?.startsWith('application/json'))throw new Error('bad input');const reader=req.body?.getReader();if(!reader)throw new Error('bad input');let size=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16000){await reader.cancel();throw new Error('bad input');}parts.push(value)}const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length}const b=JSON.parse(new TextDecoder().decode(bytes));if(!b||typeof b!=='object'||Array.isArray(b))throw new Error('bad input');return b}
async function session(req,db){const t=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);if(!t||!(/^[a-f0-9]{64}$/).test(t))return null;const h=await hash(t);return db.prepare('SELECT r.id,r.name,r.organisation,r.role,s.hash AS session_hash FROM sessions s JOIN reviewers r ON r.id=s.reviewer_id WHERE s.hash=? AND s.expires>? AND r.revoked=0').bind(h,now()).first()}
export default {async fetch(req,env){try{
 const u=new URL(req.url),db=env.REVIEW_DB;
 if(u.origin!==env.REVIEW_ORIGIN||!u.pathname.startsWith('/review-api/'))return bad('Not found',404);
 const path=u.pathname.slice('/review-api/'.length),method=req.method;
 if(!['GET','POST'].includes(method))return bad('Method not allowed',405);
 if(method==='POST'&&req.headers.get('origin')!==env.REVIEW_ORIGIN)return bad('Forbidden',403);
 if(!db)return bad('Review service unavailable',503);
 const active=async()=>Boolean((await db.prepare('SELECT active FROM settings WHERE id=1').first())?.active);
 // Public discovery returns only the campaign flag; never reviewer information.
 if(path==='availability'&&method==='GET')return json({active:await active()});
 if(path==='login'&&method==='POST'){
  const b=await body(req),code=str(b.code,64);if(!code||!(/^[a-f0-9]{64}$/).test(code))return bad('Invalid or expired invitation',401);
  const h=await hash(code);
  const invite=await db.prepare("UPDATE invitations SET used=CASE WHEN expires=253402300799 AND reviewer_id IN (SELECT id FROM reviewers WHERE role='admin' AND revoked=0) THEN 0 ELSE 1 END WHERE hash=? AND used=0 AND expires>? AND reviewer_id IN (SELECT id FROM reviewers WHERE revoked=0 AND (role='admin' OR (SELECT active FROM settings WHERE id=1)=1)) RETURNING reviewer_id").bind(h,now()).first();
  if(!invite)return bad('Invalid or expired invitation',401);
  const t=token(),sh=await hash(t);
  await db.batch([db.prepare('INSERT INTO sessions(hash,reviewer_id,expires) VALUES(?,?,?)').bind(sh,invite.reviewer_id,now()+28800),audit(db,invite.reviewer_id,'login')]);
  return json({ok:true},200,{'Set-Cookie':setCookie(t)});
 }
 const s=await session(req,db);if(!s)return bad('Sign in required',401);
 const admin=s.role==='admin';
 if(path==='logout'&&method==='POST'){await db.prepare('DELETE FROM sessions WHERE hash=?').bind(s.session_hash).run();return json({ok:true},200,{'Set-Cookie':clearCookie})}
 if(path==='session'&&method==='GET')return json({name:s.name,role:s.role,active:await active()});
 if(!admin&&!await active())return bad('Review campaign is closed',403);
 if(path==='feedback'&&method==='GET'){
  const sql='SELECT f.*,r.name AS reviewer,r.organisation FROM feedback f JOIN reviewers r ON f.reviewer_id=r.id';
  const q=admin?db.prepare(sql+' ORDER BY f.id DESC'):db.prepare(sql+' WHERE f.reviewer_id=? ORDER BY f.id DESC').bind(s.id);
  const rows=(await q.all()).results;return json({items:rows});
 }
 if(path==='feedback'&&method==='POST'){
  const b=await body(req),comment=str(b.comment,6000),context=str(b.context??'',300),version=str(b.version??'',100);
  if(!comment||context===null||version===null||!SECTIONS.includes(b.section)||!TYPES.includes(b.category)||!PRIORITIES.includes(b.priority))return bad('Check required fields');
  const r=await db.prepare("INSERT INTO feedback(reviewer_id,section,context,version,category,priority,comment) SELECT ?,?,?,?,?,?,? WHERE (SELECT active FROM settings WHERE id=1)=1 AND EXISTS(SELECT 1 FROM reviewers WHERE id=? AND revoked=0) RETURNING id").bind(s.id,b.section,context,version,b.category,b.priority,comment,s.id).first();
  if(!r)return bad('Review campaign is closed',403);
  return json({id:r.id,reference:'SPH-'+String(r.id).padStart(6,'0')},201);
 }
 if(path==='verify'&&method==='POST'){
  const b=await body(req);if(!Number.isSafeInteger(b.id)||!['Verified','Reopened'].includes(b.status))return bad('Invalid verification');
  const r=await db.prepare("UPDATE feedback SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND reviewer_id=? AND status='Ready for verification' AND (SELECT active FROM settings WHERE id=1)=1 RETURNING id").bind(b.status,b.id,s.id).first();
  if(!r)return bad('Item unavailable for verification',409);
  await audit(db,s.id,'stakeholder verification',b.id,b.status).run();return json({ok:true});
 }
 if(!admin)return bad('Forbidden',403);
 if(path==='campaign'&&method==='POST'){
  const b=await body(req);if(typeof b.active!=='boolean')return bad('Invalid campaign setting');
  const changes=[db.prepare('UPDATE settings SET active=? WHERE id=1').bind(Number(b.active)),audit(db,s.id,'campaign',null,b.active?'opened':'closed')];
  if(!b.active){changes.push(db.prepare("DELETE FROM sessions WHERE reviewer_id IN (SELECT id FROM reviewers WHERE role='reviewer')"),db.prepare("UPDATE invitations SET used=1 WHERE reviewer_id IN (SELECT id FROM reviewers WHERE role='reviewer')"));}
  await db.batch(changes);return json({active:b.active});
 }
 if(path==='invite'&&method==='POST'){
  const b=await body(req),name=str(b.name,120),org=str(b.organisation,160);
  if(!name||!org||!['admin','reviewer'].includes(b.role))return bad('Check invitation details');
  const id=crypto.randomUUID(),code=token(),h=await hash(code);
  await db.batch([db.prepare('INSERT INTO reviewers(id,name,organisation,role) VALUES(?,?,?,?)').bind(id,name,org,b.role),db.prepare('INSERT INTO invitations(hash,reviewer_id,expires) VALUES(?,?,?)').bind(h,id,now()+86400*7),audit(db,s.id,'invited',null,id)]);
  return json({code,expiresInDays:7},201);
 }
 if(path==='reviewers'&&method==='GET')return json({items:(await db.prepare('SELECT id,name,organisation,role,revoked FROM reviewers ORDER BY name').all()).results});
 if(path==='reissue'&&method==='POST'){
  const b=await body(req),id=str(b.id,100);if(!id)return bad('Invalid reviewer');
  const r=await db.prepare('SELECT id FROM reviewers WHERE id=? AND revoked=0').bind(id).first();if(!r)return bad('Reviewer unavailable',404);
  const code=token();await db.batch([db.prepare('UPDATE invitations SET used=1 WHERE reviewer_id=?').bind(id),db.prepare('DELETE FROM sessions WHERE reviewer_id=?').bind(id),db.prepare('INSERT INTO invitations(hash,reviewer_id,expires) VALUES(?,?,?)').bind(await hash(code),id,now()+86400*7),audit(db,s.id,'reissued',null,id)]);return json({code});
 }
 if(path==='revoke'&&method==='POST'){
  const b=await body(req),id=str(b.id,100);if(!id||id===s.id)return bad('Cannot revoke this account');
  await db.batch([db.prepare('UPDATE reviewers SET revoked=1 WHERE id=?').bind(id),db.prepare('DELETE FROM sessions WHERE reviewer_id=?').bind(id),db.prepare('UPDATE invitations SET used=1 WHERE reviewer_id=?').bind(id),audit(db,s.id,'revoked',null,id)]);return json({ok:true});
 }
 if(path==='update'&&method==='POST'){
  const b=await body(req),assignee=str(b.assignee??'',120),response=str(b.response??'',6000),pr=str(b.pr??'',300);
  if(!Number.isSafeInteger(b.id)||!STATUSES.includes(b.status)||assignee===null||response===null||pr===null)return bad('Invalid update');
  if(!await db.prepare('SELECT id FROM feedback WHERE id=?').bind(b.id).first())return bad('Item not found',404);
  await db.batch([db.prepare('UPDATE feedback SET status=?,assignee=?,response=?,pr=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(b.status,assignee,response,pr,b.id),audit(db,s.id,'feedback update',b.id,JSON.stringify({status:b.status,assignee,response,pr}))]);return json({ok:true});
 }
 if(path==='audit'&&method==='GET')return json({items:(await db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 1000').all()).results});
 return bad('Not found',404);
 }catch(e){return bad(e instanceof SyntaxError||e.message==='bad input'?'Invalid request':'Review service unavailable',e instanceof SyntaxError||e.message==='bad input'?400:503)}}};
