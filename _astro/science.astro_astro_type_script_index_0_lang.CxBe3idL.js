function f(t,s,n){const e=Math.max(0,Math.min(1,(n-t)/(s-t)));return e*e*(3-2*e)}function h(t,s,n=1,e=0,r=1){return{transform:`translate(${t} ${s}) rotate(${e}) scale(${n})`,opacity:r}}function q(t){const s=f(-.22,.53,t),n=f(.37,.96,t)*(1-f(1.06,1.7,t)),e=1+.615*n,r=f(1.15,1.85,t),o=f(1.4,2.15,t),p=103*e,a=(82-35*s-26*r)*e,i=p+a,c=24*(1-s),v=f(.04,.36,t),u=f(.32,.89,t),d=f(.49,.73,t)*(1-f(1.17,1.44,t)),l=f(1.38,1.7,t),y=e/1.615*(1-.48*r),m=a-16*e*(1-.48*r),S=m/50*(.41+.59*u),L=f(.79,.91,t)*(1-f(.91,1.2,t));return{layers:{field:h(0,0,1+.14*n,-6*t),blue:h(-i,-c,e,14*t),coral:h(i,c,e,-17*t),bSurface:h(0,0,1-o*.18,0,1-o*.55),names:h(0,0,1,0,1-f(.27,.56,t)),cd3:h(-m,-c,y,0,v),cd19:h(m,c,y,0,v),engager:h(0,-108*(1-u),S,-24*(1-u),f(.14,.48,t)),contacts:h(0,0,S,0,.48*f(.79,.89,t)+.52*L),targets:h(0,0,1,0,d),key:h(0,12*(1-d),1,0,d),release:h(-i,0,.64+.36*o,-14*o,f(1.48,1.85,t)),debris:h(i,0,.55+.45*o,10*o,o),outcomes:h(0,12*(1-l),1,0,l)},distance:i,tilt:c,radius:p,scatter:o,progress:t}}const R=6e4,F=`
  attribute vec4 samplePoint;
  uniform vec4 pose; // projected center, radius, pixels per scene unit
  uniform float progress, side, scatter;
  varying vec4 tint;

  void main() {
    float seed = samplePoint.w;
    float angle = side * (progress * 0.86 + 0.62);
    vec2 rot = vec2(cos(angle), sin(angle));
    vec3 v = samplePoint.xyz;
    v.xz = mat2(rot, -rot.y, rot.x) * v.xz;
    float roll = -side * progress * 0.27;
    v.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * v.xy;

    vec3 n = normalize(v);
    float ridge = clamp((length(v) - 0.92) * 6.0, 0.0, 1.0);
    float front = smoothstep(-0.25, 0.28, n.z);
    float light = max(0.0, dot(n, vec3(-0.32,-0.76,0.56)));
    float rim = pow(1.0 - abs(n.z), 2.2);
    float grain = fract(seed * 71.17);
    float value = 0.14 + ridge * 0.30 + light * 0.36 + rim * 0.28 + grain * 0.21;
    vec3 shade = side < 0.0 ? vec3(0.0,0.12,0.56) : vec3(0.46,0.03,0.27);
    vec3 mid = side < 0.0 ? vec3(0.045,0.68,1.0) : vec3(1.0,0.35,0.62);
    vec3 high = side < 0.0 ? vec3(0.8,1.0,1.0) : vec3(1.0,0.94,0.86);
    vec3 color = mix(shade,mid,smoothstep(0.38,0.87,value));
    color = mix(color,high,smoothstep(0.78,1.22,value));
    float sparkle = step(0.98, grain);
    color += sparkle * vec3(0.30);
    float dust = step(0.981, seed);
    v *= 1.0 + dust * 0.24 * grain;

    // Disperse a fraction of the B-cell surface as the research questions appear.
    float flake = smoothstep(seed * 0.85, seed * 0.85 + 0.45, scatter);
    float travel = flake * flake * (0.25 + 0.83 * fract(seed * 325.0));
    v.xy *= 1.0 - scatter * 0.14 + travel;
    v.xy += vec2(0.29, -0.22) * travel;
    vec2 screen = pose.xy + v.xy * pose.z;
    gl_Position = vec4(screen.x / 320.0, (15.0 - screen.y) / 220.0, 0.0, 1.0);
    float size = (0.018 + 0.026 * seed + sparkle * 0.021 - dust * 0.025) * (0.85 + 0.25 * front);
    gl_PointSize = max(1.0, size * pose.z * pose.w * (1.0 - 0.32 * flake));
    float alpha = (0.28 + 0.67 * front) * (0.55 + grain * 0.45);
    float edge = 1.0 - smoothstep(170.0, 204.0, abs(screen.y));
    tint = vec4(color, edge * alpha * (1.0 - 0.84 * flake) * (1.0 - 0.45 * dust));
  }
`,C=`
  precision mediump float;
  varying vec4 tint;
  void main() {
    float falloff = 1.0 - smoothstep(0.06, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(tint.rgb, tint.a * falloff);
  }
`;function U(){let t=689;const s=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,n=new Float32Array(R*4),{sin:e,cos:r}=Math;for(let o=0;o<n.length;o+=4){const p=s()*Math.PI*2,a=s()*2-1,i=Math.sqrt(1-a*a)*r(p),c=Math.sqrt(1-a*a)*e(p),v=e(10*i+3*a)*r(13*c+e(9*i-6*a))*r(5*a),u=e(24*(c+a))*e(22*(i-a)),d=1+.057*v+.045*u+.025*e(63*i+27*c-14*a)+.029*s();n[o]=i*d,n[o+1]=c*d,n[o+2]=a*d,n[o+3]=s()}return n}function B(t,s){const n=t.getContext("webgl",{antialias:!1,depth:!1});if(!n)return;const e=n,r=e.createProgram();if(!r)return;for(const[l,y]of[[e.VERTEX_SHADER,F],[e.FRAGMENT_SHADER,C]]){const m=e.createShader(l);if(!m)return;e.shaderSource(m,y),e.compileShader(m),e.attachShader(r,m),e.deleteShader(m)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS)){e.deleteProgram(r);return}e.useProgram(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,U(),e.STATIC_DRAW);const o=e.getAttribLocation(r,"samplePoint");e.enableVertexAttribArray(o),e.vertexAttribPointer(o,4,e.FLOAT,!1,0,0),e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);const p=e.getUniformLocation(r,"pose"),a=e.getUniformLocation(r,"progress"),i=e.getUniformLocation(r,"side"),c=e.getUniformLocation(r,"scatter"),v=t.parentElement;t.addEventListener("webglcontextlost",()=>{v.classList.remove("rendered"),s()});function u(){const l=Math.round(t.clientWidth*Math.min(devicePixelRatio,2));l&&l!==t.width&&(t.width=l,t.height=Math.round(l*440/640),e.viewport(0,0,t.width,t.height))}function d(l){if(!e.isContextLost()){e.clear(e.COLOR_BUFFER_BIT),e.uniform1f(a,l.progress);for(const y of[-1,1])e.uniform4f(p,y*l.distance,y*l.tilt,l.radius,t.width/640),e.uniform1f(i,y),e.uniform1f(c,y>0?l.scatter:0),e.drawArrays(e.POINTS,0,R);v.classList.add("rendered")}}return{resize:u,draw:d}}function N(){const t=document.querySelector(".walk"),s=t.querySelector(".viewer"),n=Array.from(t.querySelectorAll("article")),e=s.querySelector("nav"),r=e.querySelectorAll("a"),o=matchMedia("(min-width:801px) and (min-height:621px)"),p=matchMedia("(prefers-reduced-motion: no-preference)"),a=Array.from(s.querySelectorAll("[data-layer]"),g=>({el:g,key:g.dataset.layer}));let i,c=[],v=0,u=0,d=0;function l(g){const A=q(g);for(const{el:x,key:P}of a){const{transform:M,opacity:b}=A.layers[P];x.setAttribute("transform",M),x.setAttribute("opacity",String(b))}i?.draw(A),e.style.setProperty("--chapter",String(Math.max(0,Math.min(2,g))))}function y(g){v=0;const A=scrollY+innerHeight/2,x=A<c[1]?0:1,P=x+(A-c[x])/(c[x+1]-c[x]),M=Math.max(0,Math.min(2,Math.round(P)));if(r[M].hasAttribute("aria-current")||(s.dataset.step=String(M),r.forEach((E,k)=>k===M?E.setAttribute("aria-current","step"):E.removeAttribute("aria-current"))),!o.matches)return;const b=p.matches?Math.max(-.3,Math.min(2.25,P)):M;if(b===u&&d)return;const _=g-d>70?16:g-d,z=d&&p.matches?1-Math.exp(-_/62):1;u+=(b-u)*z,Math.abs(b-u)<4e-4&&(u=b),d=g,l(u),b!==u&&m()}function m(){v||(v=requestAnimationFrame(y))}function S(){c=n.map(g=>{const A=g.getBoundingClientRect();return scrollY+A.top+A.height/2}),d=0,i?.resize(),m()}function L(){t.classList.toggle("dynamic",o.matches),o.matches&&p.matches&&(i??=B(s.querySelector("canvas"),S)),S()}o.addEventListener("change",L),p.addEventListener("change",L),addEventListener("scroll",m,{passive:!0}),addEventListener("resize",S),addEventListener("pageshow",S);const w=new ResizeObserver(S);n.forEach(g=>w.observe(g)),w.observe(s),L()}N();
