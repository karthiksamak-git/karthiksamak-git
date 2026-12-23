'use strict';

// Only select approved, short replies. The session remembers a project, never a transcript.
const robotProjects = [
  ['sketch', /sketch|drawings?|clothing|fashion|doodle/],
  ['event', /event ?hub|ticket|events?\b|check in/],
  ['math', /numerical|equation|maths?|scientific computing/],
  ['sql', /s ?q ?l|sequel|fine tun/],
  ['renewal', /renewal|customer health|sales ?force project/],
  ['grama', /\bgra+m+a\b|waste|garbage|dumping|trash/],
  ['career', /career ?verse|career (platform|app|project)|interview/],
  ['bench', /benchmark|compar\w* (classifiers|models)/],
  ['git', /git ?skills?|git ?hub (reports?|insights?)|repository (reports?|insights?)/],
  ['medical', /medical|health ?care|medicine/],
  ['logistics', /logistic|shipment|carrier|shipping/],
  ['neon', /neon|arcade|shooter|game (project|development project)/],
  ['voice', /voice ?(bot|board|bud|assistant)|earlier bot/],
  ['lorenz', /loren[ztcs]|lawrence|chaos|attractor/],
  ['sketch', /classifi/]
];

const robotProfile = [
  ['contact', /contact|e ?mail|reach (out|him|karthik|you)|get in touch|hire|collaborat|connect with/],
  ['social', /linked ?in|git ?hub (profile|link|url|account|handle)|social (media|links?)|^git ?hub$/],
  ['work', /source code|see (his |the |your )?(work|projects)|view (his |the |your )?projects|find (his |the |your )?projects|portfolio link/],
  ['year', /graduat|which year|what year|pass out|finish\w* (college|stud)/],
  ['degree', /degree|branch|major|minor|speciali[sz]ation|field of study|what (does he |is he |do you |are you )stud/],
  ['study', /educat|college|school|university|institute|stud(y|ies|ied)|academic/],
  ['city', /where.*(from|based|live|stay|located)|location|\bcity\b|based in|where is (he|karthik|kartik|your home)\b/],
  ['languages', /speak|spoken|languages? (he )?(talk|convers|communicat)|human languages/],
  ['hobbies', /hobb|free time|spare time|interests?|passion|for fun|like to do|enjoy|outside (of )?(work|coding)|pastimes?/],
  ['space', /chandrayaan|space quiz|isro/],
  ['achievements', /achieve|hackathon|game ?athon|tech ?bytes|award|accomplish|competition/],
  ['art', /blender|3 ?d|three d|animation|design/],
  ['games', /\bgames?\b|gaming|py ?game/],
  ['contract', /hand ?shake|contract|freelanc/],
  ['mind', /mind ?matrix|android|mobile development/],
  ['vanilla', /vanilla|word ?press|web development internship/],
  ['sales', /sure ?trust|sales ?force|apex/],
  ['intern', /intern|where.*work|companies|employers?/],
  ['oracle', /oracle|\bo ?c ?i\b/],
  ['aws', /\ba ?w ?s\b|amazon/],
  ['google', /google|\bg ?c ?p\b/],
  ['java', /\bjava\b(?! script)|n ?p ?t ?e ?l/],
  ['courses', /coursera|python (course|certif)/],
  ['certs', /certif|credential|badges?|courses?|qualification/],
  ['cloud', /cloud/],
  ['projects', /projects?|has he (built|made|created)|have you (built|made|created)|what did he (build|make)|portfolio|showcase|repos(itor(y|ies))?\b/],
  ['experience', /experience|professional background|job|career|work (history|background)|his work|your work|^work$/],
  ['web', /front ?end|back ?end|full ?stack|web dev|react|java ?script|node|mongo/],
  ['ai', /\ba ?i\b|artificial|machine learning|deep learning|language model|\bm ?l\b|generative|data science/],
  ['skills', /skills?|technolog|programming|coding|code|languages?|python|typescript|kotlin|c plus plus|tech|tools?|stack|expertise|good at/],
  ['name', /full name|his name|name of|what.*karthik.*name/],
  ['bio', /about (karthik|kartik|him|yourself|you|the developer|the author)|who ?(is|s) (he|karthik|kartik|your (owner|creator|developer))|who (made|built|created|developed) you|introduc|what (does he|does karthik|do you) do|background|resume|\bcv\b|bio|profession|role|tell me about|\bka?rth?i[ck]k?\b|samak/]
];

function robotAnswer(heard, memory = {}) {
  const q = String(heard).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  if (/\b(bye|goodbye|stop|quit|exit|cancel|enough|good night|see you|thats all|im done|end (this |the )?(chat|conversation|call))\b/.test(q)) return 'start.bye';
  if (/phone|mobile number|personal (details|data)|address of his home|personal number|whats ?app|home address|private|password|birthday|date of birth|how old|salary|parents|family|girlfriend/.test(q)) return 'start.private';
  if (/who are you|whats? your name|what is your name|your name$|who am i talking to|are you a (bot|robot)/.test(q)) return 'start.who';
  if (/how (are you|is it going)|how do you feel/.test(q)) return 'start.fine';
  if (/what can (i ask|you (do|tell))$|what can i ask you|what can you tell me$|^help$|what should i ask|how (can|do) you help/.test(q)) return 'start.help';

  const found = robotProjects.find(([,pattern]) => pattern.test(q))?.[0];
  const stack = /\b(stack|(?:built|build|made|make) (?:it |this |that )?(with|in|using)|used|use|uses|tools?|tech(nolog\w*)?|frameworks?|libraries|written in|made (it )?with|programming languages?)\b|how (was|did|is).*(build|built|made|coded|make|created|develop)/.test(q);
  const follow = (stack && /\b(stack|tools|technology|technologies|what did he use|how was it made)\b/.test(q) && !/his (tech )?stack|his tools|in general/.test(q)) || /\b(it|that|this|there|that one|the project)\b|^(tech stack|what stack|what tools|what technologies|tell me more|more details|what did (he|you) use|which (tools|technologies|languages)|how did (he|you) build)\b/.test(q);
  if (found) memory.project = found;
  if (found || (memory.project && follow)) return (stack ? 'tools.' : 'builds.') + memory.project;
  if (stack && /\b(it|that project|this project)\b/.test(q)) return 'start.ask';
  if (/what else|any (more|other) projects?|more projects|other projects|tell me more|anything else/.test(q)) return 'profile.more';
  if (/languages?.*(speak|spoken)/.test(q)) return 'profile.languages';
  if (/programming languages?|languages?.*(code|program)|languages? (does|can) (he|you) (know|use)/.test(q)) return 'profile.skills';
  if (/^what languages/.test(q)) return 'profile.languages';
  const match = robotProfile.find(([,pattern]) => pattern.test(q));
  if (match) {
    memory.project = '';
    return 'profile.' + match[0];
  }
  if (/\b(thanks|thank you|awesome|nice|great|cool)\b/.test(q)) return 'start.thanks';
  if (/\b(hi|hello|hey|howdy|namaste|good morning|good evening)\b/.test(q)) return 'start.hello';
  return 'start.unknown';
}

// Play locally generated speech, then open one browser speech-recognition turn.
// No visitor audio or transcript is stored by the site or sent to a portfolio server.
function bindRobot(button, status, notify, duck) {
  const packs = new Map();
  let active = null;

  function getPack(name) {
    if (!packs.has(name)) {
      const path = name === 'text' ? 'robot-replies' : 'voice/' + name;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4400);
      const request = fetch('./gravity/' + path + '.json?v=1', {
        credentials: 'omit', signal: controller.signal
      }).then(r => {
        if (!r.ok) throw Error('Missing robot reply');
        return r.json();
      }).catch(() => {
        packs.delete(name);
        return null;
      }).finally(() => clearTimeout(timeout));
      packs.set(name, request);
    }
    return packs.get(name);
  }

  function release(s) {
    clearTimeout(s.timer);
    const mic = s.mic;
    if (!mic) return;
    s.mic = null;
    mic.onresult = mic.onerror = mic.onend = null;
    try { mic.abort() } catch {}
  }

  function stop() {
    const s = active;
    if (!s) return;
    active = null;
    release(s);
    if (s.clip) {
      s.clip.onended = null;
      try { s.clip.stop() } catch {}
    }
    if (s.utterance) {
      s.utterance.onend = s.utterance.onerror = null;
      window.speechSynthesis.cancel();
    }
    s.ctx?.close().catch(() => {});
    delete button.dataset.voice;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', 'Talk to Karthik’s robot');
    status.textContent = '';
    duck(false);
  }

  function listen(s) {
    if (active !== s) return;
    if (document.hidden) return stop();
    let mic;
    const finish = (key, last = false) => {
      if (active !== s || s.mic !== mic) return;
      release(s);
      if (key) speak(s, key, last || key === 'start.bye');
      else stop();
    };
    try {
      mic = new s.Recognition();
      s.mic = mic;
      mic.lang = 'en-IN';
      mic.continuous = false;
      mic.interimResults = false;
      mic.maxAlternatives = 1;
      mic.onresult = event => {
        if (active !== s || s.mic !== mic) return;
        const heard = event.results[event.resultIndex || 0]?.[0]?.transcript;
        finish(heard?.trim() ? robotAnswer(heard, s.memory) : null);
      };
      mic.onerror = event => {
        if (['aborted','no-speech'].includes(event.error)) return finish(null);
        const denied = ['not-allowed','service-not-allowed','audio-capture'].includes(event.error);
        finish(denied ? 'start.denied' : 'start.retry', true);
      };
      mic.onend = () => finish(null);
      button.dataset.voice = 'listening';
      status.textContent = 'Listening';
      s.timer = setTimeout(() => finish(null), 15000);
      mic.start();
    } catch {
      release(s);
      speak(s, 'start.retry', true);
    }
  }

  async function speak(s, key, last = false) {
    const [group, id] = key.split('.');
    const finished = () => {
      if (active !== s) return;
      clearTimeout(s.timer);
      s.clip = s.utterance = null;
      if (last) return stop();
      button.dataset.voice = 'waiting';
      s.timer = setTimeout(() => listen(s), 180);
    };
    const failed = () => {
      if (active !== s) return;
      stop();
      notify('Voice unavailable on this device');
    };
    button.dataset.voice = 'loading';
    status.textContent = '';
    const [text, pack] = await Promise.all([getPack('text'), s.ctx && getPack(group)]);
    if (active !== s) return;
    const line = text?.[group]?.[id];
    const speaking = () => {
      button.dataset.voice = 'speaking';
      status.textContent = line || 'Speaking';
      s.timer = setTimeout(failed, 12000);
    };
    try {
      if (pack?.[id] && s.ctx.state === 'running') {
        const bytes = Uint8Array.from(atob(pack[id]), ch => ch.charCodeAt(0));
        const buffer = await s.ctx.decodeAudioData(bytes.buffer);
        if (active !== s) return;
        const source = s.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(s.volume);
        source.onended = finished;
        s.clip = source;
        source.start();
        speaking();
        return;
      }
    } catch { /* Fall back to the device voice if MP3 playback fails. */ }
    if (active !== s) return;
    try {
      if (!line || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return failed();
      const u = new SpeechSynthesisUtterance(line);
      u.lang = 'en-IN';
      u.pitch = 1.32;
      u.rate = 1.04;
      u.onend = finished;
      u.onerror = failed;
      s.utterance = u;
      speaking();
      window.speechSynthesis.speak(u);
    } catch { failed() }
  }

  button.addEventListener('click', () => {
    if (active) return stop();
    if (document.hidden || button.closest('[hidden]')) return;
    const s = active = {
      memory: {}, Recognition: window.SpeechRecognition || window.webkitSpeechRecognition
    };
    button.setAttribute('aria-pressed', 'true');
    button.setAttribute('aria-label', 'Stop voice conversation');
    duck(true);
    try {
      const ctx = s.ctx = new (window.AudioContext || window.webkitAudioContext)();
      s.volume = ctx.createGain();
      s.volume.gain.value = .72;
      s.volume.connect(ctx.destination);
      ctx.resume().catch(() => {});
    } catch { /* Speech synthesis also works without Web Audio. */ }
    speak(s, s.Recognition ? 'start.hi' : 'start.unavailable', !s.Recognition);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop() });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() });
  window.addEventListener('pagehide', stop);
  return { stop };
}
