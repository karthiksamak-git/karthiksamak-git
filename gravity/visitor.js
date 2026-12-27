// One quiet visitor at a time. No update loop runs between visits.
function occasionalVisitor(options){
 if(!options.visitors)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const random=(lo,hi)=>lo+(hi-lo)*Math.random();
 const ease=v=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)};
 const wave=t=>Math.sin(t*Math.PI);
 const art=`<svg style="width:100%;height:100%;display:block;overflow:visible" viewBox="0 0 80 136" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round">
<defs>
 <radialGradient id="visit-skin" cx=".33" cy=".24" r=".77"><stop stop-color="#f5ffb2"/><stop offset=".5" stop-color="#cbf96e"/><stop offset=".85" stop-color="#94b847"/><stop offset="1" stop-color="#597033"/></radialGradient>
 <linearGradient id="visit-foil" x2=".6" y2="1"><stop stop-color="#fbfff1"/><stop offset=".4" stop-color="#afbac4"/><stop offset=".65" stop-color="#505a62"/><stop offset="1" stop-color="#141b21"/></linearGradient>
 <linearGradient id="visit-ray" x2="0" y2="1"><stop stop-color="#ebff9d" stop-opacity=".85"/><stop offset="1" stop-color="#cfff67" stop-opacity=".04"/></linearGradient>
</defs>
<g data-part="saucer">
 <g data-part="beam"><path d="M28 25H52L73 133H7Z" fill="url(#visit-ray)"/><ellipse cx="40" cy="131" rx="33" ry="3" fill="#cdff85" opacity=".5"/></g>
 <path d="M18 21Q23 -7 40 5Q57 -7 62 21Z" fill="#192427" stroke="#a4bdc9" stroke-width="2"/>
 <path d="M26 13Q35 4 51 10" stroke="#aff7da" stroke-width="3"/>
 <ellipse cx="40" cy="23" rx="36" ry="9" fill="url(#visit-foil)" stroke="#0a0b0a" stroke-width="2"/>
 <path d="M13 24Q40 33 67 24" stroke="#172328" stroke-width="5"/><path d="M13 24Q40 33 67 24" stroke="#dafe72" stroke-width="3" stroke-dasharray="2 9"/>
</g>
<g data-part="visitor">
 <g stroke="#b1bdc2" stroke-width="6">
  <g data-part="far"><path d="M34 111l-4 10 2 8"/><path d="M30 130h9" stroke-width="8" stroke="#76868c"/></g>
  <g data-part="near"><path d="M47 111l4 9-2 9"/><path d="M48 130h9" stroke-width="8" stroke="#d2d9d5"/></g>
 </g>
 <g data-part="body">
  <path d="M28 89Q19 99 25 115Q38 122 54 114L50 87Z" fill="url(#visit-foil)" stroke="#161e22" stroke-width="2"/>
  <path d="M29 94Q44 101 51 93L51 106Q40 112 28 106Z" fill="#1b2228"/>
  <circle cx="41" cy="102" r="4" fill="#e3fb8c"/><ellipse cx="41" cy="102" rx="8" ry="2" transform="rotate(-25 41 102)" stroke="#dbffa1"/>
  <path d="M51 99Q60 109 65 99" stroke="#a8b4be" stroke-width="6"/><circle cx="65" cy="98" r="4" fill="#cffa77"/>
  <g data-part="head">
   <path d="M34 57Q35 42 23 41" stroke="#aad35e" stroke-width="3"/><circle cx="22" cy="41" r="4" fill="#deff8c"/>
   <path d="M41 48C4 47 3 75 21 88Q40 103 58 89C82 72 72 49 41 48Z" fill="url(#visit-skin)" stroke="#19251a" stroke-width="2"/>
   <g data-part="eyes" fill="#10121c">
    <ellipse cx="30" cy="73" rx="10" ry="13" transform="rotate(-26 30 73)"/>
    <ellipse cx="56" cy="72" rx="9" ry="12" transform="rotate(23 56 72)"/>
    <circle cx="28" cy="67" r="3.2" fill="#fbfff2"/><circle cx="55" cy="66" r="3" fill="#fbfff2"/>
    <path d="M35 79l1 -1m21 0 1 -1" stroke="#acbcd2" stroke-width="2"/>
   </g>
   <path d="M40 87q4 2 7 -1" stroke="#2a3725" stroke-width="2"/>
  </g>
  <g data-part="hand"><path d="M27 97q-11 7-11-3" stroke="#d6e0da" stroke-width="6"/><path d="M17 95l-6-4m6 5-1-8m2 7 3-6" stroke="#c8f567" stroke-width="4"/></g>
 </g>
</g></svg>`;
 const get=id=>document.getElementById(id);
 let timer,raf,seen='',sprite=null,pointer=[-500,-500],lastScroll=-10000;
 const idle=()=>!document.hidden&&!reduced.matches&&!document.body.matches('.inFlight,.paused') &&
   !document.querySelector('dialog[open],#bot[aria-pressed="true"],textarea:focus,input:focus,[contenteditable]:focus') &&
   get('arrival').hidden && performance.now()-lastScroll>1700;
 function next(lo,hi){
   clearTimeout(timer);
   if(document.hidden||reduced.matches)return;
   timer=setTimeout(visit,random(lo,hi)*1000)
 }
 function stop(){
   clearTimeout(timer);cancelAnimationFrame(raf);
   if(sprite){const old=sprite;sprite=null;
    old.style.transition='opacity .22s';old.style.opacity=0;
    setTimeout(()=>old.remove(),245);
   }
 }
 function choose(){
   const w=innerWidth,h=innerHeight;
   const size=Math.round(Math.min(w<600?43:56,Math.max(36,w*.116))*random(.89,1.05));
   const height=1.7*size;
   const blocks=[...document.querySelectorAll('#tabs,#bar>*,.pane:not([hidden]) :is(a,button,h1,h2,h3,textarea,input,p,.tile,.location,.job,#globeBox,#crowd,.monitor,.kicker)')].map(n=>n.getBoundingClientRect()).filter(r=>r.width && r.height && r.top<h && r.bottom>0);
   const types=['peek','tiptoe','pickup'].filter(type=>type!==seen);
   if(Math.random()<.5)types.reverse();
   for(const type of types){
    const edge=type==='peek',step=type==='tiptoe';
    for(let i=0;i<26;i++){
     const right=Math.random()<.5;
     const width=edge?size*.66:step?random(Math.min(w*.24,108),Math.min(w*.32,222)):size*1.6;
     const y=edge?random(70,h-height-84):step?(w<620? h-height-random(97,120):h-height-random(6,24)):random(78,h-height-95);
     const x=right?w-width:0;
     const left=x-6,top=y-4,bottom=y+height+4,end=x+width+6;
     if(top<40||bottom>h||blocks.some(b=>b.left<end&&b.right>left&&b.top<bottom&&b.bottom>top))continue;
     if(pointer[0]>x-58&&pointer[0]<end+55&&pointer[1]>top-48&&pointer[1]<bottom+48)continue;
     return {size,type,right,width,y,w}
    }
   }
 }
 function visit(){
   if(!idle())return next(10,24);
   const spot=choose();
   if(!spot)return next(15,38);
   const {size,type,right,width,y,w}=spot;seen=type;
   const peek=type==='peek',walk=type==='tiptoe',lift=type==='pickup';
   const el=sprite=document.createElement('div');
   el.dataset.visitor=type;el.inert=true;el.setAttribute('aria-hidden','true');
   el.style.cssText='pointer-events:none;position:fixed;z-index:6;top:0;left:0;opacity:0;width:'+size+'px;height:'+size*1.7+'px;filter:drop-shadow(0 3px 5px #000a);will-change:transform;contain:layout style;';
   el.innerHTML=art;
   const parts=Object.fromEntries([...el.querySelectorAll('[data-part]')].map(n=>[n.dataset.part,n]));
   const {near,far,body,hand,head,eyes,visitor,saucer,beam}=parts;
   if(!lift)saucer.remove();
   document.body.appendChild(el);
   const seconds=peek?random(3.9,5.6):walk?random(8.4,12.4):random(4.8,6.2);
   const look=random(.22,.39),blink=random(.43,.56),stride=Math.ceil(width/size*2.2);
   const then=performance.now();
   function animate(now){
     if(el!==sprite)return;
     const t=(now-then)/(seconds*1000);
     if(t>=1||!idle()){stop();next(55,139);return}
     const reveal=ease(t/.24)-ease((t-.78)/.22);
     const reach=walk?(.5-.5*Math.cos(Math.PI*2*ease((t-.02)/.96))):lift?ease(t/.34)-ease((t-.72)/.28):reveal;
     const distance=-size+width*reach;
     const x=right?w-size-distance:distance;
     const phase=reach*stride*Math.PI;
     
     const sign=(right?-1:1)*(walk?1-2*ease((t-.476)/.048):1);
     const offset=lift?-size*.62*ease((t-.43)/.23):0;
     const lean=peek?25*reveal:walk?8:0;
     el.style.transform='translate3d('+x+'px,'+y+'px,0) scaleX('+sign+') rotate('+lean+'deg)';
     el.style.opacity=String(ease(t/.09)-ease((t-.91)/.09));
     const step=walk?Math.sin(phase):0;
     near.setAttribute('transform','rotate('+(32*step)+' 46 111)');
     far.setAttribute('transform','rotate('+(-32*step)+' 34 111)');
     body.setAttribute('transform','translate(0 '+(walk?2.2*Math.abs(step):wave(t*4)*1.6)+')');
     const tilt=8*wave(t*3)-13*wave(ease((t-look)/.29));
     head.setAttribute('transform','rotate('+tilt+' 40 88)');
     hand.setAttribute('transform','rotate('+(peek?-19*wave(t*5):walk?23*step:-26)+' 26 99)');
     const open=1-.94*Math.max(0,1-Math.abs(t-blink)/.025);
     eyes.setAttribute('transform','translate(0 73) scale(1 '+open+') translate(0 -73)');
     if(lift){
       const ascend=ease((t-.45)/.23),shrink=1-ascend*.9;
       visitor.setAttribute('transform','translate(40 '+(80+offset*80/size)+') scale('+shrink+') translate(-40 -80)');
       visitor.style.opacity=1-ease((t-.59)/.1);
       saucer.setAttribute('transform','translate(0 '+(-42*(1-ease(t/.29))-20*ease((t-.71)/.29))+')');
       beam.style.opacity=.8*(ease((t-.31)/.11)-ease((t-.6)/.11));
     }
     raf=requestAnimationFrame(animate);
   }
   raf=requestAnimationFrame(animate)
 }
 function interrupt(){if(sprite){stop();next(56,136)}}
 function retreat(e){
   pointer=[e.clientX,e.clientY];
   if(!sprite)return;
   const r=sprite.getBoundingClientRect();
   if(e.clientX>r.left-47&&e.clientX<r.right+47&&e.clientY>r.top-36&&e.clientY<r.bottom+36)interrupt()
 }
 addEventListener('pointermove',retreat,{passive:true});
 addEventListener('pointerdown',interrupt,{passive:true});
 addEventListener('keydown',interrupt);
 addEventListener('scroll',()=>{lastScroll=performance.now();interrupt()},{passive:true});
 addEventListener('hashchange',interrupt);
 addEventListener('resize',interrupt);
 addEventListener('pagehide',stop);
 const restart=()=>{stop();next(16,42)};
 document.addEventListener('visibilitychange',restart);
 addEventListener('pageshow',e=>{if(e.persisted)restart()});
 reduced.addEventListener('change',restart);
 next(12,28)
}
