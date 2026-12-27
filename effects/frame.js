// The sandbox deliberately has no same-origin access. Relay position only.
const surface = document.getElementById('c');
const notify = state => parent.postMessage({portfolioCloud:state},'*');
window.cloudReady = !!surface.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true});
if (!window.cloudReady) notify('unavailable');
else {
  window.addEventListener('message',event=>{
    if(event.source!==parent) return;
    const xy=event.data?.cloudXY;
    if(!Array.isArray(xy)||xy.length!==2||!xy.every(Number.isFinite))return;
    document.dispatchEvent(new MouseEvent('mousemove',{clientX:xy[0],clientY:xy[1]}));
  });
  surface.addEventListener('webglcontextlost',e=>{e.preventDefault();notify('loss')});
  window.addEventListener('load',()=>requestAnimationFrame(()=>notify('ready')),{once:true});
}
