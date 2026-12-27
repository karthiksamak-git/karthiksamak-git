// From repository root: python effects/fetch.py && npm install --no-audit --no-fund --ignore-scripts --prefix effects && node effects/build.cjs
const { build } = require('esbuild');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const hash = require('node:crypto').createHash;
const root = __dirname;
const output = path.resolve(root, '../gravity/threeui');
const read = name => fs.readFileSync(path.resolve(root,name),'utf8');
const pinned = require('./sha256.json');
for(const [file,digest] of Object.entries(pinned)){
  assert.equal(hash('sha256').update(read(file)).digest('hex'),digest,file);
}

// Retain the complete cloud canvas + WebGL script (including mouse and resize).
// The rest of the canonical HTML is an unrelated marketing page. The frame
// needs no network access. Only the isolated canvas is in the delivered page.
function effectDocument(html) {
  const canvas=html.match(/<canvas id="c"[^>]*><\/canvas>/)[0];
  const script=html.match(/\/\/ --- WebGL Background Canvas ---[\s\S]*?(?=<\/script>)/)[0];
  assert(script.includes('gl.drawArrays') && script.includes('requestAnimationFrame(frame);'));
  return '<!doctype html><html><head><meta charset="UTF-8"></head><body>'+canvas+
    '<script>'+read('frame.js')+'\nif (window.cloudReady) {\n'+script+'\n}</script></body></html>';
}

const sources = {
  name:'threeui-boundary',
  setup(ctx){
    ctx.onResolve({filter:/\.html\?raw$/},({path:spec,resolveDir})=>({
      path:path.resolve(resolveDir,spec.slice(0,-4)),namespace:'effect-text'
    }));
    ctx.onLoad({filter:/.*/,namespace:'effect-text'},({path:file})=>{
      // The upstream modules also import unrelated screens outside both
      // registries. Never fetch, evaluate or allocate those additional scenes.
      const key=path.relative(root,file).split(path.sep).join('/');
      if(!Object.hasOwn(pinned,key)) return {loader:'text',contents:''};
      const html=read(file);
      return {loader:'text',contents:file.endsWith('strata-cloud.html')?effectDocument(html):html};
    });
    ctx.onLoad({filter:/[/\\]crtRenderer\.ts$/},({path:file})=>{
      // Only the 19 rows of copy change. Render code after COLORS stays identical.
      const code=read(file);
      const a=code.indexOf('const LOG: Segment[][] = ['), b=code.indexOf('const COLORS =');
      assert(a>0 && b>a);
      return {loader:'ts',contents:code.slice(0,a)+read('transmission.ts')+'\n'+code.slice(b)};
    });
  }
};
(async()=>{
  const result=await build({
    absWorkingDir:root,entryPoints:['scene.tsx'],bundle:true,format:'esm',splitting:true,
    jsx:'automatic',target:'es2020',minify:true,legalComments:'inline',
    define:{'process.env.NODE_ENV':'"production"'},outdir:output,plugins:[sources],
    chunkNames:'[name]-[hash]',metafile:true
  });
  fs.copyFileSync(path.join(root,'src/shaders/threeui.css'),path.join(output,'threeui.css'));
  const notices=['ThreeUI · Meng To · https://threeui.com/ · CRT and Portal Field\n'+read('ThreeUI-LICENSE.txt')];
  for(const name of ['react','react-dom','scheduler'])notices.push(name+'\n'+fs.readFileSync(path.join(path.dirname(require.resolve(name)),'LICENSE'),'utf8'));
  fs.writeFileSync(path.join(output,'NOTICE.txt'),notices.join('\n\n').replace(/\r\n/g,'\n'));
  const files=[...Object.keys(result.metafile.outputs).map(x=>path.basename(x)),'threeui.css','NOTICE.txt'];
  fs.writeFileSync(path.join(root,'build-files.json'),JSON.stringify(files.sort(),null,2)+'\n');
  console.log('Checked '+Object.keys(pinned).length+' upstream files. Built '+files.length+' local assets.');
})().catch(e=>{console.error(e);process.exitCode=1});
