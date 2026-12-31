'use strict';

// One output for the ambient score, dock notes and the comet. No samples or requests.
function portfolioInstruments(ctx) {
  const output = ctx.createGain();
  const music = ctx.createGain();
  const echo = ctx.createDelay(2);
  const feedback = ctx.createGain();
  output.gain.value = .54;
  music.gain.value = .8;
  feedback.gain.value = .26;
  echo.delayTime.value = .84;
  music.connect(output);
  music.connect(echo);
  echo.connect(feedback);
  feedback.connect(echo);
  feedback.connect(output);
  output.connect(ctx.destination);

  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const notes = [72, 74, 76, 79, 81].map(hz);
  const air = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = air.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function stereo(from, to = from, duration = 0) {
    if (!ctx.createStereoPanner) return output;
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(from, ctx.currentTime);
    if (duration) pan.pan.linearRampToValueAtTime(to, ctx.currentTime + duration);
    pan.connect(output);
    return pan;
  }

  function note(dest, at, pitch, peak, attack, length, startPitch = pitch) {
    const voice = ctx.createOscillator();
    const env = ctx.createGain();
    voice.frequency.setValueAtTime(startPitch, at);
    if (startPitch !== pitch) voice.frequency.exponentialRampToValueAtTime(pitch, at + length * .56);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + attack);
    env.gain.exponentialRampToValueAtTime(.00006, at + length);
    env.gain.linearRampToValueAtTime(0, at + length + .012);
    voice.connect(env);
    env.connect(dest);
    voice.start(at);
    voice.stop(at + length + .016);
  }

  let beat = 0;
  function phrase() {
    const t = ctx.currentTime;
    const chord = [[45,52,59,60,64],[41,48,55,60,64],[48,55,59,62,67],[43,50,57,60,62]][Math.floor(beat / 4) % 4];
    if (beat % 4 === 0) chord.forEach((m, i) => note(music, t + i * .14, hz(m), .059, .9, 9));
    const k = [3,2,4,1,2,3,4,3,4,2,3,1,2,4,3,2][beat % 16];
    note(music, t, hz(chord[k]+12), .047, .64, 4);
    if (beat % 3 === 0) note(music, t + .84, hz(chord[2]+12), .031, .48, 3);
    beat++;
  }

  // Five glass notes follow the order of the dock. Keep the attack light,
  // then let a quieter octave ring out just behind it.
  let lastNote = -1;
  function hover(index) {
    const t = ctx.currentTime, f = notes[index];
    if (!f || t - lastNote < .045) return;
    lastNote = t;
    const pan = stereo((index - 2) * .17);
    note(pan, t, f, .092, .009, .35, f * 1.012);
    note(pan, t, f * 2.006, .022, .005, .15);
    note(pan, t + .063, f, .022, .013, .41);
  }

  let flight;
  function cancelFlight() {
    if (!flight) return;
    flight.gain.setTargetAtTime(0, ctx.currentTime, .012);
    flight = null;
  }
  function travel(index, direction, length) {
    cancelFlight();
    const t = ctx.currentTime, crest = t + length * .30;
    const f = notes[index] || notes[2];
    flight = ctx.createGain();
    flight.connect(stereo(-.46 * direction, .46 * direction, length * .73));

    // The sweep reaches its brightest point at the visual scene swap.
    const wind = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain();
    wind.buffer = air;
    filter.type = 'bandpass';
    filter.Q.value = .82;
    filter.frequency.setValueAtTime(240, t);
    filter.frequency.exponentialRampToValueAtTime(2250, crest);
    filter.frequency.exponentialRampToValueAtTime(330, t + length * .87);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(.31, crest);
    env.gain.exponentialRampToValueAtTime(.0001, t + length * .94);
    wind.connect(filter);
    filter.connect(env);
    env.connect(flight);
    wind.start(t);
    wind.stop(t + length);
    note(flight, t, f / 8, .105, length * .23, length * .88, f / 3);
    note(flight, crest, f / 2, .066, .024, length * .72);
    note(flight, crest + .046, f * .75, .036, .027, length * .62);
  }

  // Engine, fly-by and a resolving chord. All use the same opt-in mixer.
  function rocket(back, length) {
    cancelFlight();
    const t = ctx.currentTime, peak = t + .62 * length;
    const dir = back ? -1 : 1, f = back ? hz(57) : hz(60);
    flight = ctx.createGain();
    flight.connect(stereo(-.26 * dir, .23 * dir, length * .67));
    const wind = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), env = ctx.createGain();
    wind.buffer = air;
    wind.loop = true;
    tone.type = 'lowpass';
    tone.Q.value = .55;
    tone.frequency.setValueAtTime(90, t);
    tone.frequency.exponentialRampToValueAtTime(490, t + length * .18);
    tone.frequency.exponentialRampToValueAtTime(2850, peak);
    tone.frequency.exponentialRampToValueAtTime(160, t + length * .92);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(.62, t + length * .14);
    env.gain.linearRampToValueAtTime(.27, peak);
    env.gain.exponentialRampToValueAtTime(.0001, t + length * .93);
    wind.connect(tone);tone.connect(env);env.connect(flight);
    wind.start(t);wind.stop(t + length);
    note(flight, t, f / 2, .155, length * .14, length * .62, f / 6);
    note(flight, t + length * .24, f * 1.5, .054, length * .37, length * .53, f / 3);
    [1,1.5,2].forEach((k,i)=>note(flight, peak + i * .117, f * k, .048, .09, length * .34));
  }

  // Short filtered mechanical taps share the user's sound switch with the dock.
  let lastTap = -1;
  function typeKey(kind) {
    const t = ctx.currentTime;
    if (kind === 'post') {
      note(output, t, 740, .10, .004, .08, 510);
      note(output, t + .055, 1090, .08, .003, .13, 900);
      return;
    }
    if (t - lastTap < .033) return;
    lastTap = t;
    const tap = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
    band.type = 'bandpass';
    band.frequency.value = (kind === 'erase' ? 780 : 1750) + Math.random() * 400;
    band.Q.value = 1.1;
    tap.buffer = air;
    tap.connect(band); band.connect(gain); gain.connect(output);
    gain.gain.setValueAtTime(.19, t);
    gain.gain.exponentialRampToValueAtTime(.0001, t + .042);
    tap.start(t, Math.random() * .8, .045);
    note(output, t, kind === 'erase' ? 220 : 390, .045, .001, .023, 760);
  }

  return { phrase, hover, travel, cancelFlight, rocket, typeKey,
    duck(on) { output.gain.setTargetAtTime(on ? .072 : .54, ctx.currentTime, .07) },
    fade() { output.gain.setTargetAtTime(0, ctx.currentTime, .009) }
  };
}

// A deliberate click is the only path that creates an AudioContext.
// A fresh session after mute prevents old notes and delays from replaying.
function bindPortfolioSound(button, notify) {
  let session = null, ducked = false;
  function stop(immediate = false) {
    const old = session;
    if (!old) return;
    session = null;
    button.setAttribute('aria-pressed', 'false');
    clearInterval(old.timer);
    const close = () => old.ctx.close().catch(() => {});
    if (immediate || old.ctx.state !== 'running' || !old.voices) close();
    else { old.voices.fade(); setTimeout(close, 85) }
  }
  function failed(s) {
    if (session !== s) return;
    stop(true);
    notify('Audio unavailable on this device');
  }
  function play(part, ...args) {
    const s = session;
    if (part === 'duck') {
      ducked = args[0];
      s?.voices?.duck(ducked);
      return;
    }
    if (!s?.voices || document.hidden || s.ctx.state !== 'running') return;
    try { s.voices[part](...args) } catch { failed(s) }
  }
  button.addEventListener('click', async () => {
    if (session) { stop(); return }
    let s = null;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      session = s = { ctx };
      button.setAttribute('aria-pressed', 'true');
      await ctx.resume();
      if (s !== session) return;
      s.voices = portfolioInstruments(ctx);
      if (ducked) s.voices.duck(true);
      s.voices.phrase();
      s.timer = setInterval(() => play('phrase'), 1680);
    } catch { failed(s) }
  });
  document.addEventListener('visibilitychange', () => {
    const s = session;
    if (!s) return;
    if (document.hidden) s.voices?.cancelFlight();
    const action = document.hidden ? s.ctx.suspend() : s.ctx.resume();
    action.catch(() => failed(s));
  });
  window.addEventListener('pagehide', () => stop(true));
  return play;
}
