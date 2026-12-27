// User-triggered launch, reveal the original Earth and orbits, then fly back.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const root=process.argv[2]||'http://127.0.0.1:8000/index.html';
const site=new URL(root);
async function check(browser,width,height,gpu){
 const touch=width<=900, route=[], errors=[];
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'no-preference'});
 p.setDefaultTimeout(22000);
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
  const ready=async(away)=>{
   await p.waitForFunction(away=>location.hash===(away?'#tech-universe':'#meet') &&
    !document.body.classList.contains('inFlight')&&!document.getElementById('tabs').inert &&
    document.getElementById(away?'passage':'constellation').hidden &&
    document.getElementById(away?'constellation':'passage').getClientRects().length,away);
   await p.waitForTimeout(400);
   assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('.pane:not([hidden])'),e=>e.id)),['meet']);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(!away){
    const size=await p.evaluate(()=>{
     const box=document.getElementById('orbiter'),r=box.getBoundingClientRect(),action=document.getElementById('ignite').getBoundingClientRect();
     return [Math.abs(r.x+r.width/2-innerWidth/2),new DOMMatrix(getComputedStyle(box).transform).b,document.body.scrollHeight-innerHeight,action.bottom-document.getElementById('tabs').getBoundingClientRect().top];
    });
    assert.ok(size[0]<3&&Math.abs(size[1])<.001&&size[2]<=1&&size[3]<0,'Upright, centered and no scroll: '+size);
   }
  };
  if(width===390){
   await p.goto(root+'#work');
   await p.waitForSelector('#arrival',{state:'hidden'});
   assert.equal(route.length,0);
  }
  await p.goto(root+'#meet');
  await p.waitForSelector('#arrival',{state:'hidden'});
  await ready(false);
  assert.equal(await p.locator('#launchCopy,#arrivalCopy,#skipFlight,#passage img').count(),0);
  assert.equal(await p.locator("#passage").getByText(/skip/i).count(),0);
  assert.equal(await p.locator('#constellation').isVisible(),false);
  if(!gpu)assert.ok(await p.locator('#ship3d').isHidden());
  if(width===844)await p.setViewportSize({width:390,height:844});
  if(width===1366)await p.locator('#ignite').press('Enter');
  else await tap(width===390?'#shipHit':'#ignite');
  await p.waitForSelector('body.inFlight');
  assert.ok(await p.evaluate(()=>document.getElementById('tabs').inert));
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('body.inFlight').count(),1);
  await ready(true);
  assert.equal(await p.locator('#planets .skill').count(),71);
  await p.waitForSelector('#world');
  await tap('#groups button:nth-child(2)');
  await tap('#returnFromSkills');
  await ready(false);
  await p.emulateMedia({reducedMotion:'reduce'});
  await tap('#ignite');
  await ready(true);
  assert.equal(await p.locator('#groups button:nth-child(2)').getAttribute('aria-pressed'),'true');
  await p.goBack();await ready(false);
  await p.goForward();await ready(true);
  await tap('#returnFromSkills');await ready(false);
  await p.goto(root+'#parallel');await p.waitForSelector('#constellation');
  assert.ok(route.every(u=>!(/horizon|studio|portrait/.test(u))));
  assert.deepEqual(errors,[]);
  console.log('Flight passed',width,gpu,route.map(u=>u.split('/').at(-1)).join(','));
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl']});
 try{for(const viewport of [[1366,820,true],[390,844,false],[320,690,false],[844,390,true]])await check(b,...viewport)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
