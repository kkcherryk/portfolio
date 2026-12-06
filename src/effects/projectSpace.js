// 3D "fly-through" of project images. Scroll moves the camera forward; the project in
// focus is sharp and in colour, the rest are grayscale, faded and blurred by distance.
import * as THREE from 'three';

const GAP = 7; // distance between projects along z
const FOCUS = 5.6; // camera distance at which a project is fully in focus
const PLANE_W = 4.4;

const vert = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const frag = /* glsl */ `
uniform sampler2D uTex;
uniform float uFocus;   // 0..1
uniform float uHover;   // 0..1
uniform float uAlpha;
uniform float uTime;
varying vec2 vUv;
void main(){
  float f = clamp(max(uFocus, uHover), 0., 1.);
  float bias = (1. - uFocus) * 3.5;
  vec2 uv = vUv;
  // tiny scan wobble on out-of-focus planes
  uv.x += sin(uv.y * 40. + uTime * 2.) * 0.0015 * (1. - uFocus);
  vec4 c = texture2D(uTex, uv, bias);
  float g = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  vec3 col = mix(vec3(g), c.rgb, smoothstep(0.55, 1., f));
  col *= mix(0.55, 1., f);
  // soft vignette edges so planes melt into space
  vec2 e = smoothstep(vec2(0.), vec2(0.04), vUv) * smoothstep(vec2(0.), vec2(0.04), 1. - vUv);
  float edge = e.x * e.y;
  gl_FragColor = vec4(col, uAlpha * edge);
}`;

// Star dust in two layers: fine silver dust, plus slightly bigger gold/amber dots
// in the warm colours of the hero silk.
const SILVER = [[0.88, 0.9, 0.92]];
const GOLD = [
  [1.0, 0.82, 0.5], // pale gold
  [0.9, 0.62, 0.3], // amber
];

function starField(count, depth, colors = SILVER, size = 0.035, opacity = 0.7) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 40;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 24;
    pos[i * 3 + 2] = 8 - Math.random() * depth;
    col.set(colors[(Math.random() * colors.length) | 0], i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(
    g,
    new THREE.PointsMaterial({ vertexColors: true, size, transparent: true, opacity, depthWrite: false }),
  );
}

function grid(depth) {
  const pts = [];
  const xs = [-9, -4.5, 4.5, 9];
  const ys = [-5, 5];
  // long lines running into the distance
  for (const x of xs) for (const y of ys) pts.push(x, y, 10, x, y, -depth);
  // cross lines every few units
  for (let z = 10; z > -depth; z -= 3.5) {
    pts.push(-9, -5, z, 9, -5, z);
    pts.push(-9, 5, z, 9, 5, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(
    g,
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, depthWrite: false }),
  );
}

export function createProjectSpace(canvas, projects, { onFocus } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x070707, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x070707, 8, 30);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
  const depth = projects.length * GAP + 20;
  scene.add(starField(1700, depth));
  scene.add(starField(650, depth, GOLD, 0.065, 0.95));
  scene.add(grid(depth));

  const loader = new THREE.TextureLoader();
  const geo = new THREE.PlaneGeometry(PLANE_W, PLANE_W * 0.625);
  const planes = projects.map((p, i) => {
    const tex = loader.load(p.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTex: { value: tex },
        uFocus: { value: 0 },
        uHover: { value: 0 },
        uAlpha: { value: 1 },
        uTime: { value: 0 },
      },
    });
    const m = new THREE.Mesh(geo, mat);
    const side = i % 2 === 0 ? -1 : 1;
    m.position.set(side * 0.9, (i % 3 === 1 ? 0.25 : -0.15), -i * GAP);
    m.rotation.y = side * -0.06;
    m.userData = { index: i, hover: 0, baseX: m.position.x, baseRot: m.rotation.y };
    scene.add(m);
    return m;
  });

  // faint "ghost" copies far out to the sides for depth, like the reference
  planes.forEach((src, i) => {
    const ghost = new THREE.Mesh(geo, src.material.clone());
    ghost.material.uniforms.uTex = src.material.uniforms.uTex;
    ghost.material.uniforms.uAlpha.value = 0.12;
    ghost.position.set((i % 2 ? -1 : 1) * 6.5, (i % 2 ? 2.2 : -2.4), -i * GAP - 3.5);
    ghost.scale.setScalar(0.7);
    scene.add(ghost);
  });

  const startZ = FOCUS + 1.2;
  const endZ = -(projects.length - 1) * GAP + FOCUS - 0.5;
  let progress = 0, smooth = 0;
  const mouse = new THREE.Vector2(0, 0), look = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  let hovered = -1;
  let w = 1, h = 1;
  let raf, running = false, t0 = performance.now();
  let lastFocus = -1;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    w = r.width;
    h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the focused plane comfortably inside narrow (phone) screens
    camera.fov = camera.aspect < 0.8 ? 72 : camera.aspect < 1.2 ? 60 : 50;
    camera.updateProjectionMatrix();
    // on narrow screens keep projects centred instead of zig-zagging
    const spread = camera.aspect < 0.8 ? 0 : camera.aspect < 1.2 ? 0.5 : 1;
    planes.forEach((m) => {
      m.position.x = m.userData.baseX * spread;
      m.rotation.y = m.userData.baseRot * spread;
      m.userData.baseScale = camera.aspect < 0.8 ? 0.82 : 1;
    });
  }

  const screen = new THREE.Vector3();
  function project(i) {
    const m = planes[i];
    screen.set(m.position.x, m.position.y - (PLANE_W * 0.625 * m.scale.y) / 2, m.position.z).project(camera);
    return { x: (screen.x * 0.5 + 0.5) * w, y: (-screen.y * 0.5 + 0.5) * h, behind: screen.z > 1 };
  }

  function frame(now) {
    const time = (now - t0) / 1000;
    smooth += (progress - smooth) * 0.08;
    look.lerp(mouse, 0.05);
    camera.position.set(look.x * 0.6, look.y * 0.35, startZ + (endZ - startZ) * smooth);
    camera.lookAt(look.x * 0.2, look.y * 0.1, camera.position.z - 10);

    let best = 0, bestF = -1;
    const info = [];
    planes.forEach((m, i) => {
      const d = camera.position.z - m.position.z;
      const focus = d > 0 ? 1 - Math.min(Math.abs(d - FOCUS) / 4.2, 1) : 0;
      const alpha = d < 0.6 ? 0 : d < 2.2 ? (d - 0.6) / 1.6 : 1;
      m.userData.hover += ((hovered === i ? 1 : 0) - m.userData.hover) * 0.12;
      const u = m.material.uniforms;
      u.uFocus.value = focus;
      u.uHover.value = m.userData.hover;
      u.uAlpha.value = alpha;
      u.uTime.value = time;
      const s = (m.userData.baseScale ?? 1) * (1 + m.userData.hover * 0.04);
      m.scale.set(s, s, 1);
      if (focus > bestF) {
        bestF = focus;
        best = i;
      }
      const p = project(i);
      info.push({ ...p, focus, alpha, visible: d > 0.6 && !p.behind });
    });
    if (best !== lastFocus) lastFocus = best;
    onFocus?.(best, info);
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }

  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = -((e.clientY - r.top) / r.height) * 2 + 1;
    mouse.set(x, y);
    ray.setFromCamera({ x, y }, camera);
    const hit = ray.intersectObjects(planes)[0];
    hovered = hit && hit.object.material.uniforms.uAlpha.value > 0.5 ? hit.object.userData.index : -1;
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
    return hovered;
  }

  resize();

  return {
    setProgress(p) {
      progress = Math.max(0, Math.min(1, p));
    },
    pointer,
    leave() {
      mouse.set(0, 0);
      hovered = -1;
      canvas.style.cursor = '';
    },
    get hovered() {
      return hovered;
    },
    resize,
    start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      planes.forEach((m) => m.material.uniforms.uTex.value.dispose());
      renderer.dispose();
    },
  };
}
