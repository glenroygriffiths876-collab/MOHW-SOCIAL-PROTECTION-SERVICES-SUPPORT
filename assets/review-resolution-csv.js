(()=>{'use strict';
const ref=id=>'SPH-'+String(id).padStart(6,'0');
const group=status=>['Verified','Completed'].includes(status)?'resolved':status==='Ready for verification'?'ready':'open';
const label=status=>group(status)==='resolved'?'Resolved':group(status)==='ready'?'Fixed · awaiting confirmation':status==='Reopened'?'Unresolved · reopened':'Unresolved';
function encode(rows){return '\uFEFF'+rows.map(row=>row.map(v=>{let s=String(v??'');if(/^[\s\uFEFF]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');}
function parse(text){
 text=String(text).replace(/^\uFEFF/,'');const rows=[];let row=[],cell='',quoted=false,closed=false;
 const push=()=>{row.push(cell);cell='';closed=false;};const line=()=>{push();if(row.some(x=>x!==''))rows.push(row);row=[];};
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
 if(c===','){push();continue;}if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;line();continue;}
 if(closed)throw Error('Invalid CSV after a quoted field.');if(c==='"'){if(cell!=='')throw Error('Invalid CSV quote.');quoted=true;}else cell+=c;
 }if(quoted)throw Error('Unclosed CSV field.');if(cell||row.length||closed)line();if(!rows.length)throw Error('The CSV is empty.');
 const headers=rows.shift().map(x=>x.trim().toLowerCase());if(new Set(headers).size!==headers.length)throw Error('Duplicate CSV column.');
 for(const k of ['id','resolution_action','updated_at'])if(!headers.includes(k))throw Error('Missing CSV column: '+k);
 return rows.map((row,i)=>{if(row.length!==headers.length)throw Error('Invalid column count on record '+(i+2));return Object.fromEntries(headers.map((h,j)=>[h,row[j]]));});
}
function plan(rows,items){const byRef=new Map(items.map(x=>[ref(x.id),x])),seen=new Set(),changes=[],errors=[];for(const r of rows){
 const action=String(r.resolution_action||'').trim().toLowerCase();if(!action)continue;
 const id=String(r.id||'').trim().toUpperCase();if(seen.has(id)){errors.push(id+': duplicate update');continue;}seen.add(id);
 const item=byRef.get(id);if(!item){errors.push(id+': reference not found');continue;}
 if(!['resolved','fixed','unresolved','reopened'].includes(action)){errors.push(id+': use Resolved, Fixed or Unresolved');continue;}
 if(String(r.updated_at||'').trim()!==String(item.updated_at||'')){errors.push(id+': record has changed since export; download a fresh worklist');continue;}
 const next=['resolved','fixed'].includes(action)?'Ready for verification':'Reopened';
 if(next==='Ready for verification'&&group(item.status)==='resolved'){continue;}
 if(item.status===next&&!String(r.implementation_response||'').trim()&&!String(r.implementation_reference||'').trim())continue;
 const response=String(r.implementation_response||'').trim()||item.response||'',pr=String(r.implementation_reference||'').trim()||item.pr||'';
 if(response.length>6000||pr.length>300){errors.push(id+': implementation response or reference is too long');continue;}
 changes.push({id:item.id,ref:id,expected:item.updated_at,expectedStatus:item.status,status:next,assignee:item.assignee||'',response,pr});
 }return {changes,errors};}
window.MOHWReviewResolution={ref,group,label,encode,parse,plan};
})();