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

  // Small noise sprites made once. The plume and its wake use these at
  // different depths, with cooling, expansion and drift as they age.
  const vapor=cached(144),vc=vapor.getContext('2d'),f=vc.createImageData(144,144);
  const noise=Float32Array.from({length:4096},random);
  function field(x,y){
    const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y;
    const at=(i,j)=>noise[((Y+j)&63)*64+((X+i)&63)];
    return mix(mix(at(0,0),at(1,0),a),mix(at(0,1),at(1,1),a),b)
  }
  for(let y=0;y<144;y++)for(let x=0;x<144;x++){
    const n=field(x*.045,y*.045)*.49+field(x*.08,y*.08)*.24+field(x*.18,y*.18)*.15+field(x*.34,y*.34)*.08+random()*.04;
    const r=Math.hypot(x-72,y-72)/72,i=(y*144+x)*4;
    f.data[i]=235;f.data[i+1]=237;f.data[i+2]=245;
    f.data[i+3]=Math.max(0,Math.min(1,(n*.97+.26-r*.77)*1.32))**2*247
  }
  vc.putImageData(f,0,0);
  function space(t,x,y,L,hot){
    c.fillStyle='#07080a';c.fillRect(0,0,w,h);
    c.globalCompositeOperation='lighter';
    shine(x,y,L*.98,2,.12,1.26);
    shine(x,y-L*.11,L*.55,1,.09,1.45);
    const n=w<600?180:420;
    c.fillStyle='#fcfcf7';
    for(let i=0;i<n;i++){
      const s=dust[i],sx=s.x*w,sy=(s.y*h+t*(1.6+hot*52)*s.v)%h;
      const bw=.37+s.r*.93;
      c.globalAlpha=(.13+.27*s.k+.083*Math.sin(s.a+t*s.v));
      c.fillRect(sx,sy,bw,bw+hot*hot*s.v*10);
      if(i%19===0)shine(sx,sy,4+s.k*3,2,.13)
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over'
  }
  function exhaust(x,y,L,power,bank,t,boost){
    if(L<7||!power)return;
    c.save();c.translate(x,y);
    const base=L*.435*Math.cos(.23+bank*1.29);
    c.translate(0,base);
    c.globalCompositeOperation='lighter';
    const flicker=1+.037*Math.sin(t*47)+.042*Math.sin(t*28);
    const gain=1-bank*.89;
    const length=L*(.142+.63*boost)*gain*flicker;
    shine(0,0,L*(.25+boost*.31),3,power*.69);
    shine(0,0,L*(.32+boost*.37),1,power*.71,.024);
    // Diffuse exhaust and warm, turbulent vapor at the foot of the rocket.
    if(bank<.78){
      for(let i=0;i<(w<680?26:42);i++){
        const s=dust[i],a=(t*(.29+s.v*.13)+s.z)%1,dir=i%2?1:-1;
        const X=L*dir*(a*(.22+.66*s.r)+s.k*.08),Y=L*(.058+a*(s.k*.35-.24)+boost*.23);
        const size=L*(.12+a*(.28+s.r*.42));
        c.save();c.translate(X,Y);c.rotate(s.a+dir*a);
        c.globalAlpha=(1-bank)*Math.sin(a*Math.PI)*(.082+boost*.17)*(.65+s.k);
        c.drawImage(vapor,-size*.5,-size*.5,size,size);c.restore()
      }
    }
    for(let j=-1;j<=1;j++){
      c.save();c.translate(j*L*.112,j===0?0:-L*.036*gain);
      const R=L*(j===0?.061:.031),len=length*(j===0?1:.75);
      shine(0,len*.48,2.8*R,3,power*.75,.57+len/(R*4));
      const g=c.createLinearGradient(0,-.1*len,0,len);
      for(const [k,d] of [[0,'#dadfff'],[.12,'#fffcef'],[.25,'#ffdf99'],[.46,'#ff9d4a'],[.7,'#ee481d9c'],[1,'#d7300100']])g.addColorStop(k,d);
      c.fillStyle=g;
      for(let layer=0;layer<8;layer++){
        c.globalAlpha=power*(layer===0?.83:.25);
        const radius=layer===0?R:R*(.08+.18*Math.abs(Math.cos(layer*2))),xx=layer===0?0:R*.81*Math.cos(layer*2);
        const skew=Math.sin(t*(27+layer)+layer*4+j)*R*.28,top=layer===0?len:len*(.6+dust[layer].k*.6+.1*Math.sin(t*40+layer));
        c.beginPath();c.moveTo(xx-radius,-R*.31);
        c.bezierCurveTo(xx-radius*1.22,top*.21,xx+skew-radius*.25,top*.45,skew+xx*.35,top);
        c.bezierCurveTo(xx+skew+radius*.45,top*.39,xx+radius*1.22,top*.28,xx+radius,-R*.31);c.fill()
      }
      shine(0,len*.1,R*1.35,2,power,.6+len/(R*5));
      for(let n=0;n<5;n++)shine(0,len*(.12+n*.12),R*(.84-n*.1),1,power*(.58-n*.09),1.7);
      c.restore()
    }
    c.fillStyle='#ffca75';
    for(let i=0;i<86;i++){
      const s=dust[i],life=(s.z+t*(.71+.91*s.v))%1;
      const X=L*((i%3-1)*.107+Math.sin(s.a)*(.03+life*.36)),Y=life*L*(.19+s.r*.11+boost*.4);
      c.globalAlpha=power*(1-life)*s.k*gain;
      c.fillRect(X,Y,.55+s.k,.9+life*2+boost*6)
    }
    c.restore()
  }
  function crossing(p,t,target) {
    const a=fade(.085,.31,p),vanish=1-fade(.845,.99,p),speed=fade(.16,.49,p)*(1-fade(.68,.86,p));
    const d=1,focus=Math.max(w,h),s=Math.min(w,h);
    c.globalAlpha=a*vanish;c.fillStyle='#030506';c.fillRect(0,0,w,h);
    if(!a)return;
    const ease=fade(.65,.937,p);
    const x=mix(w*(.5+.037*Math.sin(p*9.45)*speed),target.x,ease);
    const y=mix(h*(.46+.045*Math.cos(p*12.56)*speed),target.y,ease);
    c.save();c.translate(x,y);
    c.globalCompositeOperation='lighter';
    const open=fade(.15,.6,p)*(1-fade(.66,.82,p));
    shine(0,0,s*(.36+.91*open),0,open*.32);
    shine(0,0,s*(.17+.46*open),2,open*.75);
    const rot=d*(p*1.56+speed*.55);
    c.rotate(rot);
    const travel=p*p*6.6;
    const density=w<740?360:dust.length;
    // Segment endpoints use two different camera depths, so near stars
    // traverse the field much faster than distant material.
    for(let j=0;j<5;j++){
      c.globalAlpha=a*(1-fade(.73,.92,p))*(.24+.145*j);
      c.strokeStyle=j===2?('#d5fd91'):j===3?'#9bbfcf':'#fcfdf6';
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
      c.strokeStyle=i%3?'#e7eee3':'#d8ff73';
      c.beginPath();c.ellipse(Math.cos(ang)*rad*.078,Math.sin(ang)*rad*.078,rad,rad*.81,ang,ang,ang+3.7);c.stroke()
    }
    c.rotate(-rot);
    const flash=fade(.56,.656,p)*(1-fade(.656,.76,p));
    shine(0,0,s*.58,1,flash*.95);
    shine(0,0,focus*1.1,1,flash,.021);
    if(p>.606){
      const k=fade(.623,.918,p),r=mix(s*.015,target.r,k)+s*.033*Math.sin(k*Math.PI);
      const light=fade(.606,.721,p)*(1-fade(.863,.983,p));
      shine(0,0,r*1.42,0,light*.7);
      c.globalCompositeOperation='source-over';
      c.globalAlpha=light;
      if(orb)c.drawImage(orb,-r,-r,r*2,r*2);
      else {c.fillStyle='#14191c';c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
      c.globalCompositeOperation='lighter';
      shine(-r*.665,-r*.718,r*.69,1,light*.85);
      shine(-r*.665,-r*.718,focus*.48,1,light*.67,.015);
      const sunrise=fade(.82,.90,p)*(1-fade(.90,.996,p));
      shine(-r*.61,-r*.65,s*.54,1,sunrise*.49);
      shine(-r*.52,-r*.65,focus*.89,3,sunrise*.58,.04)
    }
    c.restore();c.globalAlpha=1
  }
  return {prepare,clear,space,exhaust,crossing,resize}
}

// Launch stays vertical until the camera moves behind the three engines.
// The globe and all of its controls live in the original skills section.
function mountPassage({three,paused,play,skillsView,closeAtlas}) {
  const $=id=>document.getElementById(id);
  const panel=$('meet'),stage=$('passage'),skills=$('constellation'),tabs=$('tabs');
  const ship=$('orbiter'),hit=$('shipHit'),mesh=$('ship3d'),film=$('shipFrames'),ignite=$('ignite');
  const sky=passageSky($('starLane')),still=new Image(),angles=new Image();
  const mix=(a,b,k)=>a+(b-a)*k;
  const fade=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
  const path='./gravity/orbit/',ctx=film.getContext('2d');
  let w=0,h=0,L=0,px=0,cy=0,live=false,atSkills=false,assets=false;
  let raf=0,prev=0,stamp=0,drawing=null,tile=-2,slow=0,flight=null;
  let yaw=0,aim=0,hover=0,over=false,goal={x:0,y:0,r:1};
  const run=()=>{if(!raf&&live&&!stage.hidden&&!document.hidden)raf=requestAnimationFrame(tick)};
  function mode(useMesh){
    if(mesh.hidden===useMesh){mesh.hidden=!useMesh;film.hidden=useMesh}
  }
  function warm(){
    if(assets)return;
    assets=true;
    mode(false);
    still.onload=angles.onload=()=>{tile=-2;run()};
    still.onerror=()=>{if(!angles.src)angles.src=path+'angles.webp'};
    still.src=path+'ship.webp';
    if(!paused())sky.prepare();
    // Prefer the cached poses over software WebGL on small and low-memory devices.
    const light=!!(navigator.deviceMemory&&navigator.deviceMemory<=2)||navigator.connection?.saveData;
    const prepare=()=>{
      if(!angles.src)angles.src=path+'angles.webp';
      if(light||typeof makeVessel!=='function')return;
      three.then(T=>{
        if(!live||flight||stage.hidden||!mesh.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return;
        const draw=makeVessel(T,mesh);
        draw(px,-.2,.23,.07);drawing=draw;stamp=0;run()
      }).catch(()=>{drawing=null;mode(false)})
    };
    if('requestIdleCallback' in window)requestIdleCallback(prepare,{timeout:650});
    else setTimeout(prepare,90)
  }
  mesh.addEventListener('webglcontextlost',()=>{drawing=null;mode(false);tile=-2;run()});
  function locate(){
    if(skills.hidden){goal={x:w/2,y:h*.46,r:Math.min(w,h)*.075};return}
    const b=$('globeBox').getBoundingClientRect();
    goal={x:b.left+b.width*.5,y:b.top+b.height*.5,r:b.width*.246*.425}
  }
  function measure(){
    if(!live||stage.hidden)return;
    w=stage.clientWidth;h=stage.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1500000/(w*h)));
    sky.resize(w,h,ratio);
    const top=Math.min(h*.132,$('bar').offsetHeight+12);
    const bottom=ignite.offsetTop;
    const room=Math.max(140,bottom-top);
    L=Math.round(Math.min(room*.955,w*1.37,855));
    cy=top+room*.417;
    px=Math.max(220,Math.round(Math.min(970,L*Math.max(1.33,ratio))));
    ship.style.width=ship.style.height=L+'px';
    hit.style.width=L*.51+'px';hit.style.height=L*.89+'px';
    hit.style.transform='translate3d('+(w*.5-L*.255)+'px,'+(cy-L*.445)+'px,0)';
    tile=-2;stamp=0;prev=0;locate();run()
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

  function renderShip(now,t,p,boost){
    if(p>=.638){ship.style.visibility='hidden';return}
    const bank=fade(.22,.49,p),chase=fade(.18,.48,p),jump=fade(.34,.642,p);
    const thrust=.34+.27*hover+.66*boost;
    const lift=fade(.102,.247,p)*(1-fade(.247,.48,p));
    const speed=fade(.16,.49,p);
    const shake=boost*(1-bank);
    const sx=w*(.5+.037*Math.sin(p*9.45)*speed*chase)+shake*Math.sin(t*156)*1.12;
    const sy=mix(cy+L*(.006*Math.sin(t*1.69)-hover*.016),h*(.46+.045*Math.cos(p*12.56)*speed),chase)
      -lift*L*.175+shake*Math.cos(t*97)*1.25;
    const size=L*(1+.044*shake-.21*chase)*(1-jump);
    ship.style.visibility='';
    pose(now,bank,Math.min(1,thrust),(1-bank)*(.047*Math.sin(t*.57)+yaw*.34));
    ship.style.transform='translate3d('+(sx-L*.5)+'px,'+(sy-L*.5)+'px,0) scale('+(size/L)+')';
    sky.exhaust(sx,sy,size,Math.min(1,thrust*1.38),bank,t,Math.min(1,boost+hover*.072))
  }
  function tick(now){
    raf=0;
    if(!live||!w||document.hidden||stage.hidden)return;
    const wait=now-prev;
    if(!paused()&&prev&&wait<(flight?13:30)){run();return}
    if(prev&&drawing&&angles.naturalWidth&&wait>70&&wait<300){
      if(++slow>=5){drawing=null;tile=-2}
    }else if(wait<45)slow=Math.max(0,slow-1);
    prev=now;
    const stillFrame=paused(),k=stillFrame?1:1-Math.exp(-Math.min(100,wait)/155);
    yaw=mix(yaw,stillFrame?0:aim,k);hover=mix(hover,over&&!stillFrame?1:0,k);
    const t=stillFrame?0:now*.001;
    sky.clear();
    if(flight){
      const {start,duration,back}=flight;
      const phase=Math.max(0,(now-start)/duration);
      if(phase>=1||stillFrame){land();return}
      const p=back?1-phase:phase;
      if(!back&&p>.58&&skills.hidden){
        skills.hidden=false;skillsView(true);locate()
      }
      const thrust=fade(.016,.145,p);
      if(p<.32)sky.space(t,w/2,cy,L,thrust*fade(.105,.31,p));
      sky.crossing(p,t,goal);
      renderShip(now,t,p,thrust)
    }else{
      sky.space(t,w/2,cy,L,0);renderShip(now,t,0,0)
    }
    if(!stillFrame)run()
  }
  function lock(on){
    panel.classList.toggle('inTransit',on);
    document.body.classList.toggle('inFlight',on);
    stage.classList.toggle('crossing',on);
    $('cursor').style.opacity='0';
    tabs.inert=skills.inert=ignite.inert=hit.inert=on;
    if(on)$('launchTitle').focus({preventScroll:true})
  }
  function reset(){
    cancelAnimationFrame(raf);raf=0;
    if(flight){flight=null;lock(false);play('cancelFlight')}
    sky.clear();prev=0;hover=0;over=false;ship.style.visibility=''
  }
  function destination(show,focus=false){
    atSkills=show;
    stage.hidden=show;skills.hidden=!show;
    if(show){
      skillsView(true);
      if(focus&&!paused()&&skills.animate){
        $('skillsScene').animate([{opacity:.15,clipPath:'circle(12% at center)'},{opacity:1,clipPath:'circle(74% at center)'}],{duration:780,easing:'cubic-bezier(.2,.7,.19,1)'});
        for(const item of skills.querySelectorAll('.meetHeading,.meetActions')){
          item.animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:460,easing:'ease-out'})
        }
      }
    }else{
      skillsView(false);warm();measure()
    }
    if(focus)$(show?'meetTitle':'launchTitle').focus({preventScroll:true})
  }
  function land(){
    if(!flight)return;
    const {back}=flight;
    flight=null;lock(false);reset();
    destination(!back,true);
    if(!back)history.pushState({orbitalArrival:true},'','#tech-universe');
    else if(history.state?.orbitalArrival)history.back();
    else history.replaceState(null,'','#meet');
    window.scrollTo({top:0,behavior:'instant'})
  }
  function fly(back){
    if(flight||!live||back!==atSkills)return;
    closeAtlas();window.scrollTo({top:0,left:0,behavior:'instant'});
    stage.hidden=false;lock(true);warm();measure();
    flight={back,start:performance.now(),duration:back?2750:4220};
    if(paused()){land();return}
    if(!angles.src)angles.src=path+'angles.webp';
    sky.prepare();
    $('journeyNote').textContent=back?'Returning to space.':'Launching into my tech universe.';
    play('rocket',back,flight.duration*.001);run()
  }
  function sync(next){
    live=next==='meet';
    reset();skillsView(false);
    if(!live)return;
    destination(/^#(parallel|tech-universe)$/i.test(location.hash))
  }
  for(const el of [hit,ignite]){
    el.addEventListener('pointerenter',()=>{over=true});
    el.addEventListener('pointerleave',()=>{over=false});
    el.addEventListener('click',()=>fly(false))
  }
  $('returnFromSkills').addEventListener('click',()=>fly(true));
  stage.addEventListener('pointermove',e=>{
    if(!flight&&e.pointerType==='mouse')aim=e.clientX/w*2-1
  });
  stage.addEventListener('pointerleave',()=>{aim=0;over=false});
  window.addEventListener('resize',measure);
  if('ResizeObserver' in window)new ResizeObserver(measure).observe(stage);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(raf);raf=0}
    else{prev=0;run()}
  });
  return {sync,refresh:()=>{if(flight&&paused())land();run()}}
}
