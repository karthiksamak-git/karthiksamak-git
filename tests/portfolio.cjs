// Run against the portfolio served by a local static server on port 8000.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:8000/index.html#meet';
const box=async page=>page.locator('#tabs .dock-app').evaluateAll(items=>items.map(item=>{
 const b=item.getBoundingClientRect();
 return {w:Math.round(b.width),x:Math.round(b.x+b.width/2),y:Math.round(b.top),bottom:Math.round(b.bottom)}
}));
// Keep all sound tests in the isolated test page. Only the real browser
// audio graph and generated response files are measured. Never use a real mic.
function observeAudio(){
 const Real=window.AudioContext;
 window.mix={contexts:[],pans:0,flights:0};
 window.AudioContext=class extends Real{
  constructor(...args){super(...args);mix.contexts.push(this)}
  createStereoPanner(){mix.pans++;return super.createStereoPanner()}
  createBufferSource(){mix.flights++;return super.createBufferSource()}
 }
}
async function checkInstruments(page){
 const levels=await page.evaluate(async()=>{
  const rate=32000;
  async function render(schedule){
   const ctx=new OfflineAudioContext(2,rate,rate);
   schedule(portfolioInstruments(ctx));
   const out=await ctx.startRendering();
   return [0,1].map(channel=>{
    const data=out.getChannelData(channel);
    let power=0,peak=0,tail=0;
    for(let i=0;i<data.length;i++){
     power+=data[i]**2;
     peak=Math.max(peak,Math.abs(data[i]));
     if(i>rate*.96)tail=Math.max(tail,Math.abs(data[i]))
    }
    return {rms:Math.sqrt(power/data.length),peak,tail}
   })
  }
  const notes=[];
  for(let i=0;i<5;i++)notes.push(await render(v=>v.hover(i)));
  const sweep=await render(v=>v.travel(1,1,.87));
  return {notes,sweep}
 });
 const {notes,sweep}=levels;
 for(const pair of [...notes,sweep]){
  for(const {rms,peak,tail} of pair){
   assert.ok(rms>.001 && peak<.65 && tail<.0005,'audible, unclipped, finite effect with quiet tail')
  }
 }
 assert.ok(notes[0][0].rms>notes[0][1].rms && notes[4][0].rms<notes[4][1].rms,'dock pan follows the icons');
 console.log('Audio peaks',notes.map(n=>Math.max(...n.map(x=>x.peak)).toFixed(3)).join(', '),'sweep',sweep.map(x=>x.peak.toFixed(3)).join(', '))
}
async function checkBars(page, sound, touch) {
 const paths=sound.locator('path');
 assert.deepEqual(await paths.evaluateAll(ps=>ps.map(p=>p.getAttribute('d'))),["M2 10v3","M6 6v11","M10 3v18","M14 8v7","M18 5v13","M22 10v3"]);
 if (touch) return;
 await sound.hover();
 const timing=await paths.evaluateAll(ps=>ps.map(p=>{
  const css=getComputedStyle(p);
  return [css.animationName,css.animationDuration,parseFloat(css.animationDelay),css.transformBox];
 }));
 for(const [i, [name,duration,delay,box]] of timing.entries()){
  assert.equal(name,'audio-height, audio-light');
  assert.ok(duration.startsWith('0.9s'));
  assert.ok(Math.abs(delay-i*.2)<.001);
  assert.equal(box,'fill-box');
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await paths.first().evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.mouse.move(15,170);
 assert.equal(await paths.first().evaluate(el=>getComputedStyle(el).animationName),'none');
 console.log('Sound six-bar hover timing, reset and reduced motion passed');
}
async function checkRobot(page) {
 const bot=page.locator('#bot');
 assert.equal(await page.locator('#voice, a[href*="karthik-voice-bot.vercel.app"]').count(),0);
 assert.ok(!(await page.content()).includes('Ask my voice bot'));
 assert.equal(await bot.getAttribute('aria-pressed'),'false');
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/gravity/voice/')).length),0);
 const lines=JSON.parse(fs.readFileSync('gravity/robot-replies.json','utf8'));
 const count=await page.evaluate(async texts=>{
  const decoder=new OfflineAudioContext(1,1,24000);
  let n=0;
  for(const [group,entries] of Object.entries(texts)){
   const pack=await (await fetch('./gravity/voice/'+group+'.json')).json();
   for(const id of Object.keys(entries)){
    const bytes=Uint8Array.from(atob(pack[id]),c=>c.charCodeAt(0));
    const buffer=await decoder.decodeAudioData(bytes.buffer);
    const wave=buffer.getChannelData(0);
    if(buffer.duration<.35||buffer.duration>10||!wave.some(x=>x>.12)) throw Error('Bad reply '+group+'.'+id);
    n++;
   }
  }
  return n;
 },lines);
 assert.equal(count,Object.values(lines).reduce((n,set)=>n+Object.keys(set).length,0));
 console.log('Robot decoded',count,'non-silent MP3 replies');
 const questions=[
  ['hi','start.hello'],['high','start.hello'],['can you hear me','start.hear'],['What are his hobbies?','profile.hobbies'],['What certificates does he have?','profile.certs'],
  ['Where did he study?','profile.study'],['What programming languages does he know?','profile.skills'],
  ['What languages does he speak?','profile.languages'],['What internships has he done?','profile.intern'],
  ['His phone number?','start.private'],['What is the weather?','start.weather'],
  ['Explain your projects','profile.projects'],['What is your degree?','details.degree'],['What is machine learning?','explain.ml'],
  ['How many skills are in this galaxy?','details.galaxy'],['Tell me a joke','start.joke'],['Which college did you study at?','profile.study'],
  ['Tell me about Paris',''],['What is Java?','explain.java'],['Play a song',''],['Help me write code',''],
  ["Karthik Samak","profile.bio"],
  ["Who is Karthik Samak?","profile.bio"],
  ["Can you tell me about Karthik Samak?","profile.bio"],
  ["Who is car tick some ack","profile.bio"],
  ["Tell me something about N S Kartik Samak","profile.bio"],
  ["What do you know about Karthik Samak?","profile.bio"],
  ["Karthik Samak's projects","profile.projects"],
  ["What do you know about Karthik Samak's hobbies?","profile.hobbies"],
  ["Tell me about yourself","start.who"],
  ["Who are you?","start.who"],
  ["Are you Karthik Samak?","start.who"],
  ["Whose assistant are you?","start.who"],
  ["Who created this portfolio?","profile.name"],
  ["What are Karthik Samak's skills?","profile.skills"],
  ["How was this website made?","details.boundary"],
  ["Which technologies power your portfolio?","details.boundary"],
  ["Tell me about the backend of this site","details.boundary"],
  ["Show me the source code for this page","details.boundary"],
  ["Did he use Three.js to build this website?","details.boundary"],
  ["Where is this portfolio hosted?","details.boundary"],
  ["What model do you use?","details.boundary"],
  ["How did he build EventHub?","tools.event"],
  ["Who is carsick Samak?","profile.bio"],
  ["What does Karthik Samak do?","profile.bio"],
  ["Can you tell me who Karthik Samak is?","profile.bio"],
  ["What do you do?","details.what"],
  ["Who is the owner of this portfolio?","profile.name"],
  ["Hi Karthik","start.hello"],
  ["Why am I getting carsick?",""],
  ["How did Karthik Samak build this?","details.boundary"],
  ["Which technologies does Karthik know?","profile.skills"],
  ['Goodbye','start.bye']
 ];
 const projects=await page.evaluate(()=>JSON.parse(document.getElementById('portfolio-content').textContent).content.projects);
 Object.keys(lines.builds).forEach((id,n)=>{
  questions.push(['Tell me about '+projects[n].title,'builds.'+id],['What did he build it with?','tools.'+id]);
 });
 assert.deepEqual(await page.evaluate(qs=>{
  const m={};
  return qs.map(([q])=>robotAnswer(q,m));
 },questions),questions.map(([,key])=>key));
 assert.equal(await page.evaluate(()=>needsDetail('Which of his projects use machine learning?', 'profile.projects')),true);
 assert.equal(await page.evaluate(()=>needsDetail('What are his hobbies?', 'profile.hobbies')),false);
 assert.equal(await page.evaluate(()=>computedAnswer("what is six times four")),'The answer is 24.');
 assert.equal(await page.evaluate(()=>computedAnswer("eight divided by zero")),'Division by zero is undefined.');
 assert.ok(!await page.evaluate(()=>bindRobot.toString().includes('Try “')));
 console.log('Robot answers for all projects, follow-ups and profile passed');
 // Denied or revoked permission must never start the engine or speak.
 await page.evaluate(()=>{
  window.deniedCalls=0;
  navigator.mediaDevices.getUserMedia=async()=>{
   deniedCalls++;
   throw new DOMException('Synthetic denial','NotAllowedError')
  };
 });
 const before=await page.evaluate(()=>mix.flights);
 await bot.focus();await page.keyboard.press('Enter');
 await page.waitForFunction(()=>window.deniedCalls===1&&document.getElementById('bot').getAttribute('aria-pressed')==='false');
 assert.equal(await page.locator('#voiceCue').isVisible(),false);
 assert.ok(!/microphone|Grok|downloading/i.test(await page.locator('#toast').textContent()));
 assert.equal(await page.locator('#voiceState').textContent(),'Listening');
 assert.deepEqual(await page.evaluate(()=>[deniedCalls,mix.flights]),[1,before]);
 assert.equal(await bot.getAttribute('aria-pressed'),'false');
 await page.evaluate(()=>{
  navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>window.late=resolve);
 });
 await bot.click();
 assert.equal(await bot.getAttribute('aria-pressed'),'true');
 await bot.click();
 await page.evaluate(()=>{late({getTracks:()=>[{stop(){window.stopped=true}}]})});
 await page.waitForFunction(()=>window.stopped);
 assert.equal(await bot.getAttribute('aria-pressed'),'false');
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/gravity/listen/')).length),0);
 console.log('Robot denial, no permission retry and cancellation during permission prompt passed');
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
   // Keep third-party illustrations and comments outside the test.
   await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.hostname==='127.0.0.1'||u.protocol==='data:')return r.continue();
    if(u.hostname==='api.github.com')return r.fulfill({json:[]});
    return r.abort()
   });
   page.setDefaultTimeout(9500);
   await page.addInitScript(observeAudio);
   await page.goto(base);
   await page.waitForSelector('#arrival',{state:'hidden'});
   await page.waitForSelector('#meet:not([hidden])');
   assert.equal(await page.locator('#home .orbit-links,#home a[href="#guestbook"],#home a[href="#meet"]').count(),0);
   assert.equal(await page.locator('#tabs a[href="#meet"],#contact #guestbook').count(),2);
   assert.equal(await page.locator('a[href*="credits.html"]').count(),0);
   assert.equal(await page.locator('#contact footer a').count(),0);
   assert.equal((await page.locator('#footerText').textContent()).trim(),'© Karthik Samak');
   assert.equal(fs.existsSync('gravity/credits.html'),false);
   assert.match(fs.readFileSync('gravity/NOTICES.txt','utf8'),/Permission is hereby granted/);
   const sound=page.locator('#sound');
   assert.equal(await page.locator('#bar button').count(),1);
   assert.equal(await page.locator('#motion,#soundlabel').count(),0);
   assert.equal((await sound.textContent()).trim(),'');
   assert.equal(await sound.getAttribute('aria-pressed'),'false');
   assert.equal(await page.evaluate(()=>mix.contexts.length),0);
   await checkBars(page,sound,touch);
   if(!touch)await checkInstruments(page);
   const buttons=page.locator('#tabs a');
   assert.equal(await buttons.count(),5);
   assert.equal(await page.locator('#planets .skill').count(),71);
   assert.equal(await page.locator('#focusCity').count(),0);
   // See reference/dock-hover.jpg for the five-icon magnification profile.
   const before=await box(page);
   console.log(width,'resting dock',JSON.stringify(before));
   const withinViewport=async()=>assert.ok(await page.locator('#tabs').evaluate(x=>{const b=x.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1}));
   await withinViewport();
   await page.screenshot({path:'ui-preview/meet-'+width+'.png'});
   const toggleAudio=()=>touch?sound.tap():sound.click();
   await toggleAudio();
   await page.waitForFunction(()=>mix.contexts[0]?.state==='running');
   assert.equal(await sound.getAttribute('aria-pressed'),'true');
   const returnScene='#meet:not(.atlasMode) #skillsScene:not([inert])';
   const verifyGlobe=async()=>{
    await page.waitForSelector('#meet.atlasMode');
    await page.waitForTimeout(950);
    await page.locator('#world').press('Enter');
    await page.waitForSelector('#city.loaded',{timeout:9000});
    assert.equal(await page.locator('#attribution,#city img').count(),0);
    assert.ok(await page.locator('#city canvas').evaluate(c=>c.width>=c.clientWidth-1&&c.getAttribute('aria-label').includes('Bengaluru')));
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
    await page.locator('#ignite').click();
    await page.waitForSelector('#passage',{state:'hidden',timeout:14000});
    await page.waitForTimeout(900);
    await page.locator('#world').tap();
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
     const initial=await page.evaluate(()=>mix.pans);
     await page.mouse.move(before[i].x,before[i].bottom-10);
     await page.waitForTimeout(450);
     await page.mouse.move(before[i].x+2,before[i].bottom-10);
     await page.waitForTimeout(85);
     assert.equal(await page.evaluate(()=>mix.pans),initial+1,'one chime per highlighted icon');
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
    await page.locator('#ignite').click();
    await page.waitForSelector('#passage',{state:'hidden',timeout:14000});
    await page.waitForTimeout(900);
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
   const flights=await page.evaluate(()=>mix.flights);
   assert.equal(flights,touch?3:2,'one rocket and one sweep per change of section');
   await toggleAudio();
   await page.waitForFunction(()=>mix.contexts[0].state==='closed');
   assert.equal(await sound.getAttribute('aria-pressed'),'false');
   if(touch)await buttons.first().tap();else await buttons.first().click();
   await page.waitForSelector('#home:not([hidden])');
   await page.waitForTimeout(1200);
   assert.deepEqual(await page.evaluate(()=>[mix.flights,mix.contexts.length]),[flights,1],'muted navigation stays silent');
   console.log(width,'Sound toggle and tab effects passed');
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
   await page.evaluate(()=>{
    const role=document.getElementById('role'),belt=document.getElementById('universe');
    window.roleEvents=[];
    belt.addEventListener('rolelaunch',event=>roleEvents.push(event.defaultPrevented?'launched':'no-gpu'));
    role.addEventListener('asteroid',()=>roleEvents.push('impact'));
    new MutationObserver(()=>{
     if(role.classList.contains('burst')&&!roleEvents.includes('burst'))roleEvents.push('burst')
    }).observe(role,{attributes:true,attributeFilter:['class']});
   });
   if(touch)await role.tap();else await role.click();
   await page.waitForFunction(was=>document.getElementById('role').textContent!==was,first,{timeout:8500});
   const events=await page.evaluate(()=>window.roleEvents);
   assert.deepEqual(events,events[0]==='no-gpu'?['no-gpu','burst']:['launched','impact','burst']);
   assert.equal(await page.locator('#name.burst,#name .burst').count(),0);
   console.log('Role transition',width,events);
   if(!touch){
    for(const i of [3,4,2]){
     await buttons.nth(i).click();
     await page.waitForSelector(['#home','#work','#meet','#about','#contact'][i]+':not([hidden])',{timeout:5000});
     await page.waitForTimeout(820);
     if(i===3)await checkRobot(page);
     if(i===4){
      assert.ok(await page.evaluate(()=>!document.getElementById('bot').dataset.voice));
      console.log('Robot navigation shutdown passed');
     }
    }
    console.log('All five sections opened');
   }
   await page.close()
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
