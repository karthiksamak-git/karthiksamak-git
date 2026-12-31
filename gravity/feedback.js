(()=>{
 const $=id=>document.getElementById(id);
 const form=$('logbook'), note=$('feedbackNote'), state=$('delivery');
 const send=$('sendNote'), label=send.querySelector('span'), copy=$('copyDraft');
 const radio=Array.from(form.querySelectorAll('[name=stars]'));
 const relay='https://orbit-signal-6d2427.v2.appdeploy.ai';
 const endpoint='https://api-v2.appdeploy.ai/app/orbit-signal-6d2427/api/board';
 const preview=window.parent!==window||location.protocol==='about:';
 const undo=$('undoPost'),rows=$('wallRows');
 const refresh=$('reloadWall'),newer=$('wallNewer'),older=$('wallOlder');
 const PAGE=3, cache=new Map();
 let busy=false,pending=null,last=null,version=0,watching=false,loading=false;
 let messages=[],before=null,offset=0,loadedAt=0,confirming=null;
 const rating=()=>form.elements.stars.value;
 const status=(text,kind='')=>{state.dataset.state=kind;state.textContent=text};
 const wallStatus=(text,kind='')=>{$('wallState').dataset.state=kind;$('wallState').textContent=text};
 const node=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el};
 const btn=(title,cls,fn)=>{const x=node('button',cls,title);x.type='button';x.onclick=fn;return x};
 const sound=kind=>form.dispatchEvent(new CustomEvent('boothsound',{detail:kind}));
 const makeId=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 const storageKey=n=>'orbit:public-note:'+n;
 function remember(n,id){
   cache.set(n,id);
   try{localStorage.setItem(storageKey(n),id);return true}catch{return false}
 }
 function receipt(n){
   if(cache.has(n))return cache.get(n);
   try{return localStorage.getItem(storageKey(n))}catch{return null}
 }
 function forget(n){
   cache.delete(n);
   try{localStorage.removeItem(storageKey(n))}catch{}
 }
 function stars(n){
   radio.forEach((x,i)=>x.parentElement.classList.toggle('lit',i<n));
   $('ratingLabel').textContent=n?n+' / 5':'';
 }
 function update(){
   stars(rating());
   $('charCount').textContent=note.value.length+' / 140';
   note.setCustomValidity(note.value&&!note.value.trim()?'Write a message first.':'');
   if(busy)return;
   label.textContent='Post feedback';send.disabled=false;
   if(!undo.hidden)undo.hidden=true;
   status('');
 }
 function lock(on){
   busy=on;
   form.setAttribute('aria-busy',String(on));
   for(const el of [...radio,copy,send,undo])el.disabled=on;
   note.readOnly=on;
 }
 form.addEventListener('input',update);
 form.addEventListener('change',e=>{if(e.target.name==='stars')update()});
 note.addEventListener('input',e=>{if(e.isTrusted&&!e.isComposing&&e.inputType)sound(e.inputType.startsWith('delete')?'erase':'tap')});
 note.addEventListener('keydown',e=>{
   if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229)return;
   e.preventDefault();
   if(!e.repeat&&!busy)form.requestSubmit();
 });
 form.querySelector('.transmit').addEventListener('click',e=>{if(e.target!==note)note.focus()});
 radio.forEach(x=>x.parentElement.addEventListener('pointerenter',e=>{if(!busy&&e.pointerType==='mouse')stars(x.value)}));
 form.querySelector('.stars').addEventListener('pointerleave',()=>stars(rating()));
 // Keep fixed navigation clear of the software keyboard. Keep native selection,
 // composition and text scaling rather than emulating a text input on a canvas.
 const handset=matchMedia('(pointer:coarse),(max-width:800px),(max-height:620px)');
 function fitInput(){
   const visible=window.visualViewport;
   if(document.activeElement!==note||!handset.matches)return;
   const top=visible?.offsetTop||0, height=visible?.height||innerHeight;
   const a=note.getBoundingClientRect(),b=send.getBoundingClientRect();
   if(a.top<top+6 || Math.min(b.bottom,a.bottom+82)>top+height-8){
     const target=Math.max(10,(height-(b.bottom-a.top))*.4);
     window.scrollBy({top:a.top-top-target,behavior:'instant'});
   }
 }
 note.addEventListener('focus',()=>{document.body.classList.add('composing');requestAnimationFrame(fitInput)});
 note.addEventListener('blur',()=>document.body.classList.remove('composing'));
 window.visualViewport?.addEventListener('resize',fitInput);
 function framed(payload){
   return new Promise((resolve,reject)=>{
     const frame=document.createElement('iframe');
     frame.hidden=true;frame.tabIndex=-1;frame.title='Feedback service';
     frame.src=relay+'/';frame.referrerPolicy='no-referrer';
     const timeout=setTimeout(()=>end(null),17500);
     function end(data){
       clearTimeout(timeout);removeEventListener('message',receive);
       frame.remove();data?resolve(data):reject(new Error('unconfirmed'));
     }
     function receive(event){
       if(event.origin!==relay||event.source!==frame.contentWindow)return;
       if(event.data?.type==='orbit-ready')frame.contentWindow.postMessage({type:'orbit-board',payload},relay);
       if(event.data?.type==='orbit-board-result')end(event.data);
     }
     addEventListener('message',receive);document.body.append(frame);
   });
 }
 async function request(payload){
   if(preview)throw Error('preview');
   const ctrl=new AbortController(), timeout=setTimeout(()=>ctrl.abort(),15500);
   let result;
   try{
     const res=await fetch(endpoint,{
       method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
       headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload),signal:ctrl.signal
     });
     if(![403,415,400].includes(res.status))result={status:res.status,data:res.ok?await res.json():{}};
   }catch(e){if(ctrl.signal.aborted)throw e}finally{clearTimeout(timeout)}
   if(!result)result=await framed(payload);
   if(result.status<200||result.status>=300)throw Error(String(result.status));
   return result.data;
 }
 const stamp=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 function render(fresh=0){
   const part=messages.slice(offset,offset+PAGE);
   const nodes=part.map(item=>{
     const mine=!!receipt(item.number);
     const article=node('article',fresh===item.number?'fresh':'');
     const meta=node('div','messageMeta');
     const rating=node('span','postStars','★'.repeat(item.stars));
     rating.append(node('span','','☆'.repeat(5-item.stars)));
     rating.setAttribute('role','img');rating.setAttribute('aria-label',item.stars+' out of 5 stars');
     const date=node('time','',stamp.format(new Date(item.sentAt)));date.dateTime=item.sentAt;
     meta.append(rating,date);
     const message=node('p','',item.message);message.dir='auto';
     article.append(meta,message);
     if(mine){
       const remove=btn('Delete','removePost',()=>{
         if(busy)return;
         confirming=item.number;render();
         rows.querySelector('.keepPost')?.focus({preventScroll:true});
       });
       remove.title='Delete your feedback';remove.setAttribute('aria-label','Delete your feedback');
       meta.append(remove);
       if(confirming===item.number){
         const prompt=node('div','deletePrompt','Delete your post?');
         const keep=btn('Keep','keepPost',()=>{confirming=null;render();refresh.focus({preventScroll:true})});
         const yes=btn('Delete','confirmDelete',()=>withdraw(item.number));
         prompt.append(keep,yes);article.append(prompt);
       }
     }
     return article;
   });
   if(!nodes.length){
     const empty=node('div','emptyWall');
     const radar=node('div','receiver');radar.setAttribute('aria-hidden','true');
     empty.append(radar,node('span','',before?'No posts on this page.':'Be the first to post.'));nodes.push(empty);
   }
   rows.replaceChildren(...nodes);
   newer.disabled=offset===0;
   older.disabled=offset+PAGE>=messages.length&&!before;
   newer.parentElement.hidden=newer.disabled&&older.disabled;
 }
 function totals(counts){
   const total=counts.reduce((a,b)=>a+b,0);
   const score=counts.reduce((a,b,i)=>a+b*(i+1),0);
   const stats=$('wallStats');
   stats.replaceChildren();
   if(total)stats.append(node('strong','',(score/total).toFixed(1)+' ★'),node('span','',total+(total===1?' rating':' ratings')));
   else stats.textContent='No ratings yet';
 }
 function spin(on){
   loading=on;
   refresh.setAttribute('aria-busy',String(on));rows.setAttribute('aria-busy',String(on));
 }
 async function readWall(mode='refresh'){
   if(preview){wallStatus('Public posts are hidden in preview.');return}
   if(loading&&mode==='auto')return;
   const ticket=++version,append=mode==='older';
   spin(true);
   if(!rows.childElementCount)wallStatus('Receiving feedback…');
   try{
     const data=await request({action:'list',before:append?before:null});
     if(ticket!==version)return;
     if(!Array.isArray(data?.messages)||data.counts?.length!==5)throw Error('unconfirmed');
     if(mode==='auto'&&(confirming||offset||busy||rows.contains(document.activeElement)))return;
     const next=append?[...messages,...data.messages]:data.messages;
     const changed=JSON.stringify(next)!==JSON.stringify(messages)||before!==data.before;
     messages=next;before=data.before;loadedAt=Date.now();confirming=null;
     if(append&&offset+PAGE<messages.length)offset+=PAGE;
     if(!append)offset=0;
     if(changed||mode!=='auto'||!rows.childElementCount||rows.querySelector('p.emptyWall'))render();
     totals(data.counts);wallStatus('');
     if(last&&last.number&&!messages.some(x=>x.number===last.number)&&!before){
       undo.hidden=true;last=null;
     }
   }catch(e){
     if(ticket!==version)return;
     if(!rows.childElementCount)rows.replaceChildren(node('p','emptyWall','Feedback is unavailable.'));
     wallStatus(e.message==='429'?'Please wait a minute before refreshing.':'Can’t refresh. Try again.','error');
     loadedAt=Date.now();
   }finally{if(ticket===version)spin(false)}
 }
 function sync(){
   if(!watching||document.hidden||busy||loading||confirming||offset||document.body.dataset.active!=='contact')return;
   if(Date.now()-loadedAt>28000)readWall('auto');
 }
 let timer=0;
 function observe(){
   clearInterval(timer);
   if(document.hidden||document.body.dataset.active!=='contact'||preview||$('booth').hidden)return;
   if(!loadedAt&&!busy&&!loading)readWall('auto');
   if(watching){sync();timer=setInterval(sync,30000)}
 }
 new IntersectionObserver(entries=>{watching=entries[entries.length-1].isIntersecting;observe()}).observe($('booth'));
 document.addEventListener('visibilitychange',observe);
 window.addEventListener('pageshow',observe);
 window.addEventListener('pagehide',()=>clearInterval(timer));
 window.addEventListener('storage',e=>{if(e.key?.startsWith('orbit:public-note:')){cache.clear();loadedAt=0;sync()}});
 refresh.onclick=()=>{if(!busy&&!loading)readWall()};
 newer.onclick=()=>{if(!loading&&!busy){confirming=null;offset=Math.max(0,offset-PAGE);render()}};
 older.onclick=()=>{
   if(loading||busy)return;
   confirming=null;
   if(offset+PAGE<messages.length){offset+=PAGE;render()}
   else if(before)readWall('older');
 };
 async function withdraw(number,fromUndo=false){
   if(busy||preview)return;
   const requestId=receipt(number);
   if(!requestId){wallStatus('Use the browser that posted this feedback.','error');return}
   ++version;spin(false);lock(true);wallStatus('Removing…');
   try{
     const data=await request({action:'withdraw',number,requestId});
     if(data?.removed!==number)throw Error('unconfirmed');
     forget(number);confirming=null;
     if(last?.number===number){
       if(fromUndo&&!note.value&&!rating()){
         note.value=last.message;radio[last.stars-1].checked=true;update();
       }
       last=null;undo.hidden=true;status('Post removed.','ok');
     }
     messages=messages.filter(x=>x.number!==number);offset=0;render();wallStatus('Post removed.');
     await readWall();
   }catch(e){
     wallStatus('Couldn’t remove this post. Try again.','error');
     if(fromUndo)status('Deletion unconfirmed.','error');
   }finally{lock(false)}
 }
 undo.onclick=()=>{if(last)withdraw(last.number,true)};
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(busy||send.disabled)return;
   if(preview){status('Posting is disabled in preview.');return}
   const stars=Number(rating()),message=note.value.trim();
   if(!stars){status('Choose a star rating first.','error');radio[0].focus();return}
   if(!message){note.setCustomValidity('Write a message first.');status('Write a message first.','error');note.focus();return}
   if(!form.reportValidity())return;
   if(!pending||pending.message!==message||pending.stars!==stars){
     pending={action:'publish',visibility:'public',requestId:makeId(),stars,message,website:form.elements.website.value};
   }
   ++version;spin(false);lock(true);label.textContent='Posting…';status('');undo.hidden=true;
   try{
     const data=await request(pending);
     if(!data?.received||!Number.isSafeInteger(data.number)||!Number.isFinite(Date.parse(data.sentAt)))throw Error('unconfirmed');
     const entry={number:data.number,stars,message,sentAt:data.sentAt};
     const saved=remember(entry.number,pending.requestId);
     pending=null;last=entry;confirming=null;
     note.blur();form.reset();lock(false);update();sound('post');
     status(saved?'Posted publicly.':'Posted. Delete before closing this tab.','ok');undo.hidden=false;
     messages=[entry,...messages.filter(i=>i.number!==entry.number)];offset=0;render(entry.number);
     await readWall();
   }catch(err){
     lock(false);label.textContent='Try again';
     if(err.message==='410'){pending=null;status('That post was removed.','error')}
     else status(err.message==='429'?'Please wait a minute and retry.':'Post unconfirmed. Your draft is here.','error');
   }
 });
 copy.onclick=async()=>{
   if(!note.value.trim()){status('Write a message first.');note.focus();return}
   const text=[rating()?'Trip rating: '+rating()+'/5':'',note.value.trim()].filter(Boolean).join('\n\n');
   try{await navigator.clipboard.writeText(text);status('Message copied.')}
   catch{note.focus();note.select();status('Use Copy on your device.')}
 };
 update();
 if(preview)wallStatus('Public posts are hidden in preview.');
 let loaded=false;
 const mount=()=>{
   if(loaded||!['home','contact'].includes(document.body.dataset.active))return;
   loaded=true;
   import('./threeui/scene.js?v=orbit1').catch(()=>{loaded=false});
 };
 new MutationObserver(()=>{observe();mount()}).observe(document.body,{attributes:true,attributeFilter:['data-active']});
 observe();mount();
})();
