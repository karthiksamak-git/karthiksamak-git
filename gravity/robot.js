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
  ['experience', /\b(experience\w*|professional background|jobs?|career|work (history|background)|his (previous |past )?work|your work|karthiks work)\b|^work$/],
  ['web', /\b(front ?end|back ?end|full ?stack|web dev\w*|react|java ?script|node|mongo)\b/],
  ['ai', /\b(a ?i|artificial intelligence|machine learning|deep learning|language models?|m ?l|generative|data science)\b/],
  ['skills', /\b(skills?|technolog\w*|programming|coding|languages?|python|type ?script|kotlin|c plus plus|tech|tools?|stack|expertise|good at)\b/],
  ['name', /\b(full name|his name|karthiks name|name of the developer)\b/],
  ['bio', /^(?:please )?(?:(?:tell me |tell |(?:can|could) you tell me )(?:something |more |a bit )?about |about |who (?:is |s )?|whos |introduce )?(?:karthik( (?:samak|sam\w*|summer))?|he|him|yourself|your self|the developer|the author|your (owner|creator|developer))$|\b(who (made|built|created|developed) you|what (does he|does karthik|do you) do|resume|c v|cv|bio|profession|role)\b/]
];

function robotAnswer(heard, memory = {}) {
  let q = String(heard).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ')
    .replace(/\b(ka?rth?i[ck]k?|car ?tick|car ?thick|car ?tech|kartick|car ?thik)\b/g,'karthik').trim();
  if (!q || q.length > 155) return '';
  q = q.replace(/^(?:(?:um|uh|okay|ok|well) )+/, '').replace(/ (?:please|thanks|thank you)$/, '');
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
function bindRobot(button, status, notify, duck) {
  const url = file => new URL('./gravity/' + file, document.baseURI).href;
  const cue = document.getElementById('voiceCue');
  const caption = document.getElementById('voiceState');
  function label(text, accessible = text) {
    if (caption) caption.textContent = text;
    status.textContent = accessible;
  }
  function show(state, text, accessible) {
    button.dataset.voice = state;
    label(text, accessible);
  }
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
      packs.set(group, fetch(url(file + '.json?v=hear3'), {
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
    clearTurn(s);
    clearTimeout(s.slow);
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
    label('');
    cue?.style.removeProperty('--input');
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

  function clearTurn(s) {
    clearTimeout(s.partialTimer);
    clearTimeout(s.hintTimer);
    s.partial = '';
  }

  function ready(s) {
    if (s !== active || !s.rec || !s.frames || s.ctx.state !== 'running') return;
    if (!s.announced) {
      // The startup sound means both the input and the language model are ready.
      s.announced = true;
      chime(s.ctx, true);
    }
    show('listening', 'Listening');
  }

  function missed(s) {
    if (active !== s || !s.rec) return;
    clearTimeout(s.hintTimer);
    label('Try “Tell me about his projects”');
    s.hintTimer = setTimeout(() => {
      if (active === s && s.rec) label('Listening');
    }, 3500);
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
    if (!frames.length || text.split(' ').length > 9 || /weather|news|joke|president|price|password|phone|private/.test(text)) return missed(s);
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
      else missed(s);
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
    } catch { return fail(s, 'Voice unavailable. Tap to retry.') }
    rec.on('error', () => {
      if (s.rec === rec) fail(s, 'Voice unavailable. Tap to retry.');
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
      const id = greeting ? robotAnswer('hi', s.memory)
        : text && confidence >= .27 ? robotAnswer(text, s.memory) : '';
      if (id) reply(s, id);
      else retryShort(s, frames, text);
    });
    s.busy = false;
    if (s.announced) s.tap.port?.postMessage(true);
    ready(s);
    for (const frame of s.pending) processFrame(s, frame);
    s.pending.length = 0;
  }

  async function reply(s, id) {
    // Keep the same microphone track, suppressing the speaker's own output.
    releaseRetry(s);
    s.busy = true;
    show('reply','Getting reply…');
    cue?.style.removeProperty('--input');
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
      show('speaking', 'Speaking', lines?.[group]?.[key]);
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
    s.frames++;
    if (s.frames === 1 && !s.announced) ready(s);
    let power = 0;
    for (let i = 0; i < samples.length; i++) power += samples[i] * samples[i];
    const rms = Math.sqrt(power / (samples.length || 1));
    if (rms > .00005) s.lastSound = performance.now();
    const meter = Math.min(1, Math.max(0, Math.sqrt(rms * 29) - .05));
    cue?.style.setProperty('--input',meter.toFixed(2));
    if (s.announced && s.rec && !s.partial && !s.hintTimer) {
      const quiet = performance.now() - s.lastSound > 7500;
      const next = quiet ? 'No input · Check your mic' : 'Listening';
      if (caption?.textContent !== next) label(next);
    }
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
        connect(s, true).catch(() => fail(s, 'Check your microphone and try again.'));
      } else fail(s, 'No microphone input. Check your mic and try again.');
    }, 2200);
  }

  async function start() {
    if (active) return stop(true);
    if (document.hidden || button.closest('[hidden]')) return;
    if (!navigator.mediaDevices?.getUserMedia) return notify('Microphone unavailable. Open this page in Chrome or Safari.');
    let ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)() }
    catch { return notify('Audio unavailable on this device.') }
    clearTimeout(freeTimer);
    const s = active = {
      ctx, memory:{}, pending:[], recent:[], frames:0, lastSound:performance.now(),
      floor:.0006, voiced:0, quiet:0
    };
    button.setAttribute('aria-pressed','true');
    button.setAttribute('aria-label','Stop listening');
    show('starting','Waiting for microphone…');
    duck(true);
    // Request microphone and unlock sound inside the user gesture.
    ctx.resume().then(() => {
      if (!s.announced) ready(s);
    }).catch(() => fail(s, 'Enable audio and try again.'));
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
      show('starting','Loading voice…');
      s.slow = setTimeout(() => {
        if (active === s && !s.announced) label('Loading voice · 47 MB on first use');
      }, 5000);
      getPack('lines');
      getPack('start');
      getPack('profile');
      const [model] = await Promise.all([loadEngine(), connect(s)]);
      clearTimeout(s.slow);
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
