import{b as h,d as L,e as C}from"./chunk-UYNRH3XT.js";var s=h(L());var T=`
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;var w=`
                uniform float u_time;
                uniform vec2 u_resolution;
                uniform float u_interactive_fidelity;
                varying vec2 vUv;

                mat2 rotate2d(float _angle){
                    return mat2(cos(_angle),-sin(_angle),
                                sin(_angle),cos(_angle));
                }

                void main() {
                    vec2 p = vUv * 2.0 - 1.0;
                    p.x *= u_resolution.x / u_resolution.y;
                    p = rotate2d(0.55) * p;

                    vec3 color = vec3(0.0);
                    float spread = 0.06 * (0.3 + u_interactive_fidelity * 0.7);

                    for(int i = 0; i < 3; i++) {
                        float offset = float(1 - i) * spread;
                        float y = p.y + offset + (sin(p.x * 2.5 - u_time * 1.5) * 0.12);
                        float wave = smoothstep(0.85, 0.99, sin(y * 6.0 + u_time * 2.0) * 0.5 + 0.5);
                        
                        // Modulating color mixing logic for the violet-indigo theme
                        if(i == 0) color.r += wave * 1.2; 
                        if(i == 1) color.g += wave * 0.5; 
                        if(i == 2) color.b += wave * 1.8; 
                    }

                    float vignette = exp(-length(vUv * 2.0 - 1.0) * 0.8);
                    color *= vignette;

                    gl_FragColor = vec4(color, 1.0);
                }
            `;var E=h(C()),y={speed:1,fidelity:.5,scale:1,brightness:1,opacity:1,hue:0,saturation:1};function M(r,f,l){let o=r.createShader(f);if(!o)throw new Error("Unable to create Stream Convergence shader");if(r.shaderSource(o,l),r.compileShader(o),!r.getShaderParameter(o,r.COMPILE_STATUS))throw new Error(r.getShaderInfoLog(o)??"Stream Convergence shader compilation failed");return o}function V({className:r="",...f}){let l=(0,s.useRef)(null),o=(0,s.useRef)(null),v=(0,s.useRef)({...y,...f});v.current={...y,...f},(0,s.useEffect)(()=>{let m=l.current,i=o.current;if(!m||!i)return;let e=i.getContext("webgl",{alpha:!0,antialias:!1});if(!e)return;let x=M(e,e.VERTEX_SHADER,T),_=M(e,e.FRAGMENT_SHADER,`precision highp float;
${w}`),t=e.createProgram();if(!t)return;if(e.attachShader(t,x),e.attachShader(t,_),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(t)??"Stream Convergence program link failed");e.useProgram(t);let p=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,p),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);let R=e.getAttribLocation(t,"position");e.enableVertexAttribArray(R),e.vertexAttribPointer(R,2,e.FLOAT,!1,0,0);let N=e.getUniformLocation(t,"u_time"),F=e.getUniformLocation(t,"u_resolution"),U=e.getUniformLocation(t,"u_interactive_fidelity"),n=0,d=!0,A=()=>{let a=m.getBoundingClientRect(),u=Math.min(window.devicePixelRatio||1,2);i.width=Math.max(1,Math.round(a.width*u)),i.height=Math.max(1,Math.round(a.height*u)),e.viewport(0,0,i.width,i.height),e.uniform2f(F,i.width,i.height)},g=a=>{let u=v.current;e.uniform1f(N,a*3e-4*u.speed),e.uniform1f(U,u.fidelity),e.drawArrays(e.TRIANGLES,0,6),n=d&&!document.hidden?requestAnimationFrame(g):0},S=new ResizeObserver(A),b=new IntersectionObserver(([a])=>{d=a?.isIntersecting??!0,d&&!n&&(n=requestAnimationFrame(g)),!d&&n&&(cancelAnimationFrame(n),n=0)});return S.observe(m),b.observe(m),A(),n=requestAnimationFrame(g),()=>{n&&cancelAnimationFrame(n),S.disconnect(),b.disconnect(),e.deleteBuffer(p),e.deleteShader(x),e.deleteShader(_),e.deleteProgram(t)}},[]);let c=v.current;return(0,E.jsx)("div",{ref:l,className:`threeui-background stream-convergence${r?` ${r}`:""}`,children:(0,E.jsx)("canvas",{ref:o,style:{opacity:c.opacity,filter:`hue-rotate(${c.hue}deg) saturate(${c.saturation}) brightness(${c.brightness})`,transform:`scale(${c.scale})`}})})}export{y as STREAM_CONVERGENCE_DEFAULTS,V as StreamConvergenceBackground};
