(()=>{
 const $=id=>document.getElementById(id);
 const form=$('logbook'), note=$('feedbackNote'), state=$('delivery');
 const radio=Array.from(form.querySelectorAll('input'));
 const status='Review and send in your email app.';
 const rating=()=>form.elements.stars.value;
 const letter=()=>[rating()?'Trip rating: '+rating()+'/5':'',note.value.trim()].filter(Boolean).join('\n\n');
 function stars(n){
   radio.forEach((x,i)=>x.parentElement.classList.toggle('lit',i<n));
   $('ratingLabel').textContent=n?n+' / 5':'';
 }
 function update(){
   stars(rating());note.setCustomValidity('');
   $('charCount').textContent=note.value.length+' / 140';
   $('paper').textContent=letter()||'Waiting for your message…';
   state.textContent=status;
 }
 form.addEventListener('input',update);
 form.addEventListener('change',update);
 radio.forEach(x=>x.parentElement.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')stars(x.value)}));
 form.querySelector('.stars').addEventListener('pointerleave',()=>stars(rating()));
 function valid(){
   note.setCustomValidity(note.value.trim()?'':'Write a message before sending.');
   return note.reportValidity();
 }
 form.addEventListener('submit',e=>{
   e.preventDefault();if(!valid())return;
   const address=$('mail').getAttribute('href');
   if(!address?.startsWith('mailto:')){state.textContent='Use Copy note to save your message.';return}
   state.textContent='If email didn’t open, copy your note instead.';
   location.href=address.split('?')[0]+'?subject='+encodeURIComponent('Portfolio feedback')+'&body='+encodeURIComponent(letter());
 });
 $('copyDraft').onclick=async()=>{
   if(!valid())return;
   try{await navigator.clipboard.writeText(letter());state.textContent='Feedback copied.'}
   catch{note.focus();note.select();state.textContent='Message selected. Use Copy on your device.'}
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
