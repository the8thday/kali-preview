function e(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function t(e,t,n=1,r=0,i=1){return{transform:`translate(${e} ${t}) rotate(${r}) scale(${n})`,opacity:i}}function n(n){let r=e(-.22,.53,n),i=e(.37,.96,n)*(1-e(1.06,1.7,n)),a=1+.615*i,o=e(1.15,1.85,n),s=e(1.4,2.15,n),c=103*a,l=(82-35*r-26*o)*a,u=c+l,d=24*(1-r),f=e(.04,.36,n),p=e(.32,.89,n),m=e(.49,.73,n)*(1-e(1.17,1.44,n)),h=e(1.38,1.7,n),g=a/1.615*(1-.48*o),_=l-16*a*(1-.48*o),v=_/50*(.41+.59*p),y=e(.79,.91,n)*(1-e(.91,1.2,n));return{layers:{field:t(0,0,1+.14*i,-6*n),blue:t(-u,-d,a,14*n),coral:t(u,d,a,-17*n),bSurface:t(0,0,1-s*.18,0,1-s*.55),names:t(0,0,1,0,1-e(.27,.56,n)),cd3:t(-_,-d,g,0,f),cd19:t(_,d,g,0,f),engager:t(0,-108*(1-p),v,-24*(1-p),e(.14,.48,n)),contacts:t(0,0,v,0,.48*e(.79,.89,n)+.52*y),targets:t(0,0,1,0,m),key:t(0,12*(1-m),1,0,m),release:t(-u,0,.64+.36*s,-14*s,e(1.48,1.85,n)),debris:t(u,0,.55+.45*s,10*s,s),outcomes:t(0,12*(1-h),1,0,h)},distance:u,tilt:d,radius:c,scatter:s,progress:n}}var r=6e4;function i(){let e=689,t=()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296,n=new Float32Array(r*4),{sin:i,cos:a}=Math;for(let e=0;e<n.length;e+=4){let r=t()*Math.PI*2,o=t()*2-1,s=Math.sqrt(1-o*o)*a(r),c=Math.sqrt(1-o*o)*i(r),l=i(10*s+3*o)*a(13*c+i(9*s-6*o))*a(5*o),u=i(24*(c+o))*i(22*(s-o)),d=1+.057*l+.045*u+.025*i(63*s+27*c-14*o)+.029*t();n[e]=s*d,n[e+1]=c*d,n[e+2]=o*d,n[e+3]=t()}return n}function a(e,t){let n=e.getContext(`webgl`,{antialias:!1,depth:!1});if(!n)return;let a=n,o=a.createProgram();if(!o)return;for(let[e,t]of[[a.VERTEX_SHADER,`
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
`],[a.FRAGMENT_SHADER,`
  precision mediump float;
  varying vec4 tint;
  void main() {
    float falloff = 1.0 - smoothstep(0.06, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(tint.rgb, tint.a * falloff);
  }
`]]){let n=a.createShader(e);if(!n)return;a.shaderSource(n,t),a.compileShader(n),a.attachShader(o,n),a.deleteShader(n)}if(a.linkProgram(o),!a.getProgramParameter(o,a.LINK_STATUS)){a.deleteProgram(o);return}a.useProgram(o),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,i(),a.STATIC_DRAW);let s=a.getAttribLocation(o,`samplePoint`);a.enableVertexAttribArray(s),a.vertexAttribPointer(s,4,a.FLOAT,!1,0,0),a.enable(a.BLEND),a.blendFuncSeparate(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);let c=a.getUniformLocation(o,`pose`),l=a.getUniformLocation(o,`progress`),u=a.getUniformLocation(o,`side`),d=a.getUniformLocation(o,`scatter`),f=e.parentElement;e.addEventListener(`webglcontextlost`,()=>{f.classList.remove(`rendered`),t()});function p(){let t=Math.round(e.clientWidth*Math.min(devicePixelRatio,2));t&&t!==e.width&&(e.width=t,e.height=Math.round(t*440/640),a.viewport(0,0,e.width,e.height))}function m(t){if(!a.isContextLost()){a.clear(a.COLOR_BUFFER_BIT),a.uniform1f(l,t.progress);for(let n of[-1,1])a.uniform4f(c,n*t.distance,n*t.tilt,t.radius,e.width/640),a.uniform1f(u,n),a.uniform1f(d,n>0?t.scatter:0),a.drawArrays(a.POINTS,0,r);f.classList.add(`rendered`)}}return{resize:p,draw:m}}function o(){let e=document.querySelector(`header`),t=document.querySelector(`.walk`),r=t.querySelector(`.viewer`),i=Array.from(t.querySelectorAll(`article`)),o=r.querySelector(`nav`),s=o.querySelectorAll(`a`),c=matchMedia(`(min-width:801px) and (min-height:621px)`),l=matchMedia(`(prefers-reduced-motion: no-preference)`),u=Array.from(r.querySelectorAll(`[data-layer]`),e=>({el:e,key:e.dataset.layer})),d,f=[],p=0,m=0,h=0,g=0;function _(e){let t=n(e);for(let{el:e,key:n}of u){let{transform:r,opacity:i}=t.layers[n];e.setAttribute(`transform`,r),e.setAttribute(`opacity`,String(i))}d?.draw(t),o.style.setProperty(`--chapter`,String(Math.max(0,Math.min(2,e))))}function v(e){m=0;let t=scrollY+p,n=t<f[1]?0:1,i=n+(t-f[n])/(f[n+1]-f[n]),a=Math.max(0,Math.min(2,Math.round(i)));if(s[a].hasAttribute(`aria-current`)||(r.dataset.step=String(a),s.forEach((e,t)=>t===a?e.setAttribute(`aria-current`,`step`):e.removeAttribute(`aria-current`))),!c.matches)return;let o=l.matches?Math.max(-.3,Math.min(2.25,i)):a;if(o===h&&g)return;let u=e-g>70?16:e-g,d=g&&l.matches?1-Math.exp(-u/62):1;h+=(o-h)*d,Math.abs(o-h)<4e-4&&(h=o),g=e,_(h),o!==h&&y()}function y(){m||=requestAnimationFrame(v)}function b(){p=(innerHeight+e.offsetHeight)/2,f=i.map(e=>{let t=e.getBoundingClientRect();return scrollY+t.top+t.height/2}),g=0,d?.resize(),y()}function x(){t.classList.toggle(`dynamic`,c.matches),c.matches&&l.matches&&(d??=a(r.querySelector(`canvas`),b)),b()}c.addEventListener(`change`,x),l.addEventListener(`change`,x),addEventListener(`scroll`,y,{passive:!0}),addEventListener(`resize`,b),addEventListener(`pageshow`,b);let S=new ResizeObserver(b);i.forEach(e=>S.observe(e)),S.observe(r),S.observe(e),x()}o();