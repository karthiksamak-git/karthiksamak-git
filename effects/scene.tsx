import React, {lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';

const Home = lazy(()=>import('./HomeSky').then(m=>({default:m.HomeSky})));
const Screen = lazy(()=>import('./BoothDisplay').then(m=>({default:m.BoothDisplay})));
class Fallback extends React.Component {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.off()}
  render(){return this.state.failed?null:this.props.children}
}

const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const placements = [
  {node:document.getElementById('cloudLayer'),route:'home',View:Home},
  {node:document.getElementById('boothScreen'),route:'contact',View:Screen}
];
for (const {node,route,View} of placements){
  if(!node)continue;
  let root=null, visible=false, attempts=0, blocked=false, retry=0, raf=0;
  let x=0,y=0;
  const home=route==='home';
  const allowed=()=>visible && !document.hidden && !quiet.matches && !blocked &&
      document.body.dataset.active===route && !document.body.classList.contains('paused');
  function position(e){
    if(!root || !home || e.pointerType==='touch')return;
    x=e.clientX;y=e.clientY;
    if(!raf)raf=requestAnimationFrame(()=>{
      raf=0;
      const r=node.getBoundingClientRect();
      node.querySelector('iframe')?.contentWindow?.postMessage({cloudXY:[x-r.left,y-r.top]},'*');
    });
  }
  function teardown(){
    clearTimeout(retry);
    cancelAnimationFrame(raf);raf=0;
    delete node.dataset.on;
    if(root){const old=root;root=null;old.unmount()}
    if(home)window.removeEventListener('pointermove',position);
  }
  function sync(){
    if(!allowed()){teardown();return}
    if(root)return;
    root=createRoot(node.querySelector('.mount'));
    root.render(<Fallback off={()=>queueMicrotask(disable)}><Suspense fallback={null}><View/></Suspense></Fallback>);
    if(home)window.addEventListener('pointermove',position,{passive:true});
  }
  function disable(){blocked=true;teardown()}
  function loss(e){
    e?.preventDefault();
    teardown();
    if(++attempts>1){blocked=true;return}
    retry=setTimeout(sync,750);
  }
  if(home){
    window.addEventListener('message',e=>{
      if(!root||!e.source||e.source!==node.querySelector('iframe')?.contentWindow)return;
      if(e.data?.portfolioCloud==='ready')node.dataset.on='true';
      if(e.data?.portfolioCloud==='unavailable')disable();
      if(e.data?.portfolioCloud==='loss')loss();
    });
  }else{
    node.addEventListener('webglcontextlost',loss,true);
    new MutationObserver(()=>{
      if(root&&node.querySelector('.crt-terminal > canvas'))node.dataset.on='true';
    }).observe(node,{childList:true,subtree:true});
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(node);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-active','class']});
  quiet.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',teardown);
  window.addEventListener('pageshow',sync);
}
