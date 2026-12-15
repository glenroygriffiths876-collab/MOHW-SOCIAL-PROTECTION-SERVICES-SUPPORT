/* Privacy-first preview referral generator: data stays in this page, not localStorage. */
(()=>{'use strict';const init=()=>{const target=document.querySelector('#cr-referral') || document.querySelector('#view-referrals .referral-journey');if(!target||document.getElementById('refgen'))return;const wrap=document.createElement('section');wrap.className='refgen';wrap.id='refgen';wrap.setAttribute('aria-labelledby','refgen-title');wrap.innerHTML=`
<div class="refgen-header"><svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#e6f3ff"/><path d="M15 12h13l6 6v19H15zM28 12v7h6M20 26h9M20 31h9" stroke="#1763ac" stroke-width="2.5" fill="none" stroke-linejoin="round"/></svg><div><div class="refgen-eyebrow">Worker tools · Preview prototype</div><h2 id="refgen-title">Smart Referral Generator</h2><p>Prepare a clear referral that a client can present, print or share.</p></div></div>
<div class="refgen-notice"><strong>Demonstration only.</strong> Use fictional details while this public preview is being tested. This is not an authorised referral channel. Do not enter identifiable client or clinical information. Only the client passport can be shared here. Check it together before printing or sharing.</div>
<form id="refgen-form" autocomplete="off"><div class="refgen-grid">
<label>Client name (optional)<input name="client" maxlength="100" placeholder="Fictional client name"></label>
<label>Parish<select name="parish" required><option value="">Select parish</option>${['Hanover','St. James','Westmoreland','Trelawny','St. Elizabeth','Manchester','Clarendon','St. Catherine','Kingston','St. Andrew','St. Thomas','Portland','St. Mary','St. Ann'].map(p=>'<option>'+p+'</option>').join('')}</select></label>
<label>Support category<select name="category"><option value="">Choose support area</option><option>Social assistance</option><option>Housing support</option><option>Healthcare support</option><option>Child and family services</option><option>Disability support</option><option>Employment assistance</option><option>Other</option></select></label>
<label>Receiving agency (verify independently)<input name="agency" required maxlength="120" placeholder="Agency / organisation"></label>
<label>Receiving office or intake contact for this parish<input name="location" required maxlength="400" placeholder="Public intake contact or public office only"></label>
<label>Referring officer (optional)<input name="officer" maxlength="120" placeholder="Fictional officer name"></label><label>Referring organisation (optional)<input name="organisation" maxlength="140" placeholder="Organisation / department"></label><label>Officer telephone number<input name="officerPhone" type="tel" maxlength="30" placeholder="e.g. 876-555-0100"></label><label>Date of referral<input name="referralDate" type="date" required></label>
<label class="full">Professional notes · reason for referral (private)<textarea name="reason" maxlength="850" placeholder="Use non-sensitive fictional information for this preview"></textarea></label>
<label class="full">Professional notes · support requested (private)<textarea name="support" maxlength="450" placeholder="E.g. help understanding application steps"></textarea></label>
</div><label class="refgen-consent"><input type="checkbox" name="fiction" required><span>I confirm this preview contains fictional information only, and I will review the generated document before sharing.</span></label>
<div class="refgen-actions"><button type="submit">Preview client passport</button><button type="button" class="secondary" id="refgen-clear">Clear referral</button></div></form>
<div id="refgen-preview" class="refgen-preview" hidden><h3>Referral preview</h3><pre id="refgen-text"></pre><div class="refgen-grid" id="passport-tools">
<label class="full">WhatsApp number (optional)<input type="tel" autocomplete="off" aria-describedby="refgen-status" id="passport-phone" placeholder="876 555 1234 or +country code"></label>
<label class="full">What to show<select id="passport-mode"><option value="full">Visit details</option><option value="discreet">Discreet card · no service or visit details</option></select></label></div>
<div class="refgen-actions"><button id="refgen-share" type="button">WhatsApp / Share</button><button type="button" id="passport-print">Print passport</button><button id="refgen-word" type="button">Download Word (.docx)</button><button id="refgen-pdf" type="button">Download PDF</button><button class="secondary" id="refgen-summary" type="button">View professional referral</button><button id="refgen-copy" type="button" class="secondary">Copy passport</button><button id="passport-new" class="secondary" type="button">Start new referral</button></div><p class="refgen-status" id="refgen-status" role="status"></p></div>`;
if(target.id==='cr-referral'){
  const guide=document.createElement('details');
  guide.className='cr-disclosure';
  guide.innerHTML='<summary>View the six referral steps</summary>';
  guide.append(target.querySelector('.cr-ref-body'));
  target.append(guide);
  target.before(wrap);
  const safety=target.querySelector('.cr-danger');
  if(safety)wrap.querySelector('.refgen-notice').before(safety);
}else target.insertAdjacentElement('afterend',wrap);
};
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();
})();
