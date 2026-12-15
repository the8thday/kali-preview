function d(t,c,s){const e=Math.max(0,Math.min(1,(s-t)/(c-t)));return e*e*(3-2*e)}function u(t,c,s=1,e=0,r=1){return{transform:`translate(${t} ${c}) rotate(${e}) scale(${s})`,opacity:r}}function C(t){const c=d(-.22,.53,t),s=d(.37,.96,t)*(1-d(1.06,1.7,t)),e=1+.615*s,r=d(1.15,1.85,t),n=d(1.4,2.15,t),p=103*e,a=(82-35*c-26*r)*e,f=p+a,i=24*(1-c),h=d(.04,.36,t),y=d(.32,.89,t),m=d(.49,.73,t)*(1-d(1.17,1.44,t)),o=d(1.38,1.7,t),l=e/1.615*(1-.48*r),v=a-16*e*(1-.48*r),P=v/50*(.41+.59*y),L=d(.79,.91,t)*(1-d(.91,1.2,t));return{layers:{field:u(0,0,1+.14*s,-6*t),blue:u(-f,-i,e,14*t),coral:u(f,i,e,-17*t),bSurface:u(0,0,1-n*.18,0,1-n*.55),names:u(0,0,1,0,1-d(.27,.56,t)),cd3:u(-v,-i,l,0,h),cd19:u(v,i,l,0,h),engager:u(0,-108*(1-y),P,-24*(1-y),d(.14,.48,t)),contacts:u(0,0,P,0,.48*d(.79,.89,t)+.52*L),targets:u(0,0,1,0,m),key:u(0,12*(1-m),1,0,m),release:u(-f,0,.64+.36*n,-14*n,d(1.48,1.85,t)),debris:u(f,0,.55+.45*n,10*n,n),outcomes:u(0,12*(1-o),1,0,o)},distance:f,tilt:i,radius:p,scatter:n,progress:t}}const z=6e4,U=`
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
`,B=`
  precision mediump float;
  varying vec4 tint;
  void main() {
    float falloff = 1.0 - smoothstep(0.06, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(tint.rgb, tint.a * falloff);
  }
`;function N(){let t=689;const c=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=new Float32Array(z*4),{sin:e,cos:r}=Math;for(let n=0;n<s.length;n+=4){const p=c()*Math.PI*2,a=c()*2-1,f=Math.sqrt(1-a*a)*r(p),i=Math.sqrt(1-a*a)*e(p),h=e(10*f+3*a)*r(13*i+e(9*f-6*a))*r(5*a),y=e(24*(i+a))*e(22*(f-a)),m=1+.057*h+.045*y+.025*e(63*f+27*i-14*a)+.029*c();s[n]=f*m,s[n+1]=i*m,s[n+2]=a*m,s[n+3]=c()}return s}function T(t,c){const s=t.getContext("webgl",{antialias:!1,depth:!1});if(!s)return;const e=s,r=e.createProgram();if(!r)return;for(const[o,l]of[[e.VERTEX_SHADER,U],[e.FRAGMENT_SHADER,B]]){const v=e.createShader(o);if(!v)return;e.shaderSource(v,l),e.compileShader(v),e.attachShader(r,v),e.deleteShader(v)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS)){e.deleteProgram(r);return}e.useProgram(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,N(),e.STATIC_DRAW);const n=e.getAttribLocation(r,"samplePoint");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,4,e.FLOAT,!1,0,0),e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);const p=e.getUniformLocation(r,"pose"),a=e.getUniformLocation(r,"progress"),f=e.getUniformLocation(r,"side"),i=e.getUniformLocation(r,"scatter"),h=t.parentElement;t.addEventListener("webglcontextlost",()=>{h.classList.remove("rendered"),c()});function y(){const o=Math.round(t.clientWidth*Math.min(devicePixelRatio,2));o&&o!==t.width&&(t.width=o,t.height=Math.round(o*440/640),e.viewport(0,0,t.width,t.height))}function m(o){if(!e.isContextLost()){e.clear(e.COLOR_BUFFER_BIT),e.uniform1f(a,o.progress);for(const l of[-1,1])e.uniform4f(p,l*o.distance,l*o.tilt,o.radius,t.width/640),e.uniform1f(f,l),e.uniform1f(i,l>0?o.scatter:0),e.drawArrays(e.POINTS,0,z);h.classList.add("rendered")}}return{resize:y,draw:m}}function O(){const t=document.querySelector("header"),c=document.querySelector(".walk"),s=c.querySelector(".viewer"),e=Array.from(c.querySelectorAll("article")),r=s.querySelector("nav"),n=r.querySelectorAll("a"),p=matchMedia("(min-width:801px) and (min-height:621px)"),a=matchMedia("(prefers-reduced-motion: no-preference)"),f=Array.from(s.querySelectorAll("[data-layer]"),g=>({el:g,key:g.dataset.layer}));let i,h=[],y=0,m=0,o=0,l=0;function v(g){const S=C(g);for(const{el:A,key:w}of f){const{transform:M,opacity:x}=S.layers[w];A.setAttribute("transform",M),A.setAttribute("opacity",String(x))}i?.draw(S),r.style.setProperty("--chapter",String(Math.max(0,Math.min(2,g))))}function P(g){m=0;const S=scrollY+y,A=S<h[1]?0:1,w=A+(S-h[A])/(h[A+1]-h[A]),M=Math.max(0,Math.min(2,Math.round(w)));if(n[M].hasAttribute("aria-current")||(s.dataset.step=String(M),n.forEach((_,F)=>F===M?_.setAttribute("aria-current","step"):_.removeAttribute("aria-current"))),!p.matches)return;const x=a.matches?Math.max(-.3,Math.min(2.25,w)):M;if(x===o&&l)return;const k=g-l>70?16:g-l,q=l&&a.matches?1-Math.exp(-k/62):1;o+=(x-o)*q,Math.abs(x-o)<4e-4&&(o=x),l=g,v(o),x!==o&&L()}function L(){m||(m=requestAnimationFrame(P))}function b(){y=(innerHeight+t.offsetHeight)/2,h=e.map(g=>{const S=g.getBoundingClientRect();return scrollY+S.top+S.height/2}),l=0,i?.resize(),L()}function E(){c.classList.toggle("dynamic",p.matches),p.matches&&a.matches&&(i??=T(s.querySelector("canvas"),b)),b()}p.addEventListener("change",E),a.addEventListener("change",E),addEventListener("scroll",L,{passive:!0}),addEventListener("resize",b),addEventListener("pageshow",b);const R=new ResizeObserver(b);e.forEach(g=>R.observe(g)),R.observe(s),R.observe(t),E()}O();
