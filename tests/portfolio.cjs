// Run against the portfolio served by a local static server on port 8000.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:8000/index.html#meet';
const box=async page=>page.locator('#tabs .dock-app').evaluateAll(items=>items.map(item=>{
 const b=item.getBoundingClientRect();
 return {w:Math.round(b.width),x:Math.round(b.x+b.width/2),y:Math.round(b.top),bottom:Math.round(b.bottom)}
}));
// Small contact sheet for today's visual check on a headless runner.
async function preview(page,id,width,clip){
 const b=await page.screenshot({type:'jpeg',quality:85,clip});
 const jpg=await page.evaluate(async({src,width})=>{
  const im=new Image();im.src=src;await im.decode();
  const cn=document.createElement('canvas');cn.width=width;cn.height=width*im.height/im.width;
  cn.getContext('2d').drawImage(im,0,0,cn.width,cn.height);
  return cn.toDataURL('image/jpeg',.73).split(',')[1]
 },{src:'data:image/jpeg;base64,'+b.toString('base64'),width});
 for(const line of jpg.match(/.{1,3072}/g))console.log('UI-'+id+' '+line)
}
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const errors=[];
 fs.mkdirSync('ui-preview',{recursive:true});
 try{
  for(const width of [320,390,1366]){
   const touch=width<800;
   const page=await browser.newPage({viewport:{width,height:820},hasTouch:touch,isMobile:touch,reducedMotion:'no-preference'});
   page.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message)});
   page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader Error'))errors.push(m.text().slice(0,300))});
   // Keep third-party illustrations, comments and street tiles outside the test.
   await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.hostname==='127.0.0.1'||u.protocol==='data:')return r.continue();
    if(u.hostname==='tile.openstreetmap.org')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"></svg>'});
    if(u.hostname==='api.github.com')return r.fulfill({json:[]});
    return r.abort()
   });
   page.setDefaultTimeout(9500);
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
   const returnScene='#meet:not(.atlasMode) #skillsScene:not([inert])';
   const verifyGlobe=async()=>{
    await page.waitForSelector('#meet.atlasMode');
    await page.waitForTimeout(950);
    await page.locator('#world').press('Enter');
    await page.waitForSelector('#city.loaded',{timeout:9000});
    const pin=await page.locator('#beacon').boundingBox(),globe=await page.locator('#globeFrame').boundingBox();
    assert.ok(Math.abs(pin.x+pin.width/2-globe.x-globe.width/2)<2 && Math.abs(pin.y+pin.height/2-globe.y-globe.height/2)<2,'pin must stay centered');
    assert.match(await page.locator('#mapLink').getAttribute('href'),/12\.9716.*77\.5946/);
    console.log(width,'Bengaluru center pinned');
   };
   if(touch){
    const cd=await page.context().newCDPSession(page);
    const finger=(type,points)=>cd.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points.map(([x,y],id)=>({x,y,id:id+1}))});
    const y=before[2].bottom-6;
    await finger('Start',[[before[2].x,y]]);
    await page.waitForTimeout(300);
    const lifted=await box(page);
    assert.ok(lifted[2].w>before[2].w+12);
    await withinViewport();
    await finger('Move',[[lifted[3].x,y]]);
    await page.waitForTimeout(300);
    const slid=await box(page);
    assert.ok(slid[3].w>slid[2].w);
    await withinViewport();
    await finger('End',[]);
    await page.waitForSelector('#about:not([hidden])');
    console.log(width,'Touch slide opened About');
    await page.waitForTimeout(850);
    await buttons.nth(2).tap();
    await page.waitForSelector('#meet:not([hidden])');
    await page.waitForTimeout(950);
    const planet=page.locator('#world');
    await page.evaluate(()=>{
     for(const type of ['pointerdown','pointermove','pointerup','click','pointercancel'])document.addEventListener(type,e=>{
      if(e.type!=='pointermove'||e.buttons)console.log('Planet input',e.type,e.target.id||e.target.className,e.clientX,e.clientY,document.getElementById('meet').className)
     },true);
    });
    page.on('console',m=>{if(m.text().startsWith('Planet input'))console.log(width,m.text())});
    console.log(width,'Planet',await planet.boundingBox());
    await planet.tap();
    await page.waitForTimeout(230);
    if(!await page.locator('#meet.atlasMode').count())await preview(page,'phone',width);
    await verifyGlobe();
    const g=await page.locator('#globeFrame').boundingBox(),cx=g.x+g.width*.5,cy=g.y+g.height*.5;
    await finger('Start',[[cx-85,cy],[cx+85,cy]]);
    await finger('Move',[[cx-25,cy],[cx+25,cy]]);
    await finger('End',[]);
    await page.waitForSelector(returnScene,{timeout:5000});
    console.log(width,'Pinch restored skills');
    await cd.detach();
   }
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
    await page.locator('#world').click();
    await page.waitForSelector('#meet.atlasMode');
    await page.waitForTimeout(900);
    await page.screenshot({path:'ui-preview/earth.png'});
    const globe=await page.locator('#globeFrame').boundingBox();
    await page.mouse.move(globe.x+globe.width/2,globe.y+globe.height/2);
    await page.mouse.wheel(0,110);
    await page.waitForSelector('#meet:not(.atlasMode) #skillsScene:not([inert])');
    await page.waitForTimeout(900);
    await page.locator('#openEarth').click();
    await verifyGlobe();
    await page.mouse.move(100,350);
    for(let i=0;i<4;i++){await page.mouse.wheel(0,120);await page.waitForTimeout(90)}
    await page.waitForSelector(returnScene,{timeout:5000});
    assert.equal(await page.locator('#city').isHidden(),true);
    console.log('Wheel from city restored skills');
    await buttons.nth(1).click();
    await page.waitForSelector('#work:not([hidden]) .tile');
    await page.waitForTimeout(950);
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
   if(!touch){
    for(const i of [3,4,2]){
     await buttons.nth(i).click();
     await page.waitForSelector(['#home','#work','#meet','#about','#contact'][i]+':not([hidden])',{timeout:5000});
     await page.waitForTimeout(820);
    }
    console.log('All five sections opened');
   }
   await page.close()
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
