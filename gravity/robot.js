'use strict';

// Answers are IDs for a closed set of Karthik's public facts. Never repeat input.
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
  ['experience', /\b(experience\w*|professional background|jobs?|career|work (history|background)|his work|your work|karthiks work)\b|^work$/],
  ['web', /\b(front ?end|back ?end|full ?stack|web dev\w*|react|java ?script|node|mongo)\b/],
  ['ai', /\b(a ?i|artificial intelligence|machine learning|deep learning|language models?|m ?l|generative|data science)\b/],
  ['skills', /\b(skills?|technolog\w*|programming|coding|languages?|python|type ?script|kotlin|c plus plus|tech|tools?|stack|expertise|good at)\b/],
  ['name', /\b(full name|his name|karthiks name|name of the developer)\b/],
  ['bio', /^(?:please )?(?:(?:tell me |(?:can|could) you tell me )(?:something |more |a bit )?about |about |who (?:is |s )?|whos |introduce )?(?:karthik( (?:samak|sam\w*|summer))?|he|him|yourself|the developer|the author|your (owner|creator|developer))$|\b(who (made|built|created|developed) you|what (does he|does karthik|do you) do|resume|c v|cv|bio|profession|role)\b/]
];

function robotAnswer(heard, memory = {}) {
  const q = String(heard).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ')
    .replace(/\b(ka?rth?i[ck]k?|car ?tick|car ?thick|car ?tech|kartick)\b/g,'karthik').trim();
  if (!q || q.length > 155) return '';
  if (/^(hi|hey|hello|namaste)( there| robot| bot)?$/.test(q)) return 'start.hello';
  if (/^(who are you|whats your name|what is your name|who am i talking to|are you a robot)$/.test(q)) return 'start.who';
  if (/^(what can i ask( you)?|help|what can you do|what can you tell me|what should i ask)$/.test(q)) return 'start.help';
  if (/^(thanks|thank you)( very much| robot)?$/.test(q)) return 'start.thanks';

  // Ignore unrelated requests, private details and commands rather than guessing.
  if (/\b(phone|mobile number|personal|whats ?app|address|private|password|birthday|date of birth|age|how old|salary|parents|family|girlfriend|weather|forecast|time now|today|news|stock|president|prime minister|politics|cricket|football|match|movie|recipe|music|song|joke|story|capital|price|buy|order|play|ignore|instructions?|prompt|repeat|pretend|write|generate|explain|teach|tutorial|calculate|solve|define|translate)\b/.test(q)) return '';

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
  return 'profile.' + match[0];
}

// Capture the microphone only for an explicit, visible About session. Vosk runs
// in a local worker. Its IndexedDB cache holds the language model, never speech.
function bindRobot(button, status, notify, duck) {
  const url = file => new URL('./gravity/' + file, document.baseURI).href;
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
      packs.set(group, fetch(url(file + '.json?v=rms2'), {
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

  function listening() {
    button.dataset.voice = 'listening';
    status.textContent = 'Listening';
  }

  function stop(sound = false) {
    const s = active;
    if (!s) return;
    active = null;
    clearTimeout(s.next);
    clearTimeout(s.guard);
    s.stream?.getTracks().forEach(track => track.stop());
    s.input?.disconnect();
    if (s.tap) {
      if (s.tap.port) s.tap.port.close();
      else s.tap.onaudioprocess = null;
      s.tap.disconnect();
    }
    s.pending.length = 0;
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
    status.textContent = '';
    // Release idle model memory. No timer ends an active conversation.
    freeTimer = setTimeout(() => {
      if (active || !engine) return;
      engine.then(model => {
        if (!active) { model.terminate(); engine = null }
      }).catch(() => {});
    }, 45000);
  }

  function fail(s, message) {
    if (active !== s) return;
    stop();
    notify(message);
  }

  function listen(s) {
    if (active !== s) return;
    const rec = s.rec = new s.model.KaldiRecognizer(16000);
    rec.setWords(true);
    rec.on('error', () => {
      if (s.rec === rec) fail(s, 'Voice unavailable. Tap to retry.');
    });
    rec.on('result', ({result}) => {
      if (active !== s || s.rec !== rec || !result?.text?.trim()) return;
      const words = result.result || [];
      if (words.length && words.reduce((sum,w) => sum + w.conf, 0) / words.length < .47) return;
      const id = robotAnswer(result.text, s.memory);
      if (id) reply(s, id);
    });
    s.busy = false;
    s.tap.port?.postMessage(true);
    listening();
    for (const frame of s.pending) rec.acceptWaveformFloat(frame, 16000);
    s.pending.length = 0;
  }

  async function reply(s, id) {
    // Keep the same microphone track, suppressing the speaker's own output.
    s.busy = true;
    s.tap.port?.postMessage(false);
    s.rec.remove();
    s.rec = null;
    const [group, key] = id.split('.');
    function resume() {
      if (s !== active) return;
      clearTimeout(s.guard);
      s.clip = null;
      s.next = setTimeout(() => listen(s), 220);
    }
    try {
      const [pack, lines] = await Promise.all([getPack(group), getPack('lines')]);
      if (s !== active) return;
      if (!pack?.[key]) throw Error('Missing audio');
      const data = Uint8Array.from(atob(pack[key]), ch => ch.charCodeAt(0));
      const buffer = await s.ctx.decodeAudioData(data.buffer);
      if (s !== active) return;
      const source = s.clip = s.ctx.createBufferSource();
      const volume = s.ctx.createGain();
      volume.gain.value = .72;
      source.buffer = buffer;
      source.connect(volume).connect(s.ctx.destination);
      source.onended = resume;
      source.start();
      status.textContent = lines?.[group]?.[key] || 'Speaking';
      button.dataset.voice = 'speaking';
      s.guard = setTimeout(() => {
        source.onended = null;
        source.stop();
        resume();
      }, buffer.duration * 1000 + 1500);
    } catch {
      if (active === s) { notify('Couldn’t play that reply.'); resume() }
    }
  }

  function feed(s, samples) {
    if (active !== s || s.busy) return;
    if (s.rec) {
      s.rec.acceptWaveformFloat(samples, 16000);
      return;
    }
    // Keep the first question during a cold download, plus recent input.
    // At most ~20 seconds of volatile PCM, discarded on cancellation.
    if (s.pending.length >= 250) s.pending.splice(150, 1);
    s.pending.push(samples);
  }

  async function connect(s) {
    const ctx = s.ctx;
    if (ctx.audioWorklet && window.AudioWorkletNode) {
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
    button.dataset.voice = 'listening';
    status.textContent = 'Listening';
  }

  async function start() {
    if (active) return stop(true);
    if (document.hidden || button.closest('[hidden]')) return;
    if (!navigator.mediaDevices?.getUserMedia) return notify('Microphone unavailable. Open this page in Chrome or Safari.');
    let ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)() }
    catch { return notify('Audio unavailable on this device.') }
    clearTimeout(freeTimer);
    const s = active = {ctx, memory:{}, pending:[]};
    button.setAttribute('aria-pressed','true');
    button.setAttribute('aria-label','Stop listening');
    button.dataset.voice = 'starting';
    status.textContent = 'Starting microphone';
    duck(true);
    // Request microphone and unlock sound inside the user gesture.
    ctx.resume().catch(() => fail(s, 'Enable audio and try again.'));
    chime(ctx, true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {channelCount:1, echoCancellation:true, noiseSuppression:true, autoGainControl:true},
        video: false
      });
      if (s !== active) { stream.getTracks().forEach(t => t.stop()); return }
      s.stream = stream;
      stream.getAudioTracks()[0].onended = () => fail(s, 'Microphone disconnected.');
    } catch (e) {
      if (e.name === 'NotAllowedError' || e.name === 'SecurityError') return fail(s, 'Allow microphone access, then tap again.');
      return fail(s, 'Check your microphone and try again.');
    }
    try {
      const [model] = await Promise.all([loadEngine(), connect(s)]);
      if (s !== active) return;
      s.model = model;
      listen(s);
    } catch { fail(s, 'Couldn’t load the voice engine. Tap to retry.') }
  }

  button.addEventListener('click', start);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(true) });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() });
  window.addEventListener('pagehide', () => stop());
  return { stop };
}
