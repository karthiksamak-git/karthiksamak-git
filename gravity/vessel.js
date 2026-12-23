'use strict';

// Reusable spacecraft, in local coordinates with the nose along +Y.
// The camera swings behind the engines during the crossing.
function makeVessel(T,canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(27,1,.1,50);
  camera.position.z=15.1;
  const ship=new T.Group();scene.add(ship);
  const material=(color,metalness=.32,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const white=material(0xf5f3e9,.23,.48),black=material(0x181a1d,.48,.33),silver=material(0xb4baca,.72,.32),dark=material(0x34373b,.56,.39);
  const glass=material(0x0c171b,.74,.16),stripe=material(0xbfee47,.18,.33);
  const light=new T.MeshBasicMaterial({color:0xdaff73});
  const burn=new T.MeshBasicMaterial({color:0xcbe581});
  const part=(obj,geometry,mat,x=0,y=0,z=0)=>{
    const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);obj.add(mesh);return mesh;
  };
  const tube=(to,r1,r2,y,h,mat,segments=40)=>part(to,new T.CylinderGeometry(r1,r2,h,segments),mat,0,y);
  const shape=(to,pts,mat)=>part(to,new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),56),mat);
  function wing(to,pts,x,y,z,rot,mat,width=.052){
    const board=new T.Shape();
    pts.forEach(([a,b],i)=>i?board.lineTo(a,b):board.moveTo(a,b));board.closePath();
    const g=new T.ExtrudeGeometry(board,{depth:width,bevelEnabled:true,bevelSize:.013,bevelThickness:.014,bevelSegments:2});
    g.translate(0,0,-width*.5);
    const fin=part(to,g,mat,x,y,z);fin.rotation.y=rot;return fin;
  }
  // Ceramic skin with panel joints, stencilling and a small Saturn insignia.
  const paper=document.createElement('canvas');paper.width=1024;paper.height=1536;
  const ink=paper.getContext('2d');
  ink.fillStyle='#e7e6dd';ink.fillRect(0,0,1024,1536);
  let seed=1826;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<12500;i++){
    ink.fillStyle='rgba(37,37,34,'+(.03+.08*random())+')';
    ink.fillRect(random()*1024,random()*1536,1+random()*2,random()*5+1);
  }
  for(let y of [30,46,190,660,680,920,1112,1150,1450]){
    ink.fillStyle='#767775';ink.fillRect(0,y,1024,2);
    ink.fillStyle='#fff';ink.fillRect(0,y+2,1024,2);
    for(let x=0;x<1024;x+=22){ink.fillStyle='#777974';ink.fillRect(x,y+8,3,3)}
  }
  for(let x=0;x<1024;x+=128){
    ink.fillStyle='#9c9d98';ink.fillRect(x+64,0,1,1536);
    ink.fillStyle='#313539';ink.fillRect(x+23,86,70,37);
    ink.fillStyle='#e3e0d1';for(let j=0;j<6;j++)ink.fillRect(x+30+j*10,89,3,29);
    ink.fillStyle='#28292a';ink.fillRect(x+14,1190,4,208);
    if(x%256===0){ink.fillStyle='#343537';ink.fillRect(x+23,720,62,105);ink.fillStyle='#a1a4a3';ink.fillRect(x+32,730,43,72)}
  }
  for(let x of [0,512,1024]){
    ink.save();ink.translate(x,381);ink.rotate(-.49);
    ink.fillStyle=ink.strokeStyle='#16191a';ink.beginPath();ink.arc(0,0,64,0,Math.PI*2);ink.fill();
    ink.lineWidth=10;ink.beginPath();ink.ellipse(0,0,113,23,0,0,Math.PI*2);ink.stroke();
    ink.restore();
    ink.textAlign='center';ink.font='600 32px monospace';ink.fillStyle='#151819';ink.fillText('K / 02',x,540);
    ink.fillStyle='#36393a';ink.fillRect(x-80,998,160,16);ink.fillRect(x-80,1030,97,7);
  }
  const skin=material(0xffffff,.25,.43);
  skin.map=new T.CanvasTexture(paper);skin.map.colorSpace=T.SRGBColorSpace;skin.map.anisotropy=4;
  // Main pressure vessel.
  tube(ship,.594,.61,-.29,3.72,skin,64);
  shape(ship,[[.595,1.55],[.583,1.84],[.556,2.12],[.501,2.37],[.429,2.57],[.32,2.83],[.195,3.07],[.087,3.205],[.012,3.24],[0,3.245]],white);
  tube(ship,.59,.599,1.59,.075,black);
  tube(ship,.594,.599,1.67,.032,stripe);
  shape(ship,[[.565,2.065],[.538,2.25],[.504,2.39]],black);
  for(let i=-2;i<=2;i++){
    const a=i*.431;
    const w=part(ship,new T.BoxGeometry(.181,.226,.033),glass,Math.sin(a)*.537,2.232,Math.cos(a)*.537);
    w.rotation.order='YXZ';w.rotation.set(-.18,a,0);
    const rim=part(ship,new T.BoxGeometry(.164,.015,.026),silver,Math.sin(a)*.521,2.337,Math.cos(a)*.521);
    rim.rotation.y=a;
  }
  // Brushed metal thrust skirt, recessed shields, and radiator ribs.
  tube(ship,.609,.617,-1.205,.078,black);
  tube(ship,.612,.617,-1.29,.054,stripe);
  tube(ship,.612,.666,-2.226,.36,dark);
  for(let y of [-2.05,-2.14,-2.34,-2.406])tube(ship,.672,.672,y,.033,silver);
  for(let i=0;i<18;i++){
    const a=(i+.4)*Math.PI/9;
    const rib=part(ship,new T.BoxGeometry(.038,.44,.04),silver,Math.sin(a)*.606,-1.788,Math.cos(a)*.606);
    rib.rotation.y=a;
  }
  function engine(to,y,scale){
    const nozzle=new T.Group();to.add(nozzle);nozzle.position.y=y;nozzle.scale.setScalar(scale);
    tube(nozzle,.357,.283,-.105,.24,silver);
    shape(nozzle,[[.575,-.745],[.538,-.551],[.422,-.32],[.328,-.19]],dark);
    for(let k=0;k<6;k++){const r=.37+k*.041;tube(nozzle,r,r+.008,-.22-k*.095,.032,k===5?silver:black)}
    tube(nozzle,.578,.579,-.736,.055,silver);
    tube(nozzle,.534,.534,-.766,.02,black);
    tube(nozzle,.446,.446,-.784,.019,burn);
  }
  engine(ship,-2.38,1);
  for(const sign of [-1,1]){
    const booster=new T.Group();ship.add(booster);booster.position.set(sign*.823,-.99,0);
    tube(booster,.228,.256,-.254,2.38,white);
    shape(booster,[[.229,.92],[.22,1.11],[.18,1.33],[.113,1.55],[0,1.73]],silver);
    for(const yy of [.82,.725,-.46,-1.31,-1.43])tube(booster,.258,.258,yy,yy===.725?.044:.084,yy===.725?stripe:black);
    engine(booster,-1.43,.486);
    const fin=wing(ship,[[.95,-1.22],[1.73,-2.36],[1.73,-2.6],[1.018,-2.31]],0,0,0,sign===1?0:Math.PI,black,.106);
    fin.rotation.x=.065;
    wing(ship,[[1.01,-1.57],[1.665,-2.407],[1.665,-2.45],[1.068,-2.18]],0,0,-.099,sign===1?0:Math.PI,white,.035);
    part(ship,new T.SphereGeometry(.041,10,8),light,sign*1.72,-2.43,-.11);
    for(const a of [sign*.73,Math.PI+sign*.73]){
      const line=part(ship,new T.BoxGeometry(.047,2.36,.067),silver,Math.sin(a)*.602,-.62,Math.cos(a)*.602);
      line.rotation.y=a;
    }
  }
  for(const a of [-Math.PI/2,Math.PI/2]){
    wing(ship,[[.57,-1.12],[1.08,-2.42],[1.06,-2.66],[.58,-2.38]],0,0,0,a,black);
  }
  scene.add(new T.HemisphereLight(0xe6e9ec,0x545e58,1.24));
  function sun(color,power,x,y,z){let obj=new T.DirectionalLight(color,power);obj.position.set(x,y,z);scene.add(obj);return obj}
  sun(0xfff9e9,3.3,-6,4,3);
  sun(0xe8f0fc,4.6,2,2,-4);
  const flash=sun(0xe3ff99,0,0,-4,1);
  let width=0;
  return function draw(px, yaw, bank, thrust){
    if(width!==px){renderer.setSize(px,px,false);width=px}
    ship.rotation.order='XYZ';
    ship.rotation.set(-bank, yaw,0);
    flash.intensity=thrust*2.7;
    burn.color.setRGB(.29+.71*thrust,.4+.6*thrust,.16+.61*thrust);
    renderer.render(scene,camera);
  }
}
