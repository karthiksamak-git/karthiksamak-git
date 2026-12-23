// Test the full crossing, both route directions, GPU and pose-sheet renderers,
// keyboard/skip, browser history, skill selection and reduced motion.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const root=process.argv[2]||'http://127.0.0.1:8000/index.html';
const site=new URL(root);
async function preview(p,label){
  if(!process.env.FLIGHT_PREVIEW||!/^arrival|^problem|^turned|^wide|^earth1366|^skills390/.test(label))return;
  const data=(await p.screenshot({type:'jpeg',quality:77})).toString('base64');
  for(let i=0;i<data.length;i+=3500)console.log('Preview-'+label+' '+data.slice(i,i+3500));
}

async function check(browser,width,height,gpu) {
 const touch=width<=800, route=[], errors=[];
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'no-preference'});
 p.setDefaultTimeout(13000);
 try{
  p.on('pageerror',e=>{errors.push(e.message);console.log('Flight page error',String(e.stack).slice(0,420))});
  p.on('console',m=>{if(m.type()==='warning'&&m.text().includes('unavailable'))console.log('Flight warning',m.text())});
  p.on('request',r=>{if(r.url().includes('/gravity/orbit/'))route.push(r.url())});
  p.on('response',r=>{if(r.url().includes('/gravity/orbit/')&&r.status()!==200)errors.push(r.status()+' '+r.url())});
  await p.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin===site.origin||u.protocol==='data:')return r.continue();
   if(u.hostname==='api.github.com')return r.fulfill({json:[]});
   return r.abort()
  });
  if(!gpu)await p.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)}
  });
  const tap=selector=>touch?p.locator(selector).tap():p.locator(selector).click();
  const ready=async away=>{
   await p.waitForFunction(away=>location.hash===(away?'#parallel':'#meet')&&!document.body.classList.contains('inFlight')&&
        document.getElementById(away?'arrivalCopy':'launchCopy').getClientRects().length&&!document.getElementById('tabs').inert,away);
   await p.waitForTimeout(430);
   assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('.pane:not([hidden])'),e=>e.id)),['meet']);
   console.log('Flight viewport',width,await p.evaluate(()=>[innerWidth,innerHeight,scrollY,document.body.scrollWidth,document.documentElement.scrollWidth]));
   assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth+1&&scrollY<3),true);
   const bounds=await p.locator(away?'#arrivalCopy':'#launchCopy').evaluate(el=>{
     const rects=[el.querySelector('h2 em'),el.querySelector('h2 b'),...el.querySelectorAll('button')].map(n=>n.getBoundingClientRect());
     return [Math.min(...rects.map(b=>b.left)),Math.max(...rects.map(b=>b.right)),Math.max(...rects.map(b=>b.bottom)),document.getElementById('tabs').getBoundingClientRect().top].map(Math.round)
   });
   console.log('Flight bounds',width,away,bounds);
   assert.ok(bounds[0]>=-1&&bounds[1]<=width+1&&bounds[2]<bounds[3],'Keep all actions visible above the dock');
  };
  if(width===390){
    await p.goto(root+'#work');
    await p.waitForSelector('#arrival',{state:'hidden'});
    assert.equal(route.length,0,'the rest of the site should skip the flight images');
    await tap('#tabs a[href="#meet"]');
    await p.waitForTimeout(1200)
  }else await p.goto(root+'#meet');
  await p.waitForSelector('#arrival',{state:'hidden'});
  await p.waitForSelector('#passage');
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('.vista img')).every(i=>i.naturalWidth>1000)&&
    (document.getElementById('ship3d').width>301||document.getElementById('shipFrames').width>301));
  await ready(false);
  await preview(p,'start'+width);
  if(gpu)await p.waitForFunction(()=>document.getElementById('ship3d').width>310);
  else assert.ok(await p.locator('#ship3d').isHidden());
  console.log('Flight departure',width,await p.evaluate(()=>[ship3d.width,shipFrames.width,starLane.width,starLane.height]));
  if(gpu){await tap('#sound');await p.waitForTimeout(250)}
  if(width===320)await tap('#shipHit');
  else await tap('#ignite');
  await p.waitForSelector('body.inFlight #skipTrip');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'skipTrip');
  if(width===320){
    await p.keyboard.press('Escape');
  }else{
    await p.waitForTimeout(1130);
    await preview(p,'engine'+width);
    await p.waitForTimeout(975);
    await preview(p,'jump'+width);
    if(!gpu)assert.equal(await p.evaluate(()=>shipFrames.width),360);
    await p.waitForTimeout(1100);
    await preview(p,'earth'+width);
  }
  await ready(true);
  await preview(p,'arrival'+width);
  if(gpu)assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'true');
  await tap('#arrivalCopy .skillsJump');
  await p.waitForTimeout(1120);
  await p.waitForFunction(()=>{
    const tracks=document.getElementById('tracks'),stage=document.getElementById('globeBox');
    const n=Math.round(stage.clientWidth*Math.min(devicePixelRatio,2));
    return n>0&&tracks.width===n&&tracks.height===n&&stage.getBoundingClientRect().top<innerHeight
  });
  assert.equal(await p.locator('#planets .skill').count(),71);
  await tap('#groups button:nth-child(2)');
  await preview(p,'skills'+width);
  await tap('#returnFromSkills');
  await p.waitForSelector('body.inFlight #skipTrip');
  if(gpu)await tap('#skipTrip');
  else if(width===390){await p.waitForTimeout(1360);await preview(p,'return'+width)}
  else await p.keyboard.press('Escape');
  await ready(false);
  assert.equal(await p.locator('#groups button:nth-child(2)').getAttribute('aria-pressed'),'true');
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForTimeout(200);
  await tap('#ignite');
  assert.ok(!await p.locator('body.inFlight').count());
  await ready(true);await p.goBack();await ready(false);await p.goForward();await ready(true);
  await tap('#arrivalCopy .returnTrip');await ready(false);
  await p.goto(root+'#parallel');
  await ready(true);
  await tap('#tabs a[href="#work"]');
  await p.waitForSelector('#work .tile');
  assert.equal(await p.locator('#work .tile').count(),14);
  await tap('#tabs a[href="#meet"]');await ready(false);
  assert.deepEqual(errors,[]);
  console.log('Flight passed',width,gpu,route.map(u=>u.split('/').at(-1)).join(','));
 }catch(e){
  console.log('Flight failed',width,e.message.slice(0,620),e.stack?.split('\n').filter(s=>s.includes('flight.cjs')).slice(-3));
  await preview(p,'problem'+width);throw e
 }finally{await p.close()}
}
async function checkRotation(browser){
 const p=await browser.newPage({viewport:{width:820,height:1180},reducedMotion:'reduce',isMobile:true,hasTouch:true});
 try{
  await p.route('**/*',r=>new URL(r.request().url()).origin===site.origin?r.continue():r.abort());
  await p.goto(root+'#parallel');
  await p.waitForSelector('#arrival',{state:'hidden'});
  await p.waitForFunction(()=>document.getElementById('farEarth').naturalWidth>1000);
  await p.waitForSelector('#arrivalCopy .returnTrip');
  for(const [width,height] of [[820,1180],[740,380],[844,390],[375,812]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(220);
   const bounds=await p.evaluate(()=>{
     const r=document.getElementById('arrivalCopy').getBoundingClientRect();
     return [r.top,r.bottom,document.getElementById('tabs').getBoundingClientRect().top]
   });
   console.log('Flight rotated',width,bounds);
   await preview(p,(width===820?'wide':'turned')+width);
   assert.ok(bounds[0]>0&&bounds[1]<bounds[2], 'actions available after rotation')
  }
  await p.locator('#arrivalCopy .returnTrip').tap();
  await p.waitForFunction(()=>location.hash==='#meet'&&!document.getElementById('launchCopy').hidden);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.waitForTimeout(200);
  await p.locator('#ignite').tap();
  await p.waitForSelector('body.inFlight #skipTrip');
  await p.evaluate(()=>{location.hash='about'});
  await p.waitForSelector('#about:not([hidden])');
  await p.waitForTimeout(1150);
  assert.ok(await p.evaluate(()=>!document.body.classList.contains('inFlight')&&!document.getElementById('tabs').inert));
  console.log('Flight deep link, interruption and rotation passed')
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl']});
 try{
  let ok=true;
  for(const args of [[1366,820,true],[390,844,false],[320,690,false]]){
   try{await check(browser,...args)}catch{ok=false}
  }
  await checkRotation(browser);
  if(!ok)process.exitCode=1;
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
