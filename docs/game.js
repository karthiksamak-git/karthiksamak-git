"use strict";
const $ = id => document.getElementById(id);
const canvas = $("track"), ctx = canvas.getContext("2d"), ship = new Image();
ship.src = "ship.svg";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const cyan = "#64fff3", pink = "#ff367b", gold = "#ffdb79";
let w,h,scale,roadTop,deck,wide,unit;
function resize() {
  w=canvas.clientWidth; h=canvas.clientHeight;
  const dpr=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  roadTop=h*.587; deck=h*.803;
  wide=Math.min(w*.475,h*.63); unit=wide/1.5; scale=Math.min(unit/300,h/940);
}
resize(); window.addEventListener("resize",resize);
let mode="intro",best=0,clock=0,last=0,elapsed=0,lane=0,x=0,score=0,shields=3,streak=0,phase=0;
let objects=[],burst=[],next=0,flash=0,notice=0,sound=false,audio,swipe;
try { best=Number(localStorage.getItem("ks-vector-best"))||0 } catch {}
function record(){ $("best").textContent="Personal best  /  "+String(best).padStart(4,"0") }
record();
function tone(f,duration=.09,type="sine") {
  if(!audio || !sound)return;
  const osc=audio.createOscillator(), vol=audio.createGain(), t=audio.currentTime;
  osc.type=type;osc.frequency.value=f;osc.connect(vol);vol.connect(audio.destination);
  vol.gain.setValueAtTime(.045,t);vol.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.start();osc.stop(t+duration);
}
$("sound").onclick=()=>{
  try{
    audio ||= new AudioContext(); audio.resume();sound=!sound;
    $("sound").textContent=sound?"Sound on":"Sound off";$("sound").setAttribute("aria-pressed",String(sound));
    tone(650,.16);
  }catch{$("sound").textContent="No audio"}
};
function setMode(value){
  mode=value; const active=mode==="play";
  $("hud").hidden=$("pause").hidden=!active;
  $("menu").hidden=active;
  $("hint").hidden=!active;
  $("steer").textContent=active?"← →   /   Swipe   /   P to pause":"Arrow keys   /   A D   /   Swipe";
  if(!active) $("go").focus({preventScroll:true});
}
function hud(){
  $("score").textContent=String(score).padStart(4,"0");
  $("time").textContent=Math.ceil(Math.max(0,45-elapsed))+"s";
  $("life").textContent="◆".repeat(shields)+"◇".repeat(3-shields);
  $("life").setAttribute("aria-label",shields+" shields");
}
function message(text,ttl){ $("hint").textContent=text; notice=ttl }
function start(){
  if(mode==="play")return;
  if(mode!=="pause"){
    shields=3; elapsed=score=phase=streak=lane=x=flash=0;
    next=2.1;objects=[];burst=[];hud();message("Collect the cyan crystals",1.55);
    $("sky").style.filter="";
  }
  setMode("play");tone(440); last=performance.now();
}
$("go").onclick=start;
function pause(){
  if(mode!=="play")return;
  $("title").textContent="PAUSED";$("eyebrow").textContent="Run on hold";
  $("help").textContent=score+" points · "+Math.ceil(45-elapsed)+" seconds remaining";
  $("go").textContent="Resume run ▶"; setMode("pause");
}
$("pause").onclick=pause;
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
window.addEventListener("blur",pause);
$("projects").onclick=()=>{pause();$("panel").showModal()};
function finish(){
  const won=shields>0;
  if(won)score+=shields*100;
  const high=score>best;
  if(high){best=score;try{localStorage.setItem("ks-vector-best",String(best))}catch{}}
  record(); $("eyebrow").textContent=high?"New personal best":"Bengaluru / Night circuit";
  $("title").textContent=won?"FINISH LINE":"RUN OVER";
  $("help").textContent=score+" points · "+(won?shields*100+" shield bonus included":Math.floor(elapsed)+" seconds survived");
  $("go").textContent="Play again ↻";setMode("end");tone(won?880:100,.42);
}
function steer(d){
  if(mode==="pause" || mode==="end")return;
  lane=Math.max(-1,Math.min(1,lane+d));tone(280+lane*30,.045);
}
$("left").onclick=()=>steer(-1); $("right").onclick=()=>steer(1);
window.addEventListener("keydown",e=>{
  if($("panel").open||e.metaKey||e.altKey||e.ctrlKey)return;
  const k=e.key.toLowerCase();
  if(["arrowleft","arrowright","a","d"].includes(k)){
    e.preventDefault();if(!e.repeat)steer(k==="arrowleft"||k==="a"?-1:1);
  }else if((k==="p"||k==="escape")&&!e.repeat){
    if(mode==="play")pause();else if(mode==="pause")start();
  }else if((k===" "||k==="enter")&&!e.repeat&&!e.target.closest("a,button")){
    e.preventDefault();start();
  }
});
canvas.onpointerdown=e=>{swipe=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=e=>{if(swipe!=null&&Math.abs(e.clientX-swipe)>20)steer(Math.sign(e.clientX-swipe));swipe=null};
canvas.onpointercancel=()=>{swipe=null};
function spawn(){
  const safe=Math.floor(Math.random()*3)-1;
  const others=[-1,0,1].filter(n=>n!==safe);
  if(Math.random()<.5)others.reverse();
  const travel=1.9-.58*next/45;
  const add=(l,gem)=>objects.push({l,gem,arrival:next,travel});
  add(safe,true);
  if(next>4)add(others[0],false);
  if(next>20&&Math.random()<.38)add(others[1],false);
  next+=1.17-.45*next/45;
}
function hit(obj){
  if(obj.gem){
    streak++;const pts=50*Math.min(4,1+Math.floor(streak/4));score+=pts;
    message("+"+pts+"   ◆   "+streak+" in a row",.59);tone(525+Math.min(streak,12)*48,.2);
  }else{
    shields--;streak=0;flash=.28;message("Shield lost",.65);tone(105,.28,"triangle");
  }
  if(!reduced.matches)for(let n=0;n<28;n++)burst.push({x:w/2+x*unit,y:deck,vx:(Math.random()-.5)*530,vy:-Math.random()*345,t:.6,c:obj.gem?cyan:pink});
}
function update(dt){
  if(mode==="pause")return;
  x+=(lane-x)*(1-Math.exp(-21*dt));
  if(mode==="play"||!reduced.matches)clock+=dt*(mode==="play"?1+elapsed/58:.43);
  flash=Math.max(0,flash-dt);
  for(const p of burst){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*820;p.t-=dt}
  burst=burst.filter(p=>p.t>0);
  if(mode!=="play")return;
  elapsed+=dt;notice-=dt;if(notice<=0)$("hint").textContent="";
  if(elapsed>=15*(phase+1)&&phase<2){
    phase++;$("sky").style.filter="hue-rotate("+(phase===1?45:-38)+"deg)";
    message(phase===1?"Sector 02   /   Overdrive":"Final sector",1);
  }
  if(next<44.9&&next-elapsed<=2)spawn();
  for(const o of objects){
    if(o.arrival<=elapsed&&!o.done){
      o.done=true;
      if(Math.abs(x-o.l)<.49){hit(o);o.taken=true}
      else if(o.gem)streak=0;
    }
  }
  objects=objects.filter(o=>!o.taken&&elapsed-o.arrival<.23);
  hud();if(shields<=0||elapsed>=45)finish();
}
function stroke(x1,y1,x2,y2,c,width){
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
}
function poly(points,color){
  ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
function road(){
  const mid=w/2,dy=deck-roadTop;
  const glow=ctx.createLinearGradient(0,roadTop,0,h);
  glow.addColorStop(0,"#852189");glow.addColorStop(.24,"#240e53");glow.addColorStop(1,"#070a25");
  ctx.fillStyle=glow;ctx.fillRect(0,roadTop,w,h-roadTop);
  const point=(l,z)=>mid+l*unit*(.08+.92*z);
  for(let i=-12;i<=12;i++)stroke(point(i+.5,0),roadTop,point(i+.5,2),roadTop+dy*2,"#67309c",1.2);
  poly([point(-1.5,0),roadTop,point(1.5,0),roadTop,point(1.5,2),roadTop+2*dy,point(-1.5,2),roadTop+2*dy],"#080e33cc");
  for(let i=0;i<22;i++){
    const z=2*Math.pow((i+clock*5)%22/22,3);
    const y=roadTop+z*dy;
    stroke(0,y,w,y,"#ae40ff60",1+z);
  }
  for(const l of [-1.5,-.5,.5,1.5]){
    const edge=Math.abs(l)>1,c=edge?"#ff55bc":"#50dfff";
    ctx.shadowColor=c;ctx.shadowBlur=12;
    stroke(point(l,0),roadTop,point(l,2),roadTop+2*dy,c,edge?4:1.6);
    ctx.shadowBlur=0;
    if(edge)for(let i=0;i<9;i++){
      const z=1.9*Math.pow((i+clock*2)%9/9,2.6);
      const a=point(l,z),b=roadTop+z*dy;
      stroke(a,b,a,b-z*64*scale,"#ff44a7",3+z*7);
      stroke(a,b,a,b-z*64*scale,"#fff6f3",1+z*2);
    }
  }
}
function drawItem(l,z,gem){
  if(z<=0||z>2)return;
  const px=w/2+l*unit*(.08+.92*z),py=roadTop+(deck-roadTop)*z;
  ctx.save();ctx.translate(px,py);ctx.scale(.08+.92*z,.08+.92*z);
  ctx.shadowBlur=16;ctx.shadowColor=gem?cyan:pink;
  if(gem){
    const a=Math.min(38,unit*.19),d=a*(.72+.25*Math.cos(clock*6));
    ctx.translate(0,-a*.58);
    poly([0,-a,d,0,0,a,-d,0],cyan);poly([0,-a,d,0,0,a],"#109eee");poly([0,-a,0,0,-d,0],"white");
  }else{
    const a=unit*.39,b=Math.min(65,unit*.34);
    ctx.fillStyle=pink;ctx.fillRect(-a,-b,2*a,b);ctx.shadowBlur=0;
    ctx.fillStyle="#601139";ctx.fillRect(-a+3,-b+3,2*a-6,b-6);
    for(let i=-.7;i<.9;i+=.46)stroke(i*a-5,-5,i*a+5,-b+5,"#ff6683",Math.max(4,a*.14));
  }
  ctx.restore();
}
function render(){
  ctx.clearRect(0,0,w,h);road();
  if(mode==="play"||mode==="pause"){
    for(let i=objects.length-1;i>=0;i--){
      const o=objects[i],u=1+(elapsed-o.arrival)/o.travel;
      drawItem(o.l,Math.pow(Math.max(0,u),2.6),o.gem);
    }
  }else{
    drawItem(-1,.64,true);drawItem(1,.5,false);drawItem(0,.25,true);
  }
  const sx=w/2+x*unit, sy=deck+Math.sin(clock*6)*3;
  ctx.save();ctx.translate(sx,sy);ctx.rotate((lane-x)*.25);
  const dx=Math.min(unit*.99,h*.211);
  const plume=ctx.createLinearGradient(0,0,0,dx*.62);
  plume.addColorStop(0,cyan);plume.addColorStop(1,"#00caff00");
  poly([-dx*.09,dx*.1,dx*.09,dx*.1,dx*.18,dx*.65,-dx*.18,dx*.65],plume);
  if(ship.naturalWidth)ctx.drawImage(ship,-dx/2,-dx*.29,dx,dx*.672);
  ctx.restore();
  for(const p of burst){ctx.globalAlpha=p.t/.6;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,5,5)}
  ctx.globalAlpha=1;
  if(flash>0&&!reduced.matches){ctx.fillStyle="rgba(255,30,85,"+flash+")";ctx.fillRect(0,0,w,h)}
}
function frame(t){
  const dt=Math.min(.08,Math.max(0,(t-last)/1000));last=t;update(dt);render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
