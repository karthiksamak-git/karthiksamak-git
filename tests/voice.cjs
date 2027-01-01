// Chrome's input device supplies a synthetic spoken WAV, never a physical mic.
// Exercise getUserMedia, the worklet, worker, local English model and audio output.
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const replies = require('../gravity/robot-replies.json');
const live = process.argv[3] === '--live';
const base = live ? 'https://karthiksamak-git.github.io/karthiksamak-git/index.html?v='+Date.now()+'#about' : 'http://127.0.0.1:8000/index.html#about';

async function run() {
 const browser = await chromium.launch({channel:'chrome',headless:true,args:[
  '--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
  '--use-file-for-fake-audio-capture='+process.argv[2]+'%noloop'
 ]});
 try {
  const page = await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  page.on('pageerror',e=>{console.log('Robot error',e.message);errors.push(e.message)});
  page.on('console',m=>{ if (/^(Robot|ASR) /.test(m.text())||m.type()==='error'&&!m.text().includes('ERR_FAILED')) console.log(m.text().slice(0,240)) });
  page.on('requestfailed',r=>{if(r.url().includes('gravity/'))console.log('ASR failed request',r.url())});
  page.on('response',response=>{
   const url=new URL(response.url());
   if (/\/gravity\/(robot|mic\.|listen\/|voice\/)/.test(url.pathname)) console.log('Live asset',response.status(),url.pathname,response.headers()['content-type']||'',response.headers()['content-encoding']||'');
  });
  let unrecognizedRequests=0;
  await page.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.pathname.endsWith('/api/voice'))unrecognizedRequests++;
   if(url.origin===new URL(base).origin || url.protocol==='data:' || url.protocol==='blob:')return r.continue();
   if(url.hostname==='api.github.com')return r.fulfill({json:[]});
   return r.abort();
  });
  await page.addInitScript(()=>{
   // Playwright runs this in child frames too. Only the portfolio document
   // owns the microphone. A sandboxed visual has no mediaDevices API.
   if (window.top !== window.self) return;
   window.testTracks=[];
   window.spoken=[];
   window.chimes=[];
   window.audible=[];
   const original=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(dest,...args){
    const connected=original.call(this,dest,...args);
    if(this instanceof GainNode && dest===this.context.destination){
     const analyser=this.context.createAnalyser();
     original.call(this,analyser);
     const values=new Float32Array(analyser.fftSize);
     const read=setInterval(()=>{
      if(this.context.state==='closed')return clearInterval(read);
      analyser.getFloatTimeDomainData(values);
      if(document.getElementById('bot')?.dataset.voice==='speaking'&&values.some(v=>Math.abs(v)>.035)){
       audible.push(document.getElementById('botStatus').textContent);
       clearInterval(read);
      }
     },30);
     setTimeout(()=>clearInterval(read),11000);
    }
    return connected;
   };
   const capture=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
   navigator.mediaDevices.getUserMedia=async options=>{
    const stream=await capture(options);
    testTracks.push(...stream.getTracks());
    return stream;
   };
   const osc=AudioContext.prototype.createOscillator;
   AudioContext.prototype.createOscillator=function(){
    const o=osc.call(this),ramp=o.frequency.exponentialRampToValueAtTime.bind(o.frequency);
    o.frequency.exponentialRampToValueAtTime=(hz,t)=>{chimes.push(hz);return ramp(hz,t)};
    return o;
   };
  });
  console.log('Live target',new URL(base).origin);
  await page.goto(base);
  if(live)console.log('Live version',await page.locator('script[src*="robot.js"]').getAttribute('src'));
  await page.waitForSelector('#arrival',{state:'hidden'});
  assert.equal(await page.evaluate(()=>typeof navigator.mediaDevices?.getUserMedia),'function');
  const button = page.locator('#bot');
  await button.waitFor();
  assert.deepEqual(await page.evaluate(()=>[testTracks.length,chimes.length,!!window.Vosk]),[0,0,false]);
  await page.evaluate(()=>{
   const bot=document.getElementById('bot'), status=document.getElementById('botStatus');
   const toast=document.getElementById('toast');
   const start=performance.now();
   const log=msg=>console.log('Robot '+((performance.now()-start)/1000).toFixed(1)+'s '+msg);
   const answer=window.robotAnswer;
   window.robotAnswer=(q,m)=>{const result=answer(q,m);console.log('ASR fixture',q,'->',result);return result};
   new MutationObserver(()=>{
    if(bot.dataset.voice==='speaking') spoken.push(status.textContent);
    log(String(bot.dataset.voice)+' '+status.textContent)
   }).observe(bot,{attributes:true,attributeFilter:['data-voice']});
   new MutationObserver(()=>{if(toast.textContent)log('error '+toast.textContent)}).observe(toast,{childList:true});
  });
  const clipped=await page.evaluate(()=>{
    const syllable=(text,duration,voiced=4600)=>clippedGreeting({text,result:[{start:.1,end:.1+duration}]},voiced);
    return [syllable('i',.27),syllable('I want a car',.3),syllable('i',1.2),syllable('i',.24,24000),
      clippedGreeting({partial:'i'},4200),syllable('why',.3),syllable('weather',.3)];
  });
  assert.deepEqual(clipped,[true,false,false,false,false,false,false]);
  console.log('Robot clipped greeting and exclusions passed');
  const t0=Date.now();
  const cue=page.locator('#voiceCue');
  assert.equal(await cue.isVisible(),false);
  await button.click();
  const listening=()=>page.waitForFunction(()=>document.getElementById('bot').dataset.voice==='listening',null,{timeout:35000});
  await listening();
  assert.equal(await page.evaluate(()=>testTracks[0].readyState),'live');
  assert.deepEqual(await page.evaluate(()=>chimes),[523.25,1046.5,783.99,1567.98]);
  assert.equal(await cue.isVisible(),true);
  console.log('Robot ready after',Date.now()-t0,'ms');
  await page.waitForTimeout(Math.max(0,39500-(Date.now()-t0)));
  assert.equal(await button.getAttribute('aria-pressed'),'true','silence must not time out');
  assert.equal(await page.evaluate(()=>testTracks[0].readyState),'live');
  assert.deepEqual(await page.evaluate(()=>spoken),[replies.start.hello,replies.start.hello,replies.start.weather,replies.profile.hobbies]);
  assert.equal(await button.getAttribute('data-voice'),'listening');
  console.log('Robot stayed active through silence, tone, clicks and background noise');
  await page.waitForTimeout(37000);
  const said=await page.evaluate(()=>spoken);
  const played=await page.evaluate(()=>audible);
  console.log('Robot audible greetings',played.filter(x=>x===replies.start.hello).length);
  console.log('Robot answers',JSON.stringify(said));
  await button.click();
  assert.equal(await button.getAttribute('aria-pressed'),'false');
  assert.equal(await cue.isVisible(),false);
  assert.deepEqual(await page.evaluate(()=>[testTracks[0].readyState,...chimes.slice(-4)]),['ended',659.25,1318.5,392,784]);
  await button.click();
  await listening();
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>testTracks[1].readyState),'ended');
  await button.click();
  await listening();
  await page.locator('#tabs a[href="#contact"]').click();
  await page.waitForSelector('#contact:not([hidden])');
  assert.deepEqual(await page.evaluate(()=>testTracks.map(t=>t.readyState)),['ended','ended','ended']);
  console.log('Robot distinct start/stop chimes, click, Escape, navigation and track cleanup passed');
  assert.deepEqual(said,[replies.start.hello,replies.start.hello,replies.start.weather,replies.profile.hobbies,replies.profile.projects,replies.profile.skills,replies.start.hear,replies.profile.bio]);
  assert.equal(unrecognizedRequests,0,'noise must never become a remote question');
  assert.ok(!said.some(line=>/make that out/i.test(line)),'no spoken errors on empty recognition');
  assert.deepEqual(played,said,'real output should contain speech for every matched question');
  assert.deepEqual(errors,[]);
  console.log('Robot real English recognition, unrelated speech and follow-up checks passed');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
