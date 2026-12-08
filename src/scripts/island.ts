// Ilha flutuante de Idília em 3D (hero da página inicial).
// Carregada sob demanda por src/components/Hero.astro. Respeita "reduzir movimento":
// nesse caso desenha um único quadro parado. Pausa fora da tela e com a aba oculta.
import * as THREE from 'three';

const COLORS = {
  grass: 0x7be0c3,
  grassDark: 0x4fb79c,
  rock: 0x6b5aa8,
  rockDark: 0x3f3579,
  trunk: 0x8a5a44,
  leaf: 0x9df2c9,
  crystal: 0xb49cff,
  sparkle: 0xffd36e,
  seaDeep: 0x182a6b,
  seaShallow: 0x2f7fb8,
};

/** Ruído determinístico barato para deformar vértices (sem dependências). */
const hash = (x: number, y: number, z: number): number => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

function jitter(geo: THREE.BufferGeometry, amount: number, keepTop = false): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  let top = -Infinity;
  if (keepTop) for (let i = 0; i < pos.count; i++) top = Math.max(top, pos.getY(i));
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // Mesma posição => mesmo deslocamento, para os vértices duplicados não abrirem frestas.
    const n = hash(Math.round(x * 10), Math.round(y * 10), Math.round(z * 10)) - 0.5;
    const m = hash(Math.round(z * 10), Math.round(x * 10), Math.round(y * 10)) - 0.5;
    pos.setXYZ(i, x + n * amount, keepTop && y === top ? y : y + n * amount * 0.6, z + m * amount);
  }
  geo.computeVertexNormals();
}

const flat = (color: number) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85 });

function buildTrees(g: THREE.Group): void {
  const spots: [number, number, number][] = [[-1.6, 0.9, 1.15], [-0.9, -1.4, 0.9], [1.7, 0.6, 1.3], [0.4, 1.9, 0.8], [-2.2, -0.4, 0.7]];
  for (const [x, z, s] of spots) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.12 * s, 0.5 * s, 5), flat(COLORS.trunk));
    trunk.position.set(x, 0.45 * s, z);
    const crownGeo = new THREE.IcosahedronGeometry(0.55 * s, 0);
    jitter(crownGeo, 0.12);
    const crown = new THREE.Mesh(crownGeo, flat(hash(x, z, s) > 0.5 ? COLORS.leaf : COLORS.grassDark));
    crown.position.set(x, 0.95 * s, z);
    g.add(trunk, crown);
  }
}

function buildIsland(): THREE.Group {
  const g = new THREE.Group();
  const topGeo = new THREE.CylinderGeometry(3.2, 3.0, 0.55, 14, 1);
  jitter(topGeo, 0.22, true);
  g.add(new THREE.Mesh(topGeo, flat(COLORS.grass)));

  const rockGeo = new THREE.ConeGeometry(3.0, 3.6, 14, 4);
  rockGeo.rotateX(Math.PI);
  rockGeo.translate(0, -2.05, 0);
  jitter(rockGeo, 0.45);
  g.add(new THREE.Mesh(rockGeo, flat(COLORS.rock)));

  const shardGeo = new THREE.ConeGeometry(0.9, 1.6, 6, 1);
  shardGeo.rotateX(Math.PI);
  const shard = new THREE.Mesh(shardGeo, flat(COLORS.rockDark));
  shard.position.set(1.2, -4.4, 0.4);
  g.add(shard);
  buildTrees(g);

  // Cristal Prismana no centro: o ponto de luz da cena.
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.62, 0),
    new THREE.MeshStandardMaterial({ color: COLORS.crystal, emissive: COLORS.crystal, emissiveIntensity: 0.55, flatShading: true, roughness: 0.25, metalness: 0.1 }),
  );
  crystal.scale.set(1, 1.7, 1);
  crystal.position.set(0.3, 1.55, -0.3);
  crystal.name = 'crystal';
  const glow = new THREE.PointLight(COLORS.crystal, 6, 7, 1.6);
  glow.position.copy(crystal.position);
  g.add(crystal, glow);
  return g;
}

function buildSea(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(80, 80, 90, 90);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: { value: 0 }, uDeep: { value: new THREE.Color(COLORS.seaDeep) }, uShallow: { value: new THREE.Color(COLORS.seaShallow) } },
    vertexShader: /* glsl */ `
      uniform float uTime; varying float vH; varying float vDist;
      void main() {
        vec3 p = position;
        float w = sin(p.x * 0.35 + uTime * 0.9) * 0.22 + cos(p.z * 0.42 + uTime * 0.7) * 0.18 + sin((p.x + p.z) * 0.9 + uTime * 1.6) * 0.05;
        p.y += w; vH = w; vDist = length(p.xz);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeep; uniform vec3 uShallow; varying float vH; varying float vDist;
      void main() {
        vec3 c = mix(uDeep, uShallow, smoothstep(-0.3, 0.35, vH));
        c += smoothstep(0.3, 0.42, vH) * 0.35;
        float fade = 1.0 - smoothstep(18.0, 38.0, vDist);
        gl_FragColor = vec4(c, fade);
      }`,
  });
  const sea = new THREE.Mesh(geo, mat);
  sea.position.y = -5.2;
  return sea;
}

function buildSparkles(count: number): THREE.Points {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 4 + hash(i, 1, 2) * 9;
    const a = hash(i, 3, 4) * Math.PI * 2;
    pos.set([Math.cos(a) * r, -3 + hash(i, 5, 6) * 9, Math.sin(a) * r], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ color: COLORS.sparkle, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false }));
}

function buildOrbs(): THREE.Group {
  const g = new THREE.Group();
  [COLORS.sparkle, COLORS.crystal, COLORS.grass].forEach((c, i, all) => {
    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.28, 1),
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.4, flatShading: true }),
    );
    const a = (i / all.length) * Math.PI * 2;
    orb.position.set(Math.cos(a) * 4.6, 0.6 + i * 0.5, Math.sin(a) * 4.6);
    g.add(orb);
  });
  return g;
}

/** Monta a cena no canvas e devolve uma função que desmonta tudo. */
export function mountIsland(canvas: HTMLCanvasElement): () => void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 820px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1b1f4b, 18, 42);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  const camBase = new THREE.Vector3(0, 2.2, small ? 17 : 14);
  camera.position.copy(camBase);

  scene.add(new THREE.HemisphereLight(0xcab8ff, 0x1b1f4b, 1.4));
  const sun = new THREE.DirectionalLight(0xffe2b0, 2.2);
  sun.position.set(6, 9, 4);
  scene.add(sun);

  const island = buildIsland();
  const orbs = buildOrbs();
  const sea = buildSea();
  const sparkles = buildSparkles(small ? 90 : 180);
  scene.add(island, orbs, sea, sparkles);
  const crystal = island.getObjectByName('crystal') as THREE.Object3D;
  const seaMat = sea.material as THREE.ShaderMaterial;

  const pointer = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  };

  // Enquadramento: em telas largas a ilha ocupa a metade direita (o texto fica à esquerda);
  // nas estreitas ela fica centralizada no alto e o texto desce para baixo dela.
  const view = { lookY: -0.6 };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camBase.z * camera.aspect;
    const wide = w > 900;
    const scale = wide ? THREE.MathUtils.clamp((halfWidth * 0.42) / 3.2, 0.6, 1) : 1.05;
    island.scale.setScalar(scale);
    orbs.scale.setScalar(scale);
    island.position.x = wide ? halfWidth * 0.58 : 0;
    orbs.position.x = island.position.x;
    view.lookY = wide ? -0.6 : -1.2;
    camera.updateProjectionMatrix();
  };

  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;
  const frame = () => {
    const t = clock.getElapsedTime();
    island.rotation.y = t * 0.12;
    island.position.y = Math.sin(t * 0.8) * 0.18;
    crystal.rotation.y = t * 0.9;
    orbs.rotation.y = -t * 0.35;
    orbs.children.forEach((o, i) => (o.position.y = 0.6 + i * 0.5 + Math.sin(t * 1.4 + i) * 0.25));
    sparkles.rotation.y = t * 0.03;
    seaMat.uniforms.uTime.value = t;
    camera.position.x += (camBase.x + pointer.x * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (camBase.y - pointer.y * 0.8 - camera.position.y) * 0.04;
    camera.lookAt(0, view.lookY, 0);
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running && !reduce) { running = true; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  resize();
  if (reduce) frame(); else start();

  // Só anima quando o canvas está na tela E a aba está visível.
  let inView = true;
  const sync = () => (inView && !document.hidden ? start() : stop());
  const ro = new ResizeObserver(() => { resize(); if (reduce) frame(); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
  io.observe(canvas);
  const onVis = sync;
  document.addEventListener('visibilitychange', onVis);
  if (!reduce) addEventListener('pointermove', onPointer, { passive: true });

  return () => {
    stop(); ro.disconnect(); io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    removeEventListener('pointermove', onPointer);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      }
    });
    renderer.dispose();
  };
}
