// Feedback stays on the portfolio. Only the anonymous write-only relay is public.
(()=>{
 const $=id=>document.getElementById(id);
 const form=$('logbook'), note=$('feedbackNote'), state=$('delivery');
 const send=$('sendNote'), label=send.querySelector('span'), copy=$('copyDraft');
 const radio=Array.from(form.querySelectorAll('[name=stars]'));
 const relay='https://orbit-signal-6d2427.v2.appdeploy.ai';
 const endpoint='https://api-v2.appdeploy.ai/app/orbit-signal-6d2427/api/feedback';
 const normal='Your rating and message go privately to Karthik.';
 let busy=false, pending=null;
 const rating=()=>form.elements.stars.value;
 const letter=()=>[rating()?'Trip rating: '+rating()+'/5':'',note.value.trim()].filter(Boolean).join('\n\n');
 const status=(text,kind='')=>{state.dataset.state=kind;state.textContent=text};
 function stars(n){
   radio.forEach((x,i)=>x.parentElement.classList.toggle('lit',i<n));
   $('ratingLabel').textContent=n?n+' / 5':'';
 }
 function update(){
   if(busy)return;
   stars(rating());
   note.setCustomValidity(note.value && !note.value.trim()?'Write a message before sending.':'');
   $('charCount').textContent=note.value.length+' / 140';
   $('paper').textContent=letter()||'Waiting for your message…';
   delete send.dataset.sent;
   label.textContent='Send feedback';
   send.disabled=false;
   status(normal);
 }
 form.addEventListener('input',update);
 form.addEventListener('change',update);
 radio.forEach(x=>x.parentElement.addEventListener('pointerenter',e=>{if(!busy && e.pointerType==='mouse')stars(x.value)}));
 form.querySelector('.stars').addEventListener('pointerleave',()=>stars(rating()));
 function lock(on){
   busy=on;
   form.setAttribute('aria-busy',String(on));
   for(const control of [...radio,copy,send])control.disabled=on;
   note.readOnly=on;
 }

 // In browsers where direct cross-origin API calls are blocked, use the same
 // request ID from the relay's own origin. No visitor data goes in a URL.
 function framed(payload){
   return new Promise((resolve,reject)=>{
     const frame=document.createElement('iframe');
     frame.hidden=true;frame.tabIndex=-1;frame.title='Send feedback';
     frame.src=relay+'/';frame.referrerPolicy='no-referrer';
     const timeout=setTimeout(()=>end(null),19000);
     function end(data){
       clearTimeout(timeout);window.removeEventListener('message',receive);
       frame.remove();data?resolve(data):reject(new Error('No confirmation.'));
     }
     function receive(event){
       if(event.origin!==relay || event.source!==frame.contentWindow)return;
       if(event.data?.type==='orbit-ready')frame.contentWindow.postMessage({type:'orbit-send',payload},relay);
       if(event.data?.type==='orbit-response' && event.data.requestId===payload.requestId)end(event.data);
     }
     window.addEventListener('message',receive);
     document.body.append(frame);
   });
 }
 async function deliver(payload){
   const ctrl=new AbortController(), timeout=setTimeout(()=>ctrl.abort(),15500);
   try{
     const res=await fetch(endpoint,{
       method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
       headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),signal:ctrl.signal
     });
     if(res.status===429)return {status:429};
     if(res.status===403 || res.status===415 || res.status===400)return framed(payload);
     return {status:res.status,received:res.ok && (await res.json()).received===true};
   }catch(e){
     if(ctrl.signal.aborted)throw e;
     return framed(payload);
   }finally{clearTimeout(timeout)}
 }
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(busy || send.disabled)return;
   if(window.parent!==window || location.protocol==='about:'){
     status('Sending is disabled in preview.');return;
   }
   if(!note.value.trim()){note.setCustomValidity('Write a message before sending.');note.reportValidity();return}
   if(!form.reportValidity())return;
   const stars=Number(rating()), message=note.value.trim();
   if(!pending||pending.message!==message||pending.stars!==stars){
     const requestId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
     pending={stars,message,requestId,website:form.elements.website.value};
   }
   lock(true);label.textContent='Sending…';status('Sending your feedback…');
   try {
     const result=await deliver(pending);
     if(result.received!==true)throw Error(result.status===429?'busy':'unconfirmed');
     pending=null;lock(false);form.reset();
     note.dispatchEvent(new Event('input',{bubbles:true}));
     label.textContent='Sent';send.disabled=true;send.dataset.sent='';
     status('Thanks! Your feedback reached Karthik.','ok');
   }catch(err){
     lock(false);label.textContent='Try again';
     status(err.message==='busy'?'Please wait a minute, then try again.':'Delivery unconfirmed. Your note is still here. Try again.','error');
   }
 });
 copy.onclick=async()=>{
   if(!note.value.trim()){note.setCustomValidity('Write a message before copying.');note.reportValidity();return}
   try{await navigator.clipboard.writeText(letter());status('Feedback copied.')}
   catch{note.focus();note.select();status('Message selected. Use Copy on your device.')}
 };
 update();
 let loaded=false;
 const mount=()=>{
   if(loaded||!['home','contact'].includes(document.body.dataset.active))return;
   loaded=true;
   import('./threeui/scene.js?v=orbit1').catch(()=>{loaded=false});
 };
 new MutationObserver(mount).observe(document.body,{attributes:true,attributeFilter:['data-active']});
 mount();
})();
