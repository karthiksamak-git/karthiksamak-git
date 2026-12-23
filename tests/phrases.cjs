// Compare common first questions with a different voice from the continuous
// microphone fixture. Run against the same English worker on a local test origin.
const {chromium}=require('playwright-core');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const fixtures=require('./greetings.cjs');
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();
  await page.goto('http://127.0.0.1:8000/gravity/credits.html');
  await page.addScriptTag({url:'./robot.js'});
  await page.addScriptTag({url:'./listen/vosk-0.0.8.js'});
  await page.evaluate(async()=>{
   window.model=await Vosk.createModel(new URL('./listen/en-us-0.15.tar.gz',location.href).href,-1);
   window.decoder=new OfflineAudioContext(1,16000,16000);
  });
  let n=0, correct=0, unrelated=0;
  for (const [prompt,expected] of fixtures){
   const output=path.join(process.argv[2],'question.wav');
   execFileSync('flite',['-voice','rms','-t',prompt,'-o',output]);
   const wav=fs.readFileSync(output).toString('base64');
   const result=await page.evaluate(async data=>{
    const audio=await decoder.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
    const decode=grammar=>{
     const rec=new model.KaldiRecognizer(16000,grammar);
    rec.setWords(true);
    return new Promise((resolve,reject)=>{
     rec.on('error',reject);
     rec.on('result',e=>{
      const heard=e.result.text, words=e.result.result||[];
      const confidence=words.reduce((s,w)=>s+w.conf,0)/(words.length||1);
      const key=robotAnswer(heard,{});
      resolve({heard,key,confidence:+confidence.toFixed(2)});
      rec.remove();
     });
     const input=audio.getChannelData(0);
     for(let i=0;i<input.length;i+=1280)rec.acceptWaveformFloat(input.slice(i,i+1280),16000);
     rec.retrieveFinalResult();
    });
    };
    const primary=await decode();
    if(primary.key) return primary;
    const fallback=await decode(greetingGrammar);
    return shortPhrases.has(fallback.heard) && fallback.confidence>=.55 ? fallback : primary;
   },wav);
   if(result.key===expected)correct++;
   if(!expected&&result.key)unrelated++;
   n++;
   console.log('ASR phrase',prompt,JSON.stringify(result));
  }
  console.log('ASR phrases matched',correct,'of',n);
  if(unrelated)throw Error('Spoke off topic');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
