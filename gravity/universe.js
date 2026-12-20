'use strict';

/* Third-party notices and visual credits are in gravity/credits.html. */

/*
MIT License

Copyright (c) 2009 - 2020 [Codrops](https://tympanus.net/codrops)
Copyright (c) 2026 Kedhareswer Naidu (Asteroid Belt Planet)
Copyright (c) 2025 Serafim / @serafimcloud (Spline Scene example)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/

// Articulated EVA figures. Shared ellipsoids, boxes and collars are instanced by shape.
// All dimensions are in local suit units. Hands and feet inherit elbow and knee angles.
function makeCrew(T,scene,count){
 const pools=[],rigs=[],matrix=new T.Matrix4(),tmpColor=new T.Color();
 const mat=new T.ShaderMaterial({
  vertexShader:`
    varying vec3 hue;
    varying vec3 norm;
    varying vec3 local;
    void main(){
     mat3 m=mat3(instanceMatrix);
     norm=normalize(normalMatrix*(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])))));
     local=position;
     hue=instanceColor;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }
  `,
  fragmentShader:`
    varying vec3 hue;
    varying vec3 norm;
    varying vec3 local;
    void main(){
      vec3 n=normalize(norm);
      float edge=pow(1.-abs(n.z),2.4);
      float key=dot(n,normalize(vec3(-.62,.8,.44)));
      vec3 c=hue*(vec3(.14,.17,.34)+vec3(.92,.86,.91)*smoothstep(-.45,.95,key));
      c+=hue*vec3(.14,.29,.44)*max(0.,-n.y);
      c+=mix(vec3(.12,.74,1.),vec3(.77,.25,1.),smoothstep(-.5,.4,n.x))*edge;
      float glint=max(dot(n,normalize(vec3(-.4,.58,1.))),0.);
      c+=.24*pow(glint,27.);
      if(hue.r<0.){
        float band=n.y+.08+.17*n.x+.12*n.x*n.x;
        vec3 tint=mix(vec3(.032,.022,.088),vec3(.16,.15,.54),max(0.,n.y));
        c=tint+vec3(.095,.45,.81)*exp(-abs(band+.17)*12.);
        c+=vec3(1.,.36,.14)*exp(-abs(band)*5.)*smoothstep(-.06,.06,band);
        c+=vec3(1.,.81,.48)*exp(-abs(band)*45.);
        c+=vec3(.32,.6,1.)*edge+vec3(1.,1.,1.)*pow(glint,62.);
        c+=vec3(.45,.69,.89)*smoothstep(.96,.982,glint)*step(.32,n.y);
      }
      gl_FragColor=vec4(c,1.);
    }
  `
 });
 const addPool=(geo,n)=>{
   const mesh=new T.InstancedMesh(geo,mat,n*count);
   mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.setColorAt(0,tmpColor);mesh.count=0;scene.add(mesh);
   pools.push(mesh);return mesh
 };
 const orb=addPool(new T.SphereGeometry(1,20,14),48);
 const box=addPool(new T.BoxGeometry(2,2,2),24);
 const cuff=addPool(new T.CylinderGeometry(1,1,2,18),33);
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Object3D();a.position.set(x,y,z);if(p)p.add(a);return a};
 const dark=0x1b223d,white=0xf0f8ff,cool=0xb5c7e1,blue=0x57dbff,hot=0xff793f;
 function suit(i){
  const root=group(),parts=[],body=group(root,0,.05),trim=[hot,blue,0xc490ff,0xffbd64,0x6bfccb][i%5];
  function part(mesh,parent,color,x,y,z,sx,sy,sz){
    const o=group(parent,x,y,z);
    o.scale.set(sx,sy,sz);
    const col=new T.Color(color??0);
    if(color===null)col.r=-1;
    else col.convertLinearToSRGB();
    parts.push([mesh,o,col]);return o
  }
  // Life support pack, antenna, pressure seals and chest control panel.
  part(box,body,cool,0,.135,-.23,.26,.34,.105);
  part(box,body,dark,0,.14,-.315,.21,.29,.032);
  part(cuff,body,white,.214,.53,-.26,.012,.18,.012);
  part(orb,body,trim,.214,.708,-.26,.022,.022,.022);
  part(orb,body,cool,0,-.175,0,.234,.19,.167);
  part(cuff,body,dark,0,-.131,0,.245,.052,.18);
  part(orb,body,white,0,.123,0,.285,.353,.218);
  part(cuff,body,cool,0,.339,0,.244,.053,.23);
  part(cuff,body,dark,0,.385,0,.224,.03,.228);
  part(box,body,dark,0,.143,.20,.136,.106,.029);
  part(box,body,cool,0,.148,.233,.12,.088,.011);
  part(box,body,0x28395a,-.025,.16,.246,.076,.04,.005);
  part(box,body,blue,-.04,.17,.252,.05,.007,.003);
  part(orb,body,trim,.082,.16,.25,.021,.021,.01);
  part(box,body,dark,0,-.114,.179,.08,.059,.017);
  part(box,body,trim,0,-.114,.198,.055,.034,.003);
  const head=group(body,0,.595,.025);
  part(orb,head,white,0,0,0,.285,.279,.263);
  part(orb,head,dark,0,.002,.116,.272,.235,.201);
  part(orb,head,null,0,.006,.144,.252,.214,.191);
  const limbs=[];
  for(const s of [-1,1]){
    part(orb,head,cool,s*.264,-.014,0,.05,.112,.1);
    part(orb,head,trim,s*.298,-.014,.013,.022,.063,.06);
    part(orb,body,white,s*.27,.29,0,.114,.13,.123);
    const arm=group(body,s*.282,.29),fore=group(arm,0,-.35);
    part(orb,arm,white,0,-.155,0,.105,.211,.109);
    part(cuff,arm,trim,0,-.14,0,.107,.024,.112);
    part(cuff,arm,dark,0,-.297,0,.085,.042,.087);
    part(orb,fore,cool,0,0,0,.084,.09,.09);
    part(orb,fore,white,0,-.146,0,.093,.18,.097);
    part(cuff,fore,dark,0,-.26,0,.081,.039,.082);
    part(cuff,fore,trim,0,-.236,0,.087,.016,.089);
    part(orb,fore,white,0,-.356,.016,.073,.109,.068);
    part(orb,fore,cool,-s*.054,-.328,.055,.04,.058,.04);
    const leg=group(body,s*.128,-.212,0),shin=group(leg,0,-.426);
    part(orb,leg,white,0,-.189,0,.126,.255,.127);
    part(box,leg,cool,s*.078,-.183,.074,.063,.09,.04);
    part(cuff,leg,dark,0,-.365,0,.098,.048,.101);
    part(orb,shin,cool,0,0,.03,.104,.105,.111);
    part(orb,shin,white,0,-.208,0,.108,.225,.12);
    part(cuff,shin,trim,0,-.235,0,.109,.026,.119);
    part(cuff,shin,dark,0,-.35,0,.092,.029,.1);
    part(orb,shin,white,0,-.427,.051,.114,.107,.18);
    part(box,shin,dark,0,-.491,.058,.108,.029,.163);
    limbs.push({s,arm,fore,leg,shin})
  }
  return {root,head,body,parts,limbs}
 }
 for(let i=0;i<count;i++)rigs.push(suit(i));
 function pose(i,t,x,y,z,size,angle,turn,look,weight){
    const {root,head,body,parts,limbs}=rigs[i],a=t*.81+i*3.6;
    root.position.set(x,y,z);root.scale.setScalar(size/2.03);
    root.rotation.set(.11*Math.sin(a*.79),turn,angle,'ZXY');
    body.rotation.x=-.14+.12*Math.sin(.57*a);
    head.rotation.set(-.055+.21*Math.sin(.7*a),.36*Math.sin(a*.54)+look,-.12+.16*Math.sin(.7*a));
    for(const {s,arm,fore,leg,shin} of limbs){
     const swing=Math.sin(a+s*1.4);
     arm.rotation.set(-.33+.46*swing,0,s*(.75+.31*Math.sin(.83*a+s*2)+weight*.26));
     fore.rotation.set(-.94+.36*Math.sin(a*1.26+s),.3*s,s*(.64+.48*swing));
     leg.rotation.set(-.45+.46*swing-.24*weight,0,s*(.17+.15*Math.sin(a*.56+s)));
     shin.rotation.set(.75-.44*swing+.17*Math.sin(a*.74),0,-s*.11)
    }
    root.updateMatrixWorld(true);
    for(const [batch,o,col] of parts){
      const ix=batch.count++;batch.setMatrixAt(ix,o.matrixWorld);batch.setColorAt(ix,col)
    }
 }
 function draw(page,t,w,h,mouse){
  for(const p of pools)p.count=0;
  const small=innerWidth<=800;
  if(page==='home'){
    const unit=Math.min(w,h),r=small?Math.min(w*.245,innerHeight*.15):Math.min(h*.265,w*.157);
    const cx=w*(small?.5:.72),cy=h*(small?.326:.48);
    pose(0,t,cx+r*(.77+.14*Math.sin(t*.29))+mouse.x*.055*r-w/2,h/2-cy-r*(.78+.105*Math.cos(t*.4))+mouse.y*r*.035,4,r*(small?1.08:1.25),.63+.25*Math.sin(t*.35),-.49+.2*Math.cos(t*.57),-.1+mouse.x*.24,1);
    pose(1,t*.81,cx-r*(1.36+.15*Math.cos(t*.32))-w/2,h/2-cy+r*(.39+.18*Math.sin(.41*t)),-30,r*.39,-.52-.37*Math.sin(t*.19),.41,0,.4);
  }else if(page==='contact'){
    const N=small?4:7;
    for(let i=0;i<N;i++){
      const k=i*2.399,a=t*(.18+.012*i)+k;
      const depth=.51+.46*Math.sin(a*.67+k);
      const x=w*((i+.5+.40*Math.sin(a*.77+k))/N-.5);
      const y=h*(.04+.18*Math.cos(a)-.055*Math.sin(2.*k));
      const size=Math.min(w/N*.88,h*.58)*(.61+depth*.46);
      const px=x-mouse.x*w*.5,py=y-mouse.y*h*.5,dist=Math.hypot(px,py)||1;
      const push=mouse.on?Math.max(0,size*1.02-dist)*.4:0;
      pose(i,t+k,x+px/dist*push,y+py/dist*push,depth*60,size,Math.sin(.74*a)*.89+(i===2?a*.67:0),Math.sin(.58*a)*1.38,-.45*px/w,depth)
    }
  }
  for(const p of pools){p.instanceMatrix.needsUpdate=true;p.instanceColor.needsUpdate=true}
 }
 return {draw,rigs,pools}
}

function makeAtlas(T,land,refresh){
 const atlas=new T.Group(),surface=new T.Group(),pulse=new T.Group();
 const zAxis=new T.Vector3(0,0,1);
 atlas.add(surface);
 const uniforms={photo:{value:null},mapped:{value:0},clock:{value:0}};
 const sphere=new T.Mesh(new T.SphereGeometry(.998,112,70),new T.ShaderMaterial({
   uniforms,
   vertexShader:`varying vec3 N;varying vec3 objectN;
    void main(){N=normalMatrix*normal;objectN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 N;varying vec3 objectN;
    uniform sampler2D photo;uniform float mapped;uniform float clock;
    float hash(vec2 p){vec3 f=fract(vec3(p.xyx)*.1031);f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);}
    float valueNoise(vec2 p){
      vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
      return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
    }
    void main(){
      vec3 n=normalize(N),d=normalize(objectN);
      float edge=pow(1.-abs(n.z),2.6);
      vec2 uv=vec2(.5+atan(d.x,d.z)/6.2831853,.5+asin(clamp(d.y,-1.,1.))/3.14159265);
      vec3 base=texture2D(photo,uv).rgb;
      float ocean=smoothstep(.018,.135,base.b-base.r);
      vec3 sun=normalize(vec3(-.79,.56,.58));
      float incidence=dot(n,sun);
      float day=smoothstep(-.15,.68,incidence);
      vec3 water=vec3(.025,.20,.52)+vec3(.13,.59,.82)*base.b;
      vec3 world=mix(base*1.21+vec3(.02,.045,.1),water,ocean);
      vec2 p=uv*vec2(33.,27.)+vec2(clock*.024,0.);
      p+=1.75*vec2(valueNoise(p*.82),valueNoise(p*.65+50.));
      float cloud=.50*valueNoise(p)+.27*valueNoise(p*2.44)+.14*valueNoise(p*6.6)+.09*valueNoise(p*15.5);
      world=mix(world,vec3(.9,.96,1.),.68*smoothstep(.57,.79,cloud));
      vec3 night=vec3(.012,.025,.094)+.096*world;
      vec3 c=mix(night,world,.04+.96*day);
      c+=vec3(1.,.78,.6)*.55*ocean*pow(max(0.,dot(n,normalize(sun+vec3(.0,.0,1.)))),27.);
      c=mix(vec3(.012,.044,.16)+vec3(.03,.21,.42)*day,c,mapped);
      c+=mix(vec3(.18,.15,.74),vec3(.18,.85,1.),.18+.82*day)*edge;
      c+=vec3(.32,.64,.96)*pow(1.-abs(n.z),12.);
      gl_FragColor=vec4(c,1.);
    }`
 }));
 const air=new T.Mesh(new T.SphereGeometry(1.13,96,48),new T.ShaderMaterial({
   side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 N;void main(){float r=1.13*length(normalize(N).xy);float alpha=exp(-max(0.,r-1.)*34.);gl_FragColor=vec4(.16,.55,1.,.72*alpha);}`
 }));
 atlas.add(air);
 surface.add(sphere);
 const geo=new T.BufferGeometry(),xyz=[],rgb=[],col=new T.Color();
 for(const [x,y,z] of land){
   xyz.push(x,y,z);
   col.set(Math.sin(72*x+27*y)>0?0x91e7ff:0xb8c1ff);
   rgb.push(col.r,col.g,col.b)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const dots=new T.Points(geo,new T.PointsMaterial({size:2,vertexColors:true,transparent:true,depthWrite:false,sizeAttenuation:false}));
 surface.add(dots);
 const lon=77.59*Math.PI/180,lat=12.97*Math.PI/180;
 pulse.position.set(Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)).multiplyScalar(1.008);
 pulse.quaternion.setFromUnitVectors(zAxis,pulse.position.clone().normalize());
 const signal=new T.Mesh(new T.RingGeometry(.053,.061,42),new T.MeshBasicMaterial({color:0xffdc89,transparent:true,depthWrite:false}));
 pulse.add(new T.Mesh(new T.SphereGeometry(.027,18,12),new T.MeshBasicMaterial({color:0xffce65})),signal);
 surface.add(pulse);
 const sats=[];
 for(let i=0;i<3;i++){
   const ring=new T.Group(),r=1.145+i*.041;
   ring.rotation.set(.68+i*.53,.51+i*.78,-.61+i*.62);
   ring.add(new T.Mesh(new T.RingGeometry(r,r+.0028,192),new T.MeshBasicMaterial({color:i===0?0xc5b7ff:0x94dcff,transparent:true,opacity:.46,side:T.DoubleSide,depthWrite:false})));
   const sat=new T.Mesh(new T.SphereGeometry(.013,14,12),new T.MeshBasicMaterial({color:i===2?0xffbdaa:0xe3fffd}));
   ring.add(sat);atlas.add(ring);sats.push([sat,r])
 }

 fetch('./gravity/earth.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()})
  .then(({jpeg})=>new T.TextureLoader().load(jpeg,texture=>{
    uniforms.photo.value=texture;uniforms.mapped.value=1;
    dots.visible=false;refresh()
  })).catch(()=>{}); // The local vector map always renders first.
 const group=new T.Group();group.add(atlas);
 function place(w,h,{angle,tilt,elapsed}){
   const r=.392*Math.min(w,h);
   group.scale.setScalar(r);
   surface.rotation.set(tilt,-angle,0);
   dots.material.size=Math.max(1.7,r*.009);
   uniforms.clock.value=elapsed;
   const f=(elapsed*.59)%1;
   signal.scale.setScalar(.52+1.48*f);signal.material.opacity=1-f;
   sats.forEach(([o,r],i)=>{const a=elapsed*(.27+i*.12)+i*2;o.position.set(r*Math.cos(a),r*Math.sin(a),0)});
 }
 return {group,place}
}
// Adapted from Mario Carrillo's WebGLBlobs for Codrops. MIT, see credits.md.
// Use continuous normal-space waves to displace a seamless, iridescent mesh.
function makeBloom(T){
 const time={value:0};
 const shader=new T.ShaderMaterial({
   uniforms:{t:time},
   vertexShader:`
     uniform float t;
     varying float v;
     varying vec3 P;
     void main(){
       vec3 n=normal;
       float k=t*.38;
       float d=.135*sin(3.4*n.y+1.7*sin(3.*n.x+k)+k)*cos(n.z*3.7-k);
       d+=.076*cos(4.*n.z+2.7*n.x+1.6*sin(n.y*4.-k));
       float spin=1.15*sin(n.y*2.9+k);
       vec3 p=position+n*d;
       p.xz=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*p.xz;
       v=d;P=(modelViewMatrix*vec4(p,1.)).xyz;
       gl_Position=projectionMatrix*vec4(P,1.);
     }`,
   fragmentShader:`
    varying float v;
    varying vec3 P;
    void main(){
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     vec3 film=.52+.47*cos(6.28318*(v*2.+.25*n.y+vec3(.62,.33,.12)));
     float col=pow(1.-abs(n.z),1.4);
     vec3 metal=mix(vec3(.02,.018,.11),film,.18+.67*col);
     metal+=film*pow(.5+.5*cos(18.*n.y+3.*sin(n.x*3.)),10.)*.4;
     gl_FragColor=vec4(metal+.7*pow(max(0.,dot(n,normalize(vec3(-.5,.65,.72)))),38.),1.);
    }`
 });
 const mesh=new T.Mesh(new T.IcosahedronGeometry(1,42),shader);
 return {mesh,step:(t,w,h,m)=>{time.value=t;mesh.scale.setScalar(Math.min(h,w)*.38);mesh.rotation.set(.3+m.y*.34,t*.13+m.x*.67,-.47)}}
}

// Public Serafim demo URL for NEXBOT by aximoris. Keep Spline's own branding.
// Only the About view can request this third-party scene.
function robotDock(host,button,fallback){
 let viewer,loading,timeout,near=false,stopped=false,shown=false,token=0;
 let wants=false,manual=false,failed=false;
 function hide(){
   token++;clearTimeout(timeout);viewer?.remove();viewer=null;
   host.classList.remove('ready');fallback.hidden=false;
   host.removeAttribute('aria-busy')
 }
 function fail(){
   hide();failed=true;button.textContent='Retry robot';button.hidden=false;
 }
 async function open(){
   if(!near||!wants||stopped||failed||viewer||host.getAttribute('aria-busy')==='true')return;
   if(navigator.connection?.saveData&&!manual){button.hidden=false;return}
   const serial=++token;
   host.setAttribute('aria-busy','true');button.hidden=true;
   timeout=setTimeout(()=>{if(serial===token)fail()},14500);
   try{
     if(!customElements.get('spline-viewer')){
      loading??=import('https://unpkg.com/@splinetool/viewer@1.12.81/build/spline-viewer.js');
      await loading
     }
     await customElements.whenDefined('spline-viewer');
     if(!near||!wants||stopped||serial!==token)return;
     const el=viewer=document.createElement('spline-viewer');
     el.setAttribute('aria-label','NEXBOT, interactive robot by aximoris');
     el.setAttribute('events-target','local');
     el.setAttribute('loading','eager');
     el.setAttribute('url','https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode');
     el.addEventListener('load-complete',()=>{
       if(serial!==token)return;clearTimeout(timeout);shown=true;
       host.removeAttribute('aria-busy');host.classList.add('ready');fallback.hidden=true
     });
     for(const key of ['error','context-loss'])el.addEventListener(key,()=>{if(serial===token)fail()});
     host.append(el)
   }catch{loading=null;if(serial===token)fail()}
 }
 const observer=new IntersectionObserver(([e])=>{
   near=e.isIntersecting;
   if(near)open();else if(!shown)hide()
 },{rootMargin:'75px'});
 observer.observe(host);
 button.onclick=()=>{manual=true;failed=false;open()};
 return (active,pause)=>{
   wants=active;stopped=pause;
   if(!wants||stopped){hide();shown=false;button.hidden=true}
   else if(failed)button.hidden=false;
   else open()
 }
}

// Perspective star layers. Route changes move the eye through the star field.
function makeSky(bg,canvas){
 const ctx=canvas.getContext('2d'),stars=[],TAU=Math.PI*2;
 let seed=2046;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<1180;i++){
   stars.push({x:rand()-.5,y:rand()-.5,z:.27+.73*rand(),r:.46+1.04*rand()**5,phase:rand()*TAU,c:['#e6f5ff','#9ccaff','#ccb2ff','#ffe1d6'][i%4]})
 }
 const sparkle=(x,y,r,color)=>{
   const g=ctx.createRadialGradient(x,y,0,x,y,r*2.2);
   g.addColorStop(0,'#edfbff');g.addColorStop(.05,color);g.addColorStop(.16,color+'6b');g.addColorStop(1,'#6777ff00');
   ctx.fillStyle=g;ctx.fillRect(x-r*2.2,y-r*2.2,4.4*r,4.4*r);
   ctx.fillStyle=color;
   ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.07,y-r*.07);ctx.lineTo(x+r*.78,y);
   ctx.lineTo(x+r*.06,y+r*.06);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.07,y+r*.07);
   ctx.lineTo(x-r*.74,y);ctx.lineTo(x-r*.07,y-r*.07);ctx.fill()
 };
 let w,h,last=-1,off=0;
 return function draw(t,page,mouse,force){
   if(!force&&t-last<.032)return;
   last=t;
   if(w!==innerWidth||h!==innerHeight){
    w=innerWidth;h=innerHeight;
    const d=Math.min(1.5,devicePixelRatio);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)
   }
   const travel=window.orbitTravel||0;
   const tx=mouse.x*12+8*Math.sin(t*.05),ty=-mouse.y*10+Math.cos(.064*t)*7;
   const screen=Math.min(w,h);
   bg.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+(1.072+.21*travel)+')';
   ctx.clearRect(0,0,w,h);
   const num=w<810?520:stars.length;
   for(let i=0;i<num;i++){
     const s=stars[i],k=1/s.z;
     let x=w*.5+s.x*w*k*(1+travel*.62)+tx*k+Math.cos(t*.053+s.phase)*k*6;
     let y=h*.5+s.y*h*k*(1+travel*.62)+ty*k+Math.sin(t*.05+s.phase)*k*4;
     if(x<0||x>w||y<0||y>h)continue;
     if(mouse.on){
       const dx=x-w*.5*(1+mouse.x),dy=y-h*.5*(1-mouse.y),rr=Math.hypot(dx,dy);
       if(rr<130){
         x+=dx*(1-rr/130)**2*.57;y+=dy*(1-rr/130)**2*.57
       }
     }
     ctx.globalAlpha=(.59+.31*Math.sin(s.phase+t*(.36+s.z)))*(page==='home'&&x>w*.44?1:.69);
     let r=s.r*(.79+k*.26);
     if(i%42===0)sparkle(x,y,r*5,s.c);
     else{ctx.fillStyle=s.c;ctx.fillRect(x,y,r,r)}
   }
   // A tilted spiral galaxy rotates in its own plane, with dark space behind copy.
   const gy=page==='work'?.12:page==='contact'?.41:.82;
   const gx=page==='work'?.8:page==='contact'?.5:.68;
   ctx.save();
   ctx.translate(w*gx+tx,h*gy+ty);
   ctx.rotate(-.32+.12*Math.sin(t*.027));ctx.scale(1,.23);
   const disk=screen*(page==='contact'?.95:.42)*(1+travel*.2);
   const g=ctx.createRadialGradient(0,0,0,0,0,disk);
   g.addColorStop(0,'#9a92ff88');g.addColorStop(.29,'#5d70ef35');g.addColorStop(1,'#9d6aff00');
   ctx.fillStyle=g;ctx.globalAlpha=page==='home'?.31:.62;ctx.fillRect(-disk,-disk,disk*2,disk*2);
   for(let i=0;i<num;i++){
     const s=stars[i],f=s.x+.5,r=disk*f;
     const a=t*.048+f*7.3+Math.PI*(i%2)+s.y*1.44;
     ctx.globalAlpha=(1-f)*(.25+.53*s.z)*(page==='home'?.42:.75);
     ctx.fillStyle=s.c;ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r,1.3,3.3)
   }
   ctx.restore();
   // An occasional comet, with long quiet intervals.
   const age=t%12;
   if(age<1.7){
     const x=w*(.55+.36*Math.sin(Math.floor(t/12)*3.87)+.19)-age*screen*.45,y=h*(.046+age*.22),len=.21*screen;
     const g=ctx.createLinearGradient(x,y,x+len,y-len*.48);
     g.addColorStop(0,'#d1f6ff');g.addColorStop(.14,'#83bfff99');g.addColorStop(1,'#5c55ff00');
     ctx.globalAlpha=Math.sin(age/1.7*Math.PI)*.8;ctx.strokeStyle=g;ctx.lineWidth=1.1;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y-len*.48);ctx.stroke();sparkle(x,y,5,'#8edbff')
   }
   ctx.globalAlpha=1;
 }
}

function createUniverse({land,read,three}){
 const $=id=>document.getElementById(id),drawSky=makeSky($('nebula'),$('sky'));
 const robot=robotDock($('bot'),$('botRetry'),$('botFallback'));
 const host={home:$('universe'),contact:$('crowd'),work:$('crystal'),lab:$('globeFrame'),about:$('botFallback')};
 const aim={x:0,y:0,on:false},mouse={...aim},local={...aim};
 let page='',stage,scenes={},renderer,camera,crew,atlas,bloom,canvas,flat,T,failure=false,hidden=false;
 let t=.26,previous=0,raf=0,lost=false;
 function fallback(){
   failure=true;
   $('world').style.opacity='';
   canvas?.remove();canvas=document.createElement('canvas');
   canvas.className='space-layer';canvas.setAttribute('aria-hidden','true');flat=canvas.getContext('2d');
   if(crew)change(page)
 }
 function setup(three){
   T=three;canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');canvas.className='space-layer';
   const flight=new T.Scene();
   scenes.home=scenes.contact=flight;
   crew=makeCrew(T,flight,7);
   camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000);camera.position.z=2000;
   try{
    renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setClearColor(0,0);
    renderer.debug.onShaderError=()=>{if(!failure)queueMicrotask(fallback)};
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;$('world').style.opacity=''});
    canvas.addEventListener('webglcontextrestored',()=>{lost=false;change(page)});
    change(page)
   }catch{fallback()}
 }
 function resize(){
    if(!canvas||!stage)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(1.55,window.devicePixelRatio||1,Math.sqrt(2100000/(w*h)));
    if(!failure){
      camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
      renderer.setDrawingBufferSize(w,h,ratio);
    }else{canvas.width=w*ratio;canvas.height=h*ratio;flat.setTransform(ratio,0,0,ratio,0,0)}
 }
 const watch=new ResizeObserver(()=>{resize();wake(true)});
 const seen=new IntersectionObserver(([e])=>{if(e.target===stage){hidden=!e.isIntersecting;if(!hidden)wake(true)}});
 function change(next){
   if(!next)return;
   page=next;
   if(stage){watch.unobserve(stage);seen.unobserve(stage)}
   stage=host[page];hidden=false;
   robot(page==='about',read().paused);
   if(!canvas){wake(true);return}
   if(page==='lab'&&!failure&&!atlas){
     atlas=makeAtlas(T,land,()=>wake(true));scenes.lab=new T.Scene();scenes.lab.add(atlas.group)
   }
   if((page==='work'||page==='about')&&!failure&&!bloom){
     bloom=makeBloom(T);scenes.work=scenes.about=new T.Scene();scenes.work.add(bloom.mesh)
   }
   if(failure&&page!=='home'&&page!=='contact')canvas.remove();
   else if(stage)stage.append(canvas);
   if(stage){watch.observe(stage);seen.observe(stage);resize()}
   wake(true)
 }
 // Project the same live skeleton in software on machines without WebGL 2.
 function drawFlat(w,h){
   flat.clearRect(0,0,w,h);
   const items=[];
   for(const pool of crew.pools){
     const A=pool.instanceMatrix.array,B=pool.instanceColor.array;
     for(let i=0;i<pool.count;i++){
       const j=i*16,r=Math.hypot(A[j],A[j+1],A[j+2]),s=Math.hypot(A[j+4],A[j+5],A[j+6]);
       items.push([A[j+14],w/2+A[j+12],h/2-A[j+13],r,s,Math.atan2(A[j+4],A[j+5]),B[i*3],B[i*3+1],B[i*3+2]])
     }
   }
   items.sort((a,b)=>a[0]-b[0]);
   for(const [z,x,y,r,s,angle,R,G,B] of items){
     flat.save();flat.translate(x,y);flat.rotate(angle);
     const grad=flat.createLinearGradient(-r,-s,r,s);
     const rgb='rgb('+Math.round(R*255)+','+Math.round(G*255)+','+Math.round(B*255)+')';
     if(R<0){['#c2fbff','#203064','#0c1236','#ffc599','#281c41','#3c78bf'].forEach((c,i)=>grad.addColorStop(i*.2,c))}
     else{grad.addColorStop(0,'#91ccff');grad.addColorStop(.32,rgb);grad.addColorStop(.56,rgb);grad.addColorStop(1,'#35305f')}
     flat.fillStyle=grad;flat.beginPath();flat.ellipse(0,0,r,s,0,0,Math.PI*2);flat.fill();flat.restore()
   }
 }
 function render(p){
   if(!stage||!crew||hidden||lost||!canvas.isConnected||stage.hidden)return;
   const w=stage.clientWidth,h=stage.clientHeight;
   if(!w||!h)return;
   if(page==='home'||page==='contact'){
     const b=stage.getBoundingClientRect();
     local.x=((mouse.x+1)*innerWidth/2-b.left)/w*2-1;
     local.y=1-((1-mouse.y)*innerHeight/2-b.top)/h*2;
     local.on=mouse.on;
     crew.draw(page,t,w,h,local);
     if(failure){drawFlat(w,h);return}
   }else if(failure)return;
   else if(page==='lab')atlas.place(w,h,p);
   else if(page==='work'||page==='about')bloom.step(t,w,h,mouse);
   renderer.render(scenes[page],camera);
   if(page==='lab')$('world').style.opacity='0'
 }
 function step(now,force){
   const p=read();
   if(document.hidden)return;
   if(!force&&previous&&now-previous<(innerWidth<=800?31:15))return;
   const dt=Math.max(0,Math.min(.05,(now-previous)/1000));previous=now;
   if(!p.paused&&!force){
     t+=dt;
     mouse.x+=(aim.x-mouse.x)*.078;mouse.y+=(aim.y-mouse.y)*.078;mouse.on=aim.on
   }
   drawSky(t,page,mouse,force);
   try{render(p)}catch(e){if(!failure)fallback()}
 }
 function next(now){
   raf=0;if(document.hidden||read().paused)return;
   step(now,false);
   if(!raf)raf=requestAnimationFrame(next)
 }
 function wake(redraw){
   if(redraw)step(performance.now(),true);
   if(!raf&&!read().paused&&!document.hidden)raf=requestAnimationFrame(next)
 }
 function state(){
   const stop=read().paused;
   if(stop){cancelAnimationFrame(raf);raf=0}
   robot(page==='about',stop);
   wake(true)
 }
 document.addEventListener('pointermove',e=>{
   if(read().paused||e.pointerType==='touch')return;
   aim.x=e.clientX/innerWidth*2-1;aim.y=1-e.clientY/innerHeight*2;aim.on=true
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{aim.on=false;aim.x=aim.y=0});
 window.addEventListener('resize',()=>{resize();wake(true)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake(true)});
 const ready=three.then(setup).catch(()=>{failure=true;return false});
 return {ready,change,state,fallbackActive:()=>lost||failure,refresh:()=>wake(true),native:()=>!!atlas&&!lost&&!failure&&!!canvas?.isConnected}
}

// Asteroid Belt Planet, by Kedhareswer Naidu (21st.dev). Adapted from the supplied TSX for a buildless site.
// The original GLSL pipeline bakes the surface once; only the orbital uniforms move each frame.
function startPlanet(THREE,root,canvas,settings){
const BELT_PLANET_DEFAULTS = {
  ink: "#f2f0ea",
  background: "#000000",

  center: [0.66, 0.47],
  size: 0.94,

  craters: 1,
  relief: 1,
  maria: 0.6,
  spin: 1,
  lightAngle: 140,
  lightFront: 0.22,

  beltInner: 1.22,
  beltOuter: 2.45,
  thickness: 0.13,
  tilt: 22,
  roll: 30,
  rocks: 5200,
  rockSize: 1,
  dust: 1,
  haze: 1,
  beltShadow: 0.85,

  speed: 1,

  stipple: "dither",
  stippleSize: 1,
  levels: 4,
  stars: 1,
  grain: 1,
  exposure: 1,
  seed: 7,
}

// #region logic
/** "#rgb" / "#rrggbb" → [r, g, b] in 0..1. Anything unparseable is black. */
function hexToRgb(hex) {
  let h = String(hex).trim().replace(/^#/, "")
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, (c) => c + c)
  if (!/^[0-9a-f]{6}$/i.test(h)) return [0, 0, 0]
  const n = parseInt(h, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** Frame-rate independent ease toward a target; never overshoots. */
function approach(current, target, dt, rate) {
  const k = 1 - Math.exp(-Math.max(dt, 0) * rate)
  return current + (target - current) * k
}

/** Pointer inside a rect → tilt in -1..1 on both axes, y up. */
function pointerToParallax(
  x,
  y,
  rect,
) {
  const clamp = (v) => Math.max(-1, Math.min(1, v))
  const w = Math.max(rect.width, 1)
  const h = Math.max(rect.height, 1)
  return [clamp(((x - rect.left) / w) * 2 - 1), clamp(1 - ((y - rect.top) / h) * 2)]
}

/** The slow drift that stands in for a pointer when nobody is touching it. */
function idleDrift(t) {
  return [0.35 * Math.sin(t * 0.11) + 0.12 * Math.sin(t * 0.27 + 1.7), 0.25 * Math.sin(t * 0.15 + 0.6)]
}

/** Seeded PRNG (mulberry32), so a seed always builds the same belt. */
function rng(seed) {
  let a = Math.floor(seed * 9973 + 0x9e3779b9) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Orbital rate in rad/s at radius r (planet radii): Kepler, so the inside laps the outside. */
const ORBIT_K = 0.24
function angularVelocity(r, speed = 1) {
  return speed * ORBIT_K * Math.pow(Math.max(r, 0.5), -1.5)
}

/** Radial density of the belt, 0..1: soft edges and two faint gaps. The shader uses the same curve. */
function beltDensity(r, inner, outer) {
  const t = (r - inner) / Math.max(outer - inner, 1e-3)
  if (t < 0 || t > 1) return 0
  const ss = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return u * u * (3 - 2 * u)
  }
  let e = ss(0, 0.12, t) * (1 - ss(0.72, 1, t))
  e *= 1 - 0.45 * Math.exp(-(((t - 0.38) / 0.035) ** 2))
  e *= 1 - 0.3 * Math.exp(-(((t - 0.63) / 0.02) ** 2))
  return e
}

/** Truncated power law: many small rocks, a handful of big ones. u in [0, 1). */
function rockSize(u, min = 0.006, max = 0.13, slope = 1.55) {
  const k = 1 - Math.pow(max / min, -slope)
  return min * Math.pow(1 - u * k, -1 / slope)
}

/** Camera distance so the belt's diameter spans `size` of the shorter side. */
function cameraDistance(width, height, size, outer, fovDeg) {
  const w = Math.max(width, 1)
  const h = Math.max(height, 1)
  const tan = Math.tan((fovDeg * Math.PI) / 360)
  return (outer * h) / (tan * Math.max(size, 0.05) * Math.min(w, h))
}

/** Where the planet lands: portrait boxes pull it to the middle, and the belt never leaves the box sideways. */
function frameCenter(center, width, height, size) {
  const w = Math.max(width, 1)
  const h = Math.max(height, 1)
  const aspect = w / h
  const pull = Math.max(0, Math.min(1, (aspect - 0.75) / 0.6))
  let x = center[0]
  const half = 0
  if (half < 0.5) x = Math.max(half, Math.min(1 - half, x))
  else x = 0.5
  return [x, center[1]]
}

/** One pointer-drag step: px moved → [fling, tiltOffset]. Fling is extra orbit seconds per second. */
const FLING_MAX = 60
const TILT_SWING = 16
function dragStep(dx, dy, fling, tiltOffset) {
  const f = Number.isFinite(dx) ? fling + dx * 0.35 : fling
  const t = Number.isFinite(dy) ? tiltOffset + dy * 0.09 : tiltOffset
  return [Math.max(-FLING_MAX, Math.min(FLING_MAX, f)), Math.max(-TILT_SWING, Math.min(TILT_SWING, t))]
}

const STIPPLES = ["dither", "halftone", "none"]

/** Keep every numeric parameter in a range the shaders are tuned for. */
function sanitize(p) {
  const c = (v, lo, hi, d) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d)
  const D = BELT_PLANET_DEFAULTS
  const inner = c(p.beltInner, 1.05, 4, D.beltInner)
  return {
    ...p,
    center: [c(p.center?.[0], -0.5, 1.5, D.center[0]), c(p.center?.[1], -0.5, 1.5, D.center[1])],
    size: c(p.size, 0.2, 2, D.size),
    craters: c(p.craters, 0, 2, D.craters),
    relief: c(p.relief, 0, 3, D.relief),
    maria: c(p.maria, 0, 1, D.maria),
    spin: c(p.spin, -10, 10, D.spin),
    lightAngle: c(p.lightAngle, -360, 360, D.lightAngle),
    lightFront: c(p.lightFront, 0, 2, D.lightFront),
    beltInner: inner,
    beltOuter: c(p.beltOuter, inner + 0.2, 6, Math.max(D.beltOuter, inner + 0.2)),
    thickness: c(p.thickness, 0, 0.6, D.thickness),
    tilt: c(p.tilt, 2, 80, D.tilt),
    roll: c(p.roll, -180, 180, D.roll),
    rocks: Math.round(c(p.rocks, 0, 20000, D.rocks)),
    rockSize: c(p.rockSize, 0.2, 3, D.rockSize),
    dust: c(p.dust, 0, 3, D.dust),
    haze: c(p.haze, 0, 3, D.haze),
    beltShadow: c(p.beltShadow, 0, 1, D.beltShadow),
    speed: c(p.speed, 0, 20, D.speed),
    stipple: STIPPLES.includes(p.stipple) ? p.stipple : D.stipple,
    stippleSize: c(p.stippleSize, 1, 12, D.stippleSize),
    levels: Math.round(c(p.levels, 2, 8, D.levels)),
    stars: c(p.stars, 0, 4, D.stars),
    grain: c(p.grain, 0, 3, D.grain),
    exposure: c(p.exposure, 0.1, 5, D.exposure),
    seed: c(p.seed, 0, 1e6, D.seed),
  }
}
// #endregion

// ---------------------------------------------------------------------------
// Rock geometry: an indexed icosphere, displaced by seeded noise and chipped
// by random planes, so every base shape is an irregular rock.

function icosphere(detail) {
  const t = (1 + Math.sqrt(5)) / 2
  const verts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z)
    return [x / l, y / l, z / l]
  })
  let faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ]
  for (let d = 0; d < detail; d++) {
    const cache = new Map()
    const mid = (a, b) => {
      const key = a < b ? a + "_" + b : b + "_" + a
      const hit = cache.get(key)
      if (hit !== undefined) return hit
      const [x, y, z] = [0, 1, 2].map((i) => (verts[a][i] + verts[b][i]) / 2)
      const l = Math.hypot(x, y, z)
      verts.push([x / l, y / l, z / l])
      cache.set(key, verts.length - 1)
      return verts.length - 1
    }
    const next = []
    for (const [a, b, c] of faces) {
      const ab = mid(a, b)
      const bc = mid(b, c)
      const ca = mid(c, a)
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca])
    }
    faces = next
  }
  return { verts, faces }
}

function valueNoise3(seed) {
  const h = (x, y, z) => {
    let n = (x * 374761393 + y * 668265263 + z * 1274126177 + seed * 69069) | 0
    n = Math.imul(n ^ (n >>> 13), 1274126177)
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296
  }
  const s = (u) => u * u * (3 - 2 * u)
  return (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z)
    const u = s(x - X), v = s(y - Y), w = s(z - Z)
    const l = (a, b, k) => a + (b - a) * k
    return l(
      l(l(h(X, Y, Z), h(X + 1, Y, Z), u), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
      l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v),
      w,
    )
  }
}

function rockGeometry(detail, shapeSeed) {
  const { verts, faces } = icosphere(detail)
  const noise = valueNoise3(shapeSeed * 131 + 17)
  const rand = rng(shapeSeed * 7.31 + 3)
  const planes = []
  const chips = 4 + Math.floor(rand() * 4)
  for (let i = 0; i < chips; i++) {
    const z = rand() * 2 - 1
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(1 - z * z)
    planes.push([r * Math.cos(a), r * Math.sin(a), z, 0.62 + rand() * 0.28])
  }
  const pos = new Float32Array(verts.length * 3)
  verts.forEach(([x, y, z], i) => {
    const f = (k, o) => noise(x * k + o, y * k + o * 1.7, z * k - o)
    let d = 1 + 0.42 * (f(1.1, 3) - 0.5) + 0.2 * (f(2.6, 9) - 0.5) + 0.08 * (f(6, 21) - 0.5)
    let px = x * d, py = y * d, pz = z * d
    for (const [nx, ny, nz, off] of planes) {
      const s = px * nx + py * ny + pz * nz
      if (s > off) {
        const k = (s - off) * 0.92
        px -= nx * k
        py -= ny * k
        pz -= nz * k
      }
    }
    pos[i * 3] = px
    pos[i * 3 + 1] = py
    pos[i * 3 + 2] = pz
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
  g.setIndex(faces.flat())
  g.computeVertexNormals()
  return g
}

// ---------------------------------------------------------------------------
// Shaders. Every number is in planet radii; the planet sits at the origin.

const COMMON = /* glsl */ `
uniform vec3 uLight;
uniform float uIn;
uniform float uOut;
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y);
  float b = mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y);
  return mix(a, b, u.z);
}
float beltDensity(float r) {
  float t = (r - uIn) / (uOut - uIn);
  if (t < 0.0 || t > 1.0) return 0.0;
  float e = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.72, 1.0, t));
  e *= 1.0 - 0.45 * exp(-pow((t - 0.38) / 0.035, 2.0));
  e *= 1.0 - 0.3 * exp(-pow((t - 0.63) / 0.02, 2.0));
  return e;
}
// 1 in sunlight, 0 in the planet's shadow (soft at the edge).
float planetShadow(vec3 p) {
  float b = dot(p, uLight);
  if (b > 0.0) return 1.0;
  float d = sqrt(max(dot(p, p) - b * b, 0.0));
  return smoothstep(0.96, 1.04, d);
}
`

const ROCK_VERT = /* glsl */ `
attribute vec4 aOrbit;
attribute vec4 aSpin;
attribute vec4 aShape;
uniform float uTime;
uniform float uOmega;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vLocal;
varying float vTone;
varying float vSize;
mat3 axisAngle(vec3 a, float t) {
  float c = cos(t), s = sin(t), k = 1.0 - c;
  return mat3(
    c + a.x * a.x * k, a.y * a.x * k + a.z * s, a.z * a.x * k - a.y * s,
    a.x * a.y * k - a.z * s, c + a.y * a.y * k, a.z * a.y * k + a.x * s,
    a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, c + a.z * a.z * k);
}
void main() {
  float r = aOrbit.x;
  float ang = aOrbit.y + uTime * uOmega * pow(r, -1.5);
  vec3 c = vec3(cos(ang) * r, aOrbit.z, -sin(ang) * r);
  mat3 R = axisAngle(normalize(aSpin.xyz), aSpin.w * uTime + aOrbit.y * 7.0);
  vec3 lp = R * (position * aShape.xyz) * aOrbit.w;
  vec3 ln = normalize(R * (normal / aShape.xyz));
  vec4 world = modelMatrix * vec4(c + lp, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * ln);
  vLocal = position * aShape.xyz * 2.2 + aOrbit.y * 13.0;
  vTone = aShape.w;
  vSize = aOrbit.w;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const ROCK_FRAG = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vLocal;
varying float vTone;
varying float vSize;
void main() {
  vec3 n = normalize(vNormal);
  // Grit: a bump from object-space noise, applied without tangents.
  float h = (noise3(vLocal * 3.0) * 0.6 + noise3(vLocal * 8.0) * 0.4) * vSize * 0.14;
  vec3 dpx = dFdx(vWorld), dpy = dFdy(vWorld);
  vec3 r1 = cross(dpy, n), r2 = cross(n, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  n = normalize(abs(det) * n - grad);
  float ndl = dot(n, uLight);
  float sun = planetShadow(vWorld);
  float lit = max(ndl, 0.0) * sun;
  // Planetshine: the lit planet throws a little light back onto the rocks.
  vec3 toPlanet = normalize(-vWorld);
  float shine = max(dot(n, toPlanet), 0.0) * max(dot(-toPlanet, uLight), 0.0) * 0.06;
  float lum = vTone * (1.7 * lit + 0.02 + shine);
  gl_FragColor = vec4(vec3(.67,.82,1.2)*lum+vec3(.28,.095,.21)*pow(1.-abs(n.z),3.), 1.0);
}
`

const PLANET_VERT = /* glsl */ `
varying vec3 vObj;
varying vec3 vWorld;
void main() {
  vObj = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

const PLANET_FRAG = /* glsl */ `
uniform sampler2D uSurf;
uniform vec3 uBeltN;
uniform float uBeltShadow;
uniform mat3 uRot;
varying vec3 vObj;
varying vec3 vWorld;
void main(){
  vec3 d=normalize(vObj),n=normalize(uRot*d),V=normalize(cameraPosition-vWorld);
  vec2 uv=vec2(atan(d.z,d.x)/6.28318531+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);
  vec3 paint=texture2D(uSurf,uv).rgb;
  float shade=1.,den=dot(uLight,uBeltN);
  if(abs(den)>.001){
    float t=-dot(vWorld,uBeltN)/den;
    if(t>0.){
      vec3 q=vWorld+uLight*t;
      shade=1.-uBeltShadow*beltDensity(length(q))*(.4+.55*noise3(q*16.));
    }
  }
  float light=dot(n,uLight);
  float rim=1.-max(0.,dot(n,V));
  float phase=smoothstep(-.45,.82,light);
  vec3 atmosphere=mix(vec3(.42,.14,1.),vec3(.26,.82,1.48),phase);
  vec3 albedo=paint*(.046+1.22*pow(phase,1.7)*shade)+vec3(.01,.012,.036);
  albedo+=vec3(.16,.01,.32)*exp(-abs(light-.05)*6.)*.48;
  albedo+=atmosphere*(.3*pow(rim,2.)+1.06*pow(rim,6.))*(.43+phase);
  albedo+=vec3(.67,.97,1.)*pow(rim,14.)*(.22+.93*phase);
  gl_FragColor=vec4(albedo,1.);
}
`
const BAKE_FRAG = /* glsl */ `
uniform vec2 uSize;
uniform float uSeed;
float cloud(vec3 p){
 float v=0.0;
 float a=0.53;
 for(int i=0;i<6;i++){
  v+=a*(noise3(p)-0.5);
  p=2.08*p.yzx+vec3(7.7,11.3,9.4);
  a*=.51;
 }
 return v;
}
void main(){
 vec2 coord=gl_FragCoord.xy/uSize;
 float lon=(coord.x-0.5)*6.2831853, lat=(coord.y-0.5)*3.14159265;
 vec3 d=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));
 vec3 p=d*vec3(3.,7.,3.)+uSeed;
 float flow=cloud(p);
 float wisps=cloud(2.7*p+vec3(flow,flow*2.6,0.0));
 float y=d.y+flow*.092+wisps*.069;
 float bands=cloud(vec3(6.1,y*32.,12.4))+.23*cloud(10.*p);
 float filament=noise3(vec3(4.,y*164.,4.5));
 float ocean=.54+.225*sin(y*12.2+flow*1.4)+bands*.65+wisps*.25+.075*filament;
 vec3 c=mix(vec3(.065,.065,.28),vec3(.24,.2,.8),smoothstep(.05,.5,ocean));
 c=mix(c,vec3(.12,.63,1.),smoothstep(.43,.80,ocean));
 float drift=sin(y*7.+.8)*.5+.5;
 c=mix(c,vec3(.72,.31,.91)*(.5+ocean*.55),drift*.83);
 c=mix(c,vec3(1.0,.68,.83),smoothstep(.7,1.,ocean)*(.25+.75*drift));
 c+=vec3(.36,.65,.68)*(filament-.5)*.29;
 c+=vec3(.2,.4,.5)*pow(smoothstep(.45,.85,ocean),4.);
 gl_FragColor=vec4(max(c,.01),1.);
}
`

const DUST_VERT = /* glsl */ `
attribute vec4 aOrbit;
attribute float aTone;
uniform float uTime;
uniform float uOmega;
uniform float uPx;
varying float vLum;
void main() {
  float r = aOrbit.x;
  float ang = aOrbit.y + uTime * uOmega * pow(r, -1.5);
  vec4 world = modelMatrix * vec4(cos(ang) * r, aOrbit.z, -sin(ang) * r, 1.0);
  vec4 mv = viewMatrix * world;
  float px = aOrbit.w * uPx / -mv.z;
  // Sub-pixel grains fade by area instead of fattening to one pixel.
  vLum = aTone * planetShadow(world.xyz) * min(px * px, 1.0);
  gl_PointSize = max(px, 1.0);
  gl_Position = projectionMatrix * mv;
}
`

const DUST_FRAG = /* glsl */ `
varying float vLum;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = (1.0-smoothstep(0.2,0.5,length(c)));
  gl_FragColor = vec4(vec3(.63,.85,1.12)*vLum*a, 1.0);
}
`

const HAZE_VERT = /* glsl */ `
varying vec3 vLocal;
varying vec3 vWorld;
void main() {
  vLocal = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

const HAZE_FRAG = /* glsl */ `
uniform float uTime;
uniform float uOmega;
uniform float uHaze;
uniform float uLayer;
varying vec3 vLocal;
varying vec3 vWorld;
void main(){
 float r=length(vLocal.xz);
 float a=atan(-vLocal.z,vLocal.x)-uTime*uOmega*.31;
 float fine=noise3(vec3(r*243.,0.1,uLayer));
 float t=(r-uIn)/(uOut-uIn);
 float ribbons=pow(.5+.5*sin(59.*r+2.8*fine),4.);
 float dust=noise3(vec3(cos(a)*13.,sin(a)*13.,r*22.));
 float v=beltDensity(r)*(.065+.19*ribbons+.075*dust+.15*fine);
 v+=.42*exp(-abs(t-.085)*180.)+.35*exp(-abs(t-.955)*260.)+.22*exp(-abs(t-.67)*210.);
 v*=.18+.82*planetShadow(vWorld);
 vec3 color=mix(vec3(.25,.63,1.2),vec3(.86,.38,1.),smoothstep(.1,.75,t));
 color=mix(color,vec3(1.3,.77,.57),.52+.43*cos(3.14*t+1.5*a));
 gl_FragColor=vec4(color*v*uHaze,1.);
}
`

// A rock lifted out of the belt, or a chunk of shattered text: same look as
// the belt rocks, but placed by an instance matrix the CPU writes.
const DEBRIS_VERT = /* glsl */ `
attribute vec4 aShape;
attribute vec2 aPh;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vLocal;
varying float vTone;
varying float vSize;
void main() {
  mat4 M = modelMatrix * instanceMatrix;
  vec4 world = M * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(transpose(inverse(mat3(M))) * normal);
  vLocal = position * aShape.xyz * 2.2 + aPh.x * 13.0;
  vTone = aShape.w;
  vSize = aPh.y;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

// Loose grains in world space (shattered text on its way back to the belt).
const SHARD_VERT = /* glsl */ `
attribute float aSize;
attribute float aTone;
uniform float uPx;
varying float vLum;
void main() {
  vec4 mv = viewMatrix * vec4(position, 1.0);
  float px = aSize * uPx / -mv.z;
  vLum = aTone * planetShadow(position) * min(px * px, 1.0) * 1.3;
  gl_PointSize = max(px, 1.0);
  gl_Position = projectionMatrix * mv;
}
`

const STAR_VERT = /* glsl */ `
attribute vec2 aStar;
uniform float uDpr;
varying float vLum;
void main() {
  vLum = aStar.y;
  gl_PointSize = aStar.x * uDpr;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const STAR_FRAG = /* glsl */ `
varying float vLum;
void main() {
  float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(vec3(vLum * a), 1.0);
}
`

const POST_VERT = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const POST_FRAG = /* glsl */ `
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uExposure;
uniform float uGrain;
float grain(vec2 p){
  return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));
}
void main(){
 vec4 raw=texture2D(uScene,gl_FragCoord.xy/uRes);
 vec3 rgb=max(vec3(0.),raw.rgb*uExposure);
 float peak=max(rgb.r,max(rgb.g,rgb.b));
 float a=clamp(max(raw.a,peak*1.32),0.,1.);
 vec3 mapped=min(rgb,vec3(.84))+.16*(1.-exp(-max(rgb-.84,0.)*5.7));
 mapped+=a*.035*(grain(gl_FragCoord.xy)-.5)*uGrain;
 gl_FragColor=vec4(clamp(mapped,vec3(0.),vec3(a)),a);
}
`

const INTERACTIVE = "a,button,input,textarea,select,label,summary,[role=button],[contenteditable]"

/**
 * The inked pixels of an element's text, as CSS points relative to `origin`.
 * Each character is drawn into an offscreen canvas at its own layout box, so
 * letter-spacing, wrapping and mixed fonts all come out where they are.
 */
function glyphPoints(el, origin, budget) {
  const box = el.getBoundingClientRect()
  const W = Math.ceil(box.width) + 4
  const H = Math.ceil(box.height) + 4
  const out = []
  if (W < 3 || H < 3) return out
  const c = document.createElement("canvas")
  c.width = W
  c.height = H
  const g = c.getContext("2d", { willReadFrequently: true })
  if (!g) return out
  g.fillStyle = "#fff"
  g.textAlign = "center"
  g.textBaseline = "middle"
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent || ""
    const host = n.parentElement
    if (!host) continue
    const cs = getComputedStyle(host)
    g.font = cs.font || cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue
      range.setStart(n, i)
      range.setEnd(n, i + 1)
      const b = range.getBoundingClientRect()
      if (!b.width) continue
      g.fillText(text[i], b.left - box.left + b.width / 2 + 2, b.top - box.top + b.height / 2 + 2)
    }
  }
  const d = g.getImageData(0, 0, W, H).data
  let ink = 0
  for (let i = 3; i < d.length; i += 4) if (d[i] > 110) ink++
  const stepPx = Math.max(1.5, Math.sqrt(ink / budget))
  for (let y = 0; y < H; y += stepPx) {
    for (let x = 0; x < W; x += stepPx) {
      const jx = x + Math.random() * stepPx * 0.8
      const jy = y + Math.random() * stepPx * 0.8
      if (d[(Math.min(H - 1, Math.floor(jy)) * W + Math.min(W - 1, Math.floor(jx))) * 4 + 3] > 110) {
        out.push(box.left - origin.left + jx - 2, box.top - origin.top + jy - 2)
      }
    }
  }
  return out
}
const FOV = 28
const BAKE_W = 1536
const BAKE_H = 768

// What the scene needs rebuilt when it changes (everything else is a uniform).
function buildKey(p) {
  return [p.seed, p.rocks, p.rockSize, p.dust, p.beltInner, p.beltOuter, p.thickness, p.stars, p.craters, p.maria].join("|")
}

function buildScene(renderer, P, paramsRef) {
  const disposables = []
  const keep = (x) => {
    disposables.push(x)
    return x
  }
  const rand = rng(P.seed)
  const gauss = () => {
    const u = Math.max(rand(), 1e-6)
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
  }

  const shared = {
    uLight: { value: new THREE.Vector3(-0.6, 0.55, 0.6).normalize() },
    uIn: { value: P.beltInner },
    uOut: { value: P.beltOuter },
    uTime: { value: 0 },
    uOmega: { value: ORBIT_K },
  }
  const material = (vertexShader, fragmentShader, extra, opts = {}) =>
    keep(
      new THREE.ShaderMaterial({
        uniforms: { ...shared, ...extra },
        vertexShader: COMMON + vertexShader,
        fragmentShader: COMMON + fragmentShader,
        ...opts,
      }),
    )

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400)

  // ---- planet surface, baked once ------------------------------------------
  const bakeTarget = keep(
    new THREE.WebGLRenderTarget(BAKE_W, BAKE_H, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      generateMipmaps: false,
      depthBuffer: false,
    }),
  )
  const quadGeo = keep(new THREE.BufferGeometry())
  quadGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  {
    const bakeMat = new THREE.ShaderMaterial({
      uniforms: {
        uSize: { value: new THREE.Vector2(BAKE_W, BAKE_H) },
        uSeed: { value: (P.seed % 97) * 1.618 },
        uCraters: { value: P.craters },
        uMaria: { value: P.maria },
        uIn: { value: 0 },
        uOut: { value: 1 },
        uLight: { value: new THREE.Vector3() },
      },
      vertexShader: POST_VERT,
      fragmentShader: COMMON + BAKE_FRAG,
    })
    const bakeScene = new THREE.Scene()
    const tri = new THREE.Mesh(quadGeo, bakeMat)
    tri.frustumCulled = false
    bakeScene.add(tri)
    renderer.setRenderTarget(bakeTarget)
    renderer.render(bakeScene, orthoCam)
    renderer.setRenderTarget(null)
    bakeMat.dispose()
  }

  const planetMat = material(PLANET_VERT, PLANET_FRAG, {
    uSurf: { value: bakeTarget.texture },
    uBeltN: { value: new THREE.Vector3(0, 1, 0) },
    uRelief: { value: P.relief },
    uBeltShadow: { value: P.beltShadow },
    uRot: { value: new THREE.Matrix3() },
  })
  const planetGeo = keep(new THREE.SphereGeometry(1, 192, 128))
  const axis = new THREE.Group()
  axis.rotation.set(0.21, 0, 0.38)
  const planet = new THREE.Mesh(planetGeo, planetMat)
  axis.add(planet)
  scene.add(axis)

  // ---- belt frame -------------------------------------------------------------
  const belt = new THREE.Group()
  scene.add(belt)

  // ---- rocks ------------------------------------------------------------------
  const rocks = []
  const clumps = Array.from({ length: 26 }, () => {
    let r = 0
    for (let k = 0; k < 40; k++) {
      r = P.beltInner + rand() * (P.beltOuter - P.beltInner)
      if (rand() < beltDensity(r, P.beltInner, P.beltOuter)) break
    }
    return { r, ph: rand() * Math.PI * 2 }
  })
  for (let i = 0; i < P.rocks; i++) {
    let r = 0
    let ph = rand() * Math.PI * 2
    if (rand() < 0.3) {
      const c = clumps[Math.floor(rand() * clumps.length)]
      r = c.r + gauss() * 0.08
      ph = c.ph + gauss() * 0.22
    } else {
      for (let k = 0; k < 40; k++) {
        r = P.beltInner + rand() * (P.beltOuter - P.beltInner)
        if (rand() < beltDensity(r, P.beltInner, P.beltOuter)) break
      }
    }
    const t = (r - P.beltInner) / (P.beltOuter - P.beltInner)
    const s = rockSize(rand()) * P.rockSize
    const y = gauss() * P.thickness * (0.55 + 0.8 * t) * (s > 0.05 ? 0.5 : 1)
    rocks.push({ r, ph, y, s })
  }
  const SHAPES = 6
  const classes = [
    { detail: 1, test: (s) => s < 0.016 },
    { detail: 2, test: (s) => s >= 0.016 && s < 0.045 },
    { detail: 3, test: (s) => s >= 0.045 },
  ]
  const rockMat = material(ROCK_VERT, ROCK_FRAG, {})
  const pickables = []
  const baseGeos = []
  for (const cls of classes) {
    const members = rocks.filter((k) => cls.test(k.s))
    for (let shape = 0; shape < SHAPES; shape++) {
      const list = members.filter((_, i) => i % SHAPES === shape)
      if (!list.length) continue
      const base = keep(rockGeometry(cls.detail, P.seed * 10 + shape))
      if (cls.detail === 1) baseGeos.push(base)
      const g = keep(new THREE.InstancedBufferGeometry())
      g.index = base.index
      g.setAttribute("position", base.getAttribute("position"))
      g.setAttribute("normal", base.getAttribute("normal"))
      const orbit = new Float32Array(list.length * 4)
      const spin = new Float32Array(list.length * 4)
      const form = new Float32Array(list.length * 4)
      list.forEach((k, i) => {
        orbit.set([k.r, k.ph, k.y, k.s], i * 4)
        const z = rand() * 2 - 1
        const a = rand() * Math.PI * 2
        const q = Math.sqrt(1 - z * z)
        const rate = (0.15 + rand() * 0.9) * (k.s > 0.05 ? 0.35 : 1) * (rand() < 0.5 ? -1 : 1)
        spin.set([q * Math.cos(a), q * Math.sin(a), z, rate], i * 4)
        const flat = 0.55 + rand() * 0.45
        form.set([1 + rand() * 0.6, flat, 0.75 + rand() * 0.35, 0.5 + rand() * 0.5], i * 4)
      })
      const orbitAttr = new THREE.InstancedBufferAttribute(orbit, 4)
      if (cls.detail > 1) {
        list.forEach((k, i) => {
          pickables.push({ attr: orbitAttr, i, r: k.r, ph: k.ph, y: k.y, s: k.s, form: Array.from(form.subarray(i * 4, i * 4 + 4)), spin: Array.from(spin.subarray(i * 4, i * 4 + 4)), base })
        })
      }
      g.setAttribute("aOrbit", orbitAttr)
      g.setAttribute("aSpin", new THREE.InstancedBufferAttribute(spin, 4))
      g.setAttribute("aShape", new THREE.InstancedBufferAttribute(form, 4))
      g.instanceCount = list.length
      const mesh = new THREE.Mesh(g, rockMat)
      mesh.frustumCulled = false
      belt.add(mesh)
    }
  }

  const pxU = { value: 500 }

  // ---- dust -------------------------------------------------------------------
  const dustCount = Math.round(42000 * P.dust)
  if (dustCount > 0) {
    const orbit = new Float32Array(dustCount * 4)
    const toneArr = new Float32Array(dustCount)
    for (let i = 0; i < dustCount; i++) {
      let r = 0
      for (let k = 0; k < 40; k++) {
        r = P.beltInner * 0.97 + rand() * (P.beltOuter * 1.06 - P.beltInner * 0.97)
        if (rand() < Math.max(beltDensity(r, P.beltInner, P.beltOuter), 0.04)) break
      }
      const t = (r - P.beltInner) / (P.beltOuter - P.beltInner)
      orbit.set([r, rand() * Math.PI * 2, gauss() * P.thickness * (0.7 + 0.9 * t), 0.003 + rand() * rand() * 0.012], i * 4)
      toneArr[i] = 0.35 + rand() * 0.65
    }
    const g = keep(new THREE.BufferGeometry())
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(dustCount * 3), 3))
    g.setAttribute("aOrbit", new THREE.BufferAttribute(orbit, 4))
    g.setAttribute("aTone", new THREE.BufferAttribute(toneArr, 1))
    const m = material(DUST_VERT, DUST_FRAG, { uPx: pxU }, {
      transparent: true,
      depthWrite: false,
      blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
    })
    const pts = new THREE.Points(g, m)
    pts.frustumCulled = false
    belt.add(pts)
  }

  // ---- haze: three thin sheets through the belt ---------------------------------
  const hazeGeo = keep(new THREE.RingGeometry(P.beltInner * 0.95, P.beltOuter * 1.04, 256, 16))
  hazeGeo.rotateX(-Math.PI / 2)
  const hazeMats = []
  ;[-0.55, 0, 0.55].forEach((k, i) => {
    const m = material(HAZE_VERT, HAZE_FRAG, { uHaze: { value: 1 }, uLayer: { value: i * 3.7 } }, {
      transparent: true,
      depthWrite: false,
      blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
      side: THREE.DoubleSide,
    })
    hazeMats.push(m)
    const mesh = new THREE.Mesh(hazeGeo, m)
    mesh.position.y = k * P.thickness
    belt.add(mesh)
  })

  // Luminous ion shell plus a pair of moons in the planet's coordinate space.
  const halo = material(PLANET_VERT, `
    varying vec3 vObj;
    varying vec3 vWorld;
    void main(){
     vec3 V=normalize(cameraPosition-vWorld);
     float radius=length(cross(vWorld,V));
     float fall=max(0.,radius-.998);
     float sun=smoothstep(-.9,.55,dot(normalize(vWorld),uLight));
     vec3 tint=mix(vec3(.34,.045,.91),vec3(.17,.64,1.08),sun);
     float glare=.84*exp(-fall*68.)+.25*exp(-fall*11.)+.07*exp(-fall*4.);
     gl_FragColor=vec4(tint*glare*(.27+.88*sun)*(1.-smoothstep(1.,1.54,radius)),1.);
    }
  `, {}, {transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
  const shell=new THREE.Mesh(planetGeo,halo);
  shell.scale.setScalar(1.54);scene.add(shell);
  const satelliteMat=material(PLANET_VERT,`
   varying vec3 vObj;
   varying vec3 vWorld;
   void main(){
    vec3 n=normalize(vObj);
    float rock=.18+noise3(n*4.)*.45+noise3(n*16.)*.31+noise3(n*41.)*.26;
    float sun=pow(max(.0,dot(n,uLight)),.72);
    float rim=pow(1.-max(dot(n,normalize(cameraPosition-vWorld)),0.),3.);
    gl_FragColor=vec4(vec3(.015,.025,.09)+vec3(.85,.83,1.)*rock*sun+rim*vec3(.38,.71,1.),1.);
   }
  `,{});
  const pebble=keep(new THREE.SphereGeometry(1,44,28));
  const moons=[.138,.064].map(s=>{const mesh=new THREE.Mesh(pebble,satelliteMat);mesh.scale.setScalar(s);scene.add(mesh);return mesh});

  // ---- post ----------------------------------------------------------------------
  const sceneTarget = keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }))
  const postMat = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        uScene: { value: sceneTarget.texture },
        uRes: { value: new THREE.Vector2(1, 1) },

        uExposure: { value: 1 },
        uGrain: { value: 1 },

      },
      vertexShader: POST_VERT,
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
    }),
  )
  const postScene = new THREE.Scene()
  const postTri = new THREE.Mesh(quadGeo, postMat)
  postTri.frustumCulled = false
  postScene.add(postTri)

  const beltN = new THREE.Vector3()

  // ---- loose rocks and shards ---------------------------------------------------
  const debrisMat = material(DEBRIS_VERT, ROCK_FRAG, {})
  const tmpM = new THREE.Matrix4()
  const tmpV = new THREE.Vector3()
  const tmpW = new THREE.Vector3()
  const tmpQ = new THREE.Quaternion()
  const fwd = new THREE.Vector3()
  const tanHalf = Math.tan((FOV * Math.PI) / 360)
  const omega = (r) => ORBIT_K * Math.pow(r, -1.5)

  /** World point under a CSS point, on the plane through `through` that faces the camera. */
  const planeHit = (x, y, w, h, through, out) => {
    camera.getWorldDirection(fwd)
    out.set((x / w) * 2 - 1, 1 - (y / h) * 2, 0.5).unproject(camera).sub(camera.position).normalize()
    const den = out.dot(fwd)
    const t = Math.abs(den) < 1e-6 ? 0 : tmpV.copy(through).sub(camera.position).dot(fwd) / den
    return out.multiplyScalar(t).add(camera.position)
  }
  /** World point → CSS px, plus px per world unit at its depth. */
  const toScreen = (p, w, h) => {
    camera.getWorldDirection(fwd)
    const depth = tmpV.copy(p).sub(camera.position).dot(fwd)
    tmpV.copy(p).project(camera)
    return { x: ((tmpV.x + 1) / 2) * w, y: ((1 - tmpV.y) / 2) * h, ppu: h / (2 * Math.max(depth, 1e-3) * tanHalf), front: depth > 0 }
  }
  const hiddenByPlanet = (p, s) => {
    const d = tmpV.copy(p).sub(camera.position)
    const len = d.length()
    d.divideScalar(len)
    const b = camera.position.dot(d)
    const disc = b * b - (camera.position.lengthSq() - 1)
    if (disc < 0) return false
    return -b - Math.sqrt(disc) < len - s
  }

  let free = null
  const regrow = []

  const retire = () => {
    if (!free) return
    scene.remove(free.mesh)
    free.mesh.dispose()
    free.geo.dispose()
    regrow.push({ pick: free.pick, t: 0 })
    free = null
  }

  const grab = (x, y, w, h) => {
    if (free) {
      // Catch the one already flying.
      const c = toScreen(free.pos, w, h)
      if (Math.hypot(c.x - x, c.y - y) < Math.max(free.pick.s * 1.6 * c.ppu, 22)) {
        free.held = true
        free.offset.copy(free.pos).sub(planeHit(x, y, w, h, free.pos, new THREE.Vector3()))
        free.goal.copy(free.pos)
        free.vel.set(0, 0, 0)
        return true
      }
      retire()
    }
    const t = shared.uTime.value
    let best = null
    let bestScore = Infinity
    const at = new THREE.Vector3()
    for (const k of pickables) {
      if (k.attr.getW(k.i) < k.s * 0.99) continue
      const a = k.ph + t * omega(k.r)
      at.set(Math.cos(a) * k.r, k.y, -Math.sin(a) * k.r).applyMatrix4(belt.matrixWorld)
      const c = toScreen(at, w, h)
      if (!c.front) continue
      const rpx = k.s * 1.3 * c.ppu
      const d = Math.hypot(c.x - x, c.y - y)
      if (d > Math.max(rpx * 1.4, 14)) continue
      if (hiddenByPlanet(at, k.s)) continue
      const score = d / Math.max(rpx, 4) - k.s * 4
      if (score < bestScore) {
        bestScore = score
        best = k
      }
    }
    if (!best) return false
    const k = best
    const a = k.ph + t * omega(k.r)
    const pos = new THREE.Vector3(Math.cos(a) * k.r, k.y, -Math.sin(a) * k.r).applyMatrix4(belt.matrixWorld)
    // The orientation the vertex shader gave it this frame, so nothing jumps.
    const axis = new THREE.Vector3(k.spin[0], k.spin[1], k.spin[2]).normalize()
    const quat = new THREE.Quaternion().setFromAxisAngle(axis, -(k.spin[3] * t + k.ph * 7)).premultiply(belt.quaternion)
    const geo = new THREE.BufferGeometry()
    geo.setIndex(k.base.index)
    geo.setAttribute("position", k.base.getAttribute("position"))
    geo.setAttribute("normal", k.base.getAttribute("normal"))
    geo.setAttribute("aShape", new THREE.InstancedBufferAttribute(new Float32Array(k.form), 4))
    geo.setAttribute("aPh", new THREE.InstancedBufferAttribute(new Float32Array([k.ph, k.s]), 2))
    const mesh = new THREE.InstancedMesh(geo, debrisMat, 1)
    mesh.frustumCulled = false
    const scale = new THREE.Vector3(k.form[0], k.form[1], k.form[2]).multiplyScalar(k.s)
    mesh.setMatrixAt(0, tmpM.compose(pos, quat, scale))
    scene.add(mesh)
    k.attr.setW(k.i, 0)
    k.attr.needsUpdate = true
    const offset = pos.clone().sub(planeHit(x, y, w, h, pos, new THREE.Vector3()))
    free = {
      pick: k,
      mesh,
      geo,
      pos,
      vel: new THREE.Vector3(),
      quat,
      scale,
      axis: axis.applyQuaternion(belt.quaternion),
      rate: k.spin[3] * 2.5,
      held: true,
      age: 0,
      goal: pos.clone(),
      offset,
    }
    return true
  }

  const drag = (x, y, w, h, dt) => {
    if (!free || !free.held) return
    const before = free.goal.clone()
    planeHit(x, y, w, h, free.pos, free.goal).add(free.offset)
    if (dt > 1e-4) free.vel.lerp(before.sub(free.goal).multiplyScalar(-1 / dt), 0.45)
  }

  const release = () => {
    if (!free || !free.held) return
    free.held = false
    free.age = 0
    if (free.vel.length() > 30) free.vel.setLength(30)
  }

  // ---- shards: grains (points) plus a few small rocks, steered back into orbit ----
  const CAP = 12000
  const sPos = new Float32Array(CAP * 3)
  const sVel = new Float32Array(CAP * 3)
  const sSize = new Float32Array(CAP)
  const sTone = new Float32Array(CAP)
  const sAge = new Float32Array(CAP)
  const sOrbit = new Float32Array(CAP * 3)
  let sHead = 0
  let sUsed = 0
  const shardGeo = keep(new THREE.BufferGeometry())
  const sPosAttr = new THREE.BufferAttribute(sPos, 3).setUsage(THREE.DynamicDrawUsage)
  const sSizeAttr = new THREE.BufferAttribute(sSize, 1).setUsage(THREE.DynamicDrawUsage)
  const sToneAttr = new THREE.BufferAttribute(sTone, 1).setUsage(THREE.DynamicDrawUsage)
  shardGeo.setAttribute("position", sPosAttr)
  shardGeo.setAttribute("aSize", sSizeAttr)
  shardGeo.setAttribute("aTone", sToneAttr)
  shardGeo.setDrawRange(0, 0)
  const shardMat = material(SHARD_VERT, DUST_FRAG, { uPx: pxU }, { transparent: true, depthWrite: false, blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor })
  const shardPts = new THREE.Points(shardGeo, shardMat)
  shardPts.frustumCulled = false
  scene.add(shardPts)

  const CHUNKS = 160
  const chunkBase = baseGeos[0] ?? keep(rockGeometry(1, P.seed * 10))
  const chunkGeo = keep(new THREE.BufferGeometry())
  chunkGeo.setIndex(chunkBase.index)
  chunkGeo.setAttribute("position", chunkBase.getAttribute("position"))
  chunkGeo.setAttribute("normal", chunkBase.getAttribute("normal"))
  const cForm = new Float32Array(CHUNKS * 4)
  const cPh = new Float32Array(CHUNKS * 2)
  for (let i = 0; i < CHUNKS; i++) {
    cForm.set([1 + rand() * 0.6, 0.55 + rand() * 0.45, 0.75 + rand() * 0.35, 0.6 + rand() * 0.4], i * 4)
    cPh.set([rand() * 9, 0.02], i * 2)
  }
  chunkGeo.setAttribute("aShape", new THREE.InstancedBufferAttribute(cForm, 4))
  const cPhAttr = new THREE.InstancedBufferAttribute(cPh, 2)
  chunkGeo.setAttribute("aPh", cPhAttr)
  const chunks = keep(new THREE.InstancedMesh(chunkGeo, debrisMat, CHUNKS))
  chunks.frustumCulled = false
  chunks.count = 0
  scene.add(chunks)
  const cState = Array.from({ length: CHUNKS }, () => ({ slot: -1, q: new THREE.Quaternion(), axis: new THREE.Vector3(0, 1, 0), rate: 0, s: 0.02 }))
  let cHead = 0

  const goal = new THREE.Vector3()
  const orbitPoint = (r, ph, y, t, out) => {
    const a = ph + t * omega(r)
    return out.set(Math.cos(a) * r, y, -Math.sin(a) * r).applyMatrix4(belt.matrixWorld)
  }

  const inv = new THREE.Matrix4()
  const burstWorld = (pts, origin, push) => {
    const t = shared.uTime.value
    const p = paramsRef.current
    inv.copy(belt.matrixWorld).invert()
    const n = pts.length / 3
    const chunkEvery = Math.max(18, Math.floor(n / 50))
    for (let j = 0; j < n; j++) {
      const i = sHead
      sHead = (sHead + 1) % CAP
      sUsed = Math.min(CAP, sUsed + 1)
      const x = pts[j * 3], y = pts[j * 3 + 1], z = pts[j * 3 + 2]
      sPos[i * 3] = x
      sPos[i * 3 + 1] = y
      sPos[i * 3 + 2] = z
      tmpV.set(x - origin.x, y - origin.y, z - origin.z)
      const dist = tmpV.length()
      tmpV.normalize()
      const sp = (0.35 + rand() * 1.1) * Math.exp(-dist * 0.45) + 0.12
      sVel[i * 3] = tmpV.x * sp + push.x * 0.22 + (rand() - 0.5) * 0.2
      sVel[i * 3 + 1] = tmpV.y * sp + push.y * 0.22 + (rand() - 0.5) * 0.2
      sVel[i * 3 + 2] = tmpV.z * sp + push.z * 0.22 + (rand() - 0.5) * 0.2
      sSize[i] = 0.004 + rand() * rand() * 0.016
      sTone[i] = 0.55 + rand() * 0.45
      sAge[i] = 0
      // Rejoin the belt near where it is now, so it drifts in rather than crossing the planet.
      tmpW.set(x, y, z).applyMatrix4(inv)
      let r = p.beltInner
      for (let k = 0; k < 30; k++) {
        r = p.beltInner + rand() * (p.beltOuter - p.beltInner)
        if (rand() < beltDensity(r, p.beltInner, p.beltOuter)) break
      }
      sOrbit[i * 3] = r
      sOrbit[i * 3 + 1] = Math.atan2(-tmpW.z, tmpW.x) - t * omega(r) + gauss() * 0.12
      sOrbit[i * 3 + 2] = gauss() * p.thickness * 0.8
      // Every so often a grain is a little rock instead.
      if (j % chunkEvery === chunkEvery - 1) {
        for (const other of cState) if (other.slot === i) other.slot = -1
        const c = cState[cHead]
        c.slot = i
        c.s = 0.008 + rand() * 0.02
        c.axis.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize()
        c.rate = (rand() - 0.5) * 6
        c.q.setFromAxisAngle(c.axis, rand() * 6)
        cPh[cHead * 2 + 1] = c.s
        sSize[i] = 0
        cHead = (cHead + 1) % CHUNKS
        chunks.count = Math.min(CHUNKS, chunks.count + 1)
      }
    }
    cPhAttr.needsUpdate = true
    sSizeAttr.needsUpdate = true
    sToneAttr.needsUpdate = true
    shardGeo.setDrawRange(0, sUsed)
  }

  const burstScreen = (pts, hitX, hitY, w, h) => {
    const origin = planeHit(hitX, hitY, w, h, new THREE.Vector3(), new THREE.Vector3())
    const world = []
    const o = new THREE.Vector3()
    for (let i = 0; i < pts.length; i += 2) {
      planeHit(pts[i], pts[i + 1], w, h, origin, o)
      world.push(o.x, o.y, o.z)
    }
    burstWorld(world, origin, free ? free.vel.clone() : new THREE.Vector3())
  }

  const step = (dt, w, h) => {
    const t = shared.uTime.value
    if (free) {
      free.age += dt
      free.quat.premultiply(tmpQ.setFromAxisAngle(free.axis, free.rate * dt))
      if (free.held) {
        free.pos.lerp(free.goal, 1 - Math.exp(-dt * 22))
      } else {
        // A gentle pull toward the planet bends slow throws into it.
        const r2 = Math.max(free.pos.lengthSq(), 0.3)
        free.vel.addScaledVector(free.pos, (-1.2 / (r2 * Math.sqrt(r2))) * dt)
        free.pos.addScaledVector(free.vel, dt)
        const c = toScreen(free.pos, w, h)
        const out = !c.front || c.x < -200 || c.y < -200 || c.x > w + 200 || c.y > h + 200
        if (free.pos.length() < 1 + free.pick.s * 0.6) {
          // Into the planet: it crumbles, and the grains join the belt.
          const pts = []
          for (let i = 0; i < 260; i++) {
            tmpW.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(free.pick.s * 1.4 * rand())
            pts.push(free.pos.x + tmpW.x, free.pos.y + tmpW.y, free.pos.z + tmpW.z)
          }
          const bounce = free.vel.clone().reflect(free.pos.clone().normalize()).multiplyScalar(0.3)
          burstWorld(pts, free.pos.clone().multiplyScalar(0.98), bounce)
          retire()
        } else if (out || free.age > 16) retire()
      }
    }
    for (let i = regrow.length - 1; i >= 0; i--) {
      const g = regrow[i]
      g.t += dt
      const u = Math.max(0, Math.min(1, (g.t - 0.6) / 1.4))
      g.pick.attr.setW(g.pick.i, g.pick.s * u * u * (3 - 2 * u))
      g.pick.attr.needsUpdate = true
      if (u >= 1) regrow.splice(i, 1)
    }
    if (!sUsed) return
    for (let i = 0; i < sUsed; i++) {
      const o = i * 3
      orbitPoint(sOrbit[o], sOrbit[o + 1], sOrbit[o + 2], t, goal)
      const age = (sAge[i] += dt)
      if (age > 30) {
        sPos[o] = goal.x
        sPos[o + 1] = goal.y
        sPos[o + 2] = goal.z
        continue
      }
      // Burst first, then a spring that eases in: the grains float home.
      const u = Math.max(0, Math.min(1, (age - 0.4) / 4))
      const k = u * u * 0.55
      const damp = 0.5 + 1.0 * u
      sVel[o] += ((goal.x - sPos[o]) * k - sVel[o] * damp) * dt
      sVel[o + 1] += ((goal.y - sPos[o + 1]) * k - sVel[o + 1] * damp) * dt
      sVel[o + 2] += ((goal.z - sPos[o + 2]) * k - sVel[o + 2] * damp) * dt
      sPos[o] += sVel[o] * dt
      sPos[o + 1] += sVel[o + 1] * dt
      sPos[o + 2] += sVel[o + 2] * dt
    }
    sPosAttr.needsUpdate = true
    for (let c = 0; c < chunks.count; c++) {
      const st = cState[c]
      if (st.slot < 0) {
        chunks.setMatrixAt(c, tmpM.makeScale(0, 0, 0))
        continue
      }
      st.q.premultiply(tmpQ.setFromAxisAngle(st.axis, st.rate * dt * Math.max(0.15, 1 - sAge[st.slot] / 10)))
      tmpV.set(sPos[st.slot * 3], sPos[st.slot * 3 + 1], sPos[st.slot * 3 + 2])
      tmpW.set(cForm[c * 4], cForm[c * 4 + 1], cForm[c * 4 + 2]).multiplyScalar(st.s)
      chunks.setMatrixAt(c, tmpM.compose(tmpV, st.q, tmpW))
    }
    chunks.instanceMatrix.needsUpdate = true
  }

  const rockCircle = (w, h) => {
    if (!free) return null
    const c = toScreen(free.pos, w, h)
    if (!c.front) return null
    return { x: c.x, y: c.y, r: free.pick.s * 1.25 * c.ppu }
  }

  const render = ({ time, width, height, dpr, par, quality, tiltOffset }) => {
    if (!width || !height) return;
    const p = paramsRef.current
    // Scene buffer: capped at 1.5x, below the canvas on dense screens.
    const sceneScale = (Math.min(dpr, 1.5) / dpr) * quality
    const sw = Math.max(1, Math.round(width * sceneScale))
    const sh = Math.max(1, Math.round(height * sceneScale))
    if (sceneTarget.width !== sw || sceneTarget.height !== sh) sceneTarget.setSize(sw, sh)

    // Light from lightAngle on screen, a little in front.
    const la = (p.lightAngle * Math.PI) / 180
    shared.uLight.value.set(Math.cos(la) * 0.9, Math.sin(la) * 0.9, p.lightFront).normalize()
    shared.uTime.value = time
    shared.uOmega.value = ORBIT_K

    const tilt = Math.max(2, Math.min(80, p.tilt + tiltOffset))
    belt.rotation.set((tilt * Math.PI) / 180, 0, (p.roll * Math.PI) / 180, "ZXY")
    belt.updateMatrixWorld()
    beltN.set(0, 1, 0).applyQuaternion(belt.quaternion)
    planetMat.uniforms.uBeltN.value.copy(beltN)
    planetMat.uniforms.uRelief.value = p.relief
    planetMat.uniforms.uBeltShadow.value = p.beltShadow
    planet.rotation.y = time * 0.018 * p.spin
    planet.updateMatrixWorld(true)
    planetMat.uniforms.uRot.value.setFromMatrix4(planet.matrixWorld)
    moons[0].position.set(-1.28+.26*Math.cos(time*.106),.95+.13*Math.sin(time*.106),-.67+.5*Math.cos(time*.106))
    moons[1].position.set(.9+.13*Math.cos(time*.15),1.14+.2*Math.sin(time*.15),-.18)
    for (const m of hazeMats) m.uniforms.uHaze.value = p.haze

    pxU.value = sh / (2 * Math.tan((FOV * Math.PI) / 360))
    if (free) {
      free.mesh.setMatrixAt(0, tmpM.compose(free.pos, free.quat, free.scale))
      free.mesh.instanceMatrix.needsUpdate = true
    }

    // Camera: fit the belt, tilt with the pointer, shift the lens to place the planet.
    const dist = cameraDistance(width, height, p.size, P.beltOuter, FOV)
    const yaw = par[0] * 0.13
    const pitch = par[1] * 0.08
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist)
    camera.lookAt(0, 0, 0)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const [cx, cy] = frameCenter(p.center, width, height, p.size)
    camera.projectionMatrix.elements[8] = -(cx - 0.5) * 2
    camera.projectionMatrix.elements[9] = -(0.5 - cy) * 2
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()

    renderer.setRenderTarget(sceneTarget)
    renderer.setClearColor(0x000000, 0)
    renderer.clear()
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)

    const u = postMat.uniforms
    u.uRes.value.set(width, height)
    u.uExposure.value = p.exposure
    u.uGrain.value = p.grain
    renderer.render(postScene, orthoCam)
  }

  return {
    render,
    grab,
    drag,
    release,
    step,
    rockCircle,
    burstScreen,
    dispose: () => {
      if (free) {
        free.mesh.dispose()
        free.geo.dispose()
      }
      for (const d of disposables) d.dispose()
    },
  }
}
const mobile = innerWidth<=800, paramsRef={current:sanitize({...BELT_PLANET_DEFAULTS,
  background:settings.design.background,ink:settings.design.text,
  roll:settings.motion.angle, tilt:Math.max(3,Math.abs(settings.motion.tilt)), spin:1.27, speed:.87*settings.motion.speed/100,
  rocks:mobile?1900:4050, rockSize:1.04,dust:mobile?.48:1.08, haze:.64,
  lightFront:.46,lightAngle:133,craters:1.12,relief:1.2,stipple:"dither",
  grain:.65,levels:5,stars:1.1,exposure:1.04
})};
const interactive=true, shatter=true, reform=1800, renderScale=1, repaintRef={};

const renderer = new THREE.WebGLRenderer({canvas,antialias:false,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});
if(!renderer.getContext().getExtension('EXT_color_buffer_float')){renderer.dispose();throw Error('Float targets not available')}
let failed=false;
renderer.debug.onShaderError=()=>{failed=true;canvas.classList.remove('active')};
    renderer.setPixelRatio(1)
    renderer.autoClear = true
    const built = buildScene(renderer, paramsRef.current, paramsRef)
    const still = false

    // ---- sizing, from the element rather than the window -----------------------
    let quality = .93
    let width = 1
    let height = 1
    let dpr = 1
    let cssW = 1
    let cssH = 1
    const resize = () => {
      if (!canvas.clientWidth || !canvas.clientHeight) return
      const mobile = innerWidth <= 800
      paramsRef.current.center = mobile ? [.5,.326] : [.72,.48]
      paramsRef.current.size = mobile ? Math.min(1.19,innerHeight/innerWidth*.73) : Math.min(1.30,innerWidth/innerHeight*.77)
      cssW = Math.max(1, canvas.clientWidth)
      cssH = Math.max(1, canvas.clientHeight)
      dpr = Math.min(window.devicePixelRatio || 1, 1.65) * Math.max(0.25, renderScale)
      width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      renderer.setSize(width, height, false)
    }
    resize()

    let time = 18 // start mid-orbit
    let clock = 0
    let par = [0, 0]
    let target = null
    let lastPointer = -Infinity
    // Drag: horizontal flings the belt round (extra orbit time per second),
    // vertical opens or closes it. Both ease back after release.
    let fling = 0
    let tiltOffset = 0
    let drag = null
    // Shattered text, and when it broke.
    const broken = new Map()

    const draw = () => {
      built.render({ time: time, width, height, dpr, par, quality, tiltOffset })
    }
    repaintRef.current = () => {
      if (still) draw()
    }

    const observer = new ResizeObserver(() => {
      resize()
      if (canvas.clientWidth) draw()
    })
    observer.observe(canvas)

    // ---- pointer ---------------------------------------------------------------
    const onMove = (e) => {
      if (!interactive || document.body.classList.contains("paused")) return
      if (drag && e.pointerId === drag.id) {
        if (drag.rock) {
          const r = root.getBoundingClientRect()
          const now = performance.now()
          built.drag(e.clientX - r.left, e.clientY - r.top, cssW, cssH, (now - drag.t) / 1000)
          drag.t = now
        } else {
          const step = dragStep(e.clientX - drag.x, e.clientY - drag.y, fling, tiltOffset)
          fling = step[0]
          tiltOffset = step[1]
        }
        drag.x = e.clientX
        drag.y = e.clientY
      }
      const el = e.target
      if (el && el.closest && el.closest(INTERACTIVE)) return
      target = pointerToParallax(e.clientX, e.clientY, root.getBoundingClientRect())
      lastPointer = clock
    }
    const onLeave = () => {
      if (!drag) target = null
    }
    const onDown = (e) => {
      if (document.body.classList.contains("paused") || !interactive || still || e.button > 0) return
      const el = e.target
      if (el && el.closest && el.closest(INTERACTIVE)) return
      // No text selection or native image drag while throwing things.
      e.preventDefault()
      const r = root.getBoundingClientRect()
      const rock = built.grab(e.clientX - r.left, e.clientY - r.top, cssW, cssH)
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, rock, t: performance.now() }
      root.setPointerCapture(e.pointerId)
      root.style.cursor = "grabbing"
    }
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      if (drag.rock) built.release()
      drag = null
      root.style.cursor = ""
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId)
    }
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointercancel", onUp)

    // ---- context loss: rebuild everything on restore ---------------------------------
    let raf = 0
    const onLost = (e) => {
      e.preventDefault()
      cancelAnimationFrame(raf)
      raf = 0
      canvas.classList.remove("active")
    }
    const onRestored = () => { if (!failed) { draw(); canvas.classList.add('active'); wake() } }
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)

    // ---- only spend the GPU while it is on screen and the tab is visible -----------
    let onScreen = true
    const running = () => onScreen && canvas.clientWidth>0 && !failed && !document.hidden && !still && !document.body.classList.contains('paused')
    const wake = () => {
      if (running() && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      wake()
    })
    io.observe(root)
    window.addEventListener('sceneResume',wake)
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
      } else wake()
    }
    document.addEventListener("visibilitychange", onVisibility)

    let last = performance.now()
    let slowFrames = 0
    let sampled = 0
    const frame = (now) => {
      raf = 0
      if (!running()) return
      const raw = now - last
      const dt = Math.min(raw / 1000, 0.05)
      last = now
      clock += dt
      time += dt * (paramsRef.current.speed + fling)
      fling = approach(fling, 0, dt, drag ? 0.6 : 0.8)
      if (!drag) tiltOffset = approach(tiltOffset, 0, dt, 0.9)
      built.step(dt, cssW, cssH)
      const hit = shatter ? built.rockCircle(cssW, cssH) : null
      if (hit) {
        const r = root.getBoundingClientRect()
        root.closest("section").querySelectorAll("[data-shatter]").forEach((node) => {
          const el = node
          if (broken.has(el)) return
          const b = el.getBoundingClientRect()
          const nx = Math.max(b.left - r.left, Math.min(hit.x, b.right - r.left))
          const ny = Math.max(b.top - r.top, Math.min(hit.y, b.bottom - r.top))
          if (Math.hypot(nx - hit.x, ny - hit.y) > hit.r) return
          built.burstScreen(glyphPoints(el, r, 4500), hit.x, hit.y, cssW, cssH)
          el.style.visibility = "hidden"
          broken.set(el, clock)
        })
      }
      if (reform > 0) {
        broken.forEach((at, el) => {
          if (clock - at < reform / 1000) return
          broken.delete(el)
          el.style.visibility = ""
          el.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)" }], { duration: 1400, easing: "ease-out" })
        })
      }

      const idle = clock - lastPointer > 4
      const goal = target && !idle ? target : idleDrift(clock)
      par = [approach(par[0], goal[0], dt, 1.8), approach(par[1], goal[1], dt, 1.8)]

      // Adaptive resolution: a run of long frames lowers the scene buffer, once.
      if (sampled < 300 && raw < 250) {
        sampled++
        if (raw > 26) slowFrames++
        if (sampled % 60 === 0) {
          if (slowFrames > 30 && quality > 0.55) quality *= 0.8
          slowFrames = 0
        }
      }

      draw()
      raf = requestAnimationFrame(frame)
    }

    resize()
    draw()
    if(!failed)canvas.classList.add("active")
    if(running()) raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      repaintRef.current = () => {}
      observer.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("pointerup", onUp)
      root.removeEventListener("pointercancel", onUp)
      root.style.cursor = ""
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      broken.forEach((_, el) => (el.style.visibility = ""))
      built.dispose()
      renderer.dispose()
    }

}