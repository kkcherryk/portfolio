// Small WebGL2 fluid simulation (stable fluids: advect → curl/vorticity → divergence →
// pressure → subtract gradient). The dye is drawn as amber/teal silk ribbons on black;
// it fades back to black on its own.
// Returns null when WebGL2 + float render targets are not available.

const baseVS = `#version 300 es
precision highp float;
in vec2 aPos;
uniform vec2 texel;
out vec2 vUv, vL, vR, vT, vB;
void main(){
  vUv = aPos*0.5+0.5;
  vL = vUv - vec2(texel.x,0.); vR = vUv + vec2(texel.x,0.);
  vT = vUv + vec2(0.,texel.y); vB = vUv - vec2(0.,texel.y);
  gl_Position = vec4(aPos,0.,1.);
}`;

const FS = {
  splat: `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uTarget; uniform float aspect; uniform vec3 color; uniform vec2 point; uniform float radius;
out vec4 o;
void main(){ vec2 p=vUv-point; p.x*=aspect; vec3 s=exp(-dot(p,p)/radius)*color; o=vec4(texture(uTarget,vUv).xyz+s,1.); }`,
  advect: `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uVel, uSrc; uniform vec2 texel; uniform float dt, dissipation;
out vec4 o;
void main(){ vec2 c=vUv-dt*texture(uVel,vUv).xy*texel; o=dissipation*texture(uSrc,c); o.a=1.; }`,
  divergence: `#version 300 es
precision mediump float;
in vec2 vUv,vL,vR,vT,vB; uniform sampler2D uVel; out vec4 o;
void main(){
  float L=texture(uVel,vL).x, R=texture(uVel,vR).x, T=texture(uVel,vT).y, B=texture(uVel,vB).y;
  vec2 C=texture(uVel,vUv).xy;
  if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y;
  o=vec4(0.5*(R-L+T-B),0.,0.,1.);
}`,
  curl: `#version 300 es
precision mediump float;
in vec2 vUv,vL,vR,vT,vB; uniform sampler2D uVel; out vec4 o;
void main(){ float L=texture(uVel,vL).y, R=texture(uVel,vR).y, T=texture(uVel,vT).x, B=texture(uVel,vB).x; o=vec4(0.5*(R-L-T+B),0.,0.,1.); }`,
  vorticity: `#version 300 es
precision highp float;
in vec2 vUv,vL,vR,vT,vB; uniform sampler2D uVel,uCurl; uniform float curl, dt; out vec4 o;
void main(){
  float L=texture(uCurl,vL).x, R=texture(uCurl,vR).x, T=texture(uCurl,vT).x, B=texture(uCurl,vB).x, C=texture(uCurl,vUv).x;
  vec2 f=0.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+1e-4; f*=curl*C; f.y*=-1.;
  vec2 v=texture(uVel,vUv).xy+f*dt; o=vec4(clamp(v,-1000.,1000.),0.,1.);
}`,
  pressure: `#version 300 es
precision mediump float;
in vec2 vUv,vL,vR,vT,vB; uniform sampler2D uP,uDiv; out vec4 o;
void main(){ float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x; o=vec4((L+R+B+T-texture(uDiv,vUv).x)*0.25,0.,0.,1.); }`,
  gradient: `#version 300 es
precision mediump float;
in vec2 vUv,vL,vR,vT,vB; uniform sampler2D uP,uVel; out vec4 o;
void main(){ float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x; vec2 v=texture(uVel,vUv).xy-vec2(R-L,T-B); o=vec4(v,0.,1.); }`,
  clear: `#version 300 es
precision mediump float;
in vec2 vUv; uniform sampler2D uTex; uniform float value; out vec4 o;
void main(){ o=value*texture(uTex,vUv); }`,
  // Silk look (user's reference: amber/gold + slate-teal ribbons on black).
  // Dye amount picks the colour (thin = teal haze, mid = amber, thick = pale gold),
  // contour lines of the dye draw thin bright "folds", and the slope adds a soft sheen.
  display: `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uDye; uniform vec2 dyeTexel; uniform float aspect; out vec4 o;
float H(vec2 uv){ return texture(uDye,uv).x; }
void main(){
  vec2 q=vUv-vec2(0.5,0.5); q.x*=aspect;
  float r=length(q);
  vec3 bg=mix(vec3(0.028,0.03,0.032),vec3(0.0),smoothstep(0.0,1.0,r));

  float h=clamp(H(vUv),0.,3.);
  vec2 e=dyeTexel*2.0;
  float gx=H(vUv+vec2(e.x,0.))-H(vUv-vec2(e.x,0.));
  float gy=H(vUv+vec2(0.,e.y))-H(vUv-vec2(0.,e.y));
  vec3 n=normalize(vec3(-gx*3.,-gy*3.,1.));
  vec3 L=normalize(vec3(-0.4,0.6,0.7));
  float spec=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),18.);

  vec3 teal=vec3(0.24,0.36,0.38), slate=vec3(0.45,0.58,0.60);
  vec3 amber=vec3(0.80,0.52,0.28), gold=vec3(1.00,0.84,0.60);
  vec3 c=mix(teal,slate,smoothstep(0.02,0.10,h));
  c=mix(c,amber,smoothstep(0.10,0.45,h));
  c=mix(c,amber*0.8,smoothstep(0.6,1.4,h)); // thick dye stays deep amber, never flat beige

  // translucent body: thin dye is a faint veil, thick dye glows
  float body=smoothstep(0.004,0.7,h)*0.55;
  // silk folds: thin bright lines along equal-dye contours
  float f=abs(fract(h*6.)-0.5)*2.;
  float folds=(1.-smoothstep(0.0,0.12,f))*smoothstep(0.015,0.08,h)*(1.-smoothstep(1.6,2.6,h));
  // edge sheen where the dye changes fast
  float edge=smoothstep(0.0,0.06,length(vec2(gx,gy)));

  vec3 col=bg;
  col+=c*body*0.8;
  col+=mix(c,gold,0.6)*folds*0.75;
  col+=gold*spec*body*0.35;
  col+=slate*edge*0.10*(1.-body);
  col=1.-exp(-col*1.25); // soft tone map: highlights roll off instead of clipping
  float g=fract(sin(dot(vUv*vec2(812.,977.),vec2(12.9898,78.233)))*43758.5453);
  col+=(g-0.5)*0.018;
  o=vec4(col,1.);
}`,
};

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function program(gl, vs, fsSrc) {
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fsSrc));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

export function createFluid(canvas, opts = {}) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');

  const SIM = opts.simRes ?? 128;
  const DYE = opts.dyeRes ?? 512;
  let vs;
  const progs = {};
  try {
    vs = compile(gl, gl.VERTEX_SHADER, baseVS);
    for (const k in FS) progs[k] = program(gl, vs, FS[k]);
  } catch (e) {
    console.warn('Fluid disabled:', e);
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const ibuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  function fbo(w, h, internal, format) {
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.HALF_FLOAT, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      tex, fb, w, h,
      texel: [1 / w, 1 / h],
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        return id;
      },
    };
  }
  function double(w, h, i, f) {
    let a = fbo(w, h, i, f), b = fbo(w, h, i, f);
    return {
      get read() { return a; },
      get write() { return b; },
      swap() { [a, b] = [b, a]; },
      w, h, texel: a.texel,
    };
  }

  let velocity, dye, divergence, curl, pressure;
  let aspect = 1;
  function free(t) {
    if (!t) return;
    for (const f of 'read' in t ? [t.read, t.write] : [t]) {
      gl.deleteTexture(f.tex);
      gl.deleteFramebuffer(f.fb);
    }
  }
  function resize() {
    [velocity, dye, divergence, curl, pressure].forEach(free);
    const w = canvas.width, h = canvas.height;
    aspect = w / h;
    const sim = res(SIM), dyeR = res(DYE);
    velocity = double(sim.w, sim.h, gl.RG16F, gl.RG);
    dye = double(dyeR.w, dyeR.h, gl.RGBA16F, gl.RGBA);
    divergence = fbo(sim.w, sim.h, gl.R16F, gl.RED);
    curl = fbo(sim.w, sim.h, gl.R16F, gl.RED);
    pressure = double(sim.w, sim.h, gl.R16F, gl.RED);
  }
  function res(r) {
    const a = aspect < 1 ? 1 / aspect : aspect;
    const max = Math.round(r * a);
    return aspect > 1 ? { w: max, h: r } : { w: r, h: max };
  }

  function blit(target) {
    if (target) {
      gl.viewport(0, 0, target.w, target.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
    } else {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }
  function use(name) {
    gl.useProgram(progs[name].p);
    return progs[name].u;
  }

  const splats = [];
  // x, y in 0..1 (y up), dx/dy in sim units, hue 0 = blue, 1 = crimson
  function splat(x, y, dx, dy, amount = 1, hue = 0.7, radius = 0.0025) {
    splats.push({ x, y, dx, dy, amount, hue, radius });
  }

  function applySplat(s) {
    let u = use('splat');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uTarget, velocity.read.attach(0));
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.point, s.x, s.y);
    gl.uniform3f(u.color, s.dx, s.dy, 0);
    gl.uniform1f(u.radius, s.radius * (aspect > 1 ? aspect : 1));
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(u.uTarget, dye.read.attach(0));
    gl.uniform3f(u.color, s.amount, s.amount * s.hue, 0);
    gl.uniform1f(u.radius, s.radius * 1.6 * (aspect > 1 ? aspect : 1));
    blit(dye.write);
    dye.swap();
  }

  function step(dt) {
    gl.disable(gl.BLEND);
    while (splats.length) applySplat(splats.shift());

    let u = use('curl');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uVel, velocity.read.attach(0));
    blit(curl);

    u = use('vorticity');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uVel, velocity.read.attach(0));
    gl.uniform1i(u.uCurl, curl.attach(1));
    gl.uniform1f(u.curl, 12); // low swirl → long smooth waves (silk), not choppy blots
    gl.uniform1f(u.dt, dt);
    blit(velocity.write);
    velocity.swap();

    u = use('divergence');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uVel, velocity.read.attach(0));
    blit(divergence);

    u = use('clear');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uTex, pressure.read.attach(0));
    gl.uniform1f(u.value, 0.8);
    blit(pressure.write);
    pressure.swap();

    u = use('pressure');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uDiv, divergence.attach(0));
    for (let i = 0; i < 20; i++) {
      gl.uniform1i(u.uP, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    u = use('gradient');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uP, pressure.read.attach(0));
    gl.uniform1i(u.uVel, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    u = use('advect');
    gl.uniform2f(u.texel, ...velocity.texel);
    gl.uniform1i(u.uVel, velocity.read.attach(0));
    gl.uniform1i(u.uSrc, velocity.read.attach(0));
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, Math.pow(0.985, dt * 60)); // per-second fade, same on 60/120/144 Hz
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(u.uVel, velocity.read.attach(0));
    gl.uniform1i(u.uSrc, dye.read.attach(1));
    gl.uniform1f(u.dissipation, Math.pow(0.989, dt * 60)); // trails linger a little, then fade to black
    blit(dye.write);
    dye.swap();
  }

  function render() {
    const u = use('display');
    gl.uniform2f(u.texel, ...dye.texel);
    gl.uniform2f(u.dyeTexel, ...dye.texel);
    gl.uniform1i(u.uDye, dye.read.attach(0));
    gl.uniform1f(u.aspect, aspect);
    blit(null);
  }

  let raf, last = performance.now(), running = true;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    api.onFrame?.(dt);
    step(dt);
    render();
    if (running) raf = requestAnimationFrame(frame);
  }

  function setSize(w, h) {
    canvas.width = w;
    canvas.height = h;
    resize();
  }

  setSize(canvas.width || 2, canvas.height || 2);
  raf = requestAnimationFrame(frame);

  const api = {
    onFrame: null, // called once per frame before the sim step (used to paint smooth strokes)
    splat,
    setSize,
    get aspect() { return aspect; },
    pause() { running = false; cancelAnimationFrame(raf); },
    resume() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    destroy() {
      // keep the context alive: React StrictMode re-mounts and reuses the same canvas
      running = false;
      cancelAnimationFrame(raf);
    },
  };
  return api;
}
