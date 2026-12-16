import * as THREE from 'three';

const WASHI = new THREE.Color('#F4ECD9');
const VOID = new THREE.Color('#161926');
const SUMI_BLACK = new THREE.Color('#14120E');
const SUMI_ASH = new THREE.Color('#B3B0A8');
const KINTSUGI_GOLD = new THREE.Color('#C8A24A');
const MOLTEN_GOLD = new THREE.Color('#FFE885');

function createCrateredMoon() {
  const geo = new THREE.IcosahedronGeometry(2.05, 2).toNonIndexed();
  const pos = geo.attributes.position;
  const craters = [
    new THREE.Vector3(0.75, 0.52, 0.41).normalize(),
    new THREE.Vector3(-0.62, 0.44, 0.65).normalize(),
    new THREE.Vector3(0.28, -0.7, 0.66).normalize(),
    new THREE.Vector3(-0.78, -0.35, -0.52).normalize(),
    new THREE.Vector3(0.45, 0.25, -0.85).normalize(),
    new THREE.Vector3(-0.2, 0.88, -0.43).normalize(),
    new THREE.Vector3(0.85, -0.32, -0.42).normalize(),
    new THREE.Vector3(-0.4, -0.82, 0.4).normalize(),
  ];
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    dir.copy(v).normalize();
    let offset = 0;
    let highland = 0;
    for (let k = 0; k < craters.length; k++) {
      const d = dir.distanceTo(craters[k]);
      if (d < 0.34) {
        const t = d / 0.34;
        offset -= (1 - t * t) * 0.16;
      } else if (d < 0.44) {
        const r = 1 - Math.abs(d - 0.39) / 0.05;
        offset += Math.max(0, r) * 0.045;
        highland += 0.35;
      }
    }
    v.multiplyScalar(1 + offset);
    pos.setXYZ(i, v.x, v.y, v.z);
    c.copy(WASHI).lerp(SUMI_ASH, Math.min(1, 0.22 + highland + (offset < 0 ? 0.35 : 0)));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.92,
    metalness: 0.02,
  });
  return new THREE.Mesh(geo, mat);
}

function createSumiWavesMaterial() {
  return new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uWashi: { value: WASHI.clone() },
      uVoid: { value: VOID.clone() },
      uAsh: { value: SUMI_ASH.clone() },
      uInk: { value: SUMI_BLACK.clone() },
      uGold: { value: KINTSUGI_GOLD.clone() },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vNormalView;
      varying float vElev;
      varying vec2 vWorldXZ;
      void main() {
        vec3 p = position;
        float r = length(p.xz);
        float w1 = sin(r * 0.42 - uTime * 0.55) * 0.38;
        float w2 = cos(p.x * 0.28 + p.z * 0.24 + uTime * 0.32) * 0.24;
        float mask = smoothstep(3.0, 10.0, r);
        p.y += (w1 + w2) * mask;
        vElev = p.y;
        vWorldXZ = p.xz;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uScroll;
      uniform vec3 uWashi;
      uniform vec3 uVoid;
      uniform vec3 uAsh;
      uniform vec3 uInk;
      uniform vec3 uGold;
      varying vec3 vNormalView;
      varying float vElev;
      varying vec2 vWorldXZ;
      void main() {
        vec2 sphereUv = vNormalView.xy * 0.5 + 0.5;
        float brush = smoothstep(0.28, 0.78, sphereUv.y);
        vec3 paper = mix(uWashi, uVoid, uScroll * 0.92);
        vec3 col = mix(paper, uAsh, (1.0 - brush) * 0.42);
        float crest = smoothstep(0.32, 0.62, vElev);
        col = mix(col, uInk, crest * 0.26);
        float seam = abs(fract(vWorldXZ.x * 0.14 + vWorldXZ.y * 0.09) - 0.5);
        float kintsugi = (1.0 - smoothstep(0.0, 0.012, seam)) * smoothstep(0.18, 0.85, uScroll);
        col = mix(col, uGold, kintsugi * 0.85);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function buildBakunawa(isTouch) {
  const group = new THREE.Group();
  const spinePts = [];
  const count = 56;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = -0.75 + t * Math.PI * 1.85;
    const radius = 2.75 + Math.sin(t * Math.PI) * 0.65;
    const y = 1.65 + Math.sin(t * Math.PI * 2.1) * 0.95 - t * 0.35;
    spinePts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(spinePts);
  const inkMat = new THREE.MeshStandardMaterial({
    color: SUMI_BLACK,
    roughness: 0.88,
    metalness: 0.05,
  });

  // Smooth tapered ink body (no scales, no teeth, no claws, no spikes)
  const segs = 72;
  const radSegs = 14;
  const frames = curve.computeFrenetFrames(segs, false);
  const positions = [];
  const indices = [];
  const radii = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const p = curve.getPointAt(u);
    const r = u < 0.12
      ? 0.26 + Math.sin((u / 0.12) * Math.PI * 0.5) * 0.12
      : 0.38 * Math.pow(1 - (u - 0.12) / 0.88, 0.72) + 0.025;
    radii.push(r);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radSegs; j++) {
      const theta = (j / radSegs) * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = -Math.cos(theta);
      const vx = p.x + r * (cos * N.x + sin * B.x);
      const vy = p.y + r * (cos * N.y + sin * B.y);
      const vz = p.z + r * (cos * N.z + sin * B.z);
      positions.push(vx, vy, vz);
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radSegs; j++) {
      const a = i * (radSegs + 1) + j;
      const b = (i + 1) * (radSegs + 1) + j;
      const c = (i + 1) * (radSegs + 1) + (j + 1);
      const d = i * (radSegs + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  bodyGeo.setIndex(indices);
  bodyGeo.computeVertexNormals();
  group.add(new THREE.Mesh(bodyGeo, inkMat));

  // Head Frenet frame for actual upper brow-ridge eyes & two simple swept horns
  const headOrigin = curve.getPointAt(0.03);
  const forward = curve.getTangentAt(0.03).negate().normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();
  const headR = radii[2];

  const eyeMat = new THREE.MeshBasicMaterial({ color: MOLTEN_GOLD });
  const eyeGeo = new THREE.SphereGeometry(0.052, 10, 10);
  [-1, 1].forEach((side) => {
    const eyePos = headOrigin
      .clone()
      .addScaledVector(forward, headR * 0.35)
      .addScaledVector(up, headR * 0.64)
      .addScaledVector(right, side * headR * 0.70);
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.copy(eyePos);
    group.add(eye);

    const hornBase = headOrigin
      .clone()
      .addScaledVector(up, headR * 0.72)
      .addScaledVector(right, side * headR * 0.45);
    const hornMid = hornBase
      .clone()
      .addScaledVector(forward, -0.35)
      .addScaledVector(up, 0.36)
      .addScaledVector(right, side * 0.18);
    const hornTip = hornMid
      .clone()
      .addScaledVector(forward, -0.42)
      .addScaledVector(up, 0.16)
      .addScaledVector(right, side * 0.08);
    const hornCurve = new THREE.CatmullRomCurve3([hornBase, hornMid, hornTip]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 12, 0.042, 7, false), inkMat));
  });

  // 3 whisper-thin #C8A24A gold silk threads
  const silkMat = new THREE.MeshBasicMaterial({
    color: KINTSUGI_GOLD,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  for (let s = 0; s < 3; s++) {
    const offset = (s - 1) * 0.14;
    const threadPts = spinePts.map((p, idx) =>
      p.clone().add(new THREE.Vector3(offset, Math.sin(idx * 0.35 + s) * 0.08, -offset))
    );
    const threadCurve = new THREE.CatmullRomCurve3(threadPts);
    const threadMesh = new THREE.Mesh(new THREE.TubeGeometry(threadCurve, 48, 0.013, 5, false), silkMat);
    group.add(threadMesh);
  }

  // Pure black smoke InstancedMesh (reduced count on touch devices)
  const smokeCount = isTouch ? 24 : 56;
  const smokeGeo = new THREE.PlaneGeometry(0.65, 0.65);
  const smokeCanvas = document.createElement('canvas');
  smokeCanvas.width = 64;
  smokeCanvas.height = 64;
  const sctx = smokeCanvas.getContext('2d');
  if (sctx) {
    const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(20, 18, 14, 0.62)');
    grad.addColorStop(1, 'rgba(20, 18, 14, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);
  }
  const smokeMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(smokeCanvas),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const smokeMesh = new THREE.InstancedMesh(smokeGeo, smokeMat, smokeCount);
  smokeMesh.frustumCulled = false;

  const smokeSeeds = Array.from({ length: smokeCount }, (_, i) => ({
    u: (i / smokeCount) * 0.92 + 0.04,
    phase: Math.random() * Math.PI * 2,
    speed: 0.25 + Math.random() * 0.3,
    drift: (Math.random() - 0.5) * 0.45,
  }));

  return { group, spinePts, curve, eyeMat, silkMat, smokeMesh, smokeMat, smokeSeeds };
}

function startCanvas2DFallback(canvas, getScroll) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let raf = 0;
  const render = () => {
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const s = getScroll();
    ctx.fillStyle = s > 0.5 ? '#161926' : '#F4ECD9';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#B3B0A8';
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.34, Math.min(w, h) * 0.12, 0, Math.PI * 2);
    ctx.fill();
    raf = requestAnimationFrame(render);
  };
  raf = requestAnimationFrame(render);
  return () => cancelAnimationFrame(raf);
}

export function initHeroScene({ canvas, stage, getScroll, isMotionEnabled }) {
  if (!canvas) return () => {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return startCanvas2DFallback(canvas, getScroll);
  }

  const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.background = WASHI.clone();
  const fog = new THREE.FogExp2('#F4ECD9', 0.032);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
  const target = new THREE.Vector3(0, 1.4, 0);

  // ~45° azimuth, ~32° pitch
  let azimuth = Math.PI / 4;
  let pitch = (32 * Math.PI) / 180;
  let targetAzimuth = azimuth;
  let targetPitch = pitch;
  const radius = isTouch ? 12.2 : 10.2;

  scene.add(new THREE.AmbientLight('#F4ECD9', 1.15));
  const keyLight = new THREE.DirectionalLight('#FFE885', 1.1);
  keyLight.position.set(6, 10, 7);
  scene.add(keyLight);

  const moon = createCrateredMoon();
  moon.position.set(0, 1.65, 0);
  scene.add(moon);

  const haloMat = new THREE.MeshBasicMaterial({
    color: MOLTEN_GOLD,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const moonHalo = new THREE.Mesh(new THREE.RingGeometry(2.15, 2.55, 32), haloMat);
  moonHalo.position.copy(moon.position);
  scene.add(moonHalo);

  const waveGeo = new THREE.PlaneGeometry(46, 46, isTouch ? 48 : 72, isTouch ? 48 : 72);
  waveGeo.rotateX(-Math.PI / 2);
  const waveMat = createSumiWavesMaterial();
  const waves = new THREE.Mesh(waveGeo, waveMat);
  waves.position.y = -1.35;
  scene.add(waves);

  const bakunawa = buildBakunawa(isTouch);
  scene.add(bakunawa.group);
  scene.add(bakunawa.smokeMesh);

  // 360° blank-space drag orbit
  let dragging = false;
  let activePointerId = null;
  let lastX = 0;
  let lastY = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-9, -9);
  let bakunawaHovered = false;

  const onPointerDown = (e) => {
    if (document.body.classList.contains('modal-open')) return;
    if (e.target.closest('a, button, .washi-card, input, header, footer, .sec-header, .drawer-backdrop, .demo-modal-backdrop')) return;
    dragging = true;
    activePointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    stage?.classList.add('is-orbiting');
  };

  const onPointerMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetAzimuth -= dx * 0.0065;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.0045, 0.14, 1.05);
  };

  const onPointerUp = (e) => {
    if (activePointerId !== null && e?.pointerId !== undefined && e.pointerId !== activePointerId) return;
    dragging = false;
    activePointerId = null;
    stage?.classList.remove('is-orbiting');
  };

  window.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('blur', onPointerUp);

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  const dummy = new THREE.Object3D();
  const clock = new THREE.Clock();
  let raf = 0;

  const animate = () => {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const scroll = getScroll();
    const motion = isMotionEnabled();

    azimuth = THREE.MathUtils.lerp(azimuth, targetAzimuth + (motion && !dragging ? Math.sin(t * 0.15) * 0.04 : 0), 0.08);
    pitch = THREE.MathUtils.lerp(pitch, targetPitch, 0.08);

    camera.position.set(
      target.x + radius * Math.cos(pitch) * Math.sin(azimuth),
      target.y + radius * Math.sin(pitch) - scroll * 0.6,
      target.z + radius * Math.cos(pitch) * Math.cos(azimuth)
    );
    camera.lookAt(target);

    // Scroll descent: Washi -> Void Indigo
    scene.background.copy(WASHI).lerp(VOID, scroll);
    fog.color.copy(scene.background);
    waveMat.uniforms.uTime.value = motion ? t : 0;
    waveMat.uniforms.uScroll.value = scroll;

    // Mandatory visibility guard on transparent objects
    haloMat.opacity = 0.14 + scroll * 0.18;
    moonHalo.visible = haloMat.opacity > 0.001;
    moonHalo.lookAt(camera.position);

    bakunawa.silkMat.opacity = 0.45 + scroll * 0.45;
    bakunawa.smokeMesh.visible = bakunawa.smokeMat.opacity > 0.001;

    // Hybrid raycast + spine-segment distance guard
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(bakunawa.group, true);
    let nearSpine = hits.length > 0;
    if (!nearSpine) {
      for (let i = 0; i < bakunawa.spinePts.length - 1; i++) {
        if (raycaster.ray.distanceSqToSegment(bakunawa.spinePts[i], bakunawa.spinePts[i + 1]) < 0.22) {
          nearSpine = true;
          break;
        }
      }
    }
    bakunawaHovered = nearSpine;
    bakunawa.eyeMat.color.copy(MOLTEN_GOLD).lerp(WASHI, bakunawaHovered ? 0.35 * (0.5 + 0.5 * Math.sin(t * 6)) : 0);

    // Pure black smoke instances
    for (let i = 0; i < bakunawa.smokeSeeds.length; i++) {
      const s = bakunawa.smokeSeeds[i];
      const life = motion ? (t * s.speed + s.phase) % 1 : 0.35;
      const pt = bakunawa.curve.getPointAt(s.u);
      dummy.position.set(pt.x + s.drift * life, pt.y + life * 0.9, pt.z);
      const scale = Math.sin(life * Math.PI) * 0.85;
      dummy.scale.setScalar(scale > 0.01 ? scale : 0);
      dummy.quaternion.copy(camera.quaternion);
      dummy.updateMatrix();
      bakunawa.smokeMesh.setMatrixAt(i, dummy.matrix);
    }
    bakunawa.smokeMesh.instanceMatrix.needsUpdate = true;

    if (motion) moon.rotation.y = t * 0.05;
    renderer.render(scene, camera);
  };

  raf = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('blur', onPointerUp);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
  };
}
