'use strict';

/* Third-party notices are in gravity/NOTICES.txt. */

/*
MIT License

Copyright (c) 2009 - 2020 [Codrops](https://tympanus.net/codrops)
Copyright (c) 2026 Kedhareswer Naidu (Asteroid Belt Planet)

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

function makeAtlas(T,land,refresh){
 const atlas=new T.Group(),surface=new T.Group();

 atlas.add(surface);
 // A repeatable noise texture supplies several scales of detail for the
 // high cloud layer. The Blue Marble pixels remain the surface albedo.
 const field=new Uint8Array(256*256);let seed=1171;
 for(let i=0;i<field.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;field[i]=seed>>>24}
 const wind=new T.DataTexture(field,256,256,T.RedFormat);
 wind.wrapS=wind.wrapT=T.RepeatWrapping;
 wind.magFilter=T.LinearFilter;wind.minFilter=T.LinearMipmapLinearFilter;wind.generateMipmaps=true;wind.needsUpdate=true;
 const uniforms={photo:{value:null},weather:{value:wind},mapped:{value:0},clock:{value:0}};
 const sphere=new T.Mesh(new T.SphereGeometry(1,144,88),new T.ShaderMaterial({
   uniforms,
   vertexShader:`varying vec3 N;varying vec3 objectN;
   void main(){
    N=normalMatrix*normal;objectN=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec3 N;varying vec3 objectN;
   uniform sampler2D photo,weather;
   uniform float mapped,clock;
   float noiseAt(vec2 p){return texture2D(weather,p/256.).r;}
   float cover(vec2 p){
    return .40*noiseAt(p)+.255*noiseAt(p*2.06+51.)+
           .18*noiseAt(p*4.17-27.)+.11*noiseAt(p*8.2+13.)+.055*noiseAt(p*16.7);
   }
   void main(){
    vec3 n=normalize(N),d=normalize(objectN);
    const float PI=3.14159265;
    vec2 uv=vec2(.5+atan(d.x,d.z)/(2.*PI),.5+asin(clamp(d.y,-1.,1.))/PI);
    vec3 ground=texture2D(photo,uv).rgb;
    // Distinguish ocean glints from bright snow and the high deserts.
    float water=smoothstep(.045,.16,ground.b-max(ground.r,.75*ground.g));
    vec3 terrain=ground*vec3(1.035,1.09,1.045);
    vec3 sea=vec3(.012,.048,.122)+ground*vec3(.54,.73,.76);
    vec3 base=mix(terrain,sea,water);
    vec3 sun=normalize(vec3(-.84,.5,.71));
    float mu=dot(n,sun),day=smoothstep(-.12,.20,mu);
    float light=sqrt(max(0.,mu));
    float limb=1.-clamp(n.z,0.,1.);
    // Bands of wind advect a thin, independently moving layer above the surface.
    vec2 p=uv*vec2(52.,39.);
    p.x+=clock*.009*(.55+.45*cos(d.y*11.))+.8*sin(d.y*15.);
    vec2 swirl=vec2(noiseAt(p*.42+12.),noiseAt(p*.55-25.))-.5;
    p+=swirl*1.83+vec2(.65*sin(p.y*1.67),.36*cos(p.x*1.3));
    vec2 detail=p*vec2(1.5,2.1);
    float cloud=cover(detail);
    float shade=cover(detail+vec2(-.073,.10));
    float belt=.035*cos(12.*d.y)+.042*abs(d.y);
    float vapor=smoothstep(.49,.805,cloud+belt);
    float shadow=smoothstep(.5,.8,shade+belt);
    float sheen=pow(max(0.,dot(n,normalize(sun+vec3(0.,0.,1.)))),102.);
    base*=1.-shadow*.31;
    base+=water*vec3(.78,.86,.93)*sheen*.53;
    vec3 cloudColor=vec3(.90,.941,.995)*(.91+.4*(cloud-shade));
    base=mix(base,cloudColor,.95*vapor);
    base=mix(vec3(.015,.08,.19),base,mapped);
    vec3 lit=base*(.31+.805*light)+vec3(.013,.042,.077);
    vec3 dark=base*vec3(.042,.065,.105)+vec3(.003,.008,.019);
    vec3 color=mix(dark,lit,day);
    float haze=pow(limb,2.7);
    color=mix(color,vec3(.225,.54,.94),(.07+.68*day)*haze);
    color+=vec3(.32,.55,.70)*pow(limb,10.)*(.12+.88*day);
    gl_FragColor=vec4(color,1.);
   }`
 }));
 const air=new T.Mesh(new T.SphereGeometry(1.14,128,80),new T.ShaderMaterial({
   side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 N;
    void main(){
     vec2 edge=1.14*normalize(N).xy;
     float h=max(0.,length(edge)-1.);
     float sun=.2+.8*smoothstep(-.74,.56,dot(edge,vec2(-.82,.52)));
     float glow=.75*exp(-h*132.)+.22*exp(-h*31.);
     gl_FragColor=vec4(mix(vec3(.42,.75,1.),vec3(.04,.30,.84),smoothstep(.0,.027,h)),glow*sun);
    }`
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
 fetch('./gravity/earth.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()})
  .then(({jpeg})=>new T.TextureLoader().load(jpeg,texture=>{
    texture.wrapS=T.RepeatWrapping;texture.anisotropy=2;texture.needsUpdate=true;
    uniforms.photo.value=texture;uniforms.mapped.value=1;
    dots.visible=false;refresh()
  })).catch(()=>{}); // The local vector map always renders first.
 const group=new T.Group();group.add(atlas);
 function place(w,h,{angle,tilt,elapsed,zoom}){
   const r=.425*Math.min(w,h)*zoom;
   group.scale.setScalar(r);
   surface.rotation.set(tilt,-angle,0);
   dots.material.size=Math.max(1.7,r*.009);
   uniforms.clock.value=elapsed;

 }
 return {group,place}
}
// Adapted from Mario Carrillo's WebGLBlobs for Codrops. MIT, see NOTICES.txt.
// Use continuous normal-space waves to displace a seamless, polished mesh.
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
     float a=.52+.47*cos(6.28318*(v*2.+.25*n.y+.42));
     vec3 film=mix(vec3(.18,.19,.18),vec3(1.,.98,.92),a);
     float col=pow(1.-abs(n.z),1.4);
     vec3 metal=mix(vec3(.018,.019,.018),film,.18+.67*col);
     metal+=film*pow(.5+.5*cos(18.*n.y+3.*sin(n.x*3.)),10.)*.4;
     gl_FragColor=vec4(metal+.7*pow(max(0.,dot(n,normalize(vec3(-.5,.65,.72)))),38.),1.);
    }`
 });
 const mesh=new T.Mesh(new T.IcosahedronGeometry(1,42),shader);
 return {mesh,step:(t,w,h,m)=>{time.value=t;mesh.scale.setScalar(Math.min(h,w)*.38);mesh.rotation.set(.3+m.y*.34,t*.13+m.x*.67,-.47)}}
}

// Original articulated companion. All geometry and lighting are local.
function makeCompanion(T,scene){
 const join=(base,x=0,y=0,z=0)=>{
  const obj=new T.Group();obj.position.set(x,y,z);base.add(obj);return obj
 };
 const root=join(scene),head=join(root,0,.34),face=join(head,0,-.015,.17);
 const coat=new T.MeshStandardMaterial({color:0xf4f2e8,metalness:.17,roughness:.33});
 const graphite=new T.MeshStandardMaterial({color:0x222524,roughness:.4,metalness:.36});
 const ceramic=new T.MeshStandardMaterial({color:0x090b0b,roughness:.19,metalness:.1});
 const glow=new T.MeshBasicMaterial({color:0xd9ff73});
 const soft=new T.MeshBasicMaterial({color:0xfffdf4,transparent:true,opacity:.18});
 const sphere=new T.SphereGeometry(1,48,32);
 function ball(base,mat,x,y,z,a,b,c){
  const obj=new T.Mesh(sphere,mat);base.add(obj);obj.position.set(x,y,z);obj.scale.set(a,b,c);return obj
 }
 ball(head,coat,0,0,0,.913,.64,.648);
 ball(face,graphite,0,0,.079,.788,.502,.496);
 ball(face,ceramic,0,-.01,.108,.769,.475,.485);
 ball(face,soft,-.38,.316,.37,.16,.022,.025).rotation.z=.35;
 const eyes=[],arms=[];
 for(const i of [-1,1]){
  ball(head,graphite,i*.855,-.015,-.05,.138,.245,.226);
  ball(head,coat,i*.915,-.02,-.05,.125,.203,.189);
  ball(head,glow,i*1.028,-.019,-.036,.022,.09,.083);
  eyes.push(ball(face,glow,i*.268,.015,.564,.058,.14,.035));
  const arm=join(root,i*.47,-.452,0);arms.push(arm);
  ball(arm,graphite,0,0,0,.125,.125,.125);
  ball(arm,coat,0,-.239,0,.148,.319,.178);
  ball(arm,graphite,0,-.47,0,.103,.134,.115)
 }
 const smile=new T.Mesh(new T.TorusGeometry(.116,.014,8,32,1.81),glow);
 smile.position.set(0,-.05,.586);smile.rotation.z=-Math.PI*.5-.905;face.add(smile);
 ball(head,graphite,.11,.744,-.08,.025,.23,.025).rotation.z=-.39;
 const beacon=ball(head,glow,.193,.94,-.08,.075,.075,.075);
 ball(root,graphite,0,-.284,0,.312,.199,.296);
 ball(root,coat,0,-.63,0,.535,.496,.47);
 ball(root,graphite,0,-.623,.445,.137,.137,.034);
 ball(root,glow,0,-.623,.475,.058,.058,.012);
 ball(root,graphite,0,-1.05,0,.289,.106,.286);
 ball(root,glow,0,-1.127,0,.188,.035,.19);
 scene.add(new T.HemisphereLight(0xfffdf3,0x737779,1.5));
 const key=new T.DirectionalLight(0xfffef2,2.4),rim=new T.DirectionalLight(0xf2f4ee,3.2);
 key.position.set(-3,4,3);rim.position.set(2,1,-2);scene.add(key,rim);
 return (t,w,h,mouse,wave,voice)=>{
  beacon.scale.setScalar(voice==='listening' ? .096+.014*Math.sin(t*5):.075);
  const talking=voice==='speaking';
  smile.scale.setScalar(talking?1+.16*Math.sin(t*25)+.08*Math.cos(t*37):1);
  root.scale.setScalar(Math.min(w*.305,h*.332));
  root.position.y=h*(.019*Math.sin(t*2)-.025);
  root.rotation.set(.04,-.06+.13*mouse.x,-.05+.04*Math.sin(t)-wave*.075);
  head.rotation.set(-.065-.29*mouse.y,.44*mouse.x+.095*Math.sin(t*.86),.085*Math.sin(t*.65+.52)+.1*wave);
  const blink=Math.abs((t+1)%4.4-2.2);
  for(const eye of eyes)eye.scale.y=.015+.125*Math.min(1,blink/.099);
  arms[0].rotation.z=-.48-.13*Math.sin(t*1.36);
  arms[1].rotation.z=.55+.13*Math.sin(t*1.67)+wave*(1.84+.26*Math.sin(t*15));
  arms[1].rotation.x=-.42*wave;
  arms[1].position.z=.72*wave;
  arms[1].position.x=.47+.19*wave
 }
}
// One transparent WebGL canvas, reused only on pages with an active scene.
function createUniverse({land,read,three}){
 const $=id=>document.getElementById(id),bot=$('bot'),world=$('world');
 const host={work:$('crystal'),meet:$('globeFrame'),about:bot};
 const aim={x:0,y:0},mouse={x:0,y:0},scenes={};
 let page='',stage,renderer,camera,atlas,bloom,companion,canvas,T;
 let t=.26,previous=0,raf=0,lost=false,failure=false,hidden=false,waveUntil=-2;
 function release(){world.style.opacity='';bot.classList.remove('ready');canvas?.remove()}
 function fallback(){failure=true;release();cancelAnimationFrame(raf);raf=0}
 function setup(lib){
   T=lib;canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');canvas.className='space-layer';
   camera=new T.OrthographicCamera(-1,1,1,-1,.1,9000);camera.position.z=4200;
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
   renderer.setClearColor(0,0);
   renderer.debug.onShaderError=()=>queueMicrotask(fallback);
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;release()});
   canvas.addEventListener('webglcontextrestored',()=>{lost=false;change(page)});
   change(page)
 }
 function resize(){
   if(!canvas||!stage||failure||lost||!renderer)return;
   const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
   const cap=page==='meet'&&!read().expanded ? .72 : 1.65;
   const ratio=Math.min(cap,window.devicePixelRatio||1,Math.sqrt(1600000/(w*h)));
   camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
   renderer.setDrawingBufferSize(w,h,ratio)
 }
 const watch=new ResizeObserver(()=>{resize();wake(true)});
 const seen=new IntersectionObserver(([e])=>{if(e.target===stage){hidden=!e.isIntersecting;if(!hidden)wake(true)}});
 function change(next){
   if(!next)return;
   if(stage){watch.unobserve(stage);seen.unobserve(stage)}
   release();page=next;stage=host[page];hidden=false;
   cancelAnimationFrame(raf);raf=0;
   if(!stage||!renderer||failure||lost)return;
   try{
    if(!scenes[page]){
     const scene=scenes[page]=new T.Scene();
     if(page==='meet'){atlas=makeAtlas(T,land,()=>wake(true));scene.add(atlas.group)}
     if(page==='work'){bloom=makeBloom(T);scene.add(bloom.mesh)}
     if(page==='about')companion=makeCompanion(T,scene)
    }
    stage.append(canvas);watch.observe(stage);seen.observe(stage);resize();wake(true)
   }catch(e){fallback()}
 }
 function draw(now,force){
   if(!stage||!renderer||lost||failure||hidden||document.hidden||!canvas.isConnected)return;
   const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
   const p=read();
   if(!force&&previous&&now-previous<(innerWidth<=800?30:14))return;
   if(!p.paused&&!force){
    t+=Math.max(0,Math.min(.05,(now-previous)/1000));
    mouse.x+=(aim.x-mouse.x)*.11;mouse.y+=(aim.y-mouse.y)*.11
   }
   previous=now;
   try{
    if(page==='meet'){if(p.mapped)return;atlas.place(w,h,p)}
    else if(page==='work')bloom.step(t,w,h,mouse);
    else companion(t,w,h,mouse,p.paused?Number(bot.classList.contains('hello')):Math.min(1,Math.max(0,Math.min(waveUntil-t,t-waveUntil+1.8)*4)),p.paused?null:bot.dataset.voice);
    renderer.render(scenes[page],camera);
    if(page==='meet')world.style.opacity='0';
    if(page==='about')bot.classList.add('ready')
   }catch(e){fallback()}
 }
 function next(now){
   raf=0;if(!stage||document.hidden||read().paused||hidden||failure||lost||page==='meet')return;
   draw(now,false);if(!raf&&!failure)raf=requestAnimationFrame(next)
 }
 function wake(redraw){
   if(redraw)draw(performance.now(),true);
   if(!raf&&stage&&page!=='meet'&&!hidden&&!failure&&!lost&&renderer&&!read().paused&&!document.hidden)raf=requestAnimationFrame(next)
 }
 function state(){if(read().paused){cancelAnimationFrame(raf);raf=0}wake(true)}
 let reset;
 bot.onclick=()=>{
  waveUntil=t+1.8;bot.classList.add('hello');clearTimeout(reset);
  reset=setTimeout(()=>{bot.classList.remove('hello');if(page==='about')wake(true)},1800);
  wake(true)
 };
 document.addEventListener('pointermove',e=>{
  if(!stage||read().paused||e.pointerType==='touch')return;
  const b=stage.getBoundingClientRect(),clamp=x=>Math.min(1,Math.max(-1,x));
  aim.x=clamp((e.clientX-b.left)/b.width*2-1);aim.y=clamp(1-(e.clientY-b.top)/b.height*2);
  if(page==='about'&&!bot.classList.contains('ready'))bot.style.setProperty('--look',(aim.x*18)+'deg')
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{aim.x=aim.y=0});
 window.addEventListener('resize',()=>{resize();wake(true)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake(true)});
 const ready=three.then(setup).catch(fallback);
 return {ready,change,state,resize,fallbackActive:()=>lost||failure,refresh:()=>wake(true),native:()=>page==='meet'&&!!atlas&&!lost&&!failure&&!!canvas?.isConnected}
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
uniform vec3 uRockShift;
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
  vec3 lp = R * (position * aShape.xyz) * abs(aOrbit.w);
  vec3 ln = normalize(R * (normal / aShape.xyz));
  vec4 world = modelMatrix * vec4(c + lp, 1.0);
  if (aOrbit.w < 0.0) world.xyz += uRockShift;
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * ln);
  vLocal = position * aShape.xyz * 2.2 + aOrbit.y * 13.0;
  vTone = aShape.w;
  vSize = abs(aOrbit.w);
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
  gl_FragColor = vec4(vec3(lum), 1.0);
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
uniform float uRelief;
uniform float uBeltShadow;
uniform mat3 uRot;
varying vec3 vObj;
varying vec3 vWorld;
const float PI = 3.14159265;
vec4 surf(vec3 d) {
  vec2 uv = vec2(atan(d.z, d.x) / (2.0 * PI) + 0.5, asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5);
  return texture2D(uSurf, uv);
}
void main() {
  vec3 d = normalize(vObj);
  vec3 a = abs(d.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t1 = normalize(cross(a, d));
  vec3 t2 = cross(d, t1);
  float e = 0.0024;
  vec4 s0 = surf(d);
  // Symmetric samples keep the bright and dark rims of craters balanced.
  float h1 = surf(normalize(d + t1 * e)).r - surf(normalize(d - t1 * e)).r;
  float h2 = surf(normalize(d + t2 * e)).r - surf(normalize(d - t2 * e)).r;
  vec3 g = (h1 * t1 + h2 * t2) / (2.0 * e);
  mat3 M = uRot;
  vec3 n = normalize(M * normalize(d - uRelief * g));
  vec3 ng = normalize(M * d);
  vec3 V = normalize(cameraPosition - vWorld);
  float cosi = max(dot(n, uLight), 0.0);
  float cosg = dot(ng, uLight);
  // The geometric terminator wins, so relief never lights the night side.
  cosi *= smoothstep(-0.06, 0.16, cosg);
  float coso = max(dot(ng, V), 0.0);
  float ls = 2.0 * cosi / (cosi + coso + 0.05);
  float lit = mix(cosi, 0.5 * ls, 0.3);
  // Shadow band: where the ray to the light crosses the belt plane.
  float shade = 1.0;
  float den = dot(uLight, uBeltN);
  if (abs(den) > 1e-3) {
    float t = -dot(vWorld, uBeltN) / den;
    if (t > 0.0) {
      vec3 q = vWorld + uLight * t;
      float rr = length(q);
      float grit = 0.55 + 0.45 * noise3(q * 9.0);
      shade = 1.0 - uBeltShadow * beltDensity(rr) * grit;
    }
  }
  float albedo = s0.g;
  float earthlight = 0.012 + 0.028 * pow(1.0 - min(coso,1.0), 3.0);
  float lum = albedo * (1.45 * lit * shade + earthlight);
  gl_FragColor = vec4(vec3(lum), 1.0);
}
`

// Baked once: height (r) and albedo (g) over an equirectangular map.
const BAKE_FRAG = /* glsl */ `
uniform vec2 uSize;
uniform float uSeed;
uniform float uCraters;
uniform float uMaria;
const float PI = 3.14159265;
vec4 hash43(vec3 p) {
  vec4 p4 = fract(vec4(p.xyzx) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float craterLayer(vec3 p, float scale, float dens, float seed) {
  vec3 g = p * scale + seed;
  vec3 i = floor(g), f = g - i;
  float h = 0.0;
  for (int z = -1; z <= 1; z++)
  for (int y = -1; y <= 1; y++)
  for (int x = -1; x <= 1; x++) {
    vec3 o = vec3(float(x), float(y), float(z));
    vec4 rnd = hash43(i + o + seed * 1.37);
    if (rnd.w > dens) continue;
    float rad = 0.16 + 0.3 * fract(rnd.w * 91.7 + rnd.x * 3.1);
    vec3 c = o + 0.15 + rnd.xyz * 0.7;
    float q = length(f - c) / rad;
    if (q > 1.9) continue;
    float cav = q * q - 1.0;
    float rimX = min(q - 1.75, 0.0);
    float age = fract(rnd.x * 17.3 + rnd.y * 5.1);
    float rim = (0.18 + 0.3 * age) * rimX * rimX;
    float s = smax(cav, -0.3 - 0.2 * age, 0.3);
    s = smin(s, rim, 0.32);
    h += s * rad * (0.35 + 0.65 * age);
  }
  return h / scale;
}
float fbm(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise3(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  float lon = (uv.x - 0.5) * 2.0 * PI;
  float lat = (uv.y - 0.5) * PI;
  vec3 d = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
  vec3 p = d + uSeed * 0.731;
  float mare = smoothstep(0.47, 0.6, fbm(p * 1.4 + 3.0)) * uMaria;
  float ridge = 1.0 - abs(fbm(p * 2.2 + 7.0) * 2.0 - 1.0);
  float terrain = (fbm(p * 4.0) - 0.5) * 0.07 + ridge * ridge * 0.035 + (fbm(p * 16.0) - 0.5) * 0.012;
  float k = uCraters;
  float cr = craterLayer(d, 2.6, 0.22 * k, uSeed) * 1.3
           + craterLayer(d, 6.0, 0.36 * k, uSeed + 7.0)
           + craterLayer(d, 13.0, 0.45 * k, uSeed + 13.0)
           + craterLayer(d, 29.0, 0.5 * k, uSeed + 29.0) * 0.9;
  float h = terrain * (1.0 - 0.7 * mare) + cr * (1.0 - 0.45 * mare) * 0.5;
  float albedo = 0.86 - 0.32 * mare + 0.1 * (fbm(p * 9.0) - 0.5) + 0.6 * clamp(-cr, 0.0, 0.05);
  gl_FragColor = vec4(h, clamp(albedo, 0.2, 1.0), 0.0, 1.0);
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
  float a = smoothstep(0.5, 0.2, length(c));
  gl_FragColor = vec4(vec3(vLum * a), 1.0);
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
void main() {
  float r = length(vLocal.xz);
  float ang = atan(-vLocal.z, vLocal.x) - uTime * uOmega * 0.3;
  vec3 q = vec3(cos(ang) * r, sin(ang) * r, uLayer) * 2.2;
  float n = noise3(q) * 0.6 + noise3(q * 2.7 + 5.0) * 0.4;
  float d = beltDensity(r) * smoothstep(0.22, 0.85, n);
  float lum = d * uHaze * 0.13 * (0.12 + 0.88 * planetShadow(vWorld));
  gl_FragColor = vec4(vec3(lum), 1.0);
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
uniform float uCell;
uniform float uMode;
uniform float uLevels;
uniform float uExposure;
uniform float uGrain;
uniform vec3 uInk;
uniform vec3 uBg;
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float tone(vec2 uv) {
  float x = texture2D(uScene, uv).r;
  float l = 1.0 - exp(-x * uExposure * 2.6);
  return pow(clamp(l, 0.0, 1.0), 1.2);
}
void main() {
  vec2 fc = gl_FragCoord.xy;
  float v;
  if (uMode < 0.5) {
    // Dither: one tone per grain cell, thresholded against blue-ish noise.
    vec2 cell = floor(fc / uCell);
    float L = tone((cell + 0.5) * uCell / uRes);
    L += uGrain * 0.012 * step(0.985, hash12(cell + 3.1));
    float thr = mix(ign(cell), hash12(cell), 0.45);
    float n = uLevels - 1.0;
    v = clamp(floor(L * n + thr) / n, 0.0, 1.0);
  } else if (uMode < 1.5) {
    // Halftone: a 45-degree dot screen, dot area follows the tone.
    float p = uCell * 2.4;
    mat2 R = mat2(0.7071, 0.7071, -0.7071, 0.7071);
    vec2 g = R * fc / p;
    vec2 id = floor(g) + 0.5;
    vec2 ctr = transpose(R) * (id * p);
    float L = tone(ctr / uRes);
    float rad = sqrt(L) * 0.72;
    float dist = length(g - id);
    float aa = 0.7 / p;
    v = smoothstep(rad + aa, rad - aa, dist);
  } else {
    float L = tone(fc / uRes);
    v = clamp(L + uGrain * 0.03 * (hash12(fc) - 0.5), 0.0, 1.0);
  }
  gl_FragColor = vec4(mix(uBg, uInk, v), 1.0);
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
      g.fillText(text[i].toUpperCase(), b.left - box.left + b.width / 2 + 2, b.top - box.top + b.height / 2 + 2)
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
// Fine crater relief, baked only once.
const BAKE_W = Math.min(innerWidth, innerHeight) < 650 ? 1536 : 2048
const BAKE_H = BAKE_W / 2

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
  axis.rotation.set(-0.25, 0, 0.38)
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
  const rockShift = { value: new THREE.Vector3() }
  const rockMat = material(ROCK_VERT, ROCK_FRAG, { uRockShift: rockShift })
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
      blending: THREE.AdditiveBlending,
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
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    hazeMats.push(m)
    const mesh = new THREE.Mesh(hazeGeo, m)
    mesh.position.y = k * P.thickness
    belt.add(mesh)
  })

  // ---- stars --------------------------------------------------------------------
  const starCount = Math.round(700 * P.stars)
  let starMat = null
  if (starCount > 0) {
    const pos = new Float32Array(starCount * 3)
    const st = new Float32Array(starCount * 2)
    for (let i = 0; i < starCount; i++) {
      const z = rand() * 2 - 1
      const a = rand() * Math.PI * 2
      const q = Math.sqrt(1 - z * z)
      pos.set([q * Math.cos(a) * 150, z * 150, q * Math.sin(a) * 150], i * 3)
      const b = Math.pow(rand(), 3)
      st.set([1 + b * 1.6, 0.12 + 0.75 * b], i * 2)
    }
    const g = keep(new THREE.BufferGeometry())
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    g.setAttribute("aStar", new THREE.BufferAttribute(st, 2))
    starMat = material(STAR_VERT, STAR_FRAG, { uDpr: { value: 1 } }, {
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const pts = new THREE.Points(g, starMat)
    pts.frustumCulled = false
    scene.add(pts)
  }

  // ---- post ----------------------------------------------------------------------
  const sceneTarget = keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }))
  const postMat = keep(
    new THREE.ShaderMaterial({
      uniforms: {
        uScene: { value: sceneTarget.texture },
        uRes: { value: new THREE.Vector2(1, 1) },
        uCell: { value: 2 },
        uMode: { value: 0 },
        uLevels: { value: 4 },
        uExposure: { value: 1 },
        uGrain: { value: 1 },
        uInk: { value: new THREE.Vector3() },
        uBg: { value: new THREE.Vector3() },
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

  // On the first Home view, one real asteroid flies into its own orbit.
  // Its original phase, spin and material stay intact. Squared offsets
  // give zero velocity relative to the orbit when it reaches the belt.
  const reducedArrival = matchMedia('(prefers-reduced-motion: reduce)')
  const loader = document.getElementById('arrival')
  let arrivalAge = 0
  let inbound = null
  if (!reducedArrival.matches && !document.body.classList.contains('paused')) {
    let closest = Infinity
    const goalAngle = -1.06 + (Math.random() - .5) * .22
    for (const k of pickables) {
      const turn = k.ph + omega(k.r) * (18 + P.speed * 3) - goalAngle
      const score = Math.abs(k.s - .075) * 12 + Math.abs(k.r - 1.93) * .52 +
        Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) + Math.abs(k.y) * .35
      if (score < closest) { closest = score; inbound = k }
    }
    if (inbound) inbound.attr.setW(inbound.i, 0)
  }
  function arrive(dt) {
    const k = inbound
    if (!k || loader?.hidden === false || document.body.dataset.active !== 'home') return
    arrivalAge += Math.max(0, dt)
    const remaining = reducedArrival.matches ? 0 : Math.max(0, 1 - arrivalAge / 2.85)
    const drift = remaining * remaining
    if (!remaining) {
      k.attr.setXYZW(k.i, k.r, k.ph, k.y, k.s)
      inbound = null
    } else {
      // The existing shader supplies the angular speed at each radius.
      k.attr.setXYZW(k.i, k.r + .92 * drift, k.ph,
        k.y + 3.95 * drift, k.s * (1 + .48 * drift))
    }
    k.attr.needsUpdate = true
  }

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
      if (k === inbound || k.attr.getW(k.i) < k.s * 0.99) continue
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
  const shardMat = material(SHARD_VERT, DUST_FRAG, { uPx: pxU }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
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

  // A negative size marks just one instance as detached. Its absolute size,
  // mesh, phase, albedo, spin and shader stay the same through the entire arc.
  const visitor = inbound, compact = matchMedia('(max-width:800px)')
  let flight = null, previous = null
  const center = new THREE.Vector3(), rock = new THREE.Vector3()
  const depthPoint = new THREE.Vector3(), destination = new THREE.Vector3()
  function cancelLaunch(impact = false) {
    if (!flight) return
    const k = flight.k
    k.attr.setW(k.i, impact ? 0 : k.s)
    k.attr.needsUpdate = true
    if (impact) regrow.push({ pick: k, t: 0 })
    rockShift.value.set(0, 0, 0)
    flight = null
  }
  function launch(el, w, h) {
    if (flight) return true
    const t = shared.uTime.value
    const disc = toScreen(center, w, h)
    const below = compact.matches
    const startX = disc.x + disc.ppu * (below ? 1.27 : -1.27)
    const startY = disc.y + disc.ppu * (below ? .08 : .18)
    let best, cost = Infinity
    // Select an illuminated, visible stone near the correct shoulder of the
    // planet. Never steal the arrival rock, a held rock or a growing fragment.
    for (const k of pickables) {
      if (k === visitor || k === previous || k.s < .027 || k.attr.getW(k.i) < k.s * .99) continue
      orbitPoint(k.r, k.ph, k.y, t, rock)
      const c = toScreen(rock, w, h)
      const margin = k.s * c.ppu * 1.65
      if (!c.front || c.x < margin || c.y < margin || c.x > w-margin || c.y > h-margin ||
          hiddenByPlanet(rock, k.s)) continue
      const score = Math.hypot(startX-c.x, startY-c.y) / disc.ppu +
        Math.abs(k.s - .078) * 17 + (1-k.form[3]) * .62 + (c.ppu < disc.ppu ? .48 : 0)
      if (score < cost) { cost = score; best = k }
    }
    if (!best) return false
    previous = best
    flight = { k: best, el, elapsed: 0, last: 0, hit: null }
    best.attr.setW(best.i, -best.s)
    best.attr.needsUpdate = true
    return true
  }
  function aim(time, w, h) {
    const { k, el } = flight
    const box = root.getBoundingClientRect(), b = el.getBoundingClientRect()
    if (!box.width || !box.height || !b.width) { cancelLaunch(); return }
    const below = compact.matches
    // A slow first frame must still show the chosen stone on the belt.
    const now = performance.now()
    if (flight.last) flight.elapsed += Math.min(290, now-flight.last)
    flight.last = now
    const p = Math.min(1, flight.elapsed / (below ? 1130 : 1260))
    const x = (b.right - box.left - (below ? b.width * .25 : b.height * .22)) * w/box.width
    const y = (b.top - box.top + b.height * .5) * h/box.height
    orbitPoint(k.r, k.ph, k.y, time, rock)
    const orbit = toScreen(rock, w, h)
    // Start with no displacement and keep the orbit's tangent on departure.
    // Use the current camera and actual type bounds, even if the layout,
    // role length, belt tilt or pointer position changes mid-flight.
    const u = p*p, arc = 6.75*u*(1-p)
    const dx = x-orbit.x, dy = y-orbit.y
    const px = orbit.x + dx*u + arc*(below ? Math.min(.06*w, (w-orbit.x)*.48) : Math.max(0,-dx)*.12)
    const py = orbit.y + dy*u - arc*(below ? Math.abs(dy)*.09 : Math.abs(dy)*.39 + .04*h)
    camera.getWorldDirection(fwd)
    depthPoint.copy(rock).addScaledVector(fwd, -u*.75)
    planeHit(px, py, w, h, depthPoint, destination)
    rockShift.value.subVectors(destination, rock)
    const c = toScreen(destination, w, h)
    flight.hit = { x:c.x, y:c.y, r:k.s*1.1*c.ppu, launched:true }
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
    burstWorld(world, origin, free && !flight ? free.vel.clone() : new THREE.Vector3())
  }

  const step = (dt, w, h) => {
    if (inbound) arrive(dt)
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
    if (flight) return flight.hit
    if (!free) return null
    const c = toScreen(free.pos, w, h)
    if (!c.front) return null
    return { x: c.x, y: c.y, r: free.pick.s * 1.25 * c.ppu }
  }

  const render = ({ time, width, height, dpr, par, tiltOffset }) => {
    if (!width || !height) return;
    const p = paramsRef.current
    // Keep the offscreen pass at the canvas resolution, including on HiDPI.
    if (sceneTarget.width !== width || sceneTarget.height !== height) sceneTarget.setSize(width, height)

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
    for (const m of hazeMats) m.uniforms.uHaze.value = p.haze
    if (starMat) starMat.uniforms.uDpr.value = dpr
    pxU.value = height / (2 * Math.tan((FOV * Math.PI) / 360))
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

    if (flight) {
      camera.updateMatrixWorld()
      aim(time, cssW, cssH)
    }
    renderer.setRenderTarget(sceneTarget)
    renderer.setClearColor(0x000000, 1)
    renderer.clear()
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)

    const u = postMat.uniforms
    u.uRes.value.set(width, height)
    u.uCell.value = Math.max(1, Math.round(p.stippleSize * dpr))
    u.uMode.value = STIPPLES.indexOf(p.stipple)
    u.uLevels.value = p.levels
    u.uExposure.value = p.exposure
    u.uGrain.value = p.grain
    const [ir, ig, ib] = hexToRgb(p.ink)
    const [br, bg, bb] = hexToRgb(p.background)
    // The post shader writes display values directly, so the hex goes in as is.
    u.uInk.value.set(ir, ig, ib)
    u.uBg.value.set(br, bg, bb)
    renderer.render(postScene, orthoCam)
  }

  return {
    render,
    grab,
    drag,
    release,
    step,
    rockCircle,
    launch,
    cancelLaunch,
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
const mobile = innerWidth<800, paramsRef={current:sanitize({...BELT_PLANET_DEFAULTS,
  background:settings.design.background,ink:settings.design.text,
  roll:settings.motion.angle, tilt:Math.max(3,Math.abs(settings.motion.tilt)), spin:.72, speed:.87*settings.motion.speed/100,
  rocks:mobile?1900:4050, rockSize:1.05,dust:mobile?.38:.76, haze:.43,
  lightFront:.36,lightAngle:137,craters:1.12,relief:1.18,stipple:"none",
  grain:0,stars:1.04,exposure:1.08
})};
const interactive=true, shatter=true, renderScale=1, repaintRef={};

const renderer = new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
if(!renderer.getContext().getExtension('EXT_color_buffer_float')){renderer.dispose();throw Error('Float targets not available')}
let failed=false;
renderer.debug.onShaderError=()=>{failed=true;canvas.classList.remove('active')};
    renderer.setPixelRatio(1)
    renderer.autoClear = true
    const built = buildScene(renderer, paramsRef.current, paramsRef)
    const still = false

    // ---- sizing, from the element rather than the window -----------------------
    let width = 1
    let height = 1
    let dpr = 1
    let cssW = 1
    let cssH = 1
    let slowFrames = 0
    let sampled = 0
    const sky = document.getElementById("cloudLayer")
    const resize = () => {
      slowFrames = sampled = 0
      if (!canvas.clientWidth || !canvas.clientHeight) return
      const mobile = innerWidth < 800
      paramsRef.current.center = mobile ? [.5,.315] : [.712,.492]
      paramsRef.current.size = mobile ? Math.min(1.18,innerHeight/innerWidth*.73) : Math.min(1.24,innerWidth/innerHeight*.735)
      cssW = Math.max(1, canvas.clientWidth)
      cssH = Math.max(1, canvas.clientHeight)
      // Supersample standard displays and respect density up to a bounded GPU budget.
      const preferred = Math.max(1.35, Math.min(window.devicePixelRatio || 1, 2.5))
      const budget = Math.sqrt((mobile ? 2200000 : 4150000) / (cssW * cssH))
      dpr = Math.min(preferred, Math.max(1, budget), renderer.capabilities.maxTextureSize / Math.max(cssW, cssH)) * renderScale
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
    let overRole = false

    const draw = () => {
      built.render({ time: time, width, height, dpr, par, tiltOffset })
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
      if (!interactive) return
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
      built.cancelLaunch()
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
    const role = root.closest("section").querySelector("[data-shatter]")
    const launchRole = event => {
      if (!role || !running() || !canvas.classList.contains("active") || !built.launch(role, cssW, cssH)) return
      overRole = false
      event.preventDefault()
      wake()
    }
    const cancelRole = () => built.cancelLaunch()
    root.addEventListener('rolelaunch', launchRole)
    root.addEventListener('rolecancel', cancelRole)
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
      const idle = clock - lastPointer > 4
      const goal = target && !idle ? target : idleDrift(clock)
      par = [approach(par[0], goal[0], dt, 1.8), approach(par[1], goal[1], dt, 1.8)]

      // Drop the decorative second WebGL context on a slow machine.
      // Keep the full resolution of the interactive belt.
      // Ignore the intro, resizes, context restoration and inactive tabs.
      // Only sample sustained load while both layers are actually visible.
      if (!sky?.dataset.on || sky.hidden || document.getElementById('arrival')?.hidden === false) {
        slowFrames = sampled = 0
      } else if (sampled < 192 && raw > 0) {
        sampled++
        if (raw > 36) slowFrames++
        if (sampled % 64 === 0) {
          if (slowFrames >= 44) sky.hidden = true
          slowFrames = 0
        }
      }

      draw()
      // Test the point actually drawn in this frame. The hit box follows
      // the ink inside the button's larger touch target.
      const hit = shatter && role ? built.rockCircle(cssW, cssH) : null
      if (hit) {
        const r = root.getBoundingClientRect(), b = role.getBoundingClientRect()
        const x = hit.x * r.width/cssW + r.left, y = hit.y * r.height/cssH + r.top
        const nx = Math.max(b.left, Math.min(x,b.right))
        const ny = Math.max(b.top + b.height*.22, Math.min(y,b.bottom - b.height*.22))
        const contact = Math.hypot(nx-x, ny-y) <= hit.r * r.width/cssW
        if (contact && !overRole && !role.classList.contains("burst")) {
          built.burstScreen(glyphPoints(role, r, 1250), hit.x, hit.y, cssW, cssH)
          if (hit.launched) built.cancelLaunch(true)
          role.dispatchEvent(new Event("asteroid"))
        }
        overRole = contact
      } else overRole = false
      raf = requestAnimationFrame(frame)
    }

    resize()
    draw()
    if(!failed)canvas.classList.add("active")
    if(!still) raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      repaintRef.current = () => {}
      observer.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("sceneResume",wake)
      root.removeEventListener("rolelaunch", launchRole)
      root.removeEventListener("rolecancel", cancelRole)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("pointerup", onUp)
      root.removeEventListener("pointercancel", onUp)
      root.style.cursor = ""
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)

      built.dispose()
      renderer.dispose()
    }

}