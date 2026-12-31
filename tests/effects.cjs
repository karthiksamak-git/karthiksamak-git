// Exercise the actual registered WebGL and Canvas 2D passes, never send feedback.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=process.argv[2]||'http://127.0.0.1:8000/index.html';
const site=new URL(root);
async function check(browser,width,height,scale){
 const touch=width<800,errors=[],requested=[],posts=[];
 let saved=null;
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:scale});
 page.setDefaultTimeout(30000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|react|exception/i.test(m.text()))errors.push(m.text().slice(0,180))});
 await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.pathname.includes('/threeui/'))requested.push(u.pathname);
   if(u.origin===site.origin||u.protocol==='data:')return r.continue();
   if(u.hostname==='api-v2.appdeploy.ai' && u.pathname.endsWith('/api/board')){
     const body=JSON.parse(r.request().postData());
     const reply=(json,status=200)=>r.fulfill({headers:{'Access-Control-Allow-Origin':site.origin},status,json});
     if(body.action==='list')return reply({messages:saved?[saved]:[],before:null,counts:[0,0,0,saved?1:0,0]});
     if(body.action==='withdraw'){
       if(!saved||body.number!==saved.number||body.requestId!==posts[1].requestId)return reply({},403);
       saved=null;return reply({removed:body.number});
     }
     if(body.action!=='publish'||body.visibility!=='public')return reply({},422);
     posts.push(body);
     if(posts.length===1)return reply({},503);
     saved={number:1,message:body.message,stars:body.stars,sentAt:new Date().toISOString()};
     return reply({received:true,number:saved.number,sentAt:saved.sentAt});
   }
   if(u.host==='api.github.com')return r.fulfill({json:[]});
   return r.abort();
 });
 await page.addInitScript(()=>{
   window.visibleLines=new Set();
   const original=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(str,...args){
     if(!this.canvas.isConnected)visibleLines.add(String(str));
     return original.call(this,str,...args);
   };
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t}}});
 });
 try{
   await page.goto(root+'#home');
   await page.waitForSelector('#arrival',{state:'hidden'});
   await page.waitForSelector('#cloudLayer[data-on] iframe');
   await page.waitForSelector('#planet.active');
   const pixels=await page.locator('#planet').evaluate(e=>[e.width,e.height,e.clientWidth,e.clientHeight]);
   assert(pixels[0]>=pixels[2] && pixels[1]>=pixels[3],'Undersized canvas '+pixels);
   const cloud=()=>page.frameLocator('#cloudLayer iframe').locator('canvas[data-threeui-role="background"]');
   await cloud().waitFor();
   const start=await cloud().evaluate(c=>[c.width,c.height,c.toDataURL().length]);
   assert.ok(start[0]>=width-1 && start[2]>4000,'Cloud buffer '+start);
   assert.ok(!requested.some(u=>/BoothDisplay|BellField|StreamConvergence|NeuformBatch/.test(u)));
   await page.mouse.move(105,163);
   await cloud().evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))));
   assert.ok(await cloud().evaluate(c=>{
     const gl=c.getContext('webgl'),program=gl.getParameter(gl.CURRENT_PROGRAM);
     return gl.getUniform(program,gl.getUniformLocation(program,'u_mouse'))[0]!==.5;
   }));
   await page.setViewportSize({width:width-22,height:height-50});
   await cloud().evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))));
   assert.ok((await cloud().evaluate(c=>c.width))<start[0]);
   if(!touch){
    const lost=await cloud().evaluate(c=>{const e=c.getContext('webgl').getExtension('WEBGL_lose_context'); if(e)e.loseContext();return !!e});
    if(lost){await page.waitForSelector('#cloudLayer:not([data-on])');await page.waitForSelector('#cloudLayer[data-on] iframe')}
   }
   await page.goto(root+'#booth');
   await page.waitForSelector('#boothScreen[data-on] canvas');
   await page.waitForSelector('#cloudLayer iframe',{state:'detached'});
   await page.waitForFunction(()=>document.querySelectorAll('#crowd img').length>0);
   assert.ok(await page.locator('#guestbook').isVisible());
   const dimensions=await page.locator('#boothScreen canvas').evaluate(c=>[c.width,c.clientWidth,innerWidth,document.documentElement.scrollWidth]);
   assert.ok(dimensions[0]>=dimensions[1]-1 && dimensions[0]<=1920&&dimensions[3]<=dimensions[2]+1,'CRT size '+dimensions);
   const input=page.locator('#boothScreen #feedbackNote');
   await page.locator('#wallRows .emptyWall').waitFor();
   await input.fill('   ');
   await page.locator('#logbook button[type=submit]').click();
   assert.equal(await input.evaluate(e=>e.validity.valid),false);
   await page.getByRole('radio',{name:'4 stars'}).check();
   await input.fill('Great launch & orbit!');
   await page.waitForFunction(()=>visibleLines.has('Great launch & orbit!')&&visibleLines.has('4 / 5 stars'));
   assert.equal(await page.evaluate(()=>[...visibleLines].some(x=>/hacking|mainframe|matrix grid/i.test(x))),false);
   await page.locator('#copyDraft').click();
   assert.equal(await page.evaluate(()=>window.copied),'Trip rating: 4/5\n\nGreat launch & orbit!');
   if(!touch){
    const lost=await page.locator('#boothScreen canvas').evaluate(c=>{const e=c.getContext('webgl').getExtension('WEBGL_lose_context'); if(e)e.loseContext();return !!e});
    if(lost){await page.waitForSelector('#boothScreen:not([data-on])');await page.waitForSelector('#boothScreen[data-on] canvas')}
   }
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForSelector('#boothScreen canvas',{state:'detached'});
   assert.ok(await page.locator('#paper').isVisible());
   assert.equal(await input.inputValue(),'Great launch & orbit!');
   await page.locator('#sendNote').click();
   await page.locator('#delivery[data-state="error"]').waitFor();
   assert.equal(await input.inputValue(),'Great launch & orbit!');
   assert.equal(posts.length,1);
   assert.equal(posts[0].stars,4);
   assert.equal(posts[0].message,'Great launch & orbit!');
   assert.match(posts[0].requestId,/^[a-f0-9]{64}$/);
   await input.press('Enter');
   await page.locator('#delivery[data-state="ok"]').waitFor();
   assert.equal(posts.length,2);
   assert.deepEqual(posts[0],posts[1]);
   assert.equal(await input.inputValue(),'');
   assert.equal(await page.locator('input[name=stars]:checked').count(),0);
   assert.equal(new URL(page.url()).hash,'#booth');
   await page.locator('#wallRows .removePost').waitFor();
   assert.equal(await page.locator('#wallRows article p').innerText(),posts[0].message);
   await page.locator('#undoPost').click();
   await page.locator('#wallRows .emptyWall').waitFor();
   assert.equal(saved,null);
   assert.equal(await input.inputValue(),posts[0].message);
   await page.goto(root+'#home');
   await page.waitForSelector('#home:not([hidden])');
   assert.equal(await page.locator('#cloudLayer iframe').count(),0);
   assert.deepEqual(errors,[]);
   console.log('Effects passed',width,'cloud',start[0],start[1],'CRT',dimensions[0]);
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl']});
 try{await check(browser,1080,780,1);await check(browser,390,844,2)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
