// Run against the portfolio served by a local static server on port 8000.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:8000/index.html#meet';
const box=async page=>page.locator('#tabs .dock-app').evaluateAll(items=>items.map(item=>{
 const b=item.getBoundingClientRect();
 return {w:Math.round(b.width),x:Math.round(b.x+b.width/2),y:Math.round(b.top),bottom:Math.round(b.bottom)}
}));
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const errors=[];
 fs.mkdirSync('ui-preview',{recursive:true});
 try{
  for(const width of [1366,390,320]){
   const touch=width<800;
   const page=await browser.newPage({viewport:{width,height:820},hasTouch:touch,isMobile:touch,reducedMotion:'no-preference'});
   page.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message)});
   page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader Error'))errors.push(m.text().slice(0,300))});
   // Keep third-party illustrations, comments and street tiles outside the test.
   await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.hostname==='127.0.0.1'||u.protocol==='data:')return r.continue();
    if(u.hostname==='api.github.com')return r.fulfill({json:[]});
    return r.abort()
   });
   await page.goto(base);
   await page.waitForSelector('#arrival',{state:'hidden'});
   await page.waitForSelector('#meet:not([hidden])');
   const buttons=page.locator('#tabs a');
   assert.equal(await buttons.count(),5);
   assert.equal(await page.locator('#planets .skill').count(),71);
   assert.equal(await page.locator('#focusCity').count(),0);
   const before=await box(page);
   console.log(width,'resting dock',JSON.stringify(before));
   const withinViewport=async()=>assert.ok(await page.locator('#tabs').evaluate(x=>{const b=x.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1}));
   await withinViewport();
   await page.screenshot({path:'ui-preview/meet-'+width+'.png'});
   if(!touch){
    for(const i of [2,0,1,3,4]){
     await page.mouse.move(10,180);
     await page.waitForTimeout(400);
     await page.mouse.move(before[i].x,before[i].bottom-10);
     await page.waitForTimeout(450);
     const after=await box(page);
     console.log('Hover',i,JSON.stringify(after));
     await withinViewport();
     assert.ok(after[i].w>=before[i].w*1.85,'focused icon must almost double');
     assert.ok(after[i].y<before[i].y-50,'icon must lift');
     const neighbor=i===0?1:i-1;
     assert.ok(after[neighbor].w>before[neighbor].w+8&&after[neighbor].w<after[i].w,'neighbor magnification');
     for(let j=1;j<5;j++)assert.ok(after[j].x-after[j-1].x>(after[j].w+after[j-1].w)/2,'icons must not overlap');
     if(i===2)await page.screenshot({path:'ui-preview/hover.png'});
    }
    await page.mouse.move(10,180);await page.waitForTimeout(460);
    assert.deepEqual(await box(page),before,'dock should return to rest');
    await page.locator('#openEarth').click();
    await page.waitForSelector('#meet.atlasMode');
    await page.waitForTimeout(900);
    await page.screenshot({path:'ui-preview/earth.png'});
    const globe=await page.locator('#globeFrame').boundingBox();
    await page.mouse.move(globe.x+globe.width/2,globe.y+globe.height/2);
    await page.mouse.wheel(0,110);
    await page.waitForSelector('#meet:not(.atlasMode) #skillsScene:not([inert])');
    await buttons.nth(1).click();
    await page.waitForSelector('#work:not([hidden]) .tile');
    assert.equal(await page.locator('#work .tile').count(),14)
   }
   if(touch)await buttons.first().tap();else await buttons.first().click();
   await page.waitForSelector('#home:not([hidden])');
   await page.waitForTimeout(1200);
   assert.equal(await page.locator('#name [data-shatter]').count(),0);
   assert.equal(await page.locator('#role[data-shatter]').count(),1);
   const role=page.locator('#role'),first=await role.textContent();
   const metrics=await role.evaluate(r=>{
    const test=r.cloneNode(true);test.removeAttribute('id');test.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;text-transform:uppercase;letter-spacing:inherit';test.textContent='Generative AI Developer';
    r.parentNode.append(test);const right=test.getBoundingClientRect().right;test.remove();
    return {font:getComputedStyle(r).fontSize,right:Math.round(right)}
   });
   console.log('Role',width,metrics);
   assert.ok(metrics.right<=width,'role must fit the phone');
   await page.screenshot({path:'ui-preview/home-'+width+'.png'});
   if(touch)await role.tap();else await role.click();
   await page.waitForFunction(was=>document.getElementById('role').textContent!==was,first,{timeout:4500});
   await page.close()
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
