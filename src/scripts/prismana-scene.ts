// Cena 3D da entrada: uma carta Prismana flutua sobre um círculo de invocação, com pilar de luz,
// cristais iridescentes em órbita e partículas subindo. A cada volta a carta gira e troca de Aniimo.
// Carregada sob demanda por src/components/Hero.astro. Com "reduzir movimento" desenha um quadro
// parado; pausa fora da tela e com a aba oculta.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface ShowcaseAniimo { name: string; slug: string; img: string; color: string; href: string }

const CARD_W = 3;
const CARD_H = 4.2;
const CARD_DEPTH = 0.06;
const CARD_Y = 2.75;
const CYCLE_S = 6.5;
const FLIP_S = 1.4;
const SHARD_COUNT = 12;
const PRISM_COLORS = [0xff8acb, 0xffd36e, 0x7be0c3, 0x6ec3ff, 0xb49cff];

const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec3 iridescent(float t) { return 0.55 + 0.45 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + t)); }
`;

/** Retângulo de cantos arredondados centrado na origem (forma da carta). */
function cardShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

const FACE_VERTEX = /* glsl */ `
  uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    vUv = position.xy / uSize + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Frente: fundo na cor do elemento, arte oficial encaixada pela altura, moldura dourada e película holográfica.
const FRONT_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uArtAspect;
  uniform float uCardAspect;
  uniform vec3 uTint;
  uniform float uTime;
  uniform float uTilt;
  uniform float uHasMap;
  varying vec2 vUv;
  ${NOISE_GLSL}
  void main() {
    vec2 p = vUv - vec2(0.5, 0.42);
    float glow = exp(-dot(p * vec2(1.3, 1.0), p * vec2(1.3, 1.0)) * 5.0);
    vec3 col = mix(vec3(0.07, 0.08, 0.23), uTint, glow * 0.75);
    col = mix(col, vec3(0.1, 0.12, 0.3), smoothstep(0.4, 1.0, vUv.y) * 0.4);

    float artW = uArtAspect / uCardAspect;
    vec2 artUv = vec2((vUv.x - 0.5) / artW + 0.5, (vUv.y - 0.03) / 0.97);
    if (uHasMap > 0.5 && artUv.x > 0.0 && artUv.x < 1.0 && artUv.y > 0.0 && artUv.y < 1.0) {
      vec4 art = texture2D(uMap, artUv);
      // As artes oficiais vêm recortadas nas laterais: suaviza a borda para não marcar.
      float fade = smoothstep(0.0, 0.06, artUv.x) * smoothstep(1.0, 0.94, artUv.x);
      col = mix(col, art.rgb, art.a * fade);
    }

    float sweep = pow(0.5 + 0.5 * sin((vUv.x * 1.2 + vUv.y) * 7.0 - uTime * 1.3 + uTilt * 4.0), 8.0);
    float grain = hash(floor(vUv * vec2(90.0, 126.0)));
    float sparkle = step(0.985, grain) * (0.5 + 0.5 * sin(uTime * 4.0 + grain * 40.0));
    vec3 foil = iridescent(vUv.y * 0.9 + vUv.x * 0.4 + uTilt * 0.6 + uTime * 0.05);
    col += foil * (sweep * 0.14 + sparkle * 0.28);

    float edge = min(min(vUv.x, 1.0 - vUv.x) * uCardAspect, min(vUv.y, 1.0 - vUv.y));
    float frame = smoothstep(0.03, 0.026, edge) - smoothstep(0.022, 0.018, edge);
    col = mix(col, mix(vec3(1.0, 0.83, 0.43), foil, 0.35), frame);
    col += foil * smoothstep(0.05, 0.0, edge) * 0.2;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

// Verso: emblema de prisma (hexágono e dois triângulos) sobre fundo azul profundo.
const BACK_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uCardAspect;
  varying vec2 vUv;
  ${NOISE_GLSL}
  float poly(vec2 p, float n, float r, float rot) {
    float a = atan(p.y, p.x) + rot;
    float seg = 6.2831 / n;
    return length(p) * cos(mod(a, seg) - seg * 0.5) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * vec2(uCardAspect, 1.0) * 2.0;
    float line = 0.0;
    line += smoothstep(0.018, 0.0, abs(poly(p, 6.0, 0.5, 0.0)));
    line += smoothstep(0.014, 0.0, abs(poly(p, 3.0, 0.32, 0.0)));
    line += smoothstep(0.014, 0.0, abs(poly(p, 3.0, 0.32, 1.0472)));
    line += smoothstep(0.012, 0.0, abs(length(p) - 0.62));
    vec3 foil = iridescent(length(p) * 0.6 - uTime * 0.1);
    vec3 col = mix(vec3(0.06, 0.07, 0.2), vec3(0.12, 0.1, 0.35), exp(-dot(p, p) * 2.0));
    col += foil * line * 0.9 + vec3(1.0, 0.85, 0.45) * exp(-dot(p, p) * 60.0);
    float edge = min(min(vUv.x, 1.0 - vUv.x) * uCardAspect, min(vUv.y, 1.0 - vUv.y));
    col = mix(col, vec3(1.0, 0.83, 0.43), smoothstep(0.03, 0.026, edge) - smoothstep(0.022, 0.018, edge));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

interface Card {
  group: THREE.Group;
  front: THREE.ShaderMaterial;
  back: THREE.ShaderMaterial;
}

function buildCard(): Card {
  const shape = cardShape(CARD_W, CARD_H, 0.22);
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: CARD_DEPTH, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 10 }),
    new THREE.MeshPhysicalMaterial({ color: 0xffe2a0, metalness: 0.9, roughness: 0.22, iridescence: 1, iridescenceIOR: 1.7 }),
  );
  body.position.z = -CARD_DEPTH / 2;
  const faceGeo = new THREE.ShapeGeometry(shape, 10);
  const size = { value: new THREE.Vector2(CARD_W, CARD_H) };
  const front = new THREE.ShaderMaterial({
    vertexShader: FACE_VERTEX,
    fragmentShader: FRONT_FRAGMENT,
    uniforms: {
      uSize: size, uMap: { value: null }, uHasMap: { value: 0 }, uArtAspect: { value: 341 / 560 },
      uCardAspect: { value: CARD_W / CARD_H }, uTint: { value: new THREE.Color(0xb49cff) }, uTime: { value: 0 }, uTilt: { value: 0 },
    },
  });
  const back = new THREE.ShaderMaterial({
    vertexShader: FACE_VERTEX,
    fragmentShader: BACK_FRAGMENT,
    uniforms: { uSize: size, uTime: { value: 0 }, uCardAspect: { value: CARD_W / CARD_H } },
  });
  const frontMesh = new THREE.Mesh(faceGeo, front);
  frontMesh.position.z = CARD_DEPTH / 2 + 0.032;
  const backMesh = new THREE.Mesh(faceGeo, back);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -CARD_DEPTH / 2 - 0.032;
  const group = new THREE.Group();
  group.add(body, frontMesh, backMesh);
  return { group, front, back };
}

const additive = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
  new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });

// Círculo de invocação no chão: anéis, marcas girando e hexagrama.
function buildCircle(tint: THREE.IUniform, pulse: THREE.IUniform, time: THREE.IUniform): THREE.Mesh {
  const mat = additive(/* glsl */ `
    uniform float uTime; uniform float uPulse; uniform vec3 uTint;
    varying vec2 vUv;
    ${NOISE_GLSL}
    float ring(float r, float rad, float w) { return smoothstep(w, 0.0, abs(r - rad)); }
    float poly(vec2 p, float n, float r, float rot) {
      float a = atan(p.y, p.x) + rot; float seg = 6.2831 / n;
      return length(p) * cos(mod(a, seg) - seg * 0.5) - r;
    }
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      float a = atan(p.y, p.x);
      float m = ring(r, 0.94, 0.012) + ring(r, 0.8, 0.006) + ring(r, 0.5, 0.008) * 0.8;
      m += step(0.83, r) * step(r, 0.91) * smoothstep(0.7, 1.0, abs(sin((a + uTime * 0.12) * 30.0))) * 0.6;
      m += smoothstep(0.012, 0.0, abs(poly(p, 3.0, 0.38, uTime * 0.2))) * 0.9;
      m += smoothstep(0.012, 0.0, abs(poly(p, 3.0, 0.38, uTime * 0.2 + 1.0472))) * 0.9;
      m += smoothstep(0.01, 0.0, abs(poly(p, 6.0, 0.66, -uTime * 0.08))) * 0.7;
      m += exp(-r * r * 6.0) * 0.6;
      vec3 col = mix(uTint, iridescent(a / 6.2831 + uTime * 0.05), 0.45);
      float alpha = m * (1.0 - smoothstep(0.96, 1.0, r)) * (0.85 + uPulse * 0.9);
      gl_FragColor = vec4(col * alpha, alpha);
    }
  `, { uTime: time, uPulse: pulse, uTint: tint });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.5), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.01;
  return mesh;
}

// Pilar de luz que sobe do círculo e some no alto.
function buildPillar(tint: THREE.IUniform, pulse: THREE.IUniform, time: THREE.IUniform): THREE.Mesh {
  const mat = additive(/* glsl */ `
    uniform float uTime; uniform float uPulse; uniform vec3 uTint;
    varying vec2 vUv;
    void main() {
      float rays = 0.55 + 0.45 * sin(vUv.x * 62.83 + uTime * 1.5) * sin(vUv.x * 25.13 - uTime);
      float alpha = pow(1.0 - vUv.y, 2.2) * rays * (0.16 + uPulse * 0.4);
      gl_FragColor = vec4(mix(uTint, vec3(1.0), 0.35) * alpha, alpha);
    }
  `, { uTime: time, uPulse: pulse, uTint: tint });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 7, 48, 1, true), mat);
  mesh.position.y = 3.5;
  return mesh;
}

// Partículas subindo em espiral, nas cores do prisma.
function buildMotes(count: number, time: THREE.IUniform, pulse: THREE.IUniform): THREE.Points {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const color = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = 0.6 + Math.random() * 3.4;
    const a = Math.random() * Math.PI * 2;
    pos.set([Math.cos(a) * r, Math.random() * 7, Math.sin(a) * r], i * 3);
    seed[i] = Math.random();
    c.setHex(PRISM_COLORS[i % PRISM_COLORS.length]);
    color.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: time, uPulse: pulse, uScale: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uPulse; uniform float uScale;
      attribute float aSeed; attribute vec3 aColor;
      varying vec3 vColor; varying float vAlpha;
      void main() {
        vec3 p = position;
        float speed = 0.25 + aSeed * 0.45 + uPulse * 0.8;
        p.y = mod(p.y + uTime * speed, 7.0);
        float a = uTime * (0.1 + aSeed * 0.2);
        p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (2.0 + aSeed * 5.0) * uScale * (10.0 / -mv.z);
        vColor = aColor;
        vAlpha = smoothstep(0.0, 0.8, p.y) * smoothstep(7.0, 4.5, p.y) * (0.5 + 0.5 * sin(uTime * 3.0 + aSeed * 30.0));
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vAlpha;
        gl_FragColor = vec4(vColor * a, a);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  return new THREE.Points(geo, mat);
}

interface Shard { mesh: THREE.Mesh; phase: number; radius: number; height: number; spin: number }

// Cristais de prisma em órbita inclinada ao redor da carta.
function buildShards(): { group: THREE.Group; shards: Shard[] } {
  const group = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(0.2, 0);
  geo.scale(1, 2.1, 1);
  const shards: Shard[] = [];
  for (let i = 0; i < SHARD_COUNT; i++) {
    const color = PRISM_COLORS[i % PRISM_COLORS.length];
    const mat = new THREE.MeshPhysicalMaterial({
      color, emissive: color, emissiveIntensity: 0.35, metalness: 0.2, roughness: 0.08,
      iridescence: 1, iridescenceIOR: 1.5, clearcoat: 1, flatShading: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.setScalar(0.6 + (i % 4) * 0.25);
    group.add(mesh);
    shards.push({ mesh, phase: (i / SHARD_COUNT) * Math.PI * 2, radius: 2.5 + (i % 3) * 0.45, height: 1 + (i % 5) * 0.85, spin: 0.6 + (i % 3) * 0.5 });
  }
  return { group, shards };
}

const easeInOut = (x: number): number => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Monta a cena no canvas e devolve uma função que desmonta tudo. */
export function mountPrismanaScene(canvas: HTMLCanvasElement, list: ShowcaseAniimo[], onChange: (a: ShowcaseAniimo) => void): () => void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 820px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const camBase = new THREE.Vector3(0, 4.6, small ? 14 : 12.5);
  camera.position.copy(camBase);
  const key = new THREE.DirectionalLight(0xfff0d0, 1.6);
  key.position.set(4, 7, 6);
  scene.add(key, new THREE.AmbientLight(0x8f80ff, 0.6));

  const time = { value: 0 };
  const pulse = { value: 0 };
  const tint = { value: new THREE.Color(list[0]?.color ?? '#b49cff') };
  const stage = new THREE.Group();
  const card = buildCard();
  card.group.position.y = CARD_Y;
  card.back.uniforms.uTime = time;
  card.front.uniforms.uTime = time;
  card.front.uniforms.uTint = tint;
  const { group: shardGroup, shards } = buildShards();
  shardGroup.rotation.z = 0.18;
  const motes = buildMotes(small ? 90 : 200, time, pulse);
  stage.add(card.group, buildCircle(tint, pulse, time), buildPillar(tint, pulse, time), shardGroup, motes);
  scene.add(stage);

  // Texturas carregadas aos poucos; a carta só troca para quem já carregou.
  const textures: (THREE.Texture | null)[] = list.map(() => null);
  const loader = new THREE.TextureLoader();
  let current = -1;
  let renderOnce: () => void = () => {};
  const show = (i: number): void => {
    const tex = textures[i];
    if (!tex) return;
    current = i;
    card.front.uniforms.uMap.value = tex;
    card.front.uniforms.uHasMap.value = 1;
    tint.value.set(list[i].color);
    onChange(list[i]);
  };
  list.forEach((a, i) => {
    loader.load(a.img, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      textures[i] = tex;
      if (current < 0) { show(i); renderOnce(); }
    }, undefined, () => { /* arte que não carregou fica fora do rodízio */ });
  });
  const nextLoaded = (): number => {
    for (let k = 1; k <= list.length; k++) { const j = (current + k) % list.length; if (textures[j]) return j; }
    return current;
  };

  const pointer = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; };

  // Em telas largas a cena fica na metade direita (o texto está à esquerda); nas estreitas, no centro.
  const view = { lookY: 2.4 };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camBase.z * camera.aspect;
    const wide = w > 900;
    stage.position.x = wide ? halfWidth * 0.52 : 0;
    // A altura visível não muda com a largura da janela: a escala nunca passa de 1, senão a carta sai pelo topo.
    stage.scale.setScalar(wide ? THREE.MathUtils.clamp(halfWidth / 7.5, 0.8, 1) : 1);
    (motes.material as THREE.ShaderMaterial).uniforms.uScale.value = renderer.getPixelRatio() * (h / 700);
    view.lookY = wide ? 2 : 2.2;
    camera.updateProjectionMatrix();
  };

  const clock = new THREE.Clock();
  let cycleStart = 0;
  let swapped = false;
  const frame = () => {
    const t = reduce ? 2 : clock.getElapsedTime();
    time.value = t;
    // Giro: os últimos FLIP_S segundos de cada ciclo fazem uma volta inteira; no meio (verso à mostra) troca o Aniimo.
    const local = t - cycleStart;
    const flipStart = CYCLE_S - FLIP_S;
    const flip = !reduce && local > flipStart ? easeInOut(Math.min(1, (local - flipStart) / FLIP_S)) : 0;
    if (flip > 0.5 && !swapped) { swapped = true; show(nextLoaded()); }
    pulse.value = Math.sin(Math.PI * flip) ** 2;

    const sway = reduce ? 0 : Math.sin(t * 0.6) * 0.22;
    const targetY = sway + pointer.x * 0.35 + flip * Math.PI * 2;
    card.group.rotation.y += (targetY - card.group.rotation.y) * (flip > 0 ? 1 : 0.06);
    // Fim da volta: desconta os 360° para a carta não "desgirar" no ciclo seguinte.
    if (!reduce && local >= CYCLE_S) { cycleStart = t; swapped = false; card.group.rotation.y -= Math.PI * 2; }
    card.group.rotation.x += (pointer.y * 0.12 - card.group.rotation.x) * 0.06;
    card.group.position.y = CARD_Y + (reduce ? 0 : Math.sin(t * 0.9) * 0.12);
    card.front.uniforms.uTilt.value = card.group.rotation.y + card.group.rotation.x;

    const pull = 1 - pulse.value * 0.35;
    for (const s of shards) {
      const a = s.phase + t * 0.35;
      s.mesh.position.set(Math.cos(a) * s.radius * pull, s.height + Math.sin(t * 1.2 + s.phase) * 0.25, Math.sin(a) * s.radius * pull * 0.75);
      s.mesh.rotation.set(t * s.spin * 0.5, t * s.spin * (1 + pulse.value * 3), 0.3);
    }

    camera.position.x += (camBase.x + pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (camBase.y - pointer.y * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(stage.position.x * 0.15, view.lookY, 0);
    renderer.render(scene, camera);
  };

  let running = false;
  let raf = 0;
  const loop = () => { frame(); if (running) raf = requestAnimationFrame(loop); };
  const start = () => { if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  renderOnce = () => { if (reduce) frame(); };

  resize();
  if (reduce) frame(); else start();

  // Só anima quando o canvas está na tela E a aba está visível.
  let inView = true;
  const sync = () => (inView && !document.hidden ? start() : stop());
  const ro = new ResizeObserver(() => { resize(); if (reduce) frame(); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
  io.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  if (!reduce) addEventListener('pointermove', onPointer, { passive: true });

  return () => {
    stop(); ro.disconnect(); io.disconnect();
    document.removeEventListener('visibilitychange', sync);
    removeEventListener('pointermove', onPointer);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      }
    });
    textures.forEach((tx) => tx?.dispose());
    envTarget.dispose(); pmrem.dispose(); renderer.dispose();
  };
}
