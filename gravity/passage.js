'use strict';

// Perspective star volume, exhaust and the exit planet. Reuse the portfolio's
// Earth data and bake a single lit sphere, off the flight's hot path.
function passageSky(canvas) {
  const c=canvas.getContext('2d',{alpha:true});
  const tau=Math.PI*2, mix=(a,b,t)=>a+(b-a)*t;
  const fade=(a,b,n)=>{const k=Math.max(0,Math.min(1,(n-a)/(b-a)));return k*k*(3-2*k)};
  let w=0,h=0,ratio=1,seed=42781,orb=null,loading=false;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const dust=Array.from({length:740},()=>({x:random(),y:random(),a:random()*tau,r:.09+random(),z:random(),k:random(),v:.2+random()}));
  function cached(n) {const a=document.createElement('canvas');a.width=a.height=n;return a}
  const glows=['216,255,121','240,245,255','169,194,216','255,215,145'].map(rgb=>{
    const a=cached(192),p=a.getContext('2d'),g=p.createRadialGradient(96,96,0,96,96,96);
    for(const [t,o] of [[0,1],[.11,.69],[.32,.28],[.66,.06],[1,0]])g.addColorStop(t,'rgba('+rgb+','+o+')');
    p.fillStyle=g;p.fillRect(0,0,192,192);return a
  });
  function shine(x,y,r,kind,alpha,stretch=1){
    if(alpha<=0||r<.1)return;
    c.globalAlpha=Math.min(1,alpha);c.drawImage(glows[kind],x-r,y-r*stretch,r*2,r*2*stretch)
  }
  function bake(img){
    const tex=cached(1024),src=tex.getContext('2d');src.drawImage(img,0,0,1024,512);
    const d=src.getImageData(0,0,1024,512).data;
    const n=innerWidth<720?440:680,ball=cached(n),p=ball.getContext('2d'),frame=p.createImageData(n,n);
    const out=frame.data;let row=0;
    function batch(){
      const last=Math.min(row+44,n);
      for(;row<last;row++)for(let col=0;col<n;col++){
        const x=(2*col+1)/n-1,y=1-(2*row+1)/n,r=x*x+y*y;
        if(r>=1)continue;
        const z=Math.sqrt(1-r),u=Math.floor(512+1024*(Math.atan2(x,z)+1.354)/tau)&1023;
        const v=Math.min(511,Math.floor(256-Math.asin(y*.975+z*.222)*512/Math.PI));
        const a=(v*1024+u)*4,b=(row*n+col)*4;
        const l=.055+Math.max(0,.18-.68*x+.61*y+.22*z);
        const edge=(1-z)**3*Math.min(1,.22+l),value=d[a]*.3+d[a+1]*.5+d[a+2]*.2;
        out[b]=(.56*d[a]+.52*value)*l+160*edge;
        out[b+1]=(.58*d[a+1]+.55*value)*l+209*edge;
        out[b+2]=(.56*d[a+2]+.51*value)*l+203*edge;
        out[b+3]=Math.min(255,(1-r)*n*55)
      }
      if(row<n)requestAnimationFrame(batch);
      else{p.putImageData(frame,0,0);orb=ball}
    }
    requestAnimationFrame(batch)
  }
  function prepare(){
    if(loading)return;loading=true;
    fetch('./gravity/earth.json',{credentials:'omit'}).then(res=>res.json()).then(({jpeg})=>{
      const img=new Image();img.onload=()=>bake(img);img.src=jpeg
    }).catch(()=>{loading=false})
  }
  function resize(width,height,scale) {
    w=width;h=height;ratio=scale;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);c.setTransform(ratio,0,0,ratio,0,0)
  }
  function clear(){c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h)}
  function idle(t,away,px,py,alpha=1) {
    c.fillStyle='#fcf8e9';
    for(let i=0;i<(w<700?54:128);i++){
      const s=dust[i],x=(s.x*w+t*(1+s.k)*1.6+px*12*s.z+w)%w,y=h*s.y+py*9*s.z;
      if(away&&(x>w*.56||y>h*.3))continue;
      if(!away&&y>h*.65)continue;
      c.globalAlpha=alpha*(.24+.21*Math.sin(t*s.v+s.a))*(1-y/h);
      c.fillRect(x,y,s.v+.28,s.v+.28)
    }
    if(away){
      // Window glints and reflected screen light, independent of the portrait.
      const x=w*.547,y=h*.594;
      c.globalCompositeOperation='lighter';
      shine(x,y,w*.144,0,alpha*(.037+.013*Math.sin(t*3.9)+.009*Math.sin(t*6.3)));
      shine(w*.68,h*.35,w*.14,1,alpha*(.025+.008*Math.sin(t*4.8)));
      c.globalCompositeOperation='source-over'
    }
    c.globalAlpha=1
  }
  function plume(x,y,L,turn,power,bank,t,reverse) {
    if(L<3||power<.02)return;
    const push=1-bank*.81;
    c.save();c.translate(x,y);c.rotate(turn);
    const base=L*.437*Math.cos(.23+bank*1.29);
    c.translate(0,base);
    c.globalCompositeOperation='lighter';
    const tint=reverse?3:0;
    const flicker=.95+.024*Math.sin(t*57)+.024*Math.sin(t*39);
    shine(0,0,L*(.09+.19*power),tint,power*.63);
    shine(0,0,L*.48,1,.3*power,.033);
    for(let j=-1;j<=1;j++){
      c.save();c.translate(j*L*.109,j===0?0:-.032*L*push);
      const r=L*(j===0?.057:.028),len=L*(j===0?.93:.54)*power*push*flicker;
      shine(0,len*.27,r*3,tint,power*.58,Math.max(1,len/r*.34));
      const g=c.createLinearGradient(0,0,0,len);
      g.addColorStop(0,'#ffffff');g.addColorStop(.19,'#ffffe5');g.addColorStop(.46,reverse?'#fcc772aa':'#d6ff8caa');g.addColorStop(1,'#fff0');
      c.fillStyle=g;c.globalAlpha=Math.min(1,power*2.5);
      c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.81,len*.3,-r*.68,len*.5,0,len);
      c.bezierCurveTo(r*.67,len*.52,r*.84,len*.36,r,0);c.fill();
      for(let k=0;k<4;k++)shine(0,len*(k+.5)*.126,r*.85,1,.6*power,1.4);
      shine(0,0,r*1.65,1,power);c.restore()
    }
    c.fillStyle='#f9ffcf';
    for(let i=0;i<65;i++){
      const s=dust[i],age=(t*(1.3+s.v)+s.z)%1;
      c.globalAlpha=power*(1-age)*s.k;
      c.fillRect(Math.sin(s.a)*L*(.1+age*.14),age*L*.76*push,.7,1+age*7)
    }
    c.restore()
  }
  function crossing(p,t,back) {
    const a=fade(.085,.31,p),vanish=1-fade(.845,.99,p),speed=fade(.16,.49,p)*(1-fade(.68,.86,p));
    const d=back?-1:1,focus=Math.max(w,h),s=Math.min(w,h);
    c.globalAlpha=a*vanish;c.fillStyle='#030506';c.fillRect(0,0,w,h);
    if(!a)return;
    const x=w*(.5+d*.065*Math.sin(p*9.45)*speed),y=h*(.46+.052*Math.cos(p*12.56)*speed);
    c.save();c.translate(x,y);
    c.globalCompositeOperation='lighter';
    const open=fade(.15,.6,p)*(1-fade(.66,.82,p));
    shine(0,0,s*(.36+.91*open),back?3:0,open*.32);
    shine(0,0,s*(.17+.46*open),2,open*.75);
    const rot=d*(p*1.56+speed*.55);
    c.rotate(rot);
    const travel=p*p*6.6;
    const density=w<740?360:dust.length;
    // Segment endpoints use two different camera depths, so near stars
    // traverse the field much faster than distant material.
    for(let j=0;j<5;j++){
      c.globalAlpha=a*(1-fade(.73,.92,p))*(.24+.145*j);
      c.strokeStyle=j===2?(back?'#ffdc99':'#d5fd91'):j===3?'#9bbfcf':'#fcfdf6';
      c.lineWidth=.44+.29*j;
      c.beginPath();
      for(let i=j;i<density;i+=5){
        const z=dust[i],angle=z.a+z.k*.15*speed;
        const depth=.047+((z.z+8-travel*.84)%1)*1.78;
        const R=s*(.06+.36*z.r)/depth,tail=R*(1+(.018+.39*speed)*(z.k+.23));
        if(R>focus||R<s*.048)continue;
        const alt=angle+d*.016*speed;
        c.moveTo(R*Math.cos(angle),R*Math.sin(angle));
        c.lineTo(tail*Math.cos(alt),tail*Math.sin(alt))
      }
      c.stroke()
    }
    // Tilted, precessing rings of the passage fold around the camera.
    for(let i=0;i<16;i++){
      const depth=(i/16+6-p*p*3.4)%1;
      const rad=.056*s/(.045+depth),ang=i*2.4+rot*.49;
      c.globalAlpha=open*(.055+.31*(1-depth));c.lineWidth=.55+.005*rad;
      c.strokeStyle=i%3?'#e7eee3':back?'#ffd795':'#d8ff73';
      c.beginPath();c.ellipse(Math.cos(ang)*rad*.078,Math.sin(ang)*rad*.078,rad,rad*.81,ang,ang,ang+3.7);c.stroke()
    }
    c.rotate(-rot);
    const flash=fade(.56,.656,p)*(1-fade(.656,.76,p));
    shine(0,0,s*.58,1,flash*.95);
    shine(0,0,focus*1.1,1,flash,.021);
    if(p>.606){
      const k=fade(.606,.946,p),r=s*.058/(1.09-k);
      const light=fade(.606,.721,p)*(1-fade(.863,.983,p));
      shine(0,0,r*1.42,back?3:0,light*.7);
      c.globalCompositeOperation='source-over';
      c.globalAlpha=light;
      if(orb)c.drawImage(orb,-r,-r,r*2,r*2);
      else {c.fillStyle='#14191c';c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
      c.globalCompositeOperation='lighter';
      shine(-r*.665,-r*.718,r*.69,1,light*.85);
      shine(-r*.665,-r*.718,focus*.48,1,light*.67,.015);
      const sunrise=fade(.82,.90,p)*(1-fade(.90,.996,p));
      shine(-r*.52,-r*.65,s*.94,1,sunrise*.58);
      shine(-r*.52,-r*.65,focus*.89,back?3:0,sunrise*.54,.04)
    }
    c.restore();c.globalAlpha=1
  }
  return {prepare,clear,idle,plume,crossing,resize}
}

function mountPassage({three,paused,play,skillsView,closeAtlas}) {
  const $=id=>document.getElementById(id);
  const panel=$('meet'),stage=$('passage'),skills=$('constellation'),tabs=$('tabs');
  const launch=$('launchCopy'),arrival=$('arrivalCopy'),skip=$('skipTrip');
  const ship=$('orbiter'),hit=$('shipHit'),mesh=$('ship3d'),film=$('shipFrames');
  const sky=passageSky($('starLane')),still=new Image(),angles=new Image();
  const mix=(a,b,k)=>a+(b-a)*k;
  const fade=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
  const path='./gravity/orbit/';
  const touch=matchMedia('(pointer:coarse)');
  const ctx=film.getContext('2d');
  let w=0,h=0,L=0,px=0,small=false,live=false,inView=false,away=false,assets=false;
  let raf=0,prev=0,stamp=0,drawing=null,tile=-2,slow=0,flight=null;
  let x=0,y=0,tx=0,ty=0,hover=0,over=false;
  const run=()=>{if(!raf&&live&&(inView||flight)&&!document.hidden)raf=requestAnimationFrame(tick)};
  function mode(useMesh){
    if(mesh.hidden===useMesh){mesh.hidden=!useMesh;film.hidden=useMesh}
  }
  function warm(){
    if(assets)return;
    assets=true;
    for(const img of stage.querySelectorAll('img[data-file]'))img.src=path+img.dataset.file;
    mode(false);
    still.onload=angles.onload=()=>{tile=-2;run()};
    still.onerror=()=>{if(!angles.src)angles.src=path+'angles.webp'};
    still.src=path+'ship.webp';
    sky.prepare();
    // Prefer the cached poses over software WebGL on small and low-memory devices.
    const light=!!(navigator.deviceMemory&&navigator.deviceMemory<=2)||navigator.connection?.saveData;
    const prepare=()=>{
      if(!angles.src)angles.src=path+'angles.webp';
      if(light||typeof makeVessel!=='function')return;
      three.then(T=>{
        if(!live||flight||!mesh.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return;
        const draw=makeVessel(T,mesh);
        draw(px,-.2,.23,.07);drawing=draw;stamp=0;run()
      }).catch(()=>{drawing=null;mode(false)})
    };
    if('requestIdleCallback' in window)requestIdleCallback(prepare,{timeout:650});
    else setTimeout(prepare,90)
  }
  mesh.addEventListener('webglcontextlost',()=>{drawing=null;mode(false);tile=-2;run()});
  function measure(){
    if(!live)return;
    const width=stage.clientWidth,height=stage.clientHeight;
    if(!width||!height)return;
    w=width;h=height;
    small=w<=800&&!(w>=650&&innerHeight<=580||w>=590&&innerHeight<=480);
    const ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1450000/(w*h)));
    sky.resize(w,h,ratio);
    L=small?Math.min(w*1.03,h*.447):Math.min(w*.438,h*.69,820);
    px=Math.round(Math.min(900,L*Math.max(1,ratio)));
    ship.style.width=ship.style.height=L+'px';
    // Keep the hit area stable while the ship floats or turns to the pointer.
    hit.style.width=L*.326+'px';hit.style.height=L*.9+'px';
    hit.style.transform='translate3d('+(w*(small?.52:.737)-L*.163)+'px,'+(h*(small?.30:.442)-L*.45)+'px,0) rotate('+(small?.63:.575)+'rad)';
    tile=-2;stamp=0;prev=0;run()
  }
  function pose(now,bank,power,twist){
    if(drawing){
      try{
        if(!stamp||now-stamp>(flight?15:42)){
          drawing(px,-.2+.76*bank+twist,.23+1.29*bank,power);stamp=now
        }
        mode(true);return
      }catch{drawing=null;tile=-2}
    }
    mode(false);
    const i=(bank>.018||!still.naturalWidth)&&angles.naturalWidth?Math.round(bank*23):-1;
    if(i===tile||i===-1&&!still.naturalWidth)return;
    const n=i===-1?Math.min(px,900):360;
    if(film.width!==n){film.width=film.height=n}
    ctx.clearRect(0,0,n,n);
    if(i===-1)ctx.drawImage(still,0,0,n,n);
    else ctx.drawImage(angles,i%6*360,Math.floor(i/6)*360,360,360,0,0,n,n);
    tile=i
  }
  function craft(now,t,p,back){
    const resting=!flight,aim=small?.52:.737;
    const tilt=(small?.63:.575)+x*.075+Math.sin(t*.75)*.018;
    const fromX=w*aim+L*(.012*Math.cos(t*.6)+.04*x);
    const fromY=h*(small?.30:.442)+L*(.014*Math.sin(t*1.1)+.034*y-.028*hover);
    let sx=fromX,sy=fromY,size=L,turn=tilt,bank=0,power=.07+.17*hover;
    if(!resting){
      if(p>=.655||back&&p<.044){ship.style.visibility='hidden';return}
      const thrust=fade(0,.146,p),chase=fade(.12,.46,p),leap=fade(.34,.659,p);
      const recoil=fade(.013,.09,p)*(1-fade(.09,.21,p));
      bank=fade(.14,.485,p);
      power=Math.min(1,power+thrust);
      const speed=fade(.16,.49,p)*(1-fade(.68,.86,p)),d=back?-1:1;
      const focusX=w*(.5+d*.065*Math.sin(p*9.45)*speed),focusY=h*(.46+.052*Math.cos(p*12.56)*speed);
      sx=mix(back?w*.39:fromX,focusX,chase)-L*.017*recoil;
      sy=mix(back?h*1.56:fromY,focusY,chase)+L*(.038*recoil+(back?.01:.11)*Math.sin(chase*Math.PI));
      turn=mix(back?.18:tilt,0,chase)+Math.sin(chase*Math.PI)*d*.29;
      size=L*(1+.075*recoil-.31*chase)*(1-leap);
      sx+=1.15*Math.sin(t*135)*thrust*(1-bank);
      sy+=1.36*Math.cos(t*158)*thrust*(1-bank)
    }
    ship.style.visibility='';
    pose(now,bank,power,(1-bank)*(.075*Math.sin(t*.58)+x*.24));
    ship.style.transform='translate3d('+(sx-L*.5)+'px,'+(sy-L*.5)+'px,0) rotate('+turn+'rad) scale('+(size/L)+')';
    sky.plume(sx,sy,size,turn,power,bank,t,back)
  }
  function tick(now){
    raf=0;
    if(!live||!w||document.hidden||(!inView&&!flight))return;
    const wait=now-prev;
    if(!paused()&&prev&&wait<(flight?14:30)){run();return}
    if(prev&&drawing&&angles.naturalWidth&&wait>69&&wait<300){
      if(++slow>=5){drawing=null;tile=-2}
    }else if(wait<45)slow=Math.max(0,slow-1);
    prev=now;
    const stillFrame=paused();
    const k=stillFrame?1:1-Math.exp(-Math.min(100,wait)/125);
    x=mix(x,stillFrame?0:tx,k);y=mix(y,stillFrame?0:ty,k);hover=mix(hover,over&&!stillFrame?1:0,k);
    const t=stillFrame?0:now*.001;
    sky.clear();
    if(flight){
      const {start,duration,back}=flight;
      const p=Math.max(0,(now-start)/duration);
      if(p>=1||stillFrame){land(stillFrame);return}
      if(p>.485&&away===back)reveal(!back);
      if(p<.31)sky.idle(t,back,x,y,1-fade(.08,.31,p));
      sky.crossing(p,t,back);craft(now,t,p,back)
    }else{
      sky.idle(t,away,x,y);
      if(!away)craft(now,t,0,false)
    }
    if(!stillFrame)run()
  }

  function reveal(there){
    away=there;
    stage.classList.toggle('arrived',there);
    panel.classList.toggle('parallel',there);
    launch.hidden=there;arrival.hidden=!there;hit.hidden=there
  }
  function lock(on){
    $('cursor').style.opacity='0';
    document.body.classList.toggle('inFlight',on);stage.classList.toggle('crossing',on);
    tabs.inert=skills.inert=launch.inert=arrival.inert=hit.inert=on;
    skip.hidden=!on;
    if(on)skip.focus({preventScroll:true})
  }
  function reset(){
    if(flight){flight=null;lock(false);play('cancelFlight')}
    sky.clear();prev=0;over=false;hover=0;ship.style.visibility=''
  }
  function land(cut){
    if(!flight)return;
    const {back}=flight;
    if(!cut)flight=null;
    reset();lock(false);reveal(!back);
    if(!back)history.pushState({parallelFlight:true},'','#parallel');
    else if(history.state?.parallelFlight)history.back();
    else history.replaceState(null,'','#meet');
    $('journeyNote').textContent=back?'Back in the original universe.':'Arrived on parallel Earth in Bengaluru.';
    $(back?'launchTitle':'destinationTitle').focus({preventScroll:true});
    inView=true;run()
  }
  function ignite(back){
    if(flight||!live||back!==away)return;
    closeAtlas();
    window.scrollTo({top:0,left:0,behavior:'instant'});
    inView=true;measure();
    const duration=back?3760:4520;
    flight={back,start:performance.now(),duration};
    if(paused()){land(true);return}
    if(!angles.src)angles.src=path+'angles.webp';
    lock(true);
    $('journeyNote').textContent=back?'Flying back.':'Flying to parallel Earth.';
    play('rocket',back,duration*.001);
    run()
  }
  function sync(next){
    live=next==='meet';
    reset();skillsView(false);
    if(!live){cancelAnimationFrame(raf);raf=0;inView=false;return}
    reveal(location.hash.toLowerCase()==='#parallel');
    inView=true;warm();measure();run();
    if(!('IntersectionObserver' in window))skillsView(true)
  }
  for(const el of [hit,$('ignite')]){
    el.addEventListener('pointerenter',()=>{over=true});
    el.addEventListener('pointerleave',()=>{over=false});
    el.addEventListener('click',()=>ignite(false))
  }
  for(const button of panel.querySelectorAll('.returnTrip'))button.addEventListener('click',()=>ignite(true));
  for(const button of panel.querySelectorAll('.skillsJump'))button.addEventListener('click',()=>{
    closeAtlas();
    $('meetTitle').focus({preventScroll:true});
    skills.scrollIntoView({behavior:paused()?'instant':'smooth',block:'start'})
  });
  skip.addEventListener('click',()=>land(true));
  window.addEventListener('keydown',e=>{if(flight&&e.key==='Escape'){e.preventDefault();land(true)}});
  stage.addEventListener('pointermove',e=>{
    if(!flight&&e.pointerType==='mouse'&&!touch.matches){tx=e.clientX/w*2-1;ty=e.clientY/h*2-1}
  });
  stage.addEventListener('pointerleave',()=>{tx=ty=0;over=false});
  window.addEventListener('resize',measure);
  if('ResizeObserver' in window)new ResizeObserver(measure).observe(stage);
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{
      for(const item of entries){
        const seen=live&&item.isIntersecting&&item.intersectionRatio>0;
        if(item.target===stage){inView=seen;prev=0;if(seen)run()}
        else skillsView(seen&&!flight)
      }
    },{threshold:[0,.001]});
    io.observe(stage);io.observe(skills)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(raf);raf=0;if(flight)land(true)}
    else{prev=0;run()}
  });
  return {sync,refresh:()=>{if(flight&&paused())land(true);run()}}
}
