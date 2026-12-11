(()=>{'use strict';
const dialog=document.getElementById('hub-download-dialog');if(!dialog)return;
const save=document.getElementById('hub-save-pdf'),ready=document.getElementById('hub-pdf-ready'),again=document.getElementById('hub-save-pdf-again'),native=document.getElementById('hub-open-pdf'),status=document.getElementById('hub-download-status');
let url='',pending=null;
function open(){if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}}
function close(){if(dialog.open&&typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
window.MOHWDownloads={open};
document.addEventListener('click',e=>{if(e.target.closest('[data-hub-download]')){e.preventDefault();open();}});
dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-hub-download-close]'))close();});
async function fetchFile(path){
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),45000);
 try{const response=await fetch(path,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);return await response.arrayBuffer();}
 finally{clearTimeout(timer);}
}
async function prepare(){
 if(url)return url;if(pending)return pending;
 pending=(async()=>{
  const existing=document.getElementById('manual-download')?.getAttribute('href');
  if(existing?.startsWith('blob:')){try{const response=await fetch(existing);if(response.ok){const blob=await response.blob();if(blob.size>0&&(await blob.slice(0,1024).text()).includes('%PDF-'))return URL.createObjectURL(blob);}}catch(_){}}
  const m=JSON.parse(new TextDecoder().decode(await fetchFile('assets/manual/manifest.json')));
  if(!Array.isArray(m.parts)||!m.parts.length||m.parts.length>200||!m.parts.every(p=>/^assets\/manual\/part-\d{2}\.bin$/.test(p))||!Number.isInteger(m.byteLength)||m.byteLength<1||m.byteLength>100*1024*1024)throw Error('Invalid guide manifest');
  const chunks=new Array(m.parts.length);let next=0,complete=0;
  await Promise.all(Array.from({length:Math.min(4,m.parts.length)},async()=>{while(next<m.parts.length){const i=next++;chunks[i]=await fetchFile(m.parts[i]);complete++;status.textContent='Preparing guide… '+Math.round(100*complete/m.parts.length)+'%';}}));
  const blob=new Blob(chunks,{type:'application/pdf'});
  if(blob.size!==m.byteLength||!(await blob.slice(0,1024).text()).includes('%PDF-'))throw Error('Guide file incomplete');
  return URL.createObjectURL(blob);
 })();
 try{url=await pending;return url;}finally{pending=null;}
}
save.addEventListener('click',async()=>{
 if(save.disabled)return;
 save.disabled=true;status.textContent='Preparing the PDF. The file is about 13 MB.';
 try{const href=await prepare();again.href=href;native.href=href;ready.hidden=false;status.textContent='PDF ready. Your browser has been asked to save it. If no download appears, use Save PDF again or Open PDF instead.';again.click();}
 catch(error){console.warn('Download centre:',error);status.textContent='The PDF could not be prepared. Check your connection and tap Download digital guide to retry.';}
 finally{save.disabled=false;}
});
})();