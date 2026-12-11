(()=>{"use strict";
 const parishes=["Hanover","St. James","Westmoreland","Trelawny","St. Elizabeth","Manchester","Clarendon","St. Ann","St. Mary","Portland","St. Thomas","St. Catherine","St. Andrew","Kingston"];
 const selectors=["#dc-parish","#ad-parish","#refgen-form [name=parish]"];
 const get=()=>{try{const p=JSON.parse(sessionStorage.getItem("mohw-gia-context")||"{}").parish;return parishes.includes(p)?p:""}catch{return ""}};
 function set(p){if(!parishes.includes(p))return;try{const context=JSON.parse(sessionStorage.getItem("mohw-gia-context")||"{}");sessionStorage.setItem("mohw-gia-context",JSON.stringify({role:context.role||"",parish:p}));}catch{}window.MOHWGIA?.setParish?.(p);}
 function prefill(){const p=get();if(!p)return;for(const selector of selectors){const s=document.querySelector(selector);if(!s||!s.closest(".view.active")||parishes.includes(s.value)||![...s.options].some(o=>o.value===p))continue;s.value=p;s.dispatchEvent(new Event("change",{bubbles:true}));}}
 document.addEventListener("change",e=>{if(e.target.matches?.(selectors.join(",")))set(e.target.value)});
 document.addEventListener("DOMContentLoaded",()=>{let active="";const observer=new MutationObserver(()=>{const view=document.querySelector(".view.active")?.id||"";if(view!==active){active=view;prefill();}else {const s=document.querySelector(".view.active #ad-parish");if(s&&s.options.length>1&&!s.dataset.parishPrefill){s.dataset.parishPrefill="1";prefill();}}});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});prefill();});
 window.MOHWParish={get,set,prefill};
})();