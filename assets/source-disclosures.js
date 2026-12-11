/* Evidence stays available without competing with practical service actions. */
(()=>{'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function safe(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function markup(items){
  const groups=new Map();
  for(const item of items||[]){const url=safe(item?.url||item?.sourceUrl||item?.officialUrl);if(!url)continue;
   const label=String(item.label||item.field||'Reference').trim();if(!groups.has(url))groups.set(url,new Set());groups.get(url).add(label);}
  if(!groups.size)return '';
  return '<details class="hub-sources"><summary>Sources &amp; references <span aria-hidden="true">('+groups.size+')</span></summary><ul>'+[...groups].map(([url,labels])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc([...labels].join(' · '))+'</a></li>').join('')+'</ul></details>';
 }
 function consolidate(root){
  if(!root)return;
  const items=[];
  for(const link of root.querySelectorAll('a[data-hub-source]')){items.push({url:link.href,label:link.dataset.hubSource||link.textContent.trim()});link.remove();}
  if(items.length)root.insertAdjacentHTML('beforeend',markup(items));
 }
 const style=document.createElement('style');style.textContent=`
 .hub-sources{box-sizing:border-box;display:block;max-width:100%;min-width:0;margin:18px 0 4px;padding:8px 0;border-top:1px solid #cbd8e6;background:transparent;color:inherit;font-size:.9rem;line-height:1.5;text-align:left}
 .hub-sources summary{display:list-item;cursor:pointer;font-weight:650;color:inherit;min-height:44px;padding:10px 4px;overflow-wrap:anywhere}
 .hub-sources summary span{font-weight:400}
 .hub-sources ul{padding:0 8px 0 22px;margin:4px 0 10px;max-width:100%}
 .hub-sources li{margin:5px 0;overflow-wrap:anywhere}.hub-sources a{text-decoration:underline!important;color:#174e82;overflow-wrap:anywhere}
 .hub-sources summary:focus-visible,.hub-sources a:focus-visible{outline:3px solid #925900;outline-offset:3px}
 html.p2-contrast .hub-sources a{color:inherit!important}
 @media print{.hub-sources{display:none!important}}
 `;document.head.append(style);
 window.MOHWSources={markup,consolidate,safe};
})();