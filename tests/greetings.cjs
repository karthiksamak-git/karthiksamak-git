// Compare common first questions with a different voice from the continuous
// microphone fixture. Run against the same English worker on a local test origin.
const {chromium}=require('playwright-core');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
// A narrow second pass for short greetings and name queries. [unk] lets
// the decoder reject words outside the vocabulary rather than force a match.
const greetingGrammar = JSON.stringify([
  'hi','hello','hello there','hey','hey robot','hi robot','hello robot','hello bot',
  'who are you','hey who are you','what is your name','what is his name',
  'can you hear me','hey can you hear me','are you there','are you listening',
  'tell me about yourself','who is karthik','who is karthik samak','what does karthik do',
  'tell me about karthik','tell me about karthik samak','where is karthik from',
  'what are his hobbies','what are your hobbies','what are his skills','what are your skills',
  'tell me about his projects','tell me about your projects','what are your projects',
  'what are your certifications','what is your education','what is your experience',
  'how can i contact you','what programming languages do you know','[unk]'
]);
const fixtures=[
 ['Hello','start.hello'],
 ['Hi','start.hello'],
 ['Hello robot','start.hello'],
 ['Hey, can you hear me?','start.hello'],
 ['What is your name?','start.who'],
 ['Hey, who are you?','start.who'],
 ['Tell me about yourself','profile.bio'],
 ['Tell me about Karthik','profile.bio'],
 ['Who is Karthik Samak?','profile.bio'],
 ['What does Karthik do?','profile.bio'],
 ['What are your hobbies?','profile.hobbies'],
 ['What projects have you built?','profile.projects'],
 ['Tell me about your projects','profile.projects'],
 ['What are your skills?','profile.skills'],
 ['What are your certifications?','profile.certs'],
 ['Where are you from?','profile.city'],
 ['Tell me about your education','profile.study'],
 ['Do you have any work experience?','profile.experience'],
 ['Where can I contact you?','profile.contact'],
 ['What is the weather today?',''],
 ['Tell me a joke',''],
 ['How much does a car cost?',''],
 ['Who is the president?','']
];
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
   const result=await page.evaluate(async ([data,grammar])=>{
    const audio=await decoder.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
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
   },[wav,greetingGrammar]);
   if(result.key===expected)correct++;
   if(!expected&&result.key)unrelated++;
   n++;
   console.log('ASR phrase',prompt,JSON.stringify(result));
  }
  console.log('ASR phrases matched',correct,'of',n);
  console.log('ASR free decoder still required',unrelated);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
