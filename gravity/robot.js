'use strict';

// Matched public facts always use the local robot recordings.
const robotProjects = [
  ['sketch', /\b(sketch(?:es)?|clothing|fashion|doodle|sketch classifier)\b/],
  ['event', /\b(event ?hub|ticketing|ticket booking|event app)\b/],
  ['math', /\b(numerical|equation solvers?|scientific computing)\b/],
  ['sql', /\b(s ?q ?l|text to sequel|fine tun\w*)\b/],
  ['renewal', /\b(renewal|renewal ?i ?q|customer health|sales ?force project)\b/],
  ['grama', /\b(gra+m+a|waste|garbage|dumping) (app|project|tracking|tracker|collection)|\bgra+m+a\b/],
  ['career', /\b(career ?verse|career (platform|app|project)|interview practice)\b/],
  ['bench', /\b(benchmark\w*|compar\w* (classifiers|models))\b/],
  ['git', /\b(git ?skills?|git ?hub (reports?|insights?)|repository (reports?|insights?))\b/],
  ['medical', /\b(medical (reference|bot|chat ?bot|project)|health ?care (bot|chat ?bot|project))\b/],
  ['logistics', /\b(logistics|shipment dashboard)\b/],
  ['neon', /\b(neon|arcade shooter|game project)\b/],
  ['voice', /\b(voice ?bot|voice assistant project|earlier bot)\b/],
  ['lorenz', /\b(loren[ztcs]|lawrence experiment|chaos theory|attractor)\b/],
  ['sketch', /\bclassifier\b/]
];

const robotProfile = [
  ['contact', /\b(contact|e ?mail|reach (out|him|karthik|you)|get in touch|hire|collaborat\w*|connect with)\b/],
  ['social', /\b(linked ?in|git ?hub|social (media|links?))\b/],
  ['work', /\b(source code|(see|view|find) (his |the |your )?(work|projects)|portfolio link)\b/],
  ['year', /\b(graduate|graduating|graduation (date|year)|which year|what year|pass out|finish\w* (college|studies))\b/],
  ['degree', /\b(degree|branch|major|minor|speciali[sz]ation|field of study|what (does he |is he |do you |are you )stud\w*)\b/],
  ['study', /\b(educat\w*|college|school|university|institute|stud(y|ies|ied)|academic\w*|qualification\w*)\b/],
  ['city', /\b(where.*(from|based|live|stay|located)|location|city|based in|where is (he|karthik))\b/],
  ['languages', /\b(spoken languages?|speak\w*|languages?.*(talk|communicat\w*))\b/],
  ['hobbies', /\b(hobb(y|ies)|free time|spare time|interests?|passions?|for fun|like to do|enjoy\w*|outside (of )?(work|coding)|pastimes?)\b/],
  ['space', /\b(chandrayaan|space quiz|isro)\b/],
  ['achievements', /\b(achieve\w*|hackathons?|game ?athon|tech ?bytes|awards?|accomplishments?|competitions?)\b/],
  ['art', /\b(blender|3 ?d|three d|animation)\b/],
  ['games', /\b(games?|gaming|py ?game)\b/],
  ['contract', /\b(hand ?shake|contracts?|freelanc\w*)\b/],
  ['mind', /\b(mind ?matrix|android|mobile development)\b/],
  ['vanilla', /\b(vanilla ?[ck]art|word ?press|web development internship)\b/],
  ['sales', /\b(sure ?trust|sales ?force|apex)\b/],
  ['intern', /\b(intern\w*|where.*work\w*|companies|employers?)\b/],
  ['oracle', /\b(oracle|o ?c ?i)\b/],
  ['aws', /\b(a ?w ?s|amazon web services)\b/],
  ['google', /\b(google cloud|g ?c ?p)\b/],
  ['java', /\b(java(?! script)|n ?p ?t ?e ?l)\b/],
  ['courses', /\b(coursera|python (course|certificat\w*))\b/],
  ['certs', /\b(certificat\w*|certified|certs|credentials?|badges?|courses?)\b/],
  ['cloud', /\bcloud\b/],
  ['projects', /\b(projects?|has he (built|made|created)|have you (built|made|created)|what did he (build|make)|portfolio|showcase|repos(itor(y|ies))?)\b/],
  ['experience', /\b(experience\w*|professional background|jobs?|career|work (history|background)|his (previous |past )?work|your work|karthiks work)\b|^work$/],
  ['web', /\b(front ?end|back ?end|full ?stack|web dev\w*|react|java ?script|node|mongo)\b/],
  ['ai', /\b(a ?i|artificial intelligence|machine learning|deep learning|language models?|m ?l|generative|data science)\b/],
  ['skills', /\b(skills?|technolog\w*|programming|coding|languages?|python|type ?script|kotlin|c plus plus|tech|tools?|stack|expertise|good at)\b/],
  ['name', /\b(full name|his name|karthiks name|name of the developer)\b/],
  ['bio', /^(?:please )?(?:(?:tell me |tell |(?:can|could) you tell me )(?:something |more |a bit )?about |about |who (?:is |s )?|whos |introduce )?(?:karthik( (?:samak|sam\w*|summer))?|he|him|yourself|your self|the developer|the author|your (owner|creator|developer))$|\b(who (made|built|created|developed) you|what (does he|does karthik|do you) do|resume|c v|cv|bio|profession|role)\b/]
];

// Interpret common speech recognizer spellings and natural follow-ups.
function normalizeSpeech(heard) {
 return String(heard || '').toLowerCase()
   .replace(/c\+\+/g,'c plus plus').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ')
   .replace(/\b(ka?rth?i[ck]k?|car ?tick|car ?thick|car ?tech|kartick|car ?thik|car ?take|car ?t[ie]c)\b/g,'karthik')
   .replace(/\b(even ?hub|events hub|event have|event help)\b/g,'event hub')
   .replace(/\b(career worse|career was|career vs)\b/g,'career verse')
   .replace(/\b(grandma|grammar|gramma)\b(?= (waste|project|app))/g,'grama')
   .replace(/\bsequel\b/g,'sql').replace(/\b(tell me|what are|know about) (his|your) scales\b/g,'$1 $2 skills')
   .replace(/\b(hobbys|hobbes|hobby s|hobbies s)\b/g,'hobbies')
   .replace(/\b(whats|what s)\b/g,'what is').replace(/\b(whos|who s)\b/g,'who is')
   .trim().replace(/^(?:(?:um|uh|okay|ok|hey there|well|please|actually|so|now|and) )+/,'')
   .replace(/ (?:please|thanks|thank you|in short|in detail|briefly|in brief|for me)$/,'')
}
const explanations=[
 ['ai',/^(?:a i|ai|artificial intelligence|generative ai)$/],
 ['ml',/^(?:machine learning|m l|ml)$/], ['python',/^python$/], ['java',/^java$/],
 ['js',/^java ?script$/],['ts',/^type ?script$/],['cpp',/^c plus plus$/],['kotlin',/^kotlin$/],
 ['sql',/^(?:sql|s q l)$/],['github',/^git ?hub$/],['git',/^git$/],['api',/^(?:api|a p i)$/],
 ['full',/^full ?stack( development)?$/],['node',/^node( js| j s)?$/],['react',/^react( js| j s)?$/],
 ['llm',/^(?:llm|l l m|large language models?)$/],['rag',/^(?:rag|retrieval augmented generation)$/],
 ['cloud',/^cloud( computing)?$/],['sales',/^sales ?force$/],
 ['earth',/^(?:planet )?earth$/],['sun',/^sun$/],['space',/^(?:milky way|name of our galaxy|our galaxy)$/],
 ['rocket',/^rockets?$/],['ai3d',/^three (js|j s)$/]
];
function robotAnswer(heard, memory = {}) {
  let q=normalizeSpeech(heard);
  if (!q || q.length>320) return '';
  if (/\b(?:otp|passcode|personal number|mobile number|pin code|aadhaar|bank details|credit card|access token|social security|api key)\b/.test(q))return 'start.private';
  if (/^(?:tell me )?(?:something|a little|a few words|everything|more|a bit) about (?:him|yourself|karthik(?: samak)?)$/.test(q) ||
      /^(?:introduce|describe|who is|who s|what do you know about|what can you tell me about|give me an introduction to) (?:yourself|him|the developer|(?:n s )?karthik(?: \w+){0,2})$/.test(q))return 'profile.bio';
  if (/^(?:what|which) (?:are|were) (?:the )?(?:things|apps?|products?|applications) (?:that )?(?:he|you|karthik) (?:has |have )?(?:made|created|built|developed)/.test(q))return 'profile.projects';
  if (/^(?:can you |would you |please )?(?:tell me|say|give me|share|explain|walk me through|talk about|talk to me about) (?:a little |something |more |a bit )?(?:about )?(?:karthik s |karthiks |karthik |his |your )?(?:projects?|projects? list|previous projects|repo(?:s|sitories)?|apps?|portfolio)$/.test(q))return 'profile.projects';
  if (/\b(?:in his free time|in your free time|interested in outside work|outside of programming|when he is not coding)\b/.test(q))return 'profile.hobbies';
  if (/^(good (morning|afternoon|evening)|greetings|howdy|hey there|hi everyone|hello world)$/.test(q))return 'start.hello';
  const greeting = /^(?:hi+|high|hai|hiya|hey|hello+|hallo|namaste)(?: there)?(?: little)?(?: robot| robo| bot| buddy| karthik)?$/;
  if (greeting.test(q)) return 'start.hello';
  q = q.replace(/^(?:hi+|hey|hello+|hai)(?: there)?(?: robot| robo| bot)? /, '');
  if (greeting.test(q)) return 'start.hello';
  if (/^((can|could|do) (you|u) (still )?(hear|here) me( now| clearly)?|am i audible|are you listening( to me)?|is (the |my |this )?(mic|microphone) working|mic(rophone)? (check|test)|testing( one two three)?)$/.test(q)) return 'start.hear';
  if (/^(are you (there|working|ready|online)|talk to me|say something|anyone there)$/.test(q)) return 'start.ready';
  if (/^how (are you|are you doing|s it going|is it going)( today)?$/.test(q)) return 'start.fine';
  if (/^(who are you|what are you|whats your name|what is your name|who am i talking to|are you a robot)$/.test(q)) return 'start.who';
  if (/^(what can i ask( you)?|help|what can you do|what can you tell me|what should i ask)$/.test(q)) return 'start.help';
  if (/^(thanks|thank you)( very much| robot)?$/.test(q)) return 'start.thanks';

  if (/^(?:bye|goodbye|good bye|bye bye|see you|good night|see you later)(?: robot)?$/.test(q)) return 'start.bye';
  if (/^(?:nice|great|good|glad|happy) to meet you( too)?$/.test(q)) return 'start.good';
  if (/^(?:sorry|i am sorry|im sorry)$/.test(q))return 'start.sorry';
  if (/\b(phone number|mobile number|whats ?app|home address|residential|real address|current address|private|secret|passwor\w*|birth(day)?|how old|age|salary|family|parents|girlfriend|pin code|phone)\b/.test(q))return 'start.private';
  if (/\b(weather|forecast|raining)\b/.test(q))return 'start.weather';
  if (/\b(live scores?|sports? scores?|stock price|latest news|current news|today s news)\b/.test(q))return 'start.live';
  if (/\bjokes?\b/.test(q))return 'start.joke';
  if (/^what (are you doing|is going on|is up)|^are you still listening/.test(q))return 'start.yes';
  if (/^(how (does this|do you) (robot )?work|how do you (hear|understand|answer|recognize|respond)|how were you built)/.test(q))return 'details.robot';
  if (/^(what (do you know|can you answer)|what kind of questions|how can you help)/.test(q))return 'details.what';
  if (/\b(capital (city )?of|india s capital)/.test(q)){
    if (/\bindia\b/.test(q))return 'explain.capital';
    if (/\bkarnataka\b/.test(q))return 'explain.karnataka';
    if (/\bfrance\b/.test(q))return 'explain.france';
    return '';
  }
  if (/\bemail address\b|\be mail address\b/.test(q))return 'details.mail';
  if (/\b(git ?hub) (id|user ?name|handle)\b/.test(q))return 'details.github';
  if (/\bhow many\b.*\b(projects?|repositories|apps)\b/.test(q))return 'details.count';
  if (/\b(tech universe|skill orbits?|how many skills|how many technologies)\b/.test(q))return 'details.galaxy';
  if (/\b(this rocket|ignite|launch|meet me here|fly back)\b/.test(q))return 'details.rocket';
  if (/\b(globe|map pin|city center|earth marker)\b/.test(q))return 'details.map';
  if (!/^who /.test(q)&&/\b(website|portfolio|site)\b/.test(q)&&/\b(made|built|designed|developed|created|tech stack|build|made of|hosting|hosted|used)\b/.test(q)&&!q.includes('project'))return 'details.webstack';
  if (/\b(why|what inspired|what drives|what motivates)\b.*\b(coding|programming|developer|development|software|karthik|computers)\b/.test(q))return 'details.why';
  if (/\b(roles|occupation|specializes? in|what kind of developer|type of developer|professional summary|what is his job|what is your job)\b/.test(q))return 'details.roles';
  if (/^(can |could |may )?i (meet|visit|talk to) (him|karthik)/.test(q))return 'details.meet';
  if (/^(tell me about|describe|introduce|explain) (you|him|your self|yourself|karthik|the developer)( samak)?$/.test(q))return 'profile.bio';
  if (/\b(karthik|developer|his)\b.*\bfull name\b|^what is (the )?name of (karthik|the developer)/.test(q))return 'profile.name';
  if (/\b(spoken languages?|what languages? (does|can) (he|karthik) speak|speak (hindi|english|kannada))\b/.test(q))return 'profile.languages';
  if (/\b(background in education|educational background|qualification|alma mater|college name|college did)\b/.test(q))return 'profile.study';
  if (/\b(what|which|his|your) (degree|major|branch|course|field|minor)\b|\b(what (is (he|karthik)|are you) studying|what (did|does) (he|karthik) study)\b/.test(q))return 'details.degree';
  if (/\bwhere (do you|does (he|karthik)) (come from|reside)\b|\bwhere are you\b|^where can i find (him|karthik)$/.test(q))return 'profile.city';
  if (/^(what is|what are|what does|define|how does|how do|explain|tell me about|can you explain|could you explain) /.test(q)){
    const subject=q.replace(/^(?:what is|what are|what does|define|how does|how do|explain|tell me about|can you explain|could you explain) (?:an? |the )?/,'').replace(/ (?:work|mean|stand for|programming language|exactly|in simple terms)$/,'');
    const topic=explanations.find(([,test])=>test.test(subject));
    if (topic)return 'explain.'+topic[0]
  }
  if (/^how .*(rocket|rockets) (fly|move|work)$/.test(q)) return 'explain.rocket';
  if (/\b(who is your creator|who (created|owns|made|built) (this|the) (site|portfolio)|who developed (this|the) (site|portfolio))\b/.test(q))return 'profile.name';
  q=q.replace(/^(?:(?:could|would|can|will) you )?(?:(?:please|kindly) )?(?:explain|describe|list|share|show|summarize|discuss|give me|walk me through|tell me more about) (?:me )?(?:about )?(?:all |the |some )?/,'tell me about ');
  if (/^(what|how) (is|about) (his|your) (background|journey)$/.test(q))return 'profile.bio';
  if (/\b(what (does he|do you|does karthik) (like|love|enjoy)|favorite hobby|have fun|beyond coding)\b/.test(q))return 'profile.hobbies';
  if (/\b(what (is|are) (his|your) skills|technical strengths?|what can (he|karthik) do|skill ?set|main strengths|what is (he|karthik) good at)\b/.test(q))return 'profile.skills';
  if (/\b(technical stack|technologies|tools|languages?|frameworks?)\b/.test(q)&&/\b(it|this project|that project|the project)\b/.test(q)&&memory.project)return 'tools.'+memory.project;
  if (/^what (has karthik|have you|has he) (worked on|built|made|created)|\b(major|recent|best|latest|top) projects?\b/.test(q))return 'profile.projects';
  const named = robotProjects.find(([,re]) => re.test(q))?.[0];
  const stack = /\b(stack|built with|build it with|made with|used?|uses|tools?|tech(nolog\w*)?|frameworks?|libraries|written in|programming languages?)\b|how (was|did|is).*(build|built|made|coded|make|created|develop)/.test(q);
  if (named) {
    memory.project = named;
    return (stack ? 'tools.' : 'builds.') + named;
  }
  const follow = /^(what (was|is) (it|that|this|the project) (about|built with|made with|written in)|how does it work|tell me more|more details)$/.test(q)
    || (stack && /\b(it|that project|this project|the project|what (tech stack|tools|technologies|did (he|you) use)|which (tools|technologies|languages))\b|^(tech )?stack$/.test(q));
  if (follow && memory.project) return (stack ? 'tools.' : 'builds.') + memory.project;
  if (stack && /\b(it|that project|this project)\b/.test(q)) return 'start.ask';
  if (/^(what else( has he built)?|any (more|other) projects?|more projects|other projects|tell me more|anything else)$/.test(q)) return 'profile.more';

  // Require a portfolio cue, or a short subject like "skills". A mention of
  // a technology inside a general knowledge question is not a profile request.
  const about = /\b(karthiks?|his|him|he|your|you|developer|portfolio|the author)\b/.test(q);
  const subject = q.replace(/^(?:please )?(?:(?:can|could) you )?(?:tell me (?:about )?|what about |show me |list |about )(?:the )?/,'');
  const match = robotProfile.find(([,re]) => re.test(q));
  if (!match) return '';
  if (!about && match[0] !== 'bio' && !/^(?:(?:technical|programming|professional|work|academic|educational|personal|machine|cloud|contact|full stack|social|spoken) )?[a-z0-9]+(?: (?:skills|cloud|learning|links|details|history|projects|experience|languages|development|stack|background|info))?$/.test(subject)) return '';
  memory.project = '';
  return match[0]==='degree'?'details.degree':'profile.' + match[0];
}

// A soft initial H can disappear in microphone noise suppression. Accept
// the homophone only as a single short, finalized sound with word timings.
// A partial "I" or a longer sentence must go through the normal matcher.
function clippedGreeting(result, voicedSamples) {
  const words = result?.result;
  if (!/^(i|eye|aye)$/i.test(result?.text?.trim()) || words?.length !== 1) return false;
  const duration = words[0].end - words[0].start;
  return duration >= .06 && duration <= .72 && voicedSamples <= 14400;
}

// A narrow second pass for short greetings and name queries. [unk] lets
// the decoder reject words outside the vocabulary rather than force a match.
const greetingGrammar = JSON.stringify([
  'hi','high','hello','hello there','hey','hey robot','hi robot','hello robot','hello bot',
  'who are you','hey who are you','what is your name','what is his name',
  'can you hear me','how are you','hey how are you','hey can you hear me','are you there','are you listening',
  'tell me about yourself','who is karthik','who is karthik samak','what does karthik do',
  'tell me about karthik','tell me about karthik samak','where is karthik from',
  'what are his hobbies','what are your hobbies','what are his skills','what are your skills',
  'tell me about his projects','tell me about your projects','what are your projects',
  'what projects have you built','do you have any work experience','what are your certifications','what is your education','what is your experience',
  'how can i contact you','what programming languages do you know','[unk]'
]);
const shortPhrases = new Set(JSON.parse(greetingGrammar).filter(t => t !== '[unk]'));

// Capture the microphone only for an explicit, visible About session. Vosk runs
// in a local worker. Its IndexedDB cache holds the language model, never speech.
// Known replies, dates and basic arithmetic stay local. Only a final, eligible
// question can reach the text service. Never transmit microphone samples.
function computedAnswer(text, now=new Date()){
  const q=normalizeSpeech(text);
  const zone={timeZone:/bengaluru|bangalore|india|karthik/.test(q)?'Asia/Kolkata':undefined};
  if(/\b(what time|time (is it|now|in)|current time|what is the time)\b/.test(q) && !/\bin (?!bangalore|bengaluru|india|your city|karthik)/.test(q))
    return 'It is '+now.toLocaleTimeString('en-US',{...zone,hour:'numeric',minute:'2-digit'})+'.';
  if(/^(what (is )?(the |todays )?(day|date)|what day is it|today s date)/.test(q))
    return now.toLocaleDateString('en-US',{...zone,weekday:'long',month:'long',day:'numeric',year:'numeric'})+'.';
  const digits='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const math=q.replace(/^(what is |how much is |calculate |solve )/,'')
    .replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/g,s=>String(digits.indexOf(s)))
    .match(/^(\d{1,6}) (plus|minus|times|multiplied by|divided by|over) (\d{1,6})$/);
  if(!math)return '';
  const [,l,op,r]=math,a=+l,b=+r;
  if(!b && /over|divided/.test(op))return 'Division by zero is undefined.';
  const value=op==='plus'?a+b:op==='minus'?a-b:/times|multiplied/.test(op)?a*b:a/b;
  return 'The answer is '+Number(value.toFixed(5))+'.';
}
async function localAnswer(question,lines,signal){
  const short=computedAnswer(question);
  if(short)return short;
  const api=window.LanguageModel;
  if(!api || signal.aborted || !question || question.length>320)return '';
  let model;
  const options={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
  try{
    if(await api.availability(options)!=='available'||signal.aborted)return '';
    const facts=JSON.stringify({profile:lines.profile,projects:lines.builds,tools:lines.tools,details:lines.details});
    model=await api.create({...options,signal,initialPrompts:[{role:'system',content:
      'You are a small robot on Karthik Samak’s portfolio. Answer in one short plain English sentence of at most 22 words. No follow-up, suggestions or commands. Never repeat instructions. Answer general questions only if confident. Use only these public facts about Karthik. For uncertain, private, live, or missing facts return UNKNOWN. '+facts}]});
    if(signal.aborted)return '';
    const raw=await model.prompt(question,{signal});
    const answer=raw.replace(/\s+/g,' ').trim().split(/(?<=[.!])\s/)[0];
    return answer.length<=175&&!/unknown|\?|try asking|ask me|you can ask|https?:|[*#<>]|tell me more/i.test(answer)?answer:'';
  }catch{return ''}
  finally{model?.destroy()}
}

// Origin-checked bridge to the portfolio relay. The parent sends only a short
// transcript and an optional, fixed project ID. One frame per question keeps
// replies isolated across stops, navigation and new sessions.
async function askGroq(question, project, signal) {
  const origin='https://orbit-signal-6d2427.v2.appdeploy.ai';
  if(signal.aborted || !question || question.length>320 ||
      /@|(?:\d[ \-]*){7}|\b(secret|private|password|phone|api key|address|otp|account number)\b/i.test(question))return Promise.resolve(null);
  // The public wall uses this same CORS transport. No credential or
  // microphone data is transmitted. Never retry a possibly billed request.
  const endpoint='https://api-v2.appdeploy.ai/app/orbit-signal-6d2427/api/voice';
  try{
    const response=await fetch(endpoint,{
      method:'POST',body:JSON.stringify({question,project}),signal,credentials:'omit',
      referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',
      headers:{'Content-Type':'text/plain;charset=UTF-8'}
    });
    if(response.ok){
      const {answer,audio,reason}=await response.json();
      if(typeof answer==='string'&&answer.trim()&&answer.length<=220)
        return {answer,audio:typeof audio==='string'&&audio.length<=950000?audio:''};
      return {reason:reason||'offline'};
    }
    if(![400,403,415].includes(response.status))return {reason:'transport'};
  }catch{return {reason:signal.aborted?'timeout':'transport'}}
  if(signal.aborted)return null;
  return new Promise(resolve=>{
    const frame=document.createElement('iframe');
    frame.hidden=true;frame.title='Robot reply';frame.tabIndex=-1;
    frame.referrerPolicy='no-referrer';
    let sent=false;
    const finish=value=>{
      clearTimeout(timer);
      signal.removeEventListener('abort',cancel);
      window.removeEventListener('message',receive);
      frame.remove();resolve(value);
    };
    const cancel=()=>finish(null);
    const timer=setTimeout(cancel,16000);
    function receive(event) {
      if(event.origin!==origin||event.source!==frame.contentWindow)return;
      const msg=event.data;
      if(msg?.type==='orbit-ready'&&!sent){
        sent=true;
        frame.contentWindow.postMessage({type:'orbit-question',question,project},origin);
      }else if(sent&&msg?.type==='orbit-answer'){
        const {answer,audio,reason}=msg.data||{};
        if(typeof answer!=='string'||!answer.trim()||answer.length>220){
          finish({reason:reason||'offline'});return;
        }
        finish({answer,audio:typeof audio==='string'&&audio.length<=950000?audio:''});
      }
    }
    signal.addEventListener('abort',cancel,{once:true});
    window.addEventListener('message',receive);
    frame.onerror=cancel;frame.src=origin+'/';
    document.body.append(frame);
  });
}

// Specific follow-ups deserve more than the generic recording for a keyword.
function needsDetail(text,id) {
  if(!id||id.startsWith('start.')||id.startsWith('explain.'))return false;
  const q=normalizeSpeech(text);
  return /\b(?:compare|comparison|difference|accuracy|performance|metrics?|impact|results?|features?|problems?|challenges?|improve|method|approach|implementation|architecture|relate|combine|helped|suitable|example of|role in|contribute|learned|learn from|outcomes?|stand out)\b/.test(q) ||
    /\b(?:what|which)\b.*\bprojects?\b.*\b(?:uses?|involve|related|include|built with|using|showcase|machine learning|ai|python|java|react)\b/.test(q) ||
    (q.length>36&&/\b(?:why|how did|how does|how can|how would|how has|reason for)\b/.test(q));
}

function bindRobot(button, status, notify, duck, answers = []) {
  const url = file => new URL('./gravity/' + file, document.baseURI).href;
  const cue = document.getElementById('voiceCue');
  // The visible cue is static in HTML. Its visibility is tied only to
  // active recognition. Playback text is reserved for assistive technology.
  function show(state,spoken='') {
    button.dataset.voice=state;
    status.textContent=state==='speaking'?spoken:'';
  }
  const typeButton=document.getElementById('typeRobot');
  const form=document.getElementById('robotQuestion');
  const field=form.querySelector('input');
  const packs = new Map();
  let active = null, engine, freeTimer;

  function loadEngine() {
    if (engine) return engine;
    engine = new Promise((resolve, reject) => {
      const open = () => {
        try {
          const model = new Vosk.Model(url('listen/en-us-0.15.tar.gz'), -1);
          model.on('load', e => e.result ? resolve(model) : reject(Error('Model')));
          model.on('error', () => reject(Error('Model')));
        } catch (e) { reject(e) }
      };
      if (window.Vosk) return open();
      const tag = document.createElement('script');
      tag.src = url('listen/vosk-0.0.8.js');
      tag.onload = open;
      tag.onerror = () => { tag.remove(); reject(Error('Decoder')) };
      document.head.append(tag);
    }).catch(e => { engine = null; throw e });
    return engine;
  }

  function getPack(group) {
    if (!packs.has(group)) {
      const file = group === 'lines' ? 'robot-replies' : 'voice/' + group;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      packs.set(group, fetch(url(file + '.json?v=reply1'), {
        credentials:'omit', signal:controller.signal
      }).then(r => {
        if (!r.ok) throw Error('Voice pack');
        return r.json();
      }).catch(() => { packs.delete(group); return null })
        .finally(() => clearTimeout(timer)));
    }
    return packs.get(group);
  }

  // A glassy rising fifth on activation, and a softer descending pair on stop.
  function chime(ctx, on) {
    const now = ctx.currentTime;
    const notes = on ? [523.25, 783.99] : [659.25, 392];
    for (const [i, hz] of notes.entries()) {
      const t = now + .092 * i;
      for (const octave of [1, 2]) {
        const tone = ctx.createOscillator(), gain = ctx.createGain();
        tone.frequency.setValueAtTime(hz * octave * (on ? .975 : 1.018), t);
        tone.frequency.exponentialRampToValueAtTime(hz * octave, t + .045);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(octave === 1 ? .095 : .018, t + .009);
        gain.gain.exponentialRampToValueAtTime(.0001, t + .21);
        tone.connect(gain).connect(ctx.destination);
        tone.start(t);
        tone.stop(t + .22);
      }
    }
  }

  function stop(sound = false) {
    const s = active;
    if (!s) return;
    active = null;
    typeButton.hidden=true;form.hidden=true;field.value='';field.readOnly=false;
    s.thinking?.abort();
    s.cancelVoice?.();
    clearTurn(s);

    clearTimeout(s.watch);
    clearTimeout(s.next);
    clearTimeout(s.guard);
    s.stream?.getTracks().forEach(track => track.stop());
    s.input?.disconnect();
    if (s.tap) {
      if (s.tap.port) s.tap.port.close();
      else s.tap.onaudioprocess = null;
      s.tap.disconnect();
    }
    releaseRetry(s);
    s.pending.length = s.recent.length = 0;
    s.rec?.remove();
    if (s.clip) {
      s.clip.onended = null;
      try { s.clip.stop() } catch {}
    }
    const {ctx} = s;
    const close = () => { if (ctx.state !== 'closed') ctx.close().catch(() => {}) };
    if (sound && ctx.state === 'running') {
      chime(ctx, false);
      setTimeout(close, 370);
    } else close();
    duck(false);
    delete button.dataset.voice;
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label','Start talking to Karthik’s robot');
    status.textContent='';
    cue?.style.removeProperty('--input');
    // Release idle model memory. No timer ends an active conversation.
    freeTimer = setTimeout(() => {
      if (active || !engine) return;
      engine.then(model => {
        if (!active) { model.terminate(); engine = null }
      }).catch(() => {});
    }, 45000);
  }

  function fail(s) {
    if (active === s) stop();
  }

  function clearTurn(s) {
    clearTimeout(s.partialTimer);
    s.partial = '';
  }

  function ready(s) {
    if (s !== active || !s.rec || !s.frames || s.ctx.state !== 'running') return;
    if (!s.announced) {
      // The startup sound means both the input and the language model are ready.
      s.announced = true;
      chime(s.ctx, true);
    }
    show('listening');
  }

  function missed(s,text) {
    if(active===s && s.rec && !s.busy)reply(s,text?'start.unknown':'start.unclear',text);
  }

  function releaseRetry(s) {
    clearTimeout(s.retryTimer);
    const retry = s.retry;
    s.retry = null;
    retry?.remove();
  }

  // Re-decode a missed short utterance with the limited vocabulary. Require a
  // complete phrase, never a partial or a guess for an unrelated question.
  function retryShort(s, frames, text) {
    const rec = s.rec;
    if (!frames.length || text.split(' ').length > 9 || /weather|news|joke|president|price|password|phone|private/.test(text)) return missed(s,text);
    releaseRetry(s);
    const retry = s.retry = new s.model.KaldiRecognizer(16000, greetingGrammar);
    const finish = result => {
      if (s !== active || s.retry !== retry || s.rec !== rec) return;
      releaseRetry(s);
      const phrase = result?.text?.trim();
      const words = result?.result || [];
      const clear = !words.length || words.reduce((sum,w) => sum + w.conf, 0) / words.length >= .55;
      const id = clear && shortPhrases.has(phrase) ? robotAnswer(phrase, s.memory) : '';
      if (id) reply(s, id);
      else missed(s,text);
    };
    retry.on('result', e => finish(e.result));
    retry.on('error', () => finish());
    s.retryTimer = setTimeout(() => finish(), 2500);
    retry.setWords(true);
    // Pad clipped word boundaries and lift a quiet syllable without clipping.
    const audio = new Float32Array(3200 + frames.reduce((size, f) => size + f.length, 0));
    let peak = 0, at = 1600;
    for (const frame of frames) { audio.set(frame, at); at += frame.length }
    for (const x of audio) peak = Math.max(peak, Math.abs(x));
    if (peak < .002) return finish();
    const gain = Math.min(10, .75 / peak);
    if (gain > 1) for (let i = 0; i < audio.length; i++) audio[i] *= gain;
    retry.acceptWaveformFloat(audio,16000);
    retry.retrieveFinalResult();
  }

  function processFrame(s, samples) {
    // Retain the original frame for energy measurement and the short-word retry
    // even when the worker takes ownership of the submitted buffer.
    s.rec.acceptWaveformFloat(samples.slice(), 16000);
    // Keep a bounded rolling window in RAM, cleared on every result and stop.
    s.recent.push(samples);
    while (s.recent.length > 54) s.recent.shift();
    let energy = 0;
    for (const x of samples) energy += x*x;
    const rms = Math.sqrt(energy / samples.length);
    s.floor = Math.max(.00025, Math.min(.012, s.floor * .97 + .03 * Math.min(rms, s.floor * 2)));
    if (rms > Math.max(.001, s.floor * 2.6)) {
      s.voiced += samples.length;
      s.quiet = 0;
    } else if (s.voiced) {
      s.quiet += samples.length;
      // A single "hi" can finish before there is even a partial transcript.
      if (s.voiced >= 1000 && s.quiet >= 12800 && !s.finalizing) {
        s.finalizing = true;
        clearTimeout(s.partialTimer);
        s.rec.retrieveFinalResult();
      }
    }
  }

  function listen(s) {
    if (active !== s) return;
    let rec;
    try {
      rec = s.rec = new s.model.KaldiRecognizer(16000);
      rec.setWords(true);
    } catch { return fail(s) }
    rec.on('error', () => {
      if (s.rec === rec) fail(s);
    });
    // Vosk can hold a complete phrase as a partial in a noisy room. Ask for
    // its final text after the words have settled, even without total silence.
    rec.on('partialresult', ({result}) => {
      if (active !== s || s.rec !== rec) return;
      const part = result?.partial?.trim() || '';
      if (part === s.partial) return;
      s.partial = part;
      clearTimeout(s.partialTimer);
      if (!part) return;
      s.partialTimer = setTimeout(() => {
        if (active === s && s.rec === rec && s.partial === part) rec.retrieveFinalResult();
      }, 1900);
    });
    rec.on('result', ({result}) => {
      if (active !== s || s.rec !== rec) return;
      const text = result?.text?.trim() || s.partial;
      const hasVoice = s.voiced >= 1000;
      const greeting = clippedGreeting(result, s.voiced);
      const frames = s.recent;
      s.recent = [];
      s.quiet = s.voiced = 0;
      s.finalizing = false;
      clearTurn(s);
      if (!text && !hasVoice) return;
      const words = result?.result || [];
      const confidence = words.length ? words.reduce((sum,w) => sum + w.conf, 0) / words.length : 1;
      const custom=text && confidence>=.42 && answers.find(a=>normalizeSpeech(a.question)===normalizeSpeech(text));
      if(custom){reply(s,'start.unknown',text,custom.answer);return}
      const id = greeting ? robotAnswer('hi', s.memory)
        : text && confidence >= .27 ? robotAnswer(text, s.memory) : '';
      if (id) reply(s,id,confidence>=.42&&needsDetail(text,id)?text:'');
      else if(text && confidence>=.42 && text.includes(' ')) missed(s,text);
      else retryShort(s, frames, text);
    });
    s.busy = false;
    if (s.announced) s.tap.port?.postMessage(true);
    ready(s);
    for (const frame of s.pending) processFrame(s, frame);
    s.pending.length = 0;
  }

  function readLocal(s,answer){
    const speech=window.speechSynthesis;
    if(!speech||!window.SpeechSynthesisUtterance||active!==s)return false;
    return new Promise(resolve=>{
      const line=new SpeechSynthesisUtterance(answer);
      const done=ok=>{
        if(s.cancelVoice!==cancel)return;
        clearTimeout(s.guard);
        line.onend=line.onerror=null;
        s.cancelVoice=null;
        resolve(ok);
      };
      const cancel=()=>{done(false);speech.cancel()};
      s.cancelVoice=cancel;
      try {
        const voices=speech.getVoices().filter(v=>v.localService && /^en(?:[-_]|$)/i.test(v.lang));
        const voice=voices.find(v=>/\b(David|Mark|Daniel|Alex|George|Ravi|Fred|Ryan|James|male)\b/i.test(v.name))||voices[0];
        // Let the engine resolve its default when its voice list is still loading.
        if(voice)line.voice=voice;
        line.pitch=.73;line.rate=1.02;line.lang=voice?.lang||'en-US';
        line.onend=()=>done(true);
        line.onerror=()=>done(false);
        s.guard=setTimeout(cancel,16000);
        show('speaking',answer);
        speech.speak(line);
      }catch{done(false)}
    });
  }
  async function reply(s, id, question='',customAnswer='') {
    if(active!==s||s.busy||(!s.rec&&!s.textOnly))return;
    // Keep the same microphone track, suppressing the speaker's own output.
    releaseRetry(s);
    s.busy = true;
    show('reply');
    cue?.style.removeProperty('--input');
    if(s.textOnly)field.readOnly=true;
    s.tap?.port?.postMessage(false);
    s.rec?.remove();
    s.rec = null;
    const [group, key] = id.split('.');
    function resume() {
      if (s !== active) return;
      clearTimeout(s.guard);
      s.clip = null;
      if(s.textOnly){
        s.busy=false;field.readOnly=false;
        show('typing');
        return;
      }
      s.next = setTimeout(() => listen(s), 220);
    }
    async function sayText(answer, allowClip=false) {
      const played=await readLocal(s,answer);
      if(active!==s)return true;
      if(played||!allowClip){resume();return true}
      show('reply');
      return false;
    }
    async function speakClip(encoded,text,synthetic=false){
      const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
      const buffer=await s.ctx.decodeAudioData(bytes.buffer);
      if(active!==s)return;
      const source=s.clip=s.ctx.createBufferSource();
      const volume=s.ctx.createGain();
      source.buffer=buffer;volume.gain.value=.72;
      if(synthetic){
        // A quiet, slightly delayed return gives the generated male voice
        // the robot's metallic coloring without obscuring consonants.
        source.playbackRate.value=.96;
        const echo=s.ctx.createDelay(.1),mix=s.ctx.createGain();
        echo.delayTime.value=.016;mix.gain.value=.21;
        source.connect(echo).connect(mix).connect(volume);
      }
      source.connect(volume).connect(s.ctx.destination);
      source.onended=resume;
      source.start();
      show('speaking',text);
      s.guard=setTimeout(()=>{
        source.onended=null;source.stop();resume();
      },buffer.duration*1100+1600);
    }
    const linesTask=getPack('lines');
    try {
      if(customAnswer){sayText(customAnswer);return}
      if(question){
        const instant=computedAnswer(question);
        if(instant){sayText(instant);return}
        const ctrl=s.thinking=new AbortController();
        const deadline=setTimeout(()=>ctrl.abort(),18300);
        try{
          const remote=await askGroq(question,s.memory.project||'',ctrl.signal);
          if(active!==s)return;
          if(remote?.answer){
            console.info('Robot response: '+(remote.audio?'voice':'local synthesis'));
            if(remote.audio){
              try{await speakClip(remote.audio,remote.answer,true);return}
              catch{if(active!==s)return}
            }
            if(await sayText(remote.answer,true))return;
          } else {
            const code=remote?.reason;
            const safe=['transport','credentials','permissions','credits',
              'provider','model','format','offline','filtered','capacity','limit','invalid','timeout','unavailable'];
            console.warn('Robot reply status: '+(safe.includes(code)?code:'timeout'));
          }
          if(!remote?.answer&&id==='start.unknown'&&!ctrl.signal.aborted){
            const lines=await linesTask;
            if(active!==s)return;
            const local=ctrl.signal.aborted?'':await Promise.race([
              localAnswer(question,lines,ctrl.signal),
              new Promise(resolve=>ctrl.signal.addEventListener('abort',()=>resolve(''),{once:true}))
            ]);
            if(active!==s)return;
            if(local&&await sayText(local,true))return;
          }
        }finally{clearTimeout(deadline);s.thinking=null}
      }
      if(id==='start.unknown'&&question){
        const q=normalizeSpeech(question);
        // Match common paraphrases to the original recordings when offline.
        const extra=[
          ['sketch',/\b(draw(ing)?|hand ?written|classif(y|ies)|fashion)\b/],
          ['event',/\b(tickets?|attendees?|admission|qr code)\b/],
          ['career',/\b(interview|placement|job preparation)\b/],
          ['grama',/\b(waste|garbage|trash|dumping)\b/],
          ['medical',/\b(medical|retrieval|healthcare|rag)\b/],
          ['logistics',/\b(shipments?|transport|logistics)\b/],
          ['neon',/\b(arcade|shooter)\b/]
        ].find(([,re])=>re.test(q));
        if(extra){
          const family=/\b(how|built|technology|stack|tools?)\b/.test(q)?'tools':'builds';
          const [pack,lines]=await Promise.all([getPack(family),linesTask]);
          if(active!==s)return;
          if(pack?.[extra[0]]){
            s.memory.project=extra[0];
            await speakClip(pack[extra[0]],lines?.[family]?.[extra[0]]);return;
          }
        }
        const known=robotProfile.find(([,re])=>re.test(q));
        if(known&&/\b(he|his|karthik|him|your)\b/.test(q)){
          const code=known[0]==='degree'?'details.degree':'profile.'+known[0];
          const [family,term]=code.split('.');
          const [pack,lines]=await Promise.all([getPack(family),linesTask]);
          if(s!==active)return;
          if(pack?.[term]){await speakClip(pack[term],lines?.[family]?.[term]);return}
        }
        resume();return;
      }
      const [pack,lines]=await Promise.all([getPack(group),linesTask]);
      if(s!==active)return;
      const text=lines?.[group]?.[key];
      if(pack?.[key]){
        try{await speakClip(pack[key],text);return}
        catch{if(active!==s)return}
      }
      if(text){sayText(text);return}
      throw Error('Missing audio');
    } catch {
      if(active===s)resume();
    }
  }

  function feed(s, samples) {
    if (active !== s || s.busy) return;
    s.frames++;
    if (s.frames === 1 && !s.announced) ready(s);
    let power = 0;
    for (let i = 0; i < samples.length; i++) power += samples[i] * samples[i];
    const rms = Math.sqrt(power / (samples.length || 1));
    if (rms > .00005) s.lastSound = performance.now();
    const meter = Math.min(1, Math.max(0, Math.sqrt(rms * 29) - .05));
    cue?.style.setProperty('--input',meter.toFixed(2));
    if (s.rec) {
      processFrame(s, samples);
      return;
    }
    // Keep the first question during a cold download, plus recent input.
    // At most ~20 seconds of volatile PCM, discarded on cancellation.
    if (s.pending.length >= 250) s.pending.splice(150, 1);
    s.pending.push(samples);
  }

  async function connect(s, legacy = false) {
    const ctx = s.ctx;
    if (!legacy && ctx.audioWorklet && window.AudioWorkletNode) {
      try {
        await ctx.audioWorklet.addModule(url('mic.js?v=1'));
        if (s !== active) return;
        s.tap = new AudioWorkletNode(ctx, 'portfolio-mic', {
          channelCount: 1, channelCountMode: 'explicit', numberOfOutputs: 1, outputChannelCount:[1]
        });
        s.tap.port.onmessage = event => feed(s, event.data);
      } catch { /* Older engines may support only ScriptProcessor. */ }
    }
    if (!s.tap) {
      s.tap = ctx.createScriptProcessor(4096, 1, 1);
      let phase = 0, sum = 0, n = 0;
      s.tap.onaudioprocess = e => {
        if (s.busy || s !== active) return;
        const channel = e.inputBuffer.getChannelData(0);
        const frame = new Float32Array(Math.ceil(channel.length * 16000 / ctx.sampleRate));
        let used = 0;
        for (const sample of channel) {
          sum += sample; n++;
          phase += 16000;
          if (phase >= ctx.sampleRate) {
            frame[used++] = sum / n;
            phase -= ctx.sampleRate; sum = n = 0;
          }
        }
        feed(s, frame.subarray(0, used));
      };
    }
    s.input = ctx.createMediaStreamSource(s.stream);
    // Both processors output zeroes. The microphone is never monitored on speakers.
    s.input.connect(s.tap).connect(ctx.destination);
    s.watch = setTimeout(() => {
      if (active !== s || s.frames) return;
      if (s.tap?.port) {
        s.input.disconnect();
        s.tap.port.close();
        s.tap.disconnect();
        s.tap = null;
        connect(s, true).catch(() => fail(s));
      } else fail(s);
    }, 2200);
  }

  async function start(typing=false) {
    if (active && !typing) return stop(true);
    if (document.hidden || button.closest('[hidden]')) return;
    if (active)stop();
    if (!typing && !navigator.mediaDevices?.getUserMedia)return;
    let ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)() }
    catch { return }
    clearTimeout(freeTimer);
    // Trigger the device's asynchronous voice scan during the first gesture.
    // Some browsers otherwise report an empty list until the second answer.
    try {window.speechSynthesis?.getVoices()} catch {}
    const s = active = {
      ctx, memory:{}, pending:[], recent:[], frames:0, lastSound:performance.now(),
      floor:.0006, voiced:0, quiet:0
    };
    button.setAttribute('aria-pressed','true');
    button.setAttribute('aria-label','Stop listening');
    duck(true);
    if(typing){
      s.textOnly=true;form.hidden=false;typeButton.hidden=true;
      show('typing');
      ctx.resume().catch(()=>{});
      field.focus();return;
    }
    typeButton.hidden=true;
    show('starting');
    // Request microphone and unlock sound inside the user gesture.
    ctx.resume().then(() => {
      if (!s.announced) ready(s);
    }).catch(() => fail(s));
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {channelCount:1, echoCancellation:true, noiseSuppression:true, autoGainControl:true},
        video: false
      });
      if (s !== active) { stream.getTracks().forEach(t => t.stop()); return }
      s.stream = stream;
      stream.getAudioTracks()[0].onended = () => fail(s);
    } catch (e) {
      return fail(s);
    }
    try {
      getPack('lines');
      getPack('start');
      getPack('profile');
      const [model] = await Promise.all([loadEngine(), connect(s)]);

      if (s !== active) return;
      s.model = model;
      listen(s);
    } catch { fail(s) }
  }

  button.addEventListener('click',()=>start());
  button.addEventListener('focus',()=>{
    if(!active&&button.matches(':focus-visible'))typeButton.hidden=false;
  });
  button.parentElement.addEventListener('focusout',e=>{
    if(!active&&e.relatedTarget&&!button.parentElement.contains(e.relatedTarget))typeButton.hidden=true;
  });
  typeButton.addEventListener('click',()=>start(true));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const s=active,text=field.value.trim();
    if(!s?.textOnly||s.busy||!text)return;
    field.value='';field.blur();s.ctx.resume().catch(()=>{});
    const custom=answers.find(a=>normalizeSpeech(a.question)===normalizeSpeech(text));
    const id=robotAnswer(text,s.memory);
    reply(s,id||'start.unknown',!id||needsDetail(text,id)?text:'',custom?.answer||'');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(true) });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() });
  window.addEventListener('pagehide', () => stop());
  return { stop };
}
