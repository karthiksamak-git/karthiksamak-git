// Render the exact flight mesh at successive camera angles for browsers without WebGL.
const {chromium} = require('playwright-core');
const fs = require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl']});
 try{
  const p=await browser.newPage();
  p.on('pageerror',e=>console.log('Stage error',e.message));
  p.on('console',e=>{if(e.type()==='error')console.log('Stage error',e.text().slice(0,330))});
  await p.goto('http://127.0.0.1:8000/gravity/credits.html');
  await p.addScriptTag({url:'./vessel.js'});
  const {atRest,angles}=await p.evaluate(async()=>{
   const T=await import('./three.module.min.js');
   const canvas=document.createElement('canvas'), ship=makeVessel(T,canvas);
   ship(900,-.2,.23,0);
   const atRest=canvas.toDataURL('image/webp',.95).split(',')[1];
   const sheet=document.createElement('canvas');sheet.width=360*6;sheet.height=360*4;
   const ctx=sheet.getContext('2d');
   for(let i=0;i<24;i++){
    ship(360,-.2+i/23*.76,.23+1.29*i/23,Math.min(1,i/4));
    ctx.drawImage(canvas,(i%6)*360,Math.floor(i/6)*360);
   }
   return {atRest,angles:sheet.toDataURL('image/webp',.9).split(',')[1]};
  });
  for(const [key,img] of Object.entries({atRest,angles})){
   fs.writeFileSync(process.argv[2]+'/'+key+'.webp',Buffer.from(img,'base64'));
   console.log('Stage',key,img.length);
   for(let i=0;i<img.length;i+=3500)console.log('Ship-'+key+' '+img.slice(i,i+3500));
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
