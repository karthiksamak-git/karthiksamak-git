// A single shy visitor. No actors, frame loop or hit targets while it's away.
function occasionalVisitor(options) {
  if (!options.visitors || !Element.prototype.animate) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const between = (low, high) => low + Math.random() * (high - low);
  const { visitorMinSeconds: min, visitorMaxSeconds: max } = options;
  const configured = Number.isSafeInteger(min) && Number.isSafeInteger(max) &&
    min >= 1 && max <= 86400 && min <= max;
  let timer = 0, generation = 0, guest = null, lastSide = '', lastScroll = -5000;
  let mouseX = -500, mouseY = -500;
  const available = () => !document.hidden && !reduced.matches &&
    document.getElementById('arrival').hidden && !document.body.matches('.paused,.inFlight') &&
    !document.querySelector('dialog[open],#bot[aria-pressed="true"],textarea:focus,input:focus,[contenteditable]:focus') &&
    performance.now() - lastScroll > 1600;
  // Older editions have shorter waits on arrival and after an interrupted visit.
  // Once set in the editor, the same range applies to every countdown.
  function schedule(low = 45, high = 110) {
    clearTimeout(timer);
    timer = 0;
    if (document.hidden || reduced.matches) return;
    const wait = configured ? between(min, max) : between(low, high);
    timer = setTimeout(visit, wait * 1000);
  }
  function decide() {
    const w = innerWidth, h = innerHeight;
    const size = Math.round(between(.93, 1.05) * Math.min(115, Math.max(77, Math.min(w,h) * .151)));
    const protectedAreas = [...document.querySelectorAll(
      '#tabs,#bar > *, .pane:not([hidden]) :is(h1,h2,h3,p,button,a,label,textarea,.kicker,.tile,.job,.location,#crowd,.monitor,#globeBox,#orbiter,#botCard)'
    )].map(el => el.getBoundingClientRect()).filter(b => b.height && b.width && b.top < h && b.bottom > 0);
    const sides = ['left', 'right', 'top'].filter(side => side !== lastSide);
    if (Math.random() < .5) sides.reverse();
    for (const side of sides) {
      const top = side === 'top';
      const sign = side === 'right' ? -1 : 1;
      if (!top && h < 370) continue;
      for (let tryNo = 0; tryNo < 10; tryNo++) {
        const pos = Math.round(top ? between(w * .24,w * .76) - size/2 : between(88, h - size - 110));
        const reach = Math.round(size * (top ? .765 : between(.545,.625)));
        const x = top ? pos : sign === 1 ? 0 : w - reach;
        const y = top ? 0 : pos;
        const right = x + (top ? size : reach), bottom = y + (top ? reach : size);
        if (protectedAreas.some(b => b.left < right+5 && b.right > x-5 && b.top < bottom+5 && b.bottom > y-5)) continue;
        if (mouseX > x-110 && mouseX < right+110 && mouseY > y-100 && mouseY < bottom+100) continue;
        return { side, size, top, sign, reach, pos };
      }
    }
  }
  function retreat(immediate = false) {
    const actor = guest;
    if (!actor) return;
    guest = null;
    clearTimeout(actor.leave);
    const { box, hide, motion } = actor;
    if (immediate || reduced.matches || document.hidden) {
      motion.cancel();
      box.remove();
    } else {
      const from = getComputedStyle(box).transform;
      motion.cancel();
      const recoil = box.animate([{ transform: from }, { transform: hide }], {
        duration: between(134, 185), easing: 'cubic-bezier(.45,0,.34,1)', fill: 'both'
      });
      recoil.onfinish = recoil.oncancel = () => box.remove();
    }
    schedule();
  }
  async function visit() {
    if (!available()) { schedule(13, 30); return; }
    timer = 0;
    const stamp = ++generation;
    const face = new Image();
    face.src = './gravity/watch.webp?v=1';
    face.alt = '';
    try { await face.decode(); } catch { if (stamp === generation) schedule(); return; }
    if (stamp !== generation) return;
    if (!available()) { schedule(14, 31); return; }
    const spot = decide();
    if (!spot) { schedule(19, 43); return; }
    const { side, size, top, sign, reach, pos } = spot;
    lastSide = side;
    const box = document.createElement('div');
    box.dataset.visitor = side;
    box.inert = true;
    box.setAttribute('aria-hidden','true');
    Object.assign(box.style, {
      position:'fixed', zIndex:'9', pointerEvents:'none', width:size+'px', height:size+'px',
      left: top ? pos+'px' : sign === 1 ? -size+'px' : '100%',
      top: top ? -size+'px' : pos+'px', willChange:'transform', contain:'layout style'
    });
    face.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 5px #0009)';
    face.style.transform = top ? 'rotate(180deg)' : 'scaleX('+sign+')';
    const pose = (amount, angle) => 'translate3d('+(top?0:sign*reach*amount)+'px,'+
      (top?reach*amount:0)+'px,0) rotate('+(angle*sign)+'deg)';
    const hide = pose(-.17,0);
    box.style.transform = hide;
    box.append(face);
    document.body.append(box);
    const tilt = top ? between(-7,7) : between(15,22);
    const duration = between(1580, 2480);
    const motion = box.animate([
      { transform:hide, offset:0, easing:'ease-out' },
      { transform:pose(.63,tilt*.52), offset:.32, easing:'ease-in-out' },
      { transform:pose(.66,tilt*.59), offset:.48, easing:'ease-in-out' },
      { transform:pose(1,tilt), offset:.78, easing:'ease-in-out' },
      { transform:pose(.965,tilt+3), offset:1 }
    ], {duration,fill:'both'});
    guest = { box, hide, motion, leave:setTimeout(() => retreat(),duration+between(540,1260)) };
  }
  function react(event) {
    const dx = event.clientX - mouseX, dy = event.clientY - mouseY;
    mouseX = event.clientX;
    mouseY = event.clientY;
    if (!guest) return;
    const r = guest.box.getBoundingClientRect();
    const x = r.left + r.width/2 - mouseX, y = r.top + r.height/2 - mouseY;
    const distance = Math.hypot(x,y);
    const toward = dx*x + dy*y;
    if (distance < r.width * 1.58 || (distance < r.width * 2.65 &&
        toward > distance * Math.max(1, Math.hypot(dx,dy)*.85))) retreat();
  }
  function interrupt() { generation++; if (guest) retreat(); else if (!timer) schedule(); }
  function suspend() { generation++; retreat(true); clearTimeout(timer); timer=0; }
  function restart() { suspend(); schedule(18,45); }
  addEventListener('pointermove',react,{passive:true});
  addEventListener('pointerdown',interrupt,{passive:true});
  addEventListener('keydown',interrupt);
  addEventListener('scroll',()=>{lastScroll=performance.now();if(guest)retreat()},{passive:true});
  addEventListener('hashchange',interrupt); // Keep the current countdown across sections.
  addEventListener('resize',()=>retreat(true));
  addEventListener('pagehide',suspend);
  addEventListener('pageshow',e=>{if(e.persisted)restart()});
  document.addEventListener('visibilitychange',restart);
  reduced.addEventListener('change',restart);
  schedule(13, 34);
}
