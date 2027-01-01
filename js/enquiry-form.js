/* Enquiry form: checks, sending to /api/enquiry, and product prefill. Used by quilts, cushions and bedding. */
(function(){
  var f=document.getElementById("ah-enquiry-form"); if(!f) return;
  var s=f.querySelector(".status"), btn=f.querySelector("button");
  // One id per enquiry: a second click, a retry after a slow answer, or a lost answer carry the SAME id,
  // so Sutra records the enquiry once. Only success, or an explicit "send as new", mints another.
  function newSubmissionId(){try{var c=window.crypto||window.msCrypto;if(c&&c.randomUUID)return c.randomUUID();var a=new Uint8Array(16);c.getRandomValues(a);a[6]=(a[6]&0x0f)|0x40;a[8]=(a[8]&0x3f)|0x80;var h=[];for(var i=0;i<16;i++){h.push((a[i]+0x100).toString(16).slice(1));}return h.slice(0,4).join("")+"-"+h.slice(4,6).join("")+"-"+h.slice(6,8).join("")+"-"+h.slice(8,10).join("")+"-"+h.slice(10,16).join("");}catch(e){return "m"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,12);}}
  var sid=newSubmissionId(), busy=false;
  function fail(){ s.style.color="#B5302A"; s.innerHTML="Sorry, something went wrong. Please try again, or email <a href='mailto:hello@abhihome.in' style='color:var(--green);'>hello@abhihome.in</a>."; }
  function say(text){ s.style.color="#B5302A"; s.textContent=text; }
  // The earlier version of THIS enquiry was recorded; the edited details were not. Keep them on screen
  // and let the visitor decide to send them as a new enquiry.
  function changed(text){
    say((text||"We already received an earlier version of this enquiry. Your changes have not been sent.")+" ");
    var b=document.createElement("button"); b.type="button"; b.textContent="Send these details as a new enquiry";
    b.style.cssText="background:none;border:0;padding:0;margin-left:4px;color:var(--green);text-decoration:underline;cursor:pointer;font:inherit;";
    b.addEventListener("click",function(){ sid=newSubmissionId(); send(); });
    s.appendChild(b);
  }
  function send(){
    if(busy) return;
    var p=problem(); if(p){ say(p[1]); p[0].focus(); return; }
    var fd=new FormData(f), data={}; fd.forEach(function(v,k){data[k]=v;});
    if(data.company_website){ s.style.color="var(--green)"; s.textContent="Thank you."; f.reset(); return; }
    data.submission_id=sid;
    busy=true; btn.disabled=true; s.style.color="var(--gray-mid)"; s.textContent="Sending...";
    fetch("/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
      .then(function(r){return r.json().catch(function(){return {success:r.ok};});})
      .then(function(j){
        if(j&&j.success){ if(typeof gtag==="function"){ gtag("event","generate_lead",{form_page:location.pathname,product_interest:data.product||"not set"}); } f.reset(); sid=newSubmissionId(); s.style.color="var(--green)"; s.textContent="Thank you. Your enquiry has reached our team. We will reply within 12 working hours."; return; }
        if(j&&j.conflict){ changed(j.message); return; }
        if(j&&j.refresh){ say(j.message||"This page is out of date. Please refresh it and send your enquiry again."); return; }
        fail();
      })
      .catch(fail)
      .finally(function(){ busy=false; btn.disabled=false; });
  }
  // Say what is missing before sending, so a typing slip does not look like a broken form.
  function problem(){
    if(!f.elements.name.value.trim()) return [f.elements.name,"Please enter your name."];
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.elements.email.value.trim())) return [f.elements.email,"Please enter a valid email address so we can reply."];
    if(!f.elements.consent.checked) return [f.elements.consent,"Please tick the box to agree to us replying to your enquiry."];
    return null;
  }
  f.addEventListener("submit",function(e){ e.preventDefault(); send(); });
  // "Request Details" on a product fills in that product, so the enquiry names the design.
  Array.prototype.forEach.call(document.querySelectorAll("[data-enquire]"),function(a){
    a.addEventListener("click",function(){
      var c=a.closest(".product-card"), r=c&&c.querySelector(".product-ref"), n=c&&c.querySelector(".product-name");
      if(r&&n) f.elements.product.value=r.textContent.trim()+" "+n.textContent.trim();
    });
  });
})();
