import{b as S,d as oe,e as G}from"./chunk-UYNRH3XT.js";var h=S(oe());var O=`
                attribute vec2 position;
                void main() { gl_Position = vec4(position, 0.0, 1.0); }
            `,Y=`
                precision highp float;
                uniform vec2 u_resolution;
                uniform float u_time;
                uniform vec2 u_mouse;
                uniform float u_strike;

                #define PI 3.14159265359

                float hash(vec2 p) { return fract(sin(dot(p, vec2(23.71, 91.37))) * 41537.1234); }

                // damped-cosine stand-in for the Bessel envelope of a circular mode
                float bess(float x) { return cos(x - 0.785398) / sqrt(1.0 + abs(x)); }

                void main() {
                    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
                    vec2 p = uv * 2.0 - 1.0;
                    p.x *= u_resolution.x / u_resolution.y;
                    p.y += 0.08;

                    vec2 m = u_mouse / u_resolution.xy * 2.0 - 1.0;
                    m.y = -m.y;
                    m.x *= u_resolution.x / u_resolution.y;
                    p -= m * 0.11;

                    float t = u_time * 0.09;
                    float r = length(p);
                    float a = atan(p.y, p.x);

                    // the bell drifts between partials the way a struck bell does
                    float ang = 3.0 + 1.6 * sin(t * 0.37) + sin(t * 0.19 + 1.7);
                    float k   = 3.1 + 1.0 * sin(t * 0.23 + 0.6);

                    float amp = 1.0 + (1.0 - u_strike) * 0.55;
                    float f1 = bess(r * k * PI - t * 2.2) * cos(ang * a + t * 0.5);
                    float f2 = bess(r * k * 1.6 * PI + t * 1.4) * cos((ang * 2.0 + 1.0) * a - t * 0.31);
                    float f = (f1 + f2 * 0.30) * amp;

                    // nodal lines \u2014 where the metal stands still
                    float node = 1.0 - smoothstep(0.0, 0.075 + 0.075 * r, abs(f));
                    // antinodes \u2014 where it moves, and glows hot
                    float anti = smoothstep(0.40, 0.95, abs(f));

                    // the crown stays quiet \u2014 clears a reading zone under the type
                    float open = smoothstep(0.14, 0.92, r);
                    node *= open;
                    anti *= open;

                    vec3 deep   = vec3(0.031, 0.055, 0.051);
                    vec3 patina = vec3(0.306, 0.608, 0.541);
                    vec3 bronze = vec3(0.847, 0.608, 0.247);
                    vec3 ash    = vec3(0.937, 0.914, 0.863);

                    vec3 col = deep;
                    col = mix(col, patina, node * 0.50);
                    col = mix(col, bronze, anti * 0.22);
                    col += ash * pow(node, 3.0) * 0.13;

                    // shock ring travelling out from the strike
                    float ring = smoothstep(0.06, 0.0, abs(r - u_strike * 2.3)) * (1.0 - u_strike);
                    col += mix(bronze, ash, 0.4) * ring * 0.7;

                    col *= mix(0.10, 1.0, smoothstep(2.0, 0.28, r));
                    col += (hash(gl_FragCoord.xy) - 0.5) * 0.022;

                    gl_FragColor = vec4(col, 1.0);
                }
            `;var g=S(G()),V={speed:1,pointerAmount:1,strikeDuration:2400,emberAmount:1,brightness:1,opacity:1,hue:0,saturation:1};function W(s,b,v){let m=s.createShader(b);if(!m)throw new Error("Unable to create Bell Field shader");if(s.shaderSource(m,v),s.compileShader(m),!s.getShaderParameter(m,s.COMPILE_STATUS))throw new Error(s.getShaderInfoLog(m)??"Bell Field shader compilation failed");return m}function ae({className:s="",...b}){let v=(0,h.useRef)(null),m=(0,h.useRef)(null),B=(0,h.useRef)(null),x=(0,h.useRef)({...V,...b});x.current={...V,...b},(0,h.useEffect)(()=>{let u=v.current,i=m.current,_=B.current;if(!u||!i||!_)return;let e=i.getContext("webgl"),d=_.getContext("2d");if(!e||!d)return;let I=W(e,e.VERTEX_SHADER,O),T=W(e,e.FRAGMENT_SHADER,Y),o=e.createProgram();if(!o)return;if(e.attachShader(o,I),e.attachShader(o,T),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(o)??"Bell Field program link failed");e.useProgram(o);let P=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,P),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,-1,1,1,-1,1]),e.STATIC_DRAW);let D=e.getAttribLocation(o,"position");e.enableVertexAttribArray(D),e.vertexAttribPointer(D,2,e.FLOAT,!1,0,0);let K=e.getUniformLocation(o,"u_resolution"),J=e.getUniformLocation(o,"u_time"),Q=e.getUniformLocation(o,"u_mouse"),Z=e.getUniformLocation(o,"u_strike"),a=1,c=1,f=1,w=.5,A=.5,M=.5,R=.5,l=0,y=!0,C=!1,U=-1e9,j=performance.now(),z=Array.from({length:58},()=>({x:Math.random(),y:Math.random(),r:.4+Math.random()*1.4,vy:-(.1+Math.random()*.26),vx:(Math.random()-.5)*.08,ph:Math.random()*Math.PI*2,sp:.5+Math.random()*1.4,hot:Math.random()<.36})),H=()=>{let n=u.getBoundingClientRect();a=Math.max(1,n.width),c=Math.max(1,n.height),f=Math.min(window.devicePixelRatio||1,2),i.width=Math.max(1,Math.round(a*f)),i.height=Math.max(1,Math.round(c*f)),_.width=i.width,_.height=i.height,d.setTransform(f,0,0,f,0,0),e.viewport(0,0,i.width,i.height),e.uniform2f(K,i.width,i.height),C||(w=M=a*.5,A=R=c*.5,C=!0),z.forEach(r=>{r.x<=1&&(r.x*=a),r.y<=1&&(r.y*=c)})},$=n=>{let r=u.getBoundingClientRect(),p=x.current.pointerAmount;M=a*.5+(n.clientX-r.left-a*.5)*p,R=c*.5+(n.clientY-r.top-c*.5)*p},L=()=>{U=performance.now()},ee=window.setTimeout(L,1700),te=window.setInterval(L,8200),F=n=>{let r=x.current,p=n*.001*r.speed;w+=(M-w)*.04,A+=(R-A)*.04,e.uniform1f(J,(n-j)*.001*r.speed),e.uniform1f(Z,Math.min(1,Math.max(0,(n-U)/r.strikeDuration))),e.uniform2f(Q,w*f,A*f),e.drawArrays(e.TRIANGLES,0,6),d.clearRect(0,0,a,c);let re=Math.max(0,Math.min(58,Math.round(58*r.emberAmount)));for(let k=0;k<re;k+=1){let t=z[k];t.y+=t.vy*r.speed,t.x+=(t.vx+Math.sin(p*t.sp*.5+t.ph)*.13)*r.speed,t.y<-4&&(t.y=c+4,t.x=Math.random()*a),t.x<-4&&(t.x=a+4),t.x>a+4&&(t.x=-4);let q=.5+.5*Math.sin(p*t.sp+t.ph);d.beginPath(),d.arc(t.x,t.y,t.r,0,Math.PI*2),d.fillStyle=t.hot?`rgba(231, 193, 101, ${.06+q*.34})`:`rgba(143, 203, 185, ${.04+q*.24})`,d.fill()}l=y&&!document.hidden?requestAnimationFrame(F):0},N=new ResizeObserver(H),X=new IntersectionObserver(([n])=>{y=n?.isIntersecting??!0,y&&!l&&(l=requestAnimationFrame(F)),!y&&l&&(cancelAnimationFrame(l),l=0)});return N.observe(u),X.observe(u),u.addEventListener("pointermove",$,{passive:!0}),u.addEventListener("pointerdown",L),H(),l=requestAnimationFrame(F),()=>{l&&cancelAnimationFrame(l),window.clearTimeout(ee),window.clearInterval(te),N.disconnect(),X.disconnect(),u.removeEventListener("pointermove",$),u.removeEventListener("pointerdown",L),e.deleteBuffer(P),e.deleteShader(I),e.deleteShader(T),e.deleteProgram(o)}},[]);let E=x.current;return(0,g.jsxs)("div",{ref:v,className:`threeui-background bell-field${s?` ${s}`:""}`,style:{background:"#08100f",opacity:E.opacity,filter:`hue-rotate(${E.hue}deg) saturate(${E.saturation}) brightness(${E.brightness})`},children:[(0,g.jsx)("canvas",{ref:m,style:{zIndex:0}}),(0,g.jsx)("canvas",{ref:B,style:{zIndex:1,pointerEvents:"none"}})]})}export{V as BELL_FIELD_DEFAULTS,ae as BellFieldBackground};
