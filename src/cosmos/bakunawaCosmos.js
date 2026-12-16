import * as THREE from "three";
import { SoundEngine } from "../audio/soundEngine.js";
import { refreshIcons } from "../ui/icons.js";
import { formatText, getLang, onLangChange } from "../i18n/baybayin.js";
import { UI_COPY } from "../i18n/translations.js";
import {
  createPaperMat, addSoftEdges, createPaperAstronaut, createApolloScene,
  createSputnik, createCosmonautScene, createLaikaCapsule, createBotanicalCosmonaut,
  createMicrosat, createJWST, createVoyager, createPaleBlueDot,
  createUFO, createDeathStar, createXWing, createTIEFighter
} from "./spaceProps.js";

export function createCosmosController({ PROJECTS, openProjectModal, openInfoModal }) {
  const tr = (key) => formatText(UI_COPY[key]?.en || key, UI_COPY[key]?.fil || key, getLang());
  const getProjTitle = (p) => formatText(p.title, p.fil?.title || p.title, getLang());
      let is2DMode = false;
      let on2DModeChange = null;
      function set2DMode(enable) {
        is2DMode = enable;
        document.body.classList.toggle('mode-2d', enable);
        document.getElementById('view-2d').classList.toggle('hidden', !enable);
        if (typeof on2DModeChange === 'function') on2DModeChange(enable);
        if (enable) {
          try { window.scrollTo(0, 0); } catch (e) {}
        }
      }

      function getViewportSize() {
        const w = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 800);
        const h = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 600);
        return { w, h };
      }

      /* Lightweight 2D Canvas Fallback if WebGL is unavailable on a restricted browser */
      function init2DFallbackCanvas() {
        const canvas = document.getElementById('bg-canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        let t2 = 0;
        const segs = Array.from({ length: 64 }, () => ({ x: 0, y: 0 }));
        function resize2d() {
          const { w, h } = getViewportSize();
          canvas.width = w;
          canvas.height = h;
        }
        resize2d();
        window.addEventListener('resize', resize2d);
        function loop2d() {
          requestAnimationFrame(loop2d);
          if (is2DMode) return;
          t2 += 0.02;
          const w = canvas.width || 800;
          const h = canvas.height || 600;
          ctx.fillStyle = '#f4ecd9';
          ctx.fillRect(0, 0, w, h);

          // Moon
          const cx = w * 0.5;
          const cy = h * 0.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 38, 0, Math.PI * 2);
          ctx.fillStyle = '#a98bdc';
          ctx.fill();
          ctx.strokeStyle = 'rgba(122,95,192,0.5)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 52, 0, Math.PI * 2);
          ctx.stroke();

          // Serpent head + body
          const hx = cx + Math.cos(t2 * 0.9) * Math.min(w, h) * 0.28 + Math.sin(t2 * 1.6) * 45;
          const hy = cy + Math.sin(t2 * 0.9) * Math.min(w, h) * 0.2 + Math.cos(t2 * 1.2) * 35;
          segs[0].x = hx;
          segs[0].y = hy;
          for (let i = 1; i < segs.length; i++) {
            const dx = segs[i].x - segs[i - 1].x;
            const dy = segs[i].y - segs[i - 1].y;
            const d = Math.hypot(dx, dy) || 1;
            segs[i].x = segs[i - 1].x + (dx / d) * 10;
            segs[i].y = segs[i - 1].y + (dy / d) * 10;
          }
          for (let i = segs.length - 1; i >= 0; i--) {
            const r = Math.max(4, 18 * (1 - i / segs.length));
            ctx.beginPath();
            ctx.arc(segs[i].x, segs[i].y, r, 0, Math.PI * 2);
            ctx.fillStyle = i % 9 === 0 ? '#a98bdc' : (i % 3 === 0 ? '#9ab65a' : '#1b1912');
            ctx.fill();
          }
        }
        loop2d();
      }

      function initBakunawaCosmos() {
        window.THREE = THREE;
        if (!THREE) {
          init2DFallbackCanvas();
          return;
        }
        const canvas = document.getElementById('bg-canvas');
        const labelsLayer = document.getElementById('node-labels-layer');
        const depthBadge = document.getElementById('depth-badge');
        const depthSlider = document.getElementById('depth-slider');
        const storyCaptionText = document.getElementById('story-caption-text');
        const blackoutEl = document.getElementById('abyss-blackout');
        const flashEl = document.getElementById('eclipse-flash');
        const eggBtn = document.getElementById('easter-egg-flash');
        const eggTitle = document.getElementById('egg-title');
        const eggIconWrap = document.getElementById('egg-icon-wrap');

        let renderer = null;
        try {
          renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: true, powerPreference: 'default' });
        } catch (e1) {
          try {
            renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false });
          } catch (e2) {
            init2DFallbackCanvas();
            return;
          }
        }

        const initialSize = getViewportSize();
        let lastW = initialSize.w;
        let lastH = initialSize.h;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(lastW, lastH, false);

        const scene = new THREE.Scene();
        const topSpaceColor = new THREE.Color(0xf4ecd9);
        const nebulaColor = new THREE.Color(0xd9cdf0);
        const deepSpaceColor = new THREE.Color(0x3a2a66);
        const voidColor = new THREE.Color(0x1b1912);

        scene.background = topSpaceColor.clone();
        scene.fog = new THREE.FogExp2(0xf4ecd9, 0.018);

        function getBaseCamZ(aspect) {
          return aspect < 0.85 ? 23.5 : (aspect < 1.15 ? 21.2 : 19.5);
        }
        const ISO_YAW = Math.PI / 4; // 45° isometric azimuth
        const ISO_PITCH = 0.56;      // ~32° elevated isometric pitch
        let baseCamZ = getBaseCamZ(lastW / lastH);
        const camera = new THREE.PerspectiveCamera(52, lastW / lastH, 0.1, 280);
        camera.position.set(
          Math.sin(ISO_YAW) * Math.cos(ISO_PITCH) * baseCamZ,
          0.2 + Math.sin(ISO_PITCH) * baseCamZ,
          Math.cos(ISO_YAW) * Math.cos(ISO_PITCH) * baseCamZ
        );
        camera.lookAt(0, -0.15, 0);

        function getVisibleHalfWidth(zPlane = -4.2) {
          const dist = baseCamZ - zPlane;
          return Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist * camera.aspect;
        }

        function layoutSpaceEggsForViewport() {
          if (typeof spaceEggs === 'undefined') return;
          const halfW = getVisibleHalfWidth(-3.0);
          const isMobilePortrait = camera.aspect < 0.85;
          const maxSafeX = Math.max(1.5, halfW * (isMobilePortrait ? 0.46 : 0.62));
          spaceEggs.forEach((e) => {
            const sign = e.baseX < 0 ? -1 : 1;
            const targetAbsX = Math.min(Math.abs(e.baseX), maxSafeX);
            e.responsiveX = sign * targetAbsX;
            if (e.kind !== 'sputnik') {
              e.obj.position.x = e.responsiveX + e.driftOffset.x;
            }
            const s = isMobilePortrait ? 0.86 : 1.0;
            e.obj.scale.setScalar(s);
          });
          if (typeof planets !== 'undefined') {
            const planetMaxX = Math.max(2.1, halfW * (isMobilePortrait ? 0.56 : 0.78));
            planets.forEach((p) => {
              if (p.isDeathStar) return;
              const sign = p.baseX < 0 ? -1 : 1;
              p.obj.position.x = sign * Math.min(Math.abs(p.baseX), planetMaxX);
            });
          }
        }

        function syncViewportSize() {
          const { w, h } = getViewportSize();
          if (w !== lastW || h !== lastH) {
            lastW = w;
            lastH = h;
            camera.aspect = w / h;
            baseCamZ = getBaseCamZ(camera.aspect);
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(w, h, false);
            layoutSpaceEggsForViewport();
          }
        }
        window.addEventListener('resize', syncViewportSize);
        if (window.ResizeObserver) {
          try {
            const ro = new ResizeObserver(syncViewportSize);
            ro.observe(document.documentElement);
          } catch (e) {}
        }

        const ambientLight = new THREE.AmbientLight(0xfff3da, 0.95);
        scene.add(ambientLight);
        const keyLight = new THREE.DirectionalLight(0x1b1912, 1.05);
        keyLight.position.set(8, 14, 12);
        scene.add(keyLight);
        const cursorLight = new THREE.PointLight(0xa98bdc, 2.4, 30);
        cursorLight.position.set(0, 0, 8);
        scene.add(cursorLight);

        // ============================================================
        // 1. COSMIC VERTICAL WORLD (Moon -> Planets -> UFOs -> Void)
        // ============================================================
        const worldGroup = new THREE.Group();
        scene.add(worldGroup);

        const moonGroup = new THREE.Group();
        moonGroup.position.set(0, 0.4, 0);
        worldGroup.add(moonGroup);
        const lowPolyMoonGroup = new THREE.Group();

        // Sculpted cratered Low-Poly Lunar Moon (highlands, lunar maria, raised crater rims)
        function createLowPolyMoonTexture() {
          const c = document.createElement('canvas');
          c.width = 512; c.height = 256;
          const g = c.getContext('2d');
          // Pale warm lunar highland base
          g.fillStyle = '#e8e2d4';
          g.fillRect(0, 0, 512, 256);
          let s = 48271;
          const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
          // Soft lunar maria (darker basaltic seas)
          for (let m = 0; m < 18; m++) {
            const cx = rnd() * 512, cy = 36 + rnd() * 184;
            const rx = 28 + rnd() * 68, ry = 20 + rnd() * 48;
            const grad = g.createRadialGradient(cx, cy, rx * 0.12, cx, cy, rx);
            grad.addColorStop(0.0, 'rgba(116, 114, 112, 0.58)');
            grad.addColorStop(0.6, 'rgba(138, 136, 130, 0.32)');
            grad.addColorStop(1.0, 'rgba(160, 156, 148, 0.0)');
            g.fillStyle = grad;
            g.beginPath();
            g.ellipse(cx, cy, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
            g.fill();
          }
          // Crisp lunar crater basins with bright sunlit rims
          for (let k = 0; k < 42; k++) {
            const cx = rnd() * 512, cy = 18 + rnd() * 220;
            const r = 4 + rnd() * 20;
            g.fillStyle = 'rgba(98, 96, 94, 0.34)';
            g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
            g.strokeStyle = 'rgba(252, 249, 240, 0.52)';
            g.lineWidth = Math.max(1.2, r * 0.16);
            g.beginPath(); g.arc(cx, cy, r * 1.05, 0, Math.PI * 2); g.stroke();
          }
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          return tex;
        }

        function createCrateredLowPolyMoonGeo(radius) {
          const geo = new THREE.IcosahedronGeometry(radius, 2);
          const pos = geo.attributes.position;
          // 14 deterministic crater directions & sizes carved into the low-poly facets
          const craters = [
            { dir: [0.35, 0.25, 0.90], r: 0.34, d: 0.085 },
            { dir: [-0.48, 0.42, 0.77], r: 0.28, d: 0.072 },
            { dir: [0.15, -0.52, 0.84], r: 0.38, d: 0.095 },
            { dir: [-0.62, -0.28, 0.73], r: 0.24, d: 0.065 },
            { dir: [0.76, 0.18, 0.62], r: 0.26, d: 0.068 },
            { dir: [0.05, 0.78, 0.62], r: 0.25, d: 0.064 },
            { dir: [-0.88, 0.12, -0.45], r: 0.36, d: 0.088 },
            { dir: [0.68, -0.45, -0.58], r: 0.32, d: 0.080 },
            { dir: [-0.24, 0.66, -0.71], r: 0.30, d: 0.075 },
            { dir: [0.22, -0.18, -0.95], r: 0.35, d: 0.086 },
            { dir: [-0.32, -0.78, -0.54], r: 0.27, d: 0.068 },
            { dir: [0.58, 0.65, -0.49], r: 0.23, d: 0.058 },
            { dir: [-0.14, 0.08, 0.98], r: 0.19, d: 0.052 },
            { dir: [0.85, -0.35, 0.38], r: 0.22, d: 0.060 }
          ].map((cr) => ({
            v: new THREE.Vector3(cr.dir[0], cr.dir[1], cr.dir[2]).normalize(),
            r: cr.r,
            d: cr.d
          }));
          const tmp = new THREE.Vector3();
          for (let i = 0; i < pos.count; i++) {
            tmp.fromBufferAttribute(pos, i);
            const len = tmp.length();
            const dir = tmp.clone().divideScalar(len);
            let disp = 0;
            for (let c = 0; c < craters.length; c++) {
              const cr = craters[c];
              const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(cr.v))));
              if (ang < cr.r) {
                const u = ang / cr.r;
                // Depressed crater bowl + crisp raised rim
                disp -= cr.d * Math.cos(u * Math.PI * 0.5);
              } else if (ang < cr.r * 1.38) {
                const u = (ang - cr.r) / (cr.r * 0.38);
                disp += cr.d * 0.36 * Math.sin((1 - u) * Math.PI);
              }
            }
            tmp.copy(dir).multiplyScalar(radius + disp);
            pos.setXYZ(i, tmp.x, tmp.y, tmp.z);
          }
          geo.computeVertexNormals();
          return geo;
        }

        const moonMesh = new THREE.Mesh(
          createCrateredLowPolyMoonGeo(1.12),
          new THREE.MeshStandardMaterial({
            map: createLowPolyMoonTexture(),
            color: 0xf4efe2,
            emissive: 0xd8d0bc,
            emissiveIntensity: 0.22,
            roughness: 0.88,
            metalness: 0.04,
            flatShading: true
          })
        );
        const moonHalo = new THREE.Mesh(
          new THREE.RingGeometry(1.38, 1.50, 36),
          new THREE.MeshBasicMaterial({ color: 0xe6dec8, transparent: true, opacity: 0.24, depthWrite: false, wireframe: true })
        );
        lowPolyMoonGroup.add(moonMesh, moonHalo);
        moonGroup.add(lowPolyMoonGroup);
        let applyDualFormVisibility = null;
        let resetEyeTrails = null;

        const WORLD_DEPTH = 260;

        // ============================================================
        // 1B. FULL SUMI-E INK-LAYER WEBGL LANDSCAPE + KINTSUGI GOLD
        // Direct GLSL port of DCtheTall/webgl-landscape:
        //   - octave-simplex.glsl (8-octave fractal Simplex terrain)
        //   - landscape/vertex.glsl (analytical finite-diff normals)
        //   - landscape/fragment.glsl (sphere-mapped brush + interior shading + fog)
        //   - paper/fragment.glsl (ink-bleed dispersion * washi paper grain)
        // ============================================================
        const sumiLandscapeGroup = new THREE.Group();
        worldGroup.add(sumiLandscapeGroup);

        // 1. Authentic DCtheTall/webgl-landscape brush.png:
        //    Feathered black ink blot in the CENTER on a PURE WHITE background.
        //    When inverted in shader (vec3(1.) - tex), flat camera-facing slopes stay
        //    PURE CLEAN PAPER while curved folds & grazing silhouettes get feathery sumi-e brush strokes!
        function createSumiBrushTexture() {
          const c = document.createElement('canvas');
          c.width = 256; c.height = 256;
          const g = c.getContext('2d');
          // Pure white outer rim (inverts to dark wet sumi ink along silhouettes/folds)
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, 256, 256);

          // Organic feathered black center blot (inverts to bright clean paper on open faces)
          const rad = g.createRadialGradient(128, 128, 42, 128, 128, 108);
          rad.addColorStop(0.00, 'rgba(6, 6, 6, 1.0)');
          rad.addColorStop(0.58, 'rgba(10, 10, 10, 0.98)');
          rad.addColorStop(0.76, 'rgba(42, 40, 38, 0.78)');
          rad.addColorStop(0.90, 'rgba(165, 162, 156, 0.25)');
          rad.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
          g.fillStyle = rad;
          g.fillRect(0, 0, 256, 256);

          // Ragged, uneven bristle dabs around the blot perimeter (creates jagged sumi-e brush strokes!)
          let s = 918273;
          const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
          for (let i = 0; i < 620; i++) {
            const ang = rnd() * Math.PI * 2;
            const r0 = 64 + rnd() * 44;
            const x0 = 128 + Math.cos(ang) * r0;
            const y0 = 128 + Math.sin(ang) * r0;
            const isDarkDab = rnd() < 0.58;
            const sz = 2.0 + rnd() * 8.5;
            g.fillStyle = isDarkDab
              ? `rgba(12,12,12,${0.32 + rnd() * 0.52})`
              : `rgba(255,255,255,${0.35 + rnd() * 0.55})`;
            g.beginPath();
            g.ellipse(x0, y0, sz, sz * (0.45 + rnd() * 0.65), ang + (rnd() - 0.5) * 0.8, 0, Math.PI * 2);
            g.fill();
          }
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          return tex;
        }

        // 2. Authentic DCtheTall/webgl-landscape tones.jpg:
        //    3-band mostly-white ramp so sunlit wave faces stay clean airy paper
        //    while shadowed crevices catch crisp charcoal ink!
        function createSumiShadingRamp() {
          const c = document.createElement('canvas');
          c.width = 256; c.height = 8;
          const g = c.getContext('2d');
          // Band 1 (0%..21%): rich charcoal shadow ink
          g.fillStyle = '#4c483f';
          g.fillRect(0, 0, 54, 8);
          // Soft transition into Band 2 (21%..45%): ultra-pale warm rice-paper mist
          const midGrad = g.createLinearGradient(50, 0, 118, 0);
          midGrad.addColorStop(0.0, '#6a6458');
          midGrad.addColorStop(0.18, '#eee6d6');
          midGrad.addColorStop(1.0, '#f7f1e3');
          g.fillStyle = midGrad;
          g.fillRect(50, 0, 68, 8);
          // Band 3 (45%..100%): pure bright paper
          g.fillStyle = '#ffffff';
          g.fillRect(116, 0, 140, 8);
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          return tex;
        }

        // 3. Procedural Pure Washi Rice-Paper Texture for paper/fragment.glsl ink-bleed multiply
        function createSumiWashiPaper() {
          const c = document.createElement('canvas');
          c.width = 256; c.height = 256;
          const g = c.getContext('2d');
          g.fillStyle = '#f6efe0';
          g.fillRect(0, 0, 256, 256);
          let s = 482711;
          const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
          for (let i = 0; i < 42; i++) {
            const x = rnd() * 256, y = rnd() * 256, r = 16 + rnd() * 44;
            const gr = g.createRadialGradient(x, y, 2, x, y, r);
            gr.addColorStop(0, i % 2 === 0 ? 'rgba(255,252,244,0.18)' : 'rgba(115,105,88,0.09)');
            gr.addColorStop(1, 'rgba(246,239,224,0)');
            g.fillStyle = gr;
            g.fillRect(x - r, y - r, r * 2, r * 2);
          }
          for (let i = 0; i < 620; i++) {
            const x = rnd() * 256, y = rnd() * 256;
            const len = 4 + rnd() * 16;
            const ang = rnd() * Math.PI * 2;
            g.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(95,88,74,0.11)';
            g.lineWidth = 0.6 + rnd() * 0.8;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
            g.stroke();
          }
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          return tex;
        }

        const sumiBrushTex = createSumiBrushTexture();
        const sumiShadingTex = createSumiShadingRamp();
        const sumiPaperTex = createSumiWashiPaper();

        const sumiSharedUniforms = {
          u_Time: { value: 0 },
          u_FogColor: { value: topSpaceColor.clone() },
          u_ScrollRatio: { value: 0 },
          u_LightPosition: { value: new THREE.Vector3(24, 52, 34) },
          u_BrushTextureSampler: { value: sumiBrushTex },
          u_ShadingTextureSampler: { value: sumiShadingTex },
          u_PaperTextureSampler: { value: sumiPaperTex },
          u_GoldColor: { value: new THREE.Color(0xc8a24a) },
          u_GoldBright: { value: new THREE.Color(0xf6df92) }
        };

        // Smooth, heavily curved 3D Sumi-e Waves & Rolling Contours (zero harsh spikes!)
        const sumiRepoVertShader = `
          precision highp float;

          uniform float u_Time;
          uniform float u_Amp;
          uniform float u_FreqScale;
          uniform vec2 u_SeedOffset;
          uniform float u_ValleyDepth;
          uniform float u_CanyonStrength;

          varying vec3 v_PlaneVertex;
          varying vec3 v_PlaneNormal;
          varying vec2 v_Uv;
          varying float v_HeightNorm;
          varying float v_Canyon;

          vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

          float simplex(vec2 v) {
            const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
            vec2 i  = floor(v + dot(v, C.yy));
            vec2 x0 = v - i + dot(i, C.xx);
            vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
            vec4 x12 = x0.xyxy + C.xxzz;
            x12.xy -= i1;
            i = mod289(i);
            vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
            vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
            m = m * m;
            m = m * m;
            vec3 x = 2.0 * fract(p * C.www) - 1.0;
            vec3 h = abs(x) - 0.5;
            vec3 ox = floor(x + 0.5);
            vec3 a0 = x - ox;
            m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
            vec3 g;
            g.x  = a0.x * x0.x + h.x * x0.y;
            g.yz = a0.yz * x12.xz + h.yz * x12.yw;
            return 130.0 * dot(m, g);
          }

          const int OCTAVES = 4;
          const float PERSISTANCE = 0.44;

          float octaveSimplex(vec2 vertex) {
            float total = 0.0;
            float frequency = 1.0;
            float amplitude = 1.0;
            float maxValue = 0.0;
            for (int i = 0; i < OCTAVES; i++) {
              total += amplitude * simplex(frequency * (vertex + u_SeedOffset) / u_FreqScale);
              maxValue += amplitude;
              amplitude *= PERSISTANCE;
              frequency *= 2.0;
            }
            return total / maxValue;
          }

          float terrainHeight(vec2 xz, vec2 uvCoord, out float outCanyon) {
            // Triple smooth domain-warped curvature for sweeping Japanese ink-scroll waves
            vec2 drift = vec2(u_Time * 0.12, u_Time * 0.05);
            vec2 w1 = vec2(
              simplex((xz + u_SeedOffset + drift) / (u_FreqScale * 1.18)),
              simplex((xz - u_SeedOffset - drift * 0.6 + vec2(37.2, 19.8)) / (u_FreqScale * 1.18))
            ) * (u_FreqScale * 0.62);
            vec2 w2 = vec2(
              simplex((xz + w1 * 0.88 + vec2(-23.4, 41.7)) / (u_FreqScale * 0.58)),
              simplex((xz - w1 * 0.88 + vec2(52.1, -18.3)) / (u_FreqScale * 0.58))
            ) * (u_FreqScale * 0.34);
            vec2 curvedXZ = xz + w1 + w2;

            // Five rounded rolling wave-contour harmonics (rich smooth curvatures, zero spiky points)
            float k = 3.6 / max(10.0, u_FreqScale);
            float swell1 = smoothstep(0.0, 1.0, sin(curvedXZ.x * k + cos(curvedXZ.y * k * 0.9) * 2.0) * 0.5 + 0.5);
            float swell2 = smoothstep(0.0, 1.0, sin(curvedXZ.x * k * 1.65 - curvedXZ.y * k * 1.35 + swell1 * 2.4) * 0.5 + 0.5);
            float swell3 = smoothstep(0.0, 1.0, cos(curvedXZ.y * k * 2.1 + sin(curvedXZ.x * k * 1.4) * 1.8) * 0.5 + 0.5);
            float swell4 = sin(curvedXZ.x * k * 2.9 + curvedXZ.y * k * 2.3 + swell2 * 2.1) * 0.5 + 0.5;
            float curvedWaves = swell1 * 0.44 + swell2 * 0.30 + swell3 * 0.22 + swell4 * 0.14;

            // Soft domed Simplex swells
            float baseOct = octaveSimplex(curvedXZ) * 0.5 + 0.5;
            float rollingDomes = smoothstep(0.10, 0.92, baseOct) * 0.56;

            // Smoothly curved meandering troughs & river valleys (for Kintsugi gold depth seams)
            float riverWave = sin(curvedXZ.x * (1.85 / max(10.0, u_FreqScale)) + cos(curvedXZ.y * (1.45 / max(10.0, u_FreqScale))) * 2.2);
            float valleyCurve = smoothstep(-0.72, 0.45, riverWave);
            outCanyon = 1.0 - valleyCurve;
            float carved = mix(1.0, 0.28 + 0.72 * valleyCurve, u_CanyonStrength * 0.80);

            float cx = abs(uvCoord.x * 2.0 - 1.0);
            float valley = mix(1.0, 0.48 + 0.52 * smoothstep(0.06, 0.72, cx), u_ValleyDepth);
            float zEnvelope = smoothstep(0.0, 0.18, uvCoord.y) * smoothstep(1.0, 0.78, uvCoord.y);

            return (curvedWaves + rollingDomes) * 0.72 * carved * valley * zEnvelope * u_Amp;
          }

          void main() {
            v_Uv = uv;
            vec2 planeXZ = vec2(position.x, position.z);
            vec2 dx = vec2(0.18, 0.0);
            vec2 dz = vec2(0.0, 0.18);

            float c0 = 0.0, cxTmp = 0.0, czTmp = 0.0;
            float h0 = terrainHeight(planeXZ, uv, c0);
            float hx = terrainHeight(planeXZ + dx, uv, cxTmp);
            float hz = terrainHeight(planeXZ + dz, uv, czTmp);

            vec3 p0 = vec3(planeXZ.x, h0, planeXZ.y);
            vec3 px = vec3(planeXZ.x + dx.x, hx, planeXZ.y + dx.y);
            vec3 pz = vec3(planeXZ.x + dz.x, hz, planeXZ.y + dz.y);

            vec3 localNormal = normalize(cross(normalize(px - p0), -1.0 * normalize(pz - p0)));
            if (localNormal.y < 0.0) localNormal = -localNormal;

            v_HeightNorm = clamp(h0 / max(1.0, u_Amp * 1.2), 0.0, 1.0);
            v_Canyon = c0;

            vec4 worldPos = modelMatrix * vec4(p0, 1.0);
            v_PlaneVertex = worldPos.xyz;
            v_PlaneNormal = normalize(mat3(modelMatrix) * localNormal);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `;

        // Authentic Opaque Paper-First DCtheTall Sumi-e Shader + Depth-Reactive Kintsugi Seams (Options 2 + 3!)
        const sumiRepoFragShader = `
          precision highp float;

          uniform vec3 u_LightPosition;
          uniform vec3 u_FogColor;
          uniform float u_ScrollRatio;
          uniform float u_Time;
          uniform float u_FogScale;
          uniform float u_GoldIntensity;
          uniform sampler2D u_BrushTextureSampler;
          uniform sampler2D u_ShadingTextureSampler;
          uniform sampler2D u_PaperTextureSampler;
          uniform vec3 u_GoldColor;
          uniform vec3 u_GoldBright;

          varying vec3 v_PlaneVertex;
          varying vec3 v_PlaneNormal;
          varying vec2 v_Uv;
          varying float v_HeightNorm;
          varying float v_Canyon;

          // DCtheTall/webgl-landscape: inverted fuzzy-blot sphere-map brushwork
          vec3 applyBrushTexture(vec3 N, vec3 viewDir) {
            vec3 refl = (2.0 * dot(N, viewDir) * N) - viewDir;
            float m = 2.0 * sqrt(refl.x * refl.x + refl.y * refl.y + (refl.z + 1.0) * (refl.z + 1.0));
            vec2 texCoord = clamp((refl.xy / max(0.001, m)) + vec2(0.5), 0.01, 0.99);
            return vec3(1.0) - texture2D(u_BrushTextureSampler, texCoord).xyz;
          }

          // DCtheTall/webgl-landscape: 3-band mostly-white interior shading ramp
          vec3 applyInteriorShading(vec3 N, vec3 brushTextureColor) {
            vec3 lightDirection = normalize(u_LightPosition - v_PlaneVertex);
            float lambertian = 2.0 * clamp(dot(lightDirection, N), 0.10, 0.50);
            float luminosity = clamp(dot(vec3(0.3, 0.59, 0.11), brushTextureColor) * lambertian, 0.01, 0.99);
            return texture2D(u_ShadingTextureSampler, vec2(luminosity, 0.5)).xyz;
          }

          // DCtheTall/webgl-landscape: fog.glsl exponential distance interpolation
          float computeRepoFog(vec3 eyePos, vec3 vertex) {
            float d = length(eyePos - vertex);
            return clamp(pow(d, 1.3) / u_FogScale, 0.0, 1.0);
          }

          void main() {
            vec3 N = normalize(v_PlaneNormal);
            vec3 viewDir = normalize(cameraPosition - v_PlaneVertex);

            // 1. Paper-First DCtheTall Sumi-e: bright paper interiors + feathery ink-brush crests/folds
            vec3 brushColor = applyBrushTexture(N, viewDir);
            vec3 shadingColor = applyInteriorShading(N, brushColor);
            vec3 pixelColor = brushColor * shadingColor;

            // 2. Ink-bleed dispersion (pow 1.25) & Washi rice-paper fiber multiply (paper/fragment.glsl)
            vec2 paperUv = v_PlaneVertex.xy * 0.04 + vec2(0.0, u_ScrollRatio * 0.5);
            vec3 paperGrain = texture2D(u_PaperTextureSampler, paperUv).xyz;
            vec3 dispersed = pow(max(pixelColor, vec3(0.001)), vec3(1.25));
            // At 0 km (Moon & 2D View): crisp ink-on-warm-paper; in deep cosmos: shifts to dark charcoal ink
            vec3 daySumi = pixelColor * (0.48 + 0.52 * dispersed) * paperGrain;
            vec3 nightSumi = mix(vec3(0.08, 0.075, 0.11), vec3(0.24, 0.20, 0.34), pixelColor.r) * paperGrain;
            vec3 sumiColor = mix(daySumi, nightSumi, smoothstep(0.22, 0.85, u_ScrollRatio));

            // 3. Depth-Reactive Kintsugi Gold Seams (Codrops SeamTransitions-inspired: subtle hairlines at 0 km,
            //    widening and glowing like molten gold cracks along curved wave troughs in deep space!)
            float seamWidth = mix(0.032, 0.088, u_ScrollRatio);
            float seamWave = abs(sin(v_PlaneVertex.x * 0.19 + cos(v_PlaneVertex.z * 0.16) * 2.1 + v_PlaneVertex.y * 0.24));
            float troughSeam = (1.0 - smoothstep(0.0, seamWidth, seamWave)) * smoothstep(0.25, 0.88, v_Canyon);
            float valleyGlow = (1.0 - smoothstep(0.0, seamWidth * 1.4, abs(v_Canyon - 0.72))) * smoothstep(0.08, 0.62, v_HeightNorm);
            float goldMask = clamp(troughSeam * 0.92 + valleyGlow * 0.85, 0.0, 1.0);

            float gleam = 0.72 + 0.28 * sin(u_Time * 1.3 + v_PlaneVertex.x * 0.18 - v_PlaneVertex.z * 0.15);
            vec3 kintsugi = mix(u_GoldColor, u_GoldBright, gleam * (0.35 + u_ScrollRatio * 0.65));
            float goldStrength = goldMask * u_GoldIntensity * (0.42 + u_ScrollRatio * 0.58);
            sumiColor = mix(sumiColor, kintsugi, clamp(goldStrength, 0.0, 0.96));

            // 4. Natural Atmospheric Distance Fog + Valley Mist (100% OPAQUE interior, soft perimeter fade only!)
            float distFog = computeRepoFog(cameraPosition, v_PlaneVertex);
            float valleyMist = 1.0 - smoothstep(0.01, 0.22, v_HeightNorm);
            float fogWeight = clamp(max(distFog, valleyMist * 0.86), 0.0, 0.98);
            // Let molten Kintsugi gold seams shine softly through deep-space mist
            vec3 finalCol = mix(sumiColor, u_FogColor, fogWeight * (1.0 - goldStrength * 0.48));

            // Clean opaque surface (zero muddy 42% X-ray overlap!), fading only at outer mesh borders
            float fadeX = smoothstep(0.0, 0.10, v_Uv.x) * smoothstep(1.0, 0.90, v_Uv.x);
            float fadeY = smoothstep(0.0, 0.14, v_Uv.y) * smoothstep(1.0, 0.86, v_Uv.y);
            float edgeAlpha = fadeX * fadeY * smoothstep(0.005, 0.10, v_HeightNorm + 0.02);
            if (edgeAlpha < 0.02) discard;

            gl_FragColor = vec4(finalCol, edgeAlpha);
          }
        `;

        // Clean 360° Washi Paper Sky Dome (keeps ~70% of viewport open airy cream paper!)
        const sumiBackdropGeo = new THREE.SphereGeometry(195, 32, 24);
        const sumiBackdropMat = new THREE.ShaderMaterial({
          vertexShader: `
            varying vec2 v_Uv;
            void main() {
              v_Uv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            precision highp float;
            varying vec2 v_Uv;
            uniform float u_Time;
            uniform vec3 u_FogColor;
            uniform float u_ScrollRatio;
            uniform sampler2D u_PaperTextureSampler;

            void main() {
              vec3 paper = texture2D(u_PaperTextureSampler, v_Uv * 5.0 + vec2(0.0, u_ScrollRatio * 1.2)).xyz;
              vec3 col = u_FogColor * (0.93 + 0.10 * paper);
              gl_FragColor = vec4(col, 1.0);
            }
          `,
          uniforms: {
            u_Time: sumiSharedUniforms.u_Time,
            u_FogColor: sumiSharedUniforms.u_FogColor,
            u_ScrollRatio: sumiSharedUniforms.u_ScrollRatio,
            u_PaperTextureSampler: sumiSharedUniforms.u_PaperTextureSampler
          },
          depthWrite: false,
          side: THREE.BackSide
        });
        const sumiBackdropMesh = new THREE.Mesh(sumiBackdropGeo, sumiBackdropMat);
        sumiBackdropMesh.position.set(0, 0, 0);
        sumiBackdropMesh.renderOrder = -35;
        scene.add(sumiBackdropMesh);

        function createSumiRepoLayer(cfg) {
          const geo = new THREE.PlaneGeometry(cfg.width, cfg.depth, cfg.segX || 96, cfg.segZ || 34);
          geo.rotateX(-Math.PI / 2);

          const mat = new THREE.ShaderMaterial({
            vertexShader: sumiRepoVertShader,
            fragmentShader: sumiRepoFragShader,
            uniforms: {
              u_Time: sumiSharedUniforms.u_Time,
              u_FogColor: sumiSharedUniforms.u_FogColor,
              u_ScrollRatio: sumiSharedUniforms.u_ScrollRatio,
              u_LightPosition: sumiSharedUniforms.u_LightPosition,
              u_BrushTextureSampler: sumiSharedUniforms.u_BrushTextureSampler,
              u_ShadingTextureSampler: sumiSharedUniforms.u_ShadingTextureSampler,
              u_PaperTextureSampler: sumiSharedUniforms.u_PaperTextureSampler,
              u_GoldColor: sumiSharedUniforms.u_GoldColor,
              u_GoldBright: sumiSharedUniforms.u_GoldBright,
              u_Amp: { value: cfg.amp },
              u_FreqScale: { value: cfg.freqScale || 36.0 },
              u_SeedOffset: { value: new THREE.Vector2(cfg.seedX || 0, cfg.seedZ || 0) },
              u_ValleyDepth: { value: cfg.valleyDepth !== undefined ? cfg.valleyDepth : 0.72 },
              u_CanyonStrength: { value: cfg.canyonStrength !== undefined ? cfg.canyonStrength : 0.78 },
              u_FogScale: { value: cfg.fogScale || 235.0 },
              u_GoldIntensity: { value: cfg.goldIntensity || 0.85 }
            },
            transparent: true,
            depthWrite: true,
            side: THREE.DoubleSide
          });

          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(cfg.x || 0, cfg.y, cfg.z);
          mesh.rotation.order = 'YXZ';
          mesh.rotation.y = cfg.rotY || 0;
          mesh.rotation.x = cfg.tiltX !== undefined ? cfg.tiltX : 0.14;
          mesh.renderOrder = cfg.renderOrder || -15;
          sumiLandscapeGroup.add(mesh);
          return mesh;
        }

        // Full 360° Continuous Paper-First Sumi-e Wave Amphitheater (8-sector near ring + 8-sector far mist ring)
        // Every sector stays strictly >= 28 units from (0,0,0) so 360° orbiting is 100% seamless & never clips foreground!
        const SECTORS_360 = 8;
        for (let s = 0; s < SECTORS_360; s++) {
          const ang = (s / SECTORS_360) * Math.PI * 2;
          // Near horizon wave ring (r = 44, front edge at ~31 units from center)
          const rNear = 44;
          createSumiRepoLayer({
            width: 58, depth: 26, segX: 52, segZ: 22,
            amp: 15.0 + (s % 3) * 2.2, freqScale: 28.0 + (s % 2) * 5.0,
            seedX: s * 37.3 + 8.0, seedZ: (s % 2 === 0 ? 1 : -1) * (s * 19.7 + 14.0),
            x: Math.sin(ang) * rNear, y: -22.0, z: -Math.cos(ang) * rNear,
            rotY: -ang, tiltX: 0.13, valleyDepth: 0.55, canyonStrength: 0.82,
            fogScale: 280.0, goldIntensity: 0.88, renderOrder: -8
          });
          // Distant misty horizon wave ring (r = 74, offset by 22.5° to weave seamlessly behind near gaps)
          const angFar = ang + Math.PI / SECTORS_360;
          const rFar = 74;
          createSumiRepoLayer({
            width: 96, depth: 32, segX: 46, segZ: 18,
            amp: 25.0 + (s % 2) * 4.5, freqScale: 44.0 + (s % 3) * 6.0,
            seedX: -s * 43.1 - 21.0, seedZ: s * 29.4 + 33.0,
            x: Math.sin(angFar) * rFar, y: -20.0, z: -Math.cos(angFar) * rFar,
            rotY: -angFar, tiltX: 0.10, valleyDepth: 0.35, canyonStrength: 0.72,
            fogScale: 235.0, goldIntensity: 0.68, renderOrder: -14
          });
        }

        // Full 360° Deep-Cosmos Sumi-e Wave Rings at 4 spaced depth tiers (glowing Kintsugi seams all around!)
        [
          { y: -68,  gold: 0.92 },
          { y: -136, gold: 0.96 },
          { y: -202, gold: 1.00 },
          { y: -254, gold: 1.00 }
        ].forEach((tier, tIdx) => {
          for (let q = 0; q < 4; q++) {
            const ang = (q / 4) * Math.PI * 2 + tIdx * 0.4;
            const r = 48;
            createSumiRepoLayer({
              width: 92, depth: 26, segX: 48, segZ: 20,
              amp: 17.5 + (q % 2) * 2.5, freqScale: 34.0,
              seedX: tIdx * 53.0 + q * 41.0, seedZ: -tIdx * 29.0 + q * 31.0,
              x: Math.sin(ang) * r, y: tier.y, z: -Math.cos(ang) * r,
              rotY: -ang, tiltX: 0.12, valleyDepth: 0.58, canyonStrength: 0.84,
              fogScale: 270.0, goldIntensity: tier.gold, renderOrder: -10 - tIdx
            });
          }
        });

        // Subtle Kintsugi gold dust motes drifting across the wave mist
        const kintsugiDustCount = 90;
        const kintsugiDustGeo = new THREE.BufferGeometry();
        const kintsugiDustPos = new Float32Array(kintsugiDustCount * 3);
        for (let i = 0; i < kintsugiDustCount; i++) {
          kintsugiDustPos[i * 3] = (Math.random() - 0.5) * 48;
          kintsugiDustPos[i * 3 + 1] = 8 - Math.random() * (WORLD_DEPTH + 18);
          kintsugiDustPos[i * 3 + 2] = -16 - Math.random() * 28;
        }
        kintsugiDustGeo.setAttribute('position', new THREE.BufferAttribute(kintsugiDustPos, 3));
        const kintsugiDustMat = new THREE.PointsMaterial({
          color: 0xc8a24a,
          size: 0.20,
          transparent: true,
          opacity: 0.55,
          depthWrite: false
        });
        const kintsugiDust = new THREE.Points(kintsugiDustGeo, kintsugiDustMat);
        sumiLandscapeGroup.add(kintsugiDust);

        let sumiLandscapeEnabled = true;

        // Isolate ONLY the live Sumi-e WebGL landscape as the background when in 2D View
        on2DModeChange = function (in2D) {
          scene.children.forEach((child) => {
            if (child.isLight || child === worldGroup || child === sumiBackdropMesh) return;
            if (in2D) {
              child.userData._pre2DVis = child.visible;
              child.visible = false;
            } else if (child.userData._pre2DVis !== undefined) {
              child.visible = child.userData._pre2DVis;
            }
          });
          worldGroup.children.forEach((child) => {
            if (child === sumiLandscapeGroup) return;
            if (in2D) {
              child.userData._pre2DVis = child.visible;
              child.visible = false;
            } else if (child.userData._pre2DVis !== undefined) {
              child.visible = child.userData._pre2DVis;
            }
          });
          sumiLandscapeGroup.visible = in2D ? true : sumiLandscapeEnabled;
          sumiBackdropMesh.visible = in2D ? true : sumiLandscapeEnabled;
          if (!in2D && typeof applyDualFormVisibility === 'function') applyDualFormVisibility();
          if (!in2D) {
            applyScrollRatio(scrollRatio, false);
          }
        };

        // Shared procedural washi paper texture & soft fold crease lines for the whole universe
        function createWashiPaperTexture() {
          const texCanvas = document.createElement('canvas');
          texCanvas.width = 256;
          texCanvas.height = 256;
          const g = texCanvas.getContext('2d');
          g.fillStyle = '#f2ede2';
          g.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 520; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const len = 5 + Math.random() * 20;
            const ang = Math.random() * Math.PI * 2;
            g.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(120,112,96,0.22)';
            g.lineWidth = 0.7 + Math.random() * 0.9;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
            g.stroke();
          }
          g.strokeStyle = 'rgba(0,0,0,0.09)';
          g.lineWidth = 1;
          for (let k = -256; k < 512; k += 42) {
            g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke();
            g.beginPath(); g.moveTo(k, 256); g.lineTo(k + 256, 0); g.stroke();
          }
          const tex = new THREE.CanvasTexture(texCanvas);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          return tex;
        }
        const washiTex = createWashiPaperTexture();
        const paperCreaseMat = new THREE.LineBasicMaterial({ color: 0x3f3a2c, transparent: true, opacity: 0.36 });
        function addPaperCreaseEdges(mesh) {
          const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 20), paperCreaseMat);
          mesh.add(edges);
        }

        // Unlabeled space-history paper-craft setpieces along the cosmic descent (with zero-G floaty collision state)
        const spaceEggs = [];
        function registerSpaceEgg(obj, x, y, z, kind, radius) {
          obj.position.set(x, y, z);
          worldGroup.add(obj);
          spaceEggs.push({
            obj,
            baseX: x,
            responsiveX: x,
            baseY: y,
            baseZ: z,
            kind,
            radius,
            reactTimer: 0,
            phase: Math.random() * Math.PI * 2,
            driftOffset: new THREE.Vector3(),
            driftVel: new THREE.Vector3(),
            spinOffset: new THREE.Vector3(),
            spinVel: new THREE.Vector3(),
          });
        }

        registerSpaceEgg(createApolloScene(washiTex, paperCreaseMat), -5.4, -15, -2.6, 'apollo', 2.3);
        registerSpaceEgg(createSputnik(washiTex, paperCreaseMat), -5.0, -42, -2.4, 'sputnik', 1.6);
        registerSpaceEgg(createCosmonautScene(washiTex, paperCreaseMat), 5.4, -76, -2.6, 'cosmonaut', 2.2);
        registerSpaceEgg(createLaikaCapsule(washiTex, paperCreaseMat), 5.6, -110, -2.6, 'laika', 1.8);
        registerSpaceEgg(createBotanicalCosmonaut(washiTex, paperCreaseMat), -5.4, -138, -2.6, 'botanical', 1.8);
        registerSpaceEgg(createMicrosat(washiTex, paperCreaseMat), -5.4, -170, -2.6, 'microsat', 2.0);
        registerSpaceEgg(createJWST(washiTex, paperCreaseMat), 5.4, -202, -3.0, 'jwst', 2.5);
        registerSpaceEgg(createVoyager(washiTex, paperCreaseMat), 5.2, -228, -2.8, 'voyager', 2.2);
        registerSpaceEgg(createPaleBlueDot(), -1.0, -246, -3.2, 'paledot', 1.4);

        // Destroyable Planets + Death Star Dogfight integrated along the descent
        const planets = [];

        const p1 = new THREE.Group();
        p1.position.set(6.2, -30, -4.6);
        p1.add(addSoftEdges(new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.7, 1),
          createPaperMat(0x9ab65a, washiTex, 0x3e5320, 0.22)
        ), paperCreaseMat, 25));
        const p1Ring = new THREE.Mesh(
          new THREE.RingGeometry(3.5, 4.9, 36),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide, wireframe: true })
        );
        p1Ring.rotation.x = Math.PI / 2.4; p1Ring.rotation.y = 0.3;
        p1.add(p1Ring);
        worldGroup.add(p1);
        planets.push({ obj: p1, baseX: 6.5, spin: 0.004, surfaceRadius: 2.75, wrapRadius: 3.35, destroyed: false, colorHex: 0x9ab65a });

        const p2 = new THREE.Group();
        p2.position.set(-6.4, -64, -5.0);
        p2.add(addSoftEdges(new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.25, 1),
          createPaperMat(0xa98bdc, washiTex, 0x4b347a, 0.25)
        ), paperCreaseMat, 25));
        const p2Moon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), createPaperMat(0xebe2c8, washiTex));
        p2Moon.position.set(3.5, 0.5, 0);
        p2.add(p2Moon);
        worldGroup.add(p2);
        planets.push({ obj: p2, baseX: -6.8, spin: 0.008, surfaceRadius: 2.3, wrapRadius: 2.9, destroyed: false, colorHex: 0xa98bdc });

        const p3 = new THREE.Group();
        p3.position.set(-6.2, -100, -5.2);
        p3.add(addSoftEdges(new THREE.Mesh(
          new THREE.IcosahedronGeometry(3.0, 1),
          createPaperMat(0x1b1912, washiTex, 0x2b281d, 0.22)
        ), paperCreaseMat, 25));
        const p3Ring = new THREE.Mesh(
          new THREE.TorusGeometry(4.3, 0.09, 6, 40),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0.55, depthWrite: false })
        );
        p3Ring.rotation.x = Math.PI / 2.8;
        p3.add(p3Ring);
        worldGroup.add(p3);
        planets.push({ obj: p3, baseX: -6.4, spin: -0.005, surfaceRadius: 3.05, wrapRadius: 3.65, destroyed: false, colorHex: 0x1b1912 });

        const p4 = new THREE.Group();
        p4.position.set(6.2, -158, -5.0);
        p4.add(addSoftEdges(new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.35, 1),
          createPaperMat(0x6f8a3a, washiTex, 0x2a3b14, 0.22)
        ), paperCreaseMat, 25));
        const p4Ring = new THREE.Mesh(
          new THREE.RingGeometry(3.0, 4.3, 32),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide })
        );
        p4Ring.rotation.x = Math.PI / 2.2; p4Ring.rotation.z = -0.25;
        p4.add(p4Ring);
        worldGroup.add(p4);
        planets.push({ obj: p4, baseX: 6.4, spin: 0.005, surfaceRadius: 2.4, wrapRadius: 3.0, destroyed: false, colorHex: 0x6f8a3a });

        const p5 = new THREE.Group();
        p5.position.set(-6.0, -190, -5.0);
        p5.add(new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.45, 1),
          new THREE.MeshBasicMaterial({ color: 0x1b1912, wireframe: true })
        ));
        worldGroup.add(p5);
        planets.push({ obj: p5, baseX: -6.2, spin: 0.006, surfaceRadius: 2.5, wrapRadius: 3.1, destroyed: false, colorHex: 0x1b1912 });

        const p6 = new THREE.Group();
        p6.position.set(-5.8, -216, -5.4);
        p6.add(addSoftEdges(new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.6, 1),
          createPaperMat(0x2b281d, washiTex, 0x1b1912, 0.2)
        ), paperCreaseMat, 25));
        const p6Halo = new THREE.Mesh(
          new THREE.TorusGeometry(3.5, 0.06, 6, 36),
          new THREE.MeshBasicMaterial({ color: 0x9ab65a, transparent: true, opacity: 0.4, depthWrite: false })
        );
        p6Halo.rotation.x = Math.PI / 2.5;
        p6.add(p6Halo);
        worldGroup.add(p6);
        planets.push({ obj: p6, baseX: -6.0, spin: -0.004, surfaceRadius: 2.65, wrapRadius: 3.25, destroyed: false, colorHex: 0x2b281d });

        // Death Star Battle Station & Starfighter Dogfight (y = -124)
        const deathStar = createDeathStar(washiTex, paperCreaseMat);
        deathStar.position.set(0.4, -124, -4.8);
        worldGroup.add(deathStar);
        planets.push({ obj: deathStar, baseX: 0.4, spin: 0.0025, surfaceRadius: 3.25, wrapRadius: 3.85, destroyed: false, isDeathStar: true, colorHex: 0x8a8366 });

        const dogfightGroup = new THREE.Group();
        dogfightGroup.position.copy(deathStar.position);
        worldGroup.add(dogfightGroup);

        const starfighters = [];
        for (let i = 0; i < 12; i++) {
          const isRebel = i < 6;
          const mesh = isRebel ? createXWing(washiTex) : createTIEFighter(washiTex);
          dogfightGroup.add(mesh);
          starfighters.push({
            mesh,
            isRebel,
            angle: (i / 6) * Math.PI * 2 + (isRebel ? 0 : 0.45),
            orbitR: 4.4 + (i % 3) * 1.15,
            speed: (isRebel ? 0.028 : -0.031) * (0.85 + (i % 3) * 0.14),
            inclination: (i % 2 === 0 ? 1 : -1) * (0.35 + (i % 3) * 0.22),
            yOffset: ((i % 3) - 1) * 1.2,
            prevPos: new THREE.Vector3(),
          });
        }

        const laserBolts = [];
        const boltGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.05, 5);
        boltGeo.rotateX(Math.PI / 2);
        const greenBoltMat = new THREE.MeshBasicMaterial({ color: 0x9ab65a });
        const redBoltMat = new THREE.MeshBasicMaterial({ color: 0xa98bdc });
        for (let i = 0; i < 20; i++) {
          const isGreen = i % 2 === 0;
          const bolt = new THREE.Mesh(boltGeo, isGreen ? greenBoltMat : redBoltMat);
          bolt.visible = false;
          dogfightGroup.add(bolt);
          laserBolts.push({ mesh: bolt, vel: new THREE.Vector3(), life: 0, isGreen });
        }
        let laserSpawnTimer = 0;

        // 5 Destroyable UFOs with zero-G floaty collision state when alive
        const ufos = [];
        [
          { x: 5.5, y: -21, z: -2.2, amp: 5.2, speed: 0.011, phase: 0 },
          { x: 5.0, y: -52, z: -3.0, amp: 5.8, speed: 0.014, phase: 1.7 },
          { x: -4.8, y: -88, z: -2.2, amp: 6.2, speed: 0.012, phase: 3.1 },
          { x: 5.2, y: -146, z: -3.0, amp: 5.8, speed: 0.013, phase: 4.6 },
          { x: 4.5, y: -180, z: -2.2, amp: 5.4, speed: 0.015, phase: 0.9 },
        ].forEach((cfg) => {
          const u = createUFO(washiTex, paperCreaseMat);
          u.position.set(cfg.x, cfg.y, cfg.z);
          worldGroup.add(u);
          ufos.push({
            mesh: u,
            cfg,
            destroyed: false,
            radius: 1.55,
            driftOffset: new THREE.Vector3(),
            driftVel: new THREE.Vector3(),
            spinOffset: new THREE.Vector3(),
            spinVel: new THREE.Vector3(),
          });
        });

        layoutSpaceEggsForViewport();

        // ============================================================
        // 2. SUMI-E DRAGON HEAD + THIN INK-SMOKE BODY + FLOWING GOLD THREADS
        // ============================================================
        const SEGMENTS = 240;
        const trackNodeIndices = PROJECTS.map((_, i) => Math.round(14 + (i * 192) / Math.max(1, PROJECTS.length - 1)));
        const segPositions = Array.from({ length: SEGMENTS }, () => new THREE.Vector3());
        // Ultra-thin wispy ink-line core so the body reads as living smoke
        const segRadii = Array.from({ length: SEGMENTS }, (_, i) => {
          const u = i / (SEGMENTS - 1);
          return 0.088 * Math.pow(1 - u, 0.72) + 0.012;
        });

        // Soft organic ink-wash texture for the dragon skull, horns & smoky ink line
        function createSumiBodyBristleTexture() {
          const c = document.createElement('canvas');
          c.width = 256; c.height = 256;
          const g = c.getContext('2d');
          g.fillStyle = '#0c0b09';
          g.fillRect(0, 0, 256, 256);
          let s = 918273;
          const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
          for (let i = 0; i < 120; i++) {
            const x = rnd() * 256;
            const y = rnd() * 256;
            const len = 70 + rnd() * 160;
            const w = 4.0 + rnd() * 12.0;
            const bright = Math.floor(22 + rnd() * 130);
            const alpha = 0.06 + rnd() * 0.24;
            g.strokeStyle = `rgba(${bright},${Math.floor(bright * 0.96)},${Math.floor(bright * 0.90)},${alpha})`;
            g.lineWidth = w;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(x, y);
            g.bezierCurveTo(x + (rnd() - 0.5) * 32, y + len * 0.33, x + (rnd() - 0.5) * 32, y + len * 0.66, x + (rnd() - 0.5) * 24, y + len);
            g.stroke();
          }
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          return tex;
        }
        const sumiBodyBristleTex = createSumiBodyBristleTexture();

        // Pure Sumi-e Charcoal/Ash Ink ShaderMaterial (with optional pale smoky crown/horn highlight)
        function createBakunawaFluidInkMaterial(baseHex, isBodyRibbon, ashHighlight = 0.0) {
          return new THREE.ShaderMaterial({
            uniforms: {
              u_Time: sumiSharedUniforms.u_Time,
              u_BaseInk: { value: new THREE.Color(baseHex) },
              u_AshHighlight: { value: ashHighlight },
              u_PaperTex: sumiSharedUniforms.u_PaperTextureSampler,
              u_BrushTex: sumiSharedUniforms.u_BrushTextureSampler,
              u_BristleTex: { value: sumiBodyBristleTex },
              u_LightDir: { value: new THREE.Vector3(0.45, 0.78, 0.55).normalize() }
            },
            vertexShader: `
              varying vec3 v_WorldPos;
              varying vec3 v_LocalPos;
              varying vec3 v_Normal;
              varying vec2 v_Uv;
              void main() {
                v_Uv = uv;
                v_LocalPos = position;
                vec4 wp = modelMatrix * vec4(position, 1.0);
                v_WorldPos = wp.xyz;
                v_Normal = normalize(mat3(modelMatrix) * normal);
                gl_Position = projectionMatrix * viewMatrix * wp;
              }
            `,
            fragmentShader: `
              precision highp float;
              uniform float u_Time;
              uniform vec3 u_BaseInk;
              uniform float u_AshHighlight;
              uniform sampler2D u_PaperTex;
              uniform sampler2D u_BrushTex;
              uniform sampler2D u_BristleTex;
              uniform vec3 u_LightDir;

              varying vec3 v_WorldPos;
              varying vec3 v_LocalPos;
              varying vec3 v_Normal;
              varying vec2 v_Uv;

              void main() {
                vec3 N = normalize(v_Normal);
                vec3 V = normalize(cameraPosition - v_WorldPos);
                float ndotl = dot(N, normalize(u_LightDir)) * 0.5 + 0.5;
                float rim = 1.0 - abs(dot(N, V));

                vec3 refl = (2.0 * dot(N, V) * N) - V;
                float m = 2.0 * sqrt(refl.x * refl.x + refl.y * refl.y + (refl.z + 1.0) * (refl.z + 1.0));
                vec2 spUv = clamp((refl.xy / max(0.001, m)) + vec2(0.5), 0.02, 0.98);
                float brush = texture2D(u_BrushTex, spUv).r;

                vec2 smokeUv = ${isBodyRibbon
                  ? 'vec2(v_Uv.x * 2.2 + sin(v_Uv.y * 16.0 - u_Time * 0.85) * 0.20, v_Uv.y * 12.0 - u_Time * 0.55)'
                  : 'vec2(v_Uv.x * 2.0 + sin(v_Uv.y * 4.5 - u_Time * 0.45) * 0.08, v_Uv.y * 2.8 - u_Time * 0.22)'};
                float smoke = texture2D(u_BristleTex, smokeUv).r;
                vec3 paper = texture2D(u_PaperTex, v_WorldPos.xy * 0.36 + smokeUv * 0.10).rgb;

                // Deep velvety sumi-black ink with sculpted charcoal ridges & optional pale smoky ash crown
                vec3 inkCore = u_BaseInk * 0.42;
                vec3 inkMist = u_BaseInk * (1.35 + 0.55 * smoke + 0.25 * (1.0 - brush));
                vec3 col = mix(inkCore, inkMist, smoothstep(0.14, 0.88, ndotl)) * (0.76 + 0.26 * paper);

                // Pale misty sumi-ash highlight on upper crown & sweeping horns (like the reference dragon)
                if (u_AshHighlight > 0.01) {
                  float topCatch = smoothstep(0.25, 0.92, ndotl) * (0.55 + 0.45 * paper.r);
                  col = mix(col, vec3(0.70, 0.69, 0.66) * (0.72 + 0.28 * smoke), u_AshHighlight * topCatch);
                }

                // Soft smoky rim dissolving into charcoal ink
                float featherEdge = smoothstep(0.36, 0.95, rim);
                col = mix(col, vec3(0.032, 0.030, 0.026), featherEdge * (0.58 + 0.34 * smoke));

                float alpha = ${isBodyRibbon
                  ? 'mix(0.86, 0.24 + 0.36 * smoke, smoothstep(0.45, 0.98, rim)) * smoothstep(1.0, 0.88, v_Uv.y)'
                  : 'mix(0.98, 0.68 + 0.28 * smoke, smoothstep(0.68, 0.99, rim))'};
                gl_FragColor = vec4(col, alpha);
              }
            `,
            transparent: true,
            depthWrite: true
          });
        }

        // Sculpted fierce, commanding dragon skull & toothless V-snout (matching reference silhouette)
        function createDragonSkullGeo(widthX, heightY, lengthZ, isUpper) {
          const geo = new THREE.SphereGeometry(1, 28, 20);
          const pos = geo.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            let x = pos.getX(i);
            let y = pos.getY(i);
            let z = pos.getZ(i);
            const fwd = (z + 1) * 0.5; // 0 = rear skull, 1 = fierce V-snout tip
            // Wide flared brow/cheekbones around fwd=0.22 -> dramatic tapered V-snout
            const browFlare = Math.exp(-Math.pow((fwd - 0.22) / 0.19, 2)) * 0.46;
            const snoutPinch = Math.exp(-Math.pow((fwd - 0.68) / 0.16, 2)) * 0.12;
            const planWidth = Math.max(0.055, (1.0 - fwd * 0.88) + browFlare * (1.0 - fwd * 0.45) - snoutPinch);
            x *= widthX * planWidth;

            const vTaper = Math.pow(Math.max(0.08, 1.0 - fwd * 0.78), 0.72);
            y *= heightY * vTaper;

            if (isUpper) {
              if (y < 0) y *= 0.24;
              // Heavy angled brow ridges framing deep-set eyes
              const browMask = Math.exp(-Math.pow((fwd - 0.36) / 0.14, 2)) * Math.exp(-Math.pow((Math.abs(x) - widthX * 0.44) / (widthX * 0.26), 2));
              if (y > 0) y += browMask * heightY * 0.52;
              // Sculpted nasal bridge ridge tapering forward
              const noseBridge = Math.exp(-Math.pow(x / Math.max(0.06, widthX * 0.26), 2)) * (1.0 - fwd * 0.45);
              if (y > 0) y += noseBridge * heightY * 0.32;
              // Slight fierce downward hook at snout tip
              y += Math.sin(fwd * Math.PI) * 0.08 - Math.pow(fwd, 3.0) * 0.10;
            } else {
              if (y > 0) y *= 0.20;
              // Narrow sleek V-shaped lower jaw (toothless)
              x *= 0.82;
              y -= Math.pow(fwd, 2.2) * 0.06;
            }
            z = (fwd - 0.30) * lengthZ;
            pos.setXYZ(i, x, y, z);
          }
          geo.computeVertexNormals();
          return geo;
        }

        // Smooth tapered organic curve for massive S-curved dragon horns, radiating cheek frills & crown spikes
        function createTaperedBrushCurveGeo(points, baseRadius, tipRadius, tubularSegs, radialSegs) {
          const curve = new THREE.CatmullRomCurve3(points);
          const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
          const pos = geo.attributes.position;
          const ringStride = radialSegs + 1;
          const center = new THREE.Vector3();
          const v = new THREE.Vector3();
          for (let i = 0; i <= tubularSegs; i++) {
            const u = i / tubularSegs;
            curve.getPointAt(u, center);
            const r = baseRadius * Math.pow(1 - u, 0.82) + tipRadius * u;
            for (let j = 0; j < ringStride; j++) {
              const idx = i * ringStride + j;
              v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
              pos.setXYZ(idx, v.x, v.y, v.z);
            }
          }
          geo.computeVertexNormals();
          return geo;
        }

        // Fiery glowing amber-gold eye halo texture
        function createGoldSpeckGlowTexture() {
          const c = document.createElement('canvas');
          c.width = 64; c.height = 64;
          const g = c.getContext('2d');
          const grad = g.createRadialGradient(32, 32, 1, 32, 32, 31);
          grad.addColorStop(0.00, 'rgba(255, 250, 210, 1.0)');
          grad.addColorStop(0.24, 'rgba(255, 194, 58, 0.94)');
          grad.addColorStop(0.55, 'rgba(212, 140, 32, 0.42)');
          grad.addColorStop(1.00, 'rgba(200, 128, 24, 0.0)');
          g.fillStyle = grad;
          g.fillRect(0, 0, 64, 64);
          return new THREE.CanvasTexture(c);
        }
        const goldSpeckGlowTex = createGoldSpeckGlowTexture();

        // COMMANDING DRAGON HEAD (Sumi-e form + Low-Poly dual form inside headGroup)
        const headGroup = new THREE.Group();
        scene.add(headGroup);

        const sumiHeadGroup = new THREE.Group();
        headGroup.add(sumiHeadGroup);

        const headDarkMat = createBakunawaFluidInkMaterial(0x14120e, false, 0.14);
        const headAshMat = createBakunawaFluidInkMaterial(0x22201c, false, 0.62);
        const headJawMat = createBakunawaFluidInkMaterial(0x100e0b, false, 0.06);

        const upperJaw = new THREE.Mesh(
          createDragonSkullGeo(0.76, 0.44, 2.38, true),
          headDarkMat
        );
        upperJaw.position.set(0, 0.16, 0.56);
        sumiHeadGroup.add(upperJaw);

        const lowerJawGroup = new THREE.Group();
        lowerJawGroup.position.set(0, -0.06, 0.12);
        const sumiLowerJawGroup = new THREE.Group();
        lowerJawGroup.add(sumiLowerJawGroup);

        const lowerJaw = new THREE.Mesh(
          createDragonSkullGeo(0.54, 0.24, 1.92, false),
          headJawMat
        );
        lowerJaw.position.set(0, -0.06, 0.46);
        sumiLowerJawGroup.add(lowerJaw);

        // Iconic pointed chin-beard spike + twin flanking chin barbs on lower jaw
        const centerChinSpike = new THREE.Mesh(
          createTaperedBrushCurveGeo([
            new THREE.Vector3(0, -0.14, 1.28),
            new THREE.Vector3(0, -0.28, 1.62),
            new THREE.Vector3(0, -0.44, 1.88)
          ], 0.095, 0.008, 10, 7),
          headJawMat
        );
        sumiLowerJawGroup.add(centerChinSpike);
        [-1, 1].forEach((side) => {
          const chinBarb = new THREE.Mesh(
            createTaperedBrushCurveGeo([
              new THREE.Vector3(side * 0.16, -0.12, 1.05),
              new THREE.Vector3(side * 0.22, -0.24, 1.28),
              new THREE.Vector3(side * 0.18, -0.34, 1.44)
            ], 0.06, 0.006, 8, 6),
            headJawMat
          );
          sumiLowerJawGroup.add(chinBarb);
        });
        headGroup.add(lowerJawGroup);

        // Larger luminous glowing golden eyes + tracking anchors for glowing fading eye trails
        const eyeCoreMat = new THREE.MeshBasicMaterial({ color: 0xffef9e });
        const eyeHaloMat = new THREE.SpriteMaterial({
          map: goldSpeckGlowTex,
          color: 0xffcf48,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const headWhiskers = [];
        const dragonEyeAnchors = [];

        [-1, 1].forEach((side) => {
          // Larger fierce slanted glowing golden eye nestled directly in the upper brow eye socket
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), eyeCoreMat);
          eye.scale.set(0.66, 0.52, 1.52);
          eye.position.set(side * 0.52, 0.42, 0.66);
          eye.rotation.set(0.14, side * 0.38, side * -0.36);
          sumiHeadGroup.add(eye);
          dragonEyeAnchors.push(eye);

          const eyeGlow = new THREE.Sprite(eyeHaloMat);
          eyeGlow.position.set(side * 0.56, 0.43, 0.70);
          eyeGlow.scale.set(0.46, 0.36, 1);
          sumiHeadGroup.add(eyeGlow);

          // Massive sweeping S-curved dragon horns arching wide outward & up (pale smoky ash-ink)
          const mainHornPts = [
            new THREE.Vector3(side * 0.34, 0.42, 0.06),
            new THREE.Vector3(side * 0.92, 0.74, -0.48),
            new THREE.Vector3(side * 1.38, 1.02, -1.16),
            new THREE.Vector3(side * 1.18, 1.36, -1.88),
            new THREE.Vector3(side * 0.86, 1.56, -2.36)
          ];
          const mainHorn = new THREE.Mesh(createTaperedBrushCurveGeo(mainHornPts, 0.23, 0.016, 22, 10), headAshMat);
          sumiHeadGroup.add(mainHorn);

          // Layered radiating fierce brow & cheek frill spikes fanning outward
          const frillSpecs = [
            { pts: [[0.42, 0.44, 0.56], [0.76, 0.72, 0.16], [1.08, 0.96, -0.34]], r0: 0.11, r1: 0.008 },
            { pts: [[0.54, 0.30, 0.44], [0.98, 0.46, -0.02], [1.42, 0.58, -0.58]], r0: 0.125, r1: 0.008 },
            { pts: [[0.58, 0.12, 0.32], [1.08, 0.18, -0.14], [1.56, 0.20, -0.72]], r0: 0.13, r1: 0.008 },
            { pts: [[0.52, -0.06, 0.22], [0.96, -0.14, -0.26], [1.36, -0.26, -0.84]], r0: 0.11, r1: 0.007 },
            { pts: [[0.42, -0.16, 0.12], [0.84, -0.32, -0.38], [1.22, -0.48, -1.04]], r0: 0.085, r1: 0.006, sway: true }
          ];
          frillSpecs.forEach((sp) => {
            const pts = sp.pts.map(([x, y, z]) => new THREE.Vector3(side * x, y, z));
            const spike = new THREE.Mesh(createTaperedBrushCurveGeo(pts, sp.r0, sp.r1, 14, 7), headDarkMat);
            if (sp.sway) {
              spike.userData.side = side;
              headWhiskers.push(spike);
            }
            sumiHeadGroup.add(spike);
          });
        });

        // Layered smoky pale-ash crown mane ridges rising along top center of dragon head
        for (let c = 0; c < 4; c++) {
          const z0 = 0.56 - c * 0.38;
          const y0 = 0.46 + c * 0.10;
          const crestPts = [
            new THREE.Vector3(0, y0, z0),
            new THREE.Vector3(0, y0 + 0.32 + c * 0.06, z0 - 0.36),
            new THREE.Vector3(0, y0 + 0.52 + c * 0.08, z0 - 0.78)
          ];
          const crest = new THREE.Mesh(createTaperedBrushCurveGeo(crestPts, 0.15 - c * 0.015, 0.01, 10, 7), headAshMat);
          sumiHeadGroup.add(crest);
        }

        // Subtle ethereal smoke veil shrouding the Sumi-e dragon head (keeps glowing gold eyes piercing through)
        const HEAD_SMOKE_OFFSETS = [
          // Crown & horn base mist
          { x: 0.0, y: 0.55, z: -0.15, sc: 1.55, ph: 0.2 },
          { x: -0.58, y: 0.52, z: -0.25, sc: 1.35, ph: 1.1 },
          { x: 0.58, y: 0.52, z: -0.25, sc: 1.35, ph: 2.0 },
          // Cheek frill & temple smoke
          { x: -0.72, y: 0.14, z: 0.18, sc: 1.25, ph: 2.8 },
          { x: 0.72, y: 0.14, z: 0.18, sc: 1.25, ph: 3.6 },
          // Snout bridge & brow mist (soft, light veil)
          { x: 0.0, y: 0.32, z: 0.72, sc: 1.05, ph: 4.4 },
          { x: -0.34, y: 0.08, z: 0.88, sc: 0.92, ph: 5.1 },
          { x: 0.34, y: 0.08, z: 0.88, sc: 0.92, ph: 5.8 },
          // Neck-to-skull smoky blend
          { x: 0.0, y: 0.12, z: -0.58, sc: 1.65, ph: 0.9 },
          { x: -0.45, y: -0.16, z: -0.35, sc: 1.35, ph: 1.7 },
          { x: 0.45, y: -0.16, z: -0.35, sc: 1.35, ph: 2.5 },
          { x: 0.0, y: -0.22, z: 0.35, sc: 1.10, ph: 3.3 }
        ];

        // CLASSIC LOW-POLY BAKUNAWA HEAD (shown when reverted to low-poly mode after devouring Low-Poly Moon)
        const lowPolyHeadGroup = new THREE.Group();
        lowPolyHeadGroup.visible = false;
        headGroup.add(lowPolyHeadGroup);

        const lpUpperJaw = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 1.65, 6),
          new THREE.MeshLambertMaterial({ color: 0x1b1912, map: washiTex })
        );
        lpUpperJaw.rotation.x = Math.PI / 2;
        lpUpperJaw.position.set(0, 0.14, 0.48);
        lowPolyHeadGroup.add(lpUpperJaw);

        const lowPolyLowerJawGroup = new THREE.Group();
        lowPolyLowerJawGroup.visible = false;
        lowerJawGroup.add(lowPolyLowerJawGroup);
        const lpLowerJaw = new THREE.Mesh(
          new THREE.ConeGeometry(0.48, 1.32, 5),
          new THREE.MeshLambertMaterial({ color: 0x242117, map: washiTex })
        );
        lpLowerJaw.rotation.x = Math.PI / 2;
        lpLowerJaw.position.set(0, -0.06, 0.42);
        lowPolyLowerJawGroup.add(lpLowerJaw);

        const lpEyeMat = new THREE.MeshBasicMaterial({ color: 0xa98bdc });
        [-0.28, 0.28].forEach((ex) => {
          const lpEye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), lpEyeMat);
          lpEye.position.set(ex, 0.28, 0.42);
          const lpHorn = new THREE.Mesh(
            new THREE.ConeGeometry(0.13, 1.1, 5),
            new THREE.MeshLambertMaterial({ color: 0xa98bdc, map: washiTex, emissive: 0x3e5320, emissiveIntensity: 0.15 })
          );
          lpHorn.position.set(ex * 1.18, 0.46, -0.24);
          lpHorn.rotation.x = -Math.PI / 3.2;
          lpHorn.rotation.z = ex > 0 ? -0.25 : 0.25;
          lowPolyHeadGroup.add(lpEye, lpHorn);
        });

        // Ultra-thin Continuous Ink-Line Core (dissolves into living smoke)
        const TUBE_RADIAL = 10;
        const tubeVertCount = SEGMENTS * (TUBE_RADIAL + 1);
        const tubePositions = new Float32Array(tubeVertCount * 3);
        const tubeNormals = new Float32Array(tubeVertCount * 3);
        const tubeUvs = new Float32Array(tubeVertCount * 2);
        const tubeIndices = [];
        for (let i = 0; i < SEGMENTS; i++) {
          const v = i / (SEGMENTS - 1);
          for (let j = 0; j <= TUBE_RADIAL; j++) {
            const u = j / TUBE_RADIAL;
            const idx = i * (TUBE_RADIAL + 1) + j;
            tubeUvs[idx * 2] = u;
            tubeUvs[idx * 2 + 1] = v;
          }
          if (i < SEGMENTS - 1) {
            for (let j = 0; j < TUBE_RADIAL; j++) {
              const a = i * (TUBE_RADIAL + 1) + j;
              const b = (i + 1) * (TUBE_RADIAL + 1) + j;
              const c = b + 1;
              const d = a + 1;
              tubeIndices.push(a, b, d, b, c, d);
            }
          }
        }
        const bodyTubeGeo = new THREE.BufferGeometry();
        bodyTubeGeo.setAttribute('position', new THREE.BufferAttribute(tubePositions, 3));
        bodyTubeGeo.setAttribute('normal', new THREE.BufferAttribute(tubeNormals, 3));
        bodyTubeGeo.setAttribute('uv', new THREE.BufferAttribute(tubeUvs, 2));
        bodyTubeGeo.setIndex(tubeIndices);
        const bodyTubeMesh = new THREE.Mesh(bodyTubeGeo, createBakunawaFluidInkMaterial(0x110f0b, true, 0.0));
        bodyTubeMesh.frustumCulled = false;
        bodyTubeMesh.renderOrder = 1;
        scene.add(bodyTubeMesh);

        // ============================================================
        // 2B. PURE BLACK INK-SMOKE BODY + FLOWING KINTSUGI GOLD SPINE THREADS
        // ============================================================
        function createEtherealInkSmokeTexture() {
          const c = document.createElement('canvas');
          c.width = 256; c.height = 128;
          const g = c.getContext('2d');
          g.clearRect(0, 0, 256, 128);
          let s = 314159;
          const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
          for (let p = 0; p < 48; p++) {
            const tU = p / 47;
            const cx = 24 + tU * 204 + (rnd() - 0.5) * 14;
            const waveY = 64 + Math.sin(tU * Math.PI * 2.2) * 18 + (rnd() - 0.5) * 18;
            const rad = (18 + Math.sin(tU * Math.PI) * 28) * (0.72 + rnd() * 0.52);
            const alpha = (0.14 + Math.sin(tU * Math.PI) * 0.25) * (0.65 + rnd() * 0.5);
            const grad = g.createRadialGradient(cx, waveY, rad * 0.08, cx, waveY, rad);
            grad.addColorStop(0.0, `rgba(255,255,255,${alpha.toFixed(3)})`);
            grad.addColorStop(0.45, `rgba(255,255,255,${(alpha * 0.48).toFixed(3)})`);
            grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
            g.fillStyle = grad;
            g.beginPath();
            g.arc(cx, waveY, rad, 0, Math.PI * 2);
            g.fill();
          }
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          return tex;
        }

        function createSmokyFinTexture() {
          const c = document.createElement('canvas');
          c.width = 160; c.height = 128;
          const g = c.getContext('2d');
          g.clearRect(0, 0, 160, 128);
          let s = 77123;
          const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
          for (let p = 0; p < 30; p++) {
            const u = p / 29;
            const cx = 30 + u * 96 + Math.sin(u * Math.PI * 2.0) * 12 + (rnd() - 0.5) * 10;
            const cy = 112 - u * 84 + (rnd() - 0.5) * 12;
            const rad = (16 + Math.sin(u * Math.PI) * 24) * (0.75 + rnd() * 0.45);
            const alpha = (0.14 + (1.0 - u) * 0.22) * Math.sin(u * Math.PI * 0.92 + 0.12);
            const grad = g.createRadialGradient(cx, cy, rad * 0.06, cx, cy, rad);
            grad.addColorStop(0.0, `rgba(255,255,255,${alpha.toFixed(3)})`);
            grad.addColorStop(0.5, `rgba(255,255,255,${(alpha * 0.42).toFixed(3)})`);
            grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
            g.fillStyle = grad;
            g.beginPath();
            g.arc(cx, cy, rad, 0, Math.PI * 2);
            g.fill();
          }
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          return tex;
        }

        const inkSmokeTex = createEtherealInkSmokeTexture();
        const smokyFinTex = createSmokyFinTexture();

        // Ethereal wavy pure-black ink smoke wrapping the thin spine line
        const PLUME_COUNT = SEGMENTS;
        const bodyPlumeGeo = new THREE.PlaneGeometry(2.6, 1.45);
        const bodyPlumePhase = new Float32Array(PLUME_COUNT);
        for (let i = 0; i < PLUME_COUNT; i++) bodyPlumePhase[i] = i * 0.43;
        bodyPlumeGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(bodyPlumePhase, 1));

        const bodyPlumeMat = new THREE.ShaderMaterial({
          uniforms: {
            u_Time: sumiSharedUniforms.u_Time,
            u_SmokeTex: { value: inkSmokeTex },
            u_InkColor: { value: new THREE.Color(0x0e0d0a) }
          },
          vertexShader: `
            attribute float aPhase;
            varying vec2 v_Uv;
            varying float v_Phase;
            void main() {
              v_Uv = uv;
              v_Phase = aPhase;
              vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            precision highp float;
            uniform float u_Time;
            uniform sampler2D u_SmokeTex;
            uniform vec3 u_InkColor;
            varying vec2 v_Uv;
            varying float v_Phase;
            void main() {
              vec2 uv = v_Uv;
              uv.y += sin(uv.x * 6.5 - u_Time * 2.4 + v_Phase) * 0.12 + cos(uv.x * 11.0 + u_Time * 1.4 - v_Phase) * 0.045;
              float mask = texture2D(u_SmokeTex, clamp(uv, 0.0, 1.0)).a;
              float edgeFade = smoothstep(0.0, 0.18, v_Uv.y) * smoothstep(1.0, 0.82, v_Uv.y);
              float a = mask * edgeFade * 0.68;
              if (a < 0.015) discard;
              gl_FragColor = vec4(u_InkColor, a);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const bodyPlumeMesh = new THREE.InstancedMesh(bodyPlumeGeo, bodyPlumeMat, PLUME_COUNT);
        bodyPlumeMesh.frustumCulled = false;
        bodyPlumeMesh.renderOrder = 2;
        scene.add(bodyPlumeMesh);

        // Soft translucent smoke veil clinging to the Sumi-e dragon's head
        const HEAD_SMOKE_COUNT = HEAD_SMOKE_OFFSETS.length;
        const headSmokeGeo = new THREE.PlaneGeometry(1.55, 1.15);
        const headSmokePhase = new Float32Array(HEAD_SMOKE_COUNT);
        for (let i = 0; i < HEAD_SMOKE_COUNT; i++) headSmokePhase[i] = HEAD_SMOKE_OFFSETS[i].ph;
        headSmokeGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(headSmokePhase, 1));
        const headSmokeMat = new THREE.ShaderMaterial({
          uniforms: {
            u_Time: sumiSharedUniforms.u_Time,
            u_SmokeTex: { value: inkSmokeTex },
            u_InkColor: { value: new THREE.Color(0x0f0e0b) }
          },
          vertexShader: `
            attribute float aPhase;
            varying vec2 v_Uv;
            varying float v_Phase;
            void main() {
              v_Uv = uv;
              v_Phase = aPhase;
              vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            precision highp float;
            uniform float u_Time;
            uniform sampler2D u_SmokeTex;
            uniform vec3 u_InkColor;
            varying vec2 v_Uv;
            varying float v_Phase;
            void main() {
              vec2 uv = v_Uv;
              uv.y += sin(uv.x * 6.0 - u_Time * 2.2 + v_Phase) * 0.12;
              float mask = texture2D(u_SmokeTex, clamp(uv, 0.0, 1.0)).a;
              float soft = smoothstep(0.0, 0.22, v_Uv.x) * smoothstep(1.0, 0.78, v_Uv.x)
                         * smoothstep(0.0, 0.22, v_Uv.y) * smoothstep(1.0, 0.78, v_Uv.y);
              float a = mask * soft * 0.46;
              if (a < 0.012) discard;
              gl_FragColor = vec4(u_InkColor, a);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const headSmokeMesh = new THREE.InstancedMesh(headSmokeGeo, headSmokeMat, HEAD_SMOKE_COUNT);
        headSmokeMesh.frustumCulled = false;
        headSmokeMesh.renderOrder = 4;
        scene.add(headSmokeMesh);
        const headSmokePosTmp = new THREE.Vector3();
        function updateHeadSmokeVeil() {
          headGroup.updateMatrixWorld(true);
          for (let i = 0; i < HEAD_SMOKE_COUNT; i++) {
            const o = HEAD_SMOKE_OFFSETS[i];
            headSmokePosTmp.set(
              o.x + Math.sin(t * 2.1 + o.ph) * 0.09,
              o.y + Math.cos(t * 1.8 + o.ph) * 0.07,
              o.z + Math.sin(t * 1.6 - o.ph) * 0.08
            ).applyMatrix4(headGroup.matrixWorld);
            dummyObj.position.copy(headSmokePosTmp);
            dummyObj.quaternion.copy(camera.quaternion);
            dummyObj.rotateZ(o.ph + Math.sin(t * 1.4 + o.ph) * 0.35);
            const sc = o.sc * (0.92 + 0.14 * Math.sin(t * 2.0 + o.ph));
            dummyObj.scale.set(sc, sc * 0.85, 1);
            dummyObj.updateMatrix();
            headSmokeMesh.setMatrixAt(i, dummyObj.matrix);
          }
          headSmokeMesh.instanceMatrix.needsUpdate = true;
        }

        // Emanating wavy PURE BLACK ink smoke (zero gold smoke)
        const INK_WISP_COUNT = 320;
        const inkWispGeo = new THREE.PlaneGeometry(2.25, 1.15);
        const inkWispAlphaArr = new Float32Array(INK_WISP_COUNT);
        const inkWispPhaseArr = new Float32Array(INK_WISP_COUNT);
        inkWispGeo.setAttribute('aWispAlpha', new THREE.InstancedBufferAttribute(inkWispAlphaArr, 1));
        inkWispGeo.setAttribute('aWispPhase', new THREE.InstancedBufferAttribute(inkWispPhaseArr, 1));

        const inkWispMat = new THREE.ShaderMaterial({
          uniforms: {
            u_Time: sumiSharedUniforms.u_Time,
            u_SmokeTex: { value: inkSmokeTex },
            u_InkColor: { value: new THREE.Color(0x0c0b09) }
          },
          vertexShader: `
            attribute float aWispAlpha;
            attribute float aWispPhase;
            varying vec2 v_Uv;
            varying float v_Alpha;
            varying float v_Phase;
            void main() {
              v_Uv = uv;
              v_Alpha = aWispAlpha;
              v_Phase = aWispPhase;
              vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            precision highp float;
            uniform float u_Time;
            uniform sampler2D u_SmokeTex;
            uniform vec3 u_InkColor;
            varying vec2 v_Uv;
            varying float v_Alpha;
            varying float v_Phase;
            void main() {
              vec2 uv = v_Uv;
              uv.y += sin(uv.x * 7.2 - u_Time * 2.6 + v_Phase) * 0.14
                    + sin(uv.x * 13.0 + u_Time * 1.7 + v_Phase * 1.7) * 0.05;
              uv.x += cos(uv.y * 5.0 - u_Time * 1.4 + v_Phase) * 0.05;
              float mask = texture2D(u_SmokeTex, clamp(uv, 0.0, 1.0)).a;
              float softBorder = smoothstep(0.0, 0.20, v_Uv.x) * smoothstep(1.0, 0.80, v_Uv.x)
                               * smoothstep(0.0, 0.22, v_Uv.y) * smoothstep(1.0, 0.78, v_Uv.y);
              float a = mask * softBorder * v_Alpha;
              if (a < 0.01) discard;
              gl_FragColor = vec4(u_InkColor, a);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        });

        const inkWispMesh = new THREE.InstancedMesh(inkWispGeo, inkWispMat, INK_WISP_COUNT);
        inkWispMesh.frustumCulled = false;
        inkWispMesh.renderOrder = 3;
        scene.add(inkWispMesh);

        const inkWisps = Array.from({ length: INK_WISP_COUNT }, () => ({
          pos: new THREE.Vector3(0, -999, 0),
          vel: new THREE.Vector3(),
          life: 0,
          maxLife: 1.0,
          scale: 0.6,
          roll: 0,
          spin: 0,
          phase: 0
        }));
        let inkWispCursor = 0;
        const wispDummy = new THREE.Object3D();
        const wispTanTmp = new THREE.Vector3();

        function updateBakunawaInkWisps() {
          // Spawn 2 delicate ink-smoke wisps trailing directly off the Sumi-e dragon head
          for (let hs = 0; hs < 2; hs++) {
            const hw = inkWisps[inkWispCursor];
            inkWispCursor = (inkWispCursor + 1) % INK_WISP_COUNT;
            hw.pos.set(
              headGroup.position.x + (Math.random() - 0.5) * 1.2,
              headGroup.position.y + (Math.random() - 0.4) * 0.9,
              headGroup.position.z + (Math.random() - 0.5) * 1.0
            );
            hw.vel.set((Math.random() - 0.5) * 0.022, 0.010 + Math.random() * 0.014, (Math.random() - 0.5) * 0.022);
            hw.maxLife = 0.75 + Math.random() * 0.65;
            hw.life = hw.maxLife;
            hw.scale = 0.65 + Math.random() * 0.55;
            hw.roll = Math.random() * Math.PI * 2;
            hw.spin = (Math.random() - 0.5) * 0.02;
            hw.phase = Math.random() * Math.PI * 2;
          }
          // Spawn 7 billowing pure-black ink smoke wisps per frame along the smoky spine
          for (let s = 0; s < 7; s++) {
            const w = inkWisps[inkWispCursor];
            inkWispCursor = (inkWispCursor + 1) % INK_WISP_COUNT;
            const segIdx = Math.floor(Math.random() * (SEGMENTS - 2));
            const p = segPositions[segIdx];
            const pNext = segPositions[segIdx + 1];
            const u = segIdx / (SEGMENTS - 1);
            const smokeSpread = 0.22 * (1.0 - u * 0.72) + 0.04;

            wispTanTmp.copy(pNext).sub(p);
            if (wispTanTmp.lengthSq() < 0.0001) wispTanTmp.set(0, -1, 0);
            wispTanTmp.normalize();

            w.pos.set(
              p.x + (Math.random() - 0.5) * smokeSpread,
              p.y + (Math.random() - 0.5) * smokeSpread,
              p.z + (Math.random() - 0.5) * smokeSpread
            );
            w.vel.set(
              wispTanTmp.x * 0.018 + (Math.random() - 0.5) * 0.022,
              wispTanTmp.y * 0.018 + (Math.random() - 0.5) * 0.018 + 0.010,
              wispTanTmp.z * 0.018 + (Math.random() - 0.5) * 0.020
            );
            w.maxLife = 0.95 + Math.random() * 1.05;
            w.life = w.maxLife;
            w.scale = (0.38 + (1.0 - u) * 0.62) * (0.72 + Math.random() * 0.85);
            w.roll = Math.atan2(w.vel.y, w.vel.x) + (Math.random() - 0.5) * 0.65;
            w.spin = (Math.random() - 0.5) * 0.016;
            w.phase = Math.random() * Math.PI * 2;
          }

          for (let i = 0; i < INK_WISP_COUNT; i++) {
            const w = inkWisps[i];
            if (w.life > 0) {
              w.life -= 0.016;
              w.pos.x += w.vel.x + Math.sin(t * 2.4 + w.phase) * 0.0038;
              w.pos.y += w.vel.y + Math.cos(t * 1.9 + w.phase) * 0.0028;
              w.pos.z += w.vel.z;
              w.vel.multiplyScalar(0.982);
              w.roll += w.spin;
              const ratio = Math.max(0, w.life / w.maxLife);
              const alpha = Math.sin(Math.min(1, (1 - ratio) * 3.8) * Math.PI * 0.5) * Math.pow(ratio, 1.25) * 0.78;
              const grow = w.scale * (1.0 + (1.0 - ratio) * 1.45);

              wispDummy.position.copy(w.pos);
              wispDummy.quaternion.copy(camera.quaternion);
              wispDummy.rotateZ(w.roll);
              wispDummy.scale.set(grow, grow * (0.85 + (1.0 - ratio) * 0.68), 1);
              wispDummy.updateMatrix();
              inkWispMesh.setMatrixAt(i, wispDummy.matrix);

              inkWispAlphaArr[i] = alpha;
              inkWispPhaseArr[i] = w.phase;
            } else {
              inkWispAlphaArr[i] = 0;
              wispDummy.position.set(0, -999, 0);
              wispDummy.scale.setScalar(0.001);
              wispDummy.updateMatrix();
              inkWispMesh.setMatrixAt(i, wispDummy.matrix);
            }
          }
          inkWispMesh.instanceMatrix.needsUpdate = true;
          inkWispGeo.attributes.aWispAlpha.needsUpdate = true;
          inkWispGeo.attributes.aWispPhase.needsUpdate = true;
        }

        // Pure Smoky-Black Dorsal Ink Veils (zero gold mist)
        const FIN_COUNT = Math.ceil(SEGMENTS / 3);
        const finGeo = new THREE.PlaneGeometry(1.45, 1.25);
        finGeo.translate(0.12, 0.45, 0);
        const finPhaseArr = new Float32Array(FIN_COUNT);
        for (let i = 0; i < FIN_COUNT; i++) finPhaseArr[i] = i * 0.55;
        finGeo.setAttribute('aFinPhase', new THREE.InstancedBufferAttribute(finPhaseArr, 1));

        const finInstanced = new THREE.InstancedMesh(
          finGeo,
          new THREE.ShaderMaterial({
            uniforms: {
              u_Time: sumiSharedUniforms.u_Time,
              u_FinTex: { value: smokyFinTex },
              u_InkColor: { value: new THREE.Color(0x0f0e0b) }
            },
            vertexShader: `
              attribute float aFinPhase;
              varying vec2 v_Uv;
              varying float v_Phase;
              void main() {
                v_Uv = uv;
                v_Phase = aFinPhase;
                vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
                gl_Position = projectionMatrix * viewMatrix * wp;
              }
            `,
            fragmentShader: `
              precision highp float;
              uniform float u_Time;
              uniform sampler2D u_FinTex;
              uniform vec3 u_InkColor;
              varying vec2 v_Uv;
              varying float v_Phase;
              void main() {
                vec2 uv = v_Uv;
                uv.x += sin(uv.y * 6.5 - u_Time * 2.5 + v_Phase) * 0.13;
                float mask = texture2D(u_FinTex, clamp(uv, 0.0, 1.0)).a;
                float a = mask * 0.66;
                if (a < 0.015) discard;
                gl_FragColor = vec4(u_InkColor, a);
              }
            `,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
          }),
          FIN_COUNT
        );
        finInstanced.frustumCulled = false;
        finInstanced.renderOrder = 2;
        scene.add(finInstanced);

        // FLOWING KINTSUGI GOLD SPINE THREADS (3 delicate silk-like liquid gold threads weaving along the smoke body)
        const goldThreadMat = new THREE.ShaderMaterial({
          uniforms: {
            u_Time: sumiSharedUniforms.u_Time,
            u_GoldColor: sumiSharedUniforms.u_GoldColor,
            u_GoldBright: sumiSharedUniforms.u_GoldBright
          },
          vertexShader: `
            varying vec2 v_Uv;
            void main() {
              v_Uv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            precision highp float;
            uniform float u_Time;
            uniform vec3 u_GoldColor;
            uniform vec3 u_GoldBright;
            varying vec2 v_Uv;
            void main() {
              float shimmer = 0.55 + 0.45 * sin(v_Uv.y * 28.0 - u_Time * 3.2);
              vec3 col = mix(u_GoldColor, u_GoldBright, shimmer * 0.85);
              float edgeSoft = sin(v_Uv.x * 3.14159);
              float tailFade = smoothstep(1.0, 0.84, v_Uv.y) * smoothstep(0.0, 0.04, v_Uv.y);
              float a = edgeSoft * tailFade * (0.72 + 0.24 * shimmer);
              if (a < 0.02) discard;
              gl_FragColor = vec4(col, a);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        });

        const GOLD_THREAD_SPECS = [
          // Main dorsal spine gold thread billowing along the upper crest
          { baseRad: 0.019, normOff: 0.20, binormOff: 0.0, waveAmpN: 0.13, waveAmpB: 0.07, freq: 0.14, speed: 3.1, phase: 0.0 },
          // Flowing left silk gold thread trailing loosely around the smoke
          { baseRad: 0.014, normOff: 0.06, binormOff: -0.18, waveAmpN: 0.15, waveAmpB: 0.14, freq: 0.11, speed: 2.5, phase: 2.1 },
          // Flowing right silk gold thread braiding softly through the smoke
          { baseRad: 0.013, normOff: -0.04, binormOff: 0.17, waveAmpN: 0.14, waveAmpB: 0.15, freq: 0.125, speed: 2.8, phase: 4.3 }
        ];

        const goldThreads = GOLD_THREAD_SPECS.map((spec) => {
          const posArr = new Float32Array(SEGMENTS * 2 * 3);
          const uvArr = new Float32Array(SEGMENTS * 2 * 2);
          const indices = [];
          for (let i = 0; i < SEGMENTS; i++) {
            const v = i / (SEGMENTS - 1);
            uvArr[i * 4] = 0; uvArr[i * 4 + 1] = v;
            uvArr[i * 4 + 2] = 1; uvArr[i * 4 + 3] = v;
            if (i < SEGMENTS - 1) {
              const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
              indices.push(a, c, b, b, c, d);
            }
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
          geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
          geo.setIndex(indices);
          const mesh = new THREE.Mesh(geo, goldThreadMat);
          mesh.frustumCulled = false;
          mesh.renderOrder = 4;
          scene.add(mesh);
          return { spec, geo, posArr, mesh };
        });

        // TWIN GLOWING FADING GOLDEN EYE TRAILS (follows the Sumi-e dragon's eyes as it moves)
        const EYE_TRAIL_LEN = 36;
        const eyeTrailMat = new THREE.ShaderMaterial({
          uniforms: {
            u_GoldHot: { value: new THREE.Color(0xfff4b8) },
            u_GoldWarm: { value: new THREE.Color(0xd89624) }
          },
          vertexShader: `
            varying vec2 v_Uv;
            void main() {
              v_Uv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            precision highp float;
            uniform vec3 u_GoldHot;
            uniform vec3 u_GoldWarm;
            varying vec2 v_Uv;
            void main() {
              float across = sin(v_Uv.x * 3.14159);
              float fade = pow(1.0 - v_Uv.y, 1.75);
              vec3 col = mix(u_GoldWarm, u_GoldHot, pow(1.0 - v_Uv.y, 1.4));
              float a = across * fade * 0.92;
              if (a < 0.01) discard;
              gl_FragColor = vec4(col, a);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });

        const eyeTrails = dragonEyeAnchors.map((eyeObj) => {
          const pts = Array.from({ length: EYE_TRAIL_LEN }, () => new THREE.Vector3(0, -999, 0));
          const posArr = new Float32Array(EYE_TRAIL_LEN * 2 * 3);
          const uvArr = new Float32Array(EYE_TRAIL_LEN * 2 * 2);
          const indices = [];
          for (let i = 0; i < EYE_TRAIL_LEN; i++) {
            const v = i / (EYE_TRAIL_LEN - 1);
            uvArr[i * 4] = 0; uvArr[i * 4 + 1] = v;
            uvArr[i * 4 + 2] = 1; uvArr[i * 4 + 3] = v;
            if (i < EYE_TRAIL_LEN - 1) {
              const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
              indices.push(a, c, b, b, c, d);
            }
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
          geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
          geo.setIndex(indices);
          const mesh = new THREE.Mesh(geo, eyeTrailMat);
          mesh.frustumCulled = false;
          mesh.renderOrder = 6;
          scene.add(mesh);
          return { eyeObj, pts, geo, posArr, mesh, initialized: false };
        });

        const eyeWorldTmp = new THREE.Vector3();
        const eyeTanTmp = new THREE.Vector3();
        const eyeSideTmp = new THREE.Vector3();
        const eyeToCamTmp = new THREE.Vector3();

        resetEyeTrails = function () {
          headGroup.updateMatrixWorld(true);
          eyeTrails.forEach((tr) => {
            tr.eyeObj.getWorldPosition(eyeWorldTmp);
            for (let i = 0; i < EYE_TRAIL_LEN; i++) tr.pts[i].copy(eyeWorldTmp);
            tr.initialized = true;
          });
        };

        function updateEyeTrails() {
          headGroup.updateMatrixWorld(true);
          for (let e = 0; e < eyeTrails.length; e++) {
            const tr = eyeTrails[e];
            tr.eyeObj.getWorldPosition(eyeWorldTmp);
            if (!tr.initialized || tr.pts[0].distanceToSquared(eyeWorldTmp) > 25) {
              for (let i = 0; i < EYE_TRAIL_LEN; i++) tr.pts[i].copy(eyeWorldTmp);
              tr.initialized = true;
            } else {
              for (let i = EYE_TRAIL_LEN - 1; i > 0; i--) {
                tr.pts[i].copy(tr.pts[i - 1]);
              }
              tr.pts[0].copy(eyeWorldTmp);
            }
            for (let i = 0; i < EYE_TRAIL_LEN; i++) {
              const p = tr.pts[i];
              const pPrev = i === 0 ? p : tr.pts[i - 1];
              const pNext = i === EYE_TRAIL_LEN - 1 ? p : tr.pts[i + 1];
              eyeTanTmp.subVectors(pNext, pPrev);
              if (eyeTanTmp.lengthSq() < 0.00001) eyeTanTmp.set(0, 0, -1);
              else eyeTanTmp.normalize();
              eyeToCamTmp.subVectors(camera.position, p);
              eyeSideTmp.crossVectors(eyeTanTmp, eyeToCamTmp);
              if (eyeSideTmp.lengthSq() < 0.00001) eyeSideTmp.set(0, 1, 0);
              else eyeSideTmp.normalize();
              const halfW = 0.068 * Math.pow(1 - i / (EYE_TRAIL_LEN - 1), 0.9);
              const idx = i * 6;
              tr.posArr[idx]     = p.x - eyeSideTmp.x * halfW;
              tr.posArr[idx + 1] = p.y - eyeSideTmp.y * halfW;
              tr.posArr[idx + 2] = p.z - eyeSideTmp.z * halfW;
              tr.posArr[idx + 3] = p.x + eyeSideTmp.x * halfW;
              tr.posArr[idx + 4] = p.y + eyeSideTmp.y * halfW;
              tr.posArr[idx + 5] = p.z + eyeSideTmp.z * halfW;
            }
            tr.geo.attributes.position.needsUpdate = true;
          }
        }

        // CLASSIC LOW-POLY BAKUNAWA BODY (activated after Sumi-e Dragon devours the Low-Poly Moon)
        const lpSegRadii = Array.from({ length: SEGMENTS }, (_, i) => 0.52 * (1 - (i / (SEGMENTS - 1)) * 0.76) + 0.07);
        const lpBodyGeo = new THREE.IcosahedronGeometry(1, 0);
        const lowPolyBodyInstanced = new THREE.InstancedMesh(
          lpBodyGeo,
          new THREE.MeshLambertMaterial({ color: 0x1b1912, map: washiTex }),
          SEGMENTS
        );
        lowPolyBodyInstanced.visible = false;
        lowPolyBodyInstanced.frustumCulled = false;
        scene.add(lowPolyBodyInstanced);



        const lowPolyFinInstanced = new THREE.InstancedMesh(
          new THREE.ConeGeometry(0.34, 1.55, 4),
          new THREE.MeshLambertMaterial({ color: 0x9ab65a, map: washiTex, emissive: 0x3e5320, emissiveIntensity: 0.22 }),
          FIN_COUNT
        );
        lowPolyFinInstanced.visible = false;
        lowPolyFinInstanced.frustumCulled = false;
        scene.add(lowPolyFinInstanced);

        const lpSpinePos = new Float32Array((SEGMENTS + 1) * 3);
        const lpSpineGeo = new THREE.BufferGeometry();
        lpSpineGeo.setAttribute('position', new THREE.BufferAttribute(lpSpinePos, 3));
        const lowPolySpineLine = new THREE.Line(
          lpSpineGeo,
          new THREE.LineBasicMaterial({ color: 0x9ab65a, transparent: true, opacity: 0.75, depthWrite: false })
        );
        lowPolySpineLine.visible = false;
        scene.add(lowPolySpineLine);

        const lpNodeMat = new THREE.MeshLambertMaterial({ color: 0xa98bdc, map: washiTex, emissive: 0x4a3a78, emissiveIntensity: 0.35 });
        const lowPolyNodes = trackNodeIndices.map((segIdx) => {
          const orb = new THREE.Mesh(lpBodyGeo, lpNodeMat);
          orb.scale.setScalar(lpSegRadii[segIdx] * 1.35);
          orb.visible = false;
          scene.add(orb);
          return { orb, segIdx };
        });

        // SUMI-E INK MOON (smoky black moon + orbiting wavy ink smoke + flowing Kintsugi gold threads)
        const inkMoonGroup = new THREE.Group();
        inkMoonGroup.visible = false;
        moonGroup.add(inkMoonGroup);

        const inkMoonCore = new THREE.Mesh(
          new THREE.SphereGeometry(1.12, 32, 24),
          createBakunawaFluidInkMaterial(0x110f0b, false, 0.24)
        );
        inkMoonGroup.add(inkMoonCore);

        const INK_MOON_SMOKE_COUNT = 32;
        const inkMoonSmokeGeo = new THREE.PlaneGeometry(1.65, 1.15);
        const inkMoonSmokePhase = new Float32Array(INK_MOON_SMOKE_COUNT);
        const inkMoonSmokeData = [];
        for (let i = 0; i < INK_MOON_SMOKE_COUNT; i++) {
          inkMoonSmokePhase[i] = i * 0.71;
          inkMoonSmokeData.push({
            angle: (i / INK_MOON_SMOKE_COUNT) * Math.PI * 2,
            lat: (Math.sin(i * 2.3) * 0.75),
            rad: 1.05 + (i % 4) * 0.14,
            speed: 0.28 + (i % 5) * 0.08,
            scale: 0.75 + (i % 3) * 0.28,
            roll: i * 1.1
          });
        }
        inkMoonSmokeGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(inkMoonSmokePhase, 1));
        const inkMoonSmokeMesh = new THREE.InstancedMesh(inkMoonSmokeGeo, bodyPlumeMat, INK_MOON_SMOKE_COUNT);
        inkMoonSmokeMesh.frustumCulled = false;
        inkMoonSmokeMesh.renderOrder = 3;
        inkMoonGroup.add(inkMoonSmokeMesh);

        // 2 Flowing Kintsugi Gold Silk Threads orbiting & undulating around the Ink Moon
        const MOON_THREAD_SEGS = 96;
        const inkMoonGoldThreads = [
          { rad: 1.56, tiltX: 0.48, tiltZ: 0.32, speed: 0.55, waveAmp: 0.16, halfW: 0.024, phase: 0.0 },
          { rad: 1.82, tiltX: -0.62, tiltZ: -0.45, speed: -0.42, waveAmp: 0.20, halfW: 0.019, phase: 2.4 }
        ].map((spec) => {
          const posArr = new Float32Array((MOON_THREAD_SEGS + 1) * 2 * 3);
          const uvArr = new Float32Array((MOON_THREAD_SEGS + 1) * 2 * 2);
          const indices = [];
          for (let i = 0; i <= MOON_THREAD_SEGS; i++) {
            const v = i / MOON_THREAD_SEGS;
            uvArr[i * 4] = 0; uvArr[i * 4 + 1] = v;
            uvArr[i * 4 + 2] = 1; uvArr[i * 4 + 3] = v;
            if (i < MOON_THREAD_SEGS) {
              const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
              indices.push(a, c, b, b, c, d);
            }
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
          geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
          geo.setIndex(indices);
          const mesh = new THREE.Mesh(geo, goldThreadMat);
          mesh.frustumCulled = false;
          mesh.renderOrder = 4;
          inkMoonGroup.add(mesh);
          return { spec, geo, posArr, mesh };
        });

        const moonSmokeDummy = new THREE.Object3D();
        const moonThrPt = new THREE.Vector3();
        const moonThrNext = new THREE.Vector3();
        const moonThrTan = new THREE.Vector3();
        const moonThrSide = new THREE.Vector3();
        const moonThrCamLocal = new THREE.Vector3();
        const moonThrEuler = new THREE.Euler();

        function updateInkMoon() {
          if (!inkMoonGroup.visible) return;
          inkMoonCore.rotation.y += 0.004;
          for (let i = 0; i < INK_MOON_SMOKE_COUNT; i++) {
            const d = inkMoonSmokeData[i];
            const ang = d.angle + t * d.speed;
            const r = d.rad + Math.sin(t * 1.4 + i) * 0.10;
            moonSmokeDummy.position.set(
              Math.cos(ang) * Math.cos(d.lat) * r,
              Math.sin(d.lat) * r + Math.sin(t * 1.6 + i) * 0.08,
              Math.sin(ang) * Math.cos(d.lat) * r
            );
            moonSmokeDummy.quaternion.copy(camera.quaternion);
            moonSmokeDummy.rotateZ(d.roll + t * 0.25);
            const sc = d.scale * (0.9 + 0.18 * Math.sin(t * 1.8 + i));
            moonSmokeDummy.scale.set(sc, sc * 0.85, 1);
            moonSmokeDummy.updateMatrix();
            inkMoonSmokeMesh.setMatrixAt(i, moonSmokeDummy.matrix);
          }
          inkMoonSmokeMesh.instanceMatrix.needsUpdate = true;

          moonThrCamLocal.copy(camera.position).sub(moonGroup.position);
          for (let th = 0; th < inkMoonGoldThreads.length; th++) {
            const gt = inkMoonGoldThreads[th];
            const sp = gt.spec;
            moonThrEuler.set(sp.tiltX + Math.sin(t * 0.35 + sp.phase) * 0.12, t * sp.speed, sp.tiltZ);
            for (let i = 0; i <= MOON_THREAD_SEGS; i++) {
              const u = i / MOON_THREAD_SEGS;
              const a = u * Math.PI * 2;
              const aN = a + 0.05;
              const r0 = sp.rad + Math.sin(a * 3.0 - t * 2.4 + sp.phase) * sp.waveAmp;
              const y0 = Math.cos(a * 2.0 + t * 1.9 + sp.phase) * (sp.waveAmp * 0.85);
              moonThrPt.set(Math.cos(a) * r0, y0, Math.sin(a) * r0).applyEuler(moonThrEuler);

              const r1 = sp.rad + Math.sin(aN * 3.0 - t * 2.4 + sp.phase) * sp.waveAmp;
              const y1 = Math.cos(aN * 2.0 + t * 1.9 + sp.phase) * (sp.waveAmp * 0.85);
              moonThrNext.set(Math.cos(aN) * r1, y1, Math.sin(aN) * r1).applyEuler(moonThrEuler);

              moonThrTan.subVectors(moonThrNext, moonThrPt).normalize();
              moonThrSide.crossVectors(moonThrTan, moonThrCamLocal);
              if (moonThrSide.lengthSq() < 0.0001) moonThrSide.set(0, 1, 0);
              else moonThrSide.normalize();

              const idx = i * 6;
              gt.posArr[idx]     = moonThrPt.x - moonThrSide.x * sp.halfW;
              gt.posArr[idx + 1] = moonThrPt.y - moonThrSide.y * sp.halfW;
              gt.posArr[idx + 2] = moonThrPt.z - moonThrSide.z * sp.halfW;
              gt.posArr[idx + 3] = moonThrPt.x + moonThrSide.x * sp.halfW;
              gt.posArr[idx + 4] = moonThrPt.y + moonThrSide.y * sp.halfW;
              gt.posArr[idx + 5] = moonThrPt.z + moonThrSide.z * sp.halfW;
            }
            gt.geo.attributes.position.needsUpdate = true;
          }
        }

        // Subtle tiny gold-knot anchors along the Sumi-e spine
        const nodeOrbMat = new THREE.MeshBasicMaterial({ color: 0xf0cf74, transparent: true, opacity: 0.72 });
        const nodeOrbGeo = new THREE.SphereGeometry(1, 10, 8);
        const goldenNodes = trackNodeIndices.map((segIdx) => {
          const orb = new THREE.Mesh(nodeOrbGeo, nodeOrbMat);
          orb.scale.setScalar(0.036);
          scene.add(orb);
          return { orb, segIdx };
        });

        const creatureClickables = [
          upperJaw, lowerJaw, bodyTubeMesh, ...goldenNodes.map((n) => n.orb),
          lpUpperJaw, lpLowerJaw, lowPolyBodyInstanced, ...lowPolyNodes.map((n) => n.orb)
        ];

        // Dual-form state: false = Sumi-e Dragon + Low-Poly Moon; true = Low-Poly Bakunawa + Sumi-e Ink Moon
        let isLowPolyForm = false;
        applyDualFormVisibility = function () {
          const sumiVis = !isLowPolyForm;
          const lpVis = isLowPolyForm;

          sumiHeadGroup.visible = sumiVis;
          sumiLowerJawGroup.visible = sumiVis;
          bodyTubeMesh.visible = sumiVis;
          bodyPlumeMesh.visible = sumiVis;
          headSmokeMesh.visible = sumiVis;
          inkWispMesh.visible = sumiVis;
          finInstanced.visible = sumiVis;
          goldThreads.forEach((gt) => { gt.mesh.visible = sumiVis; });
          eyeTrails.forEach((tr) => { tr.mesh.visible = sumiVis; });
          goldenNodes.forEach(({ orb }) => { orb.visible = sumiVis; });

          lowPolyHeadGroup.visible = lpVis;
          lowPolyLowerJawGroup.visible = lpVis;
          lowPolyBodyInstanced.visible = lpVis;
          lowPolyFinInstanced.visible = lpVis;
          lowPolySpineLine.visible = lpVis;
          lowPolyNodes.forEach(({ orb }) => { orb.visible = lpVis; });

          // Moon form is the exact mirror of the Bakunawa's form
          lowPolyMoonGroup.visible = !isLowPolyForm;
          inkMoonGroup.visible = isLowPolyForm;
        };

        function toggleEclipseDualForm() {
          isLowPolyForm = !isLowPolyForm;
          applyDualFormVisibility();
          if (!isLowPolyForm && typeof resetEyeTrails === 'function') resetEyeTrails();
        }

        // Reusable scratch vectors for zero-allocation smooth parallel-transport frame along the spine
        const dummyObj = new THREE.Object3D();
        const ptTan = new THREE.Vector3();
        const ptNorm = new THREE.Vector3(0, 1, 0);
        const ptBinorm = new THREE.Vector3();
        const ptPrevTan = new THREE.Vector3();
        const ptAxis = new THREE.Vector3();
        const ptWorldUp = new THREE.Vector3(0, 1, 0);
        const ptAltUp = new THREE.Vector3(1, 0, 0);
        const ptVertN = new THREE.Vector3();
        const ptQ = new THREE.Quaternion();
        const thrCenter = new THREE.Vector3();
        const thrSide = new THREE.Vector3();
        const thrToCam = new THREE.Vector3();
        let tubeBoundTick = 0;

        function syncInstancedSegments(headPos) {
          if (isLowPolyForm) {
            const sArr = lpSpineGeo.attributes.position.array;
            sArr[0] = headPos.x; sArr[1] = headPos.y; sArr[2] = headPos.z;
            let lpFinIdx = 0;
            for (let i = 0; i < SEGMENTS; i++) {
              const p = segPositions[i];
              const prev = i === 0 ? headPos : segPositions[i - 1];
              const r = lpSegRadii[i];

              dummyObj.position.copy(p);
              dummyObj.lookAt(prev);
              dummyObj.rotation.z += Math.sin(t * 6 - i * 0.16) * 0.18;
              dummyObj.scale.setScalar(r);
              dummyObj.updateMatrix();
              lowPolyBodyInstanced.setMatrixAt(i, dummyObj.matrix);



              if (i % 3 === 0 && lpFinIdx < FIN_COUNT) {
                dummyObj.position.set(p.x, p.y + r * 0.85, p.z);
                dummyObj.scale.setScalar(r);
                dummyObj.updateMatrix();
                lowPolyFinInstanced.setMatrixAt(lpFinIdx++, dummyObj.matrix);
              }
              sArr[(i + 1) * 3] = p.x; sArr[(i + 1) * 3 + 1] = p.y; sArr[(i + 1) * 3 + 2] = p.z;
            }
            lowPolyBodyInstanced.instanceMatrix.needsUpdate = true;
            lowPolyFinInstanced.instanceMatrix.needsUpdate = true;
            lpSpineGeo.attributes.position.needsUpdate = true;
            lowPolyNodes.forEach(({ orb, segIdx }) => {
              orb.position.copy(segPositions[segIdx]);
              orb.rotation.y += 0.02;
            });
            return;
          }
          const posArr = bodyTubeGeo.attributes.position.array;
          const normArr = bodyTubeGeo.attributes.normal.array;

          // Gentle fluid sway on the lower jaw whisker-frills
          for (let w = 0; w < headWhiskers.length; w++) {
            const wh = headWhiskers[w];
            const s = wh.userData.side;
            wh.rotation.y = Math.sin(t * 3.8 + s) * 0.14;
            wh.rotation.z = Math.cos(t * 3.0 - s) * 0.08;
          }

          let finIdx = 0;
          for (let i = 0; i < SEGMENTS; i++) {
            const p = segPositions[i];
            const prev = i === 0 ? headPos : segPositions[i - 1];
            const next = i < SEGMENTS - 1 ? segPositions[i + 1] : p;
            const r = segRadii[i];
            const u = i / (SEGMENTS - 1);

            if (i === 0) ptTan.copy(p).sub(prev);
            else if (i === SEGMENTS - 1) ptTan.copy(p).sub(prev);
            else ptTan.copy(next).sub(prev);
            if (ptTan.lengthSq() < 0.00001) ptTan.set(0, 0, -1);
            ptTan.normalize();

            if (i === 0) {
              const refUp = Math.abs(ptTan.dot(ptWorldUp)) > 0.92 ? ptAltUp : ptWorldUp;
              ptBinorm.crossVectors(ptTan, refUp).normalize();
              ptNorm.crossVectors(ptBinorm, ptTan).normalize();
            } else {
              ptAxis.crossVectors(ptPrevTan, ptTan);
              const sinA = ptAxis.length();
              if (sinA > 0.0001) {
                ptAxis.divideScalar(sinA);
                const angle = Math.atan2(sinA, Math.max(-1, Math.min(1, ptPrevTan.dot(ptTan))));
                ptQ.setFromAxisAngle(ptAxis, angle);
                ptNorm.applyQuaternion(ptQ).normalize();
              }
              ptBinorm.crossVectors(ptTan, ptNorm).normalize();
              ptNorm.crossVectors(ptBinorm, ptTan).normalize();
            }
            ptPrevTan.copy(ptTan);

            // Ultra-thin smoky ink-line spine core
            const swimPulse = 1.0 + 0.12 * Math.sin(t * 5.0 - i * 0.18);
            const rx = r * swimPulse;
            const ry = r * 1.15 * swimPulse;
            for (let j = 0; j <= TUBE_RADIAL; j++) {
              const theta = (j / TUBE_RADIAL) * Math.PI * 2;
              const ct = Math.cos(theta);
              const st = Math.sin(theta);
              ptVertN.set(
                ptBinorm.x * ct + ptNorm.x * st,
                ptBinorm.y * ct + ptNorm.y * st,
                ptBinorm.z * ct + ptNorm.z * st
              ).normalize();

              const vIdx = (i * (TUBE_RADIAL + 1) + j) * 3;
              posArr[vIdx]     = p.x + ptBinorm.x * ct * rx + ptNorm.x * st * ry;
              posArr[vIdx + 1] = p.y + ptBinorm.y * ct * rx + ptNorm.y * st * ry;
              posArr[vIdx + 2] = p.z + ptBinorm.z * ct * rx + ptNorm.z * st * ry;
              normArr[vIdx]     = ptVertN.x;
              normArr[vIdx + 1] = ptVertN.y;
              normArr[vIdx + 2] = ptVertN.z;
            }

            // Update flowing silk-like Kintsugi gold threads waving along the smoky spine
            const threadEnv = Math.sin(Math.min(1, u * 10.0) * Math.PI * 0.5) * (1.0 - u * 0.65);
            for (let th = 0; th < goldThreads.length; th++) {
              const gt = goldThreads[th];
              const sp = gt.spec;
              const waveN = (sp.normOff + Math.sin(t * sp.speed - i * sp.freq + sp.phase) * sp.waveAmpN) * threadEnv;
              const waveB = (sp.binormOff + Math.cos(t * (sp.speed * 0.82) - i * (sp.freq * 1.15) + sp.phase) * sp.waveAmpB) * threadEnv;
              thrCenter.set(
                p.x + ptNorm.x * waveN + ptBinorm.x * waveB,
                p.y + ptNorm.y * waveN + ptBinorm.y * waveB,
                p.z + ptNorm.z * waveN + ptBinorm.z * waveB
              );
              // Camera-facing ribbon width so the thin gold thread stays crisp from all 360° angles
              thrToCam.subVectors(camera.position, thrCenter);
              thrSide.crossVectors(ptTan, thrToCam);
              if (thrSide.lengthSq() < 0.00001) thrSide.copy(ptBinorm);
              else thrSide.normalize();
              const halfW = sp.baseRad * (1.0 - u * 0.72);
              const tIdx = i * 6;
              gt.posArr[tIdx]     = thrCenter.x - thrSide.x * halfW;
              gt.posArr[tIdx + 1] = thrCenter.y - thrSide.y * halfW;
              gt.posArr[tIdx + 2] = thrCenter.z - thrSide.z * halfW;
              gt.posArr[tIdx + 3] = thrCenter.x + thrSide.x * halfW;
              gt.posArr[tIdx + 4] = thrCenter.y + thrSide.y * halfW;
              gt.posArr[tIdx + 5] = thrCenter.z + thrSide.z * halfW;
            }

            // Billowing wavy black ink smoke wrapping the thin spine line
            const smokeWidth = (0.34 * (1.0 - u * 0.74) + 0.06);
            dummyObj.position.copy(p);
            dummyObj.quaternion.copy(camera.quaternion);
            const flowAngle = Math.atan2(prev.y - p.y, prev.x - p.x);
            dummyObj.rotateZ(flowAngle + Math.sin(t * 3.0 - i * 0.20) * 0.24);
            dummyObj.scale.set(smokeWidth * 2.5, smokeWidth * 1.85, 1);
            dummyObj.updateMatrix();
            bodyPlumeMesh.setMatrixAt(i, dummyObj.matrix);

            // Pure black smoky dorsal ink veils
            if (i % 3 === 0 && finIdx < FIN_COUNT) {
              const finScale = (0.28 * (1.0 - u * 0.72) + 0.05) * (1.55 + 0.28 * Math.sin(t * 4.2 - i * 0.14));
              dummyObj.position.set(
                p.x + ptNorm.x * 0.06,
                p.y + ptNorm.y * 0.06,
                p.z + ptNorm.z * 0.06
              );
              dummyObj.lookAt(prev);
              dummyObj.rotateY(Math.PI * 0.5);
              dummyObj.rotateZ(-0.44 + Math.sin(t * 4.8 - i * 0.18) * 0.26);
              dummyObj.scale.set(finScale, finScale * 1.25, finScale);
              dummyObj.updateMatrix();
              finInstanced.setMatrixAt(finIdx++, dummyObj.matrix);
            }
          }

          bodyTubeGeo.attributes.position.needsUpdate = true;
          bodyTubeGeo.attributes.normal.needsUpdate = true;
          if (++tubeBoundTick % 8 === 0) bodyTubeGeo.computeBoundingSphere();
          for (let th = 0; th < goldThreads.length; th++) {
            goldThreads[th].geo.attributes.position.needsUpdate = true;
          }
          bodyPlumeMesh.instanceMatrix.needsUpdate = true;
          finInstanced.instanceMatrix.needsUpdate = true;

          goldenNodes.forEach(({ orb, segIdx }) => {
            orb.position.copy(segPositions[segIdx]);
          });
          updateHeadSmokeVeil();
          updateBakunawaInkWisps();
          updateEyeTrails();
        }

        // Dense Fire Breath: Billowing Molten Gold Smoke + Dense Black Ink/Ash Particles
        const BREATH_SMOKE_COUNT = 180;
        const breathSmokeGeo = new THREE.PlaneGeometry(2.1, 1.45);
        const breathSmokeAlpha = new Float32Array(BREATH_SMOKE_COUNT);
        const breathSmokePhase = new Float32Array(BREATH_SMOKE_COUNT);
        const breathSmokeHeat = new Float32Array(BREATH_SMOKE_COUNT);
        breathSmokeGeo.setAttribute('aAlpha', new THREE.InstancedBufferAttribute(breathSmokeAlpha, 1));
        breathSmokeGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(breathSmokePhase, 1));
        breathSmokeGeo.setAttribute('aHeat', new THREE.InstancedBufferAttribute(breathSmokeHeat, 1));

        const breathSmokeMat = new THREE.ShaderMaterial({
          uniforms: {
            u_Time: sumiSharedUniforms.u_Time,
            u_SmokeTex: { value: inkSmokeTex },
            u_GoldDeep: { value: new THREE.Color(0xc48a22) },
            u_GoldBright: { value: new THREE.Color(0xffe994) }
          },
          vertexShader: `
            attribute float aAlpha;
            attribute float aPhase;
            attribute float aHeat;
            varying vec2 v_Uv;
            varying float v_Alpha;
            varying float v_Phase;
            varying float v_Heat;
            void main() {
              v_Uv = uv;
              v_Alpha = aAlpha;
              v_Phase = aPhase;
              v_Heat = aHeat;
              vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            precision highp float;
            uniform float u_Time;
            uniform sampler2D u_SmokeTex;
            uniform vec3 u_GoldDeep;
            uniform vec3 u_GoldBright;
            varying vec2 v_Uv;
            varying float v_Alpha;
            varying float v_Phase;
            varying float v_Heat;
            void main() {
              vec2 uv = v_Uv;
              uv.y += sin(uv.x * 6.8 - u_Time * 3.8 + v_Phase) * 0.14
                    + cos(uv.x * 12.0 + u_Time * 2.4 + v_Phase) * 0.05;
              float mask = texture2D(u_SmokeTex, clamp(uv, 0.0, 1.0)).a;
              float soft = smoothstep(0.0, 0.18, v_Uv.x) * smoothstep(1.0, 0.82, v_Uv.x)
                         * smoothstep(0.0, 0.18, v_Uv.y) * smoothstep(1.0, 0.82, v_Uv.y);
              float a = mask * soft * v_Alpha;
              if (a < 0.01) discard;
              vec3 col = mix(u_GoldDeep, u_GoldBright, clamp(v_Heat * 0.92, 0.0, 1.0));
              gl_FragColor = vec4(col, a);
            }
          `,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const breathSmokeMesh = new THREE.InstancedMesh(breathSmokeGeo, breathSmokeMat, BREATH_SMOKE_COUNT);
        breathSmokeMesh.frustumCulled = false;
        breathSmokeMesh.renderOrder = 4;
        scene.add(breathSmokeMesh);

        const breathSmokes = Array.from({ length: BREATH_SMOKE_COUNT }, () => ({
          pos: new THREE.Vector3(0, -999, 0),
          vel: new THREE.Vector3(),
          life: 0,
          maxLife: 0.8,
          scale: 0.4,
          roll: 0,
          spin: 0,
          phase: 0
        }));
        let breathSmokeCursor = 0;

        // Dense Black Ink/Ash Embers swirling inside the golden smoke breath
        const HISS_COUNT = 420;
        const hissPositions = new Float32Array(HISS_COUNT * 3);
        for (let i = 0; i < HISS_COUNT; i++) hissPositions[i * 3 + 1] = -999;
        const hissGeo = new THREE.BufferGeometry();
        hissGeo.setAttribute('position', new THREE.BufferAttribute(hissPositions, 3));
        const hissMat = new THREE.PointsMaterial({
          color: 0x0b0a08,
          size: 0.16,
          transparent: true,
          opacity: 0.92,
          depthWrite: false
        });
        const hissPoints = new THREE.Points(hissGeo, hissMat);
        hissPoints.frustumCulled = false;
        hissPoints.renderOrder = 5;
        scene.add(hissPoints);

        const breathEmbers = Array.from({ length: HISS_COUNT }, () => ({
          pos: new THREE.Vector3(0, -999, 0),
          vel: new THREE.Vector3(),
          life: 0,
          maxLife: 0.7,
          phase: 0
        }));
        let breathEmberCursor = 0;
        const breathFwdTmp = new THREE.Vector3();
        const breathRightTmp = new THREE.Vector3();
        const breathUpTmp = new THREE.Vector3();
        const breathDummy = new THREE.Object3D();

        function updateDragonBreath(isBreathing, isRoaring, headPos, lookDir) {
          if (isBreathing) {
            breathFwdTmp.copy(lookDir).normalize();
            const refUp = Math.abs(breathFwdTmp.y) > 0.92 ? ptAltUp : ptWorldUp;
            breathRightTmp.crossVectors(breathFwdTmp, refUp).normalize();
            breathUpTmp.crossVectors(breathRightTmp, breathFwdTmp).normalize();

            const mouthX = headPos.x + breathFwdTmp.x * 1.35;
            const mouthY = headPos.y + breathFwdTmp.y * 1.35 - 0.04;
            const mouthZ = headPos.z + breathFwdTmp.z * 1.35;

            // Spawn dense billowing gold smoke plumes (14/frame roaring, 9/frame hissing)
            const smokeSpawns = isRoaring ? 14 : 9;
            const coneSpread = isRoaring ? 0.105 : 0.062;
            const jetSpeed = isRoaring ? 0.24 : 0.17;
            for (let s = 0; s < smokeSpawns; s++) {
              const p = breathSmokes[breathSmokeCursor];
              breathSmokeCursor = (breathSmokeCursor + 1) % BREATH_SMOKE_COUNT;
              const jR = (Math.random() - 0.5) * 0.22;
              const jU = (Math.random() - 0.5) * 0.18;
              p.pos.set(
                mouthX + breathRightTmp.x * jR + breathUpTmp.x * jU,
                mouthY + breathRightTmp.y * jR + breathUpTmp.y * jU,
                mouthZ + breathRightTmp.z * jR + breathUpTmp.z * jU
              );
              const spR = (Math.random() - 0.5) * coneSpread * 2.0;
              const spU = (Math.random() - 0.5) * coneSpread * 2.0;
              const spd = jetSpeed * (0.72 + Math.random() * 0.65);
              p.vel.set(
                breathFwdTmp.x * spd + breathRightTmp.x * spR + breathUpTmp.x * spU,
                breathFwdTmp.y * spd + breathRightTmp.y * spR + breathUpTmp.y * spU + 0.008,
                breathFwdTmp.z * spd + breathRightTmp.z * spR + breathUpTmp.z * spU
              );
              p.maxLife = (isRoaring ? 0.72 : 0.56) + Math.random() * 0.45;
              p.life = p.maxLife;
              p.scale = (isRoaring ? 0.48 : 0.34) + Math.random() * 0.34;
              p.roll = Math.random() * Math.PI * 2;
              p.spin = (Math.random() - 0.5) * 0.055;
              p.phase = Math.random() * Math.PI * 2;
            }

            // Spawn high-density black ink/ash particles inside the gold smoke (32/frame roaring, 20/frame hissing)
            const emberSpawns = isRoaring ? 32 : 20;
            for (let e = 0; e < emberSpawns; e++) {
              const em = breathEmbers[breathEmberCursor];
              breathEmberCursor = (breathEmberCursor + 1) % HISS_COUNT;
              const jR = (Math.random() - 0.5) * 0.26;
              const jU = (Math.random() - 0.5) * 0.22;
              em.pos.set(
                mouthX + breathRightTmp.x * jR + breathUpTmp.x * jU,
                mouthY + breathRightTmp.y * jR + breathUpTmp.y * jU,
                mouthZ + breathRightTmp.z * jR + breathUpTmp.z * jU
              );
              const spR = (Math.random() - 0.5) * coneSpread * 2.5;
              const spU = (Math.random() - 0.5) * coneSpread * 2.5;
              const spd = jetSpeed * (0.68 + Math.random() * 0.92);
              em.vel.set(
                breathFwdTmp.x * spd + breathRightTmp.x * spR + breathUpTmp.x * spU,
                breathFwdTmp.y * spd + breathRightTmp.y * spR + breathUpTmp.y * spU + (Math.random() - 0.4) * 0.02,
                breathFwdTmp.z * spd + breathRightTmp.z * spR + breathUpTmp.z * spU
              );
              em.maxLife = (isRoaring ? 0.75 : 0.58) + Math.random() * 0.52;
              em.life = em.maxLife;
              em.phase = Math.random() * Math.PI * 2;
            }
          }

          // Update golden smoke clouds
          for (let i = 0; i < BREATH_SMOKE_COUNT; i++) {
            const p = breathSmokes[i];
            if (p.life > 0) {
              p.life -= 0.016;
              p.pos.x += p.vel.x + Math.sin(t * 5.0 + p.phase) * 0.008;
              p.pos.y += p.vel.y + Math.cos(t * 4.2 + p.phase) * 0.008;
              p.pos.z += p.vel.z;
              p.vel.multiplyScalar(0.955);
              p.roll += p.spin;
              const ratio = Math.max(0, p.life / p.maxLife);
              const alpha = Math.sin(Math.min(1, (1 - ratio) * 5.0) * Math.PI * 0.5) * Math.pow(ratio, 1.15) * 0.94;
              const grow = p.scale * (1.0 + (1.0 - ratio) * 2.25);

              breathDummy.position.copy(p.pos);
              breathDummy.quaternion.copy(camera.quaternion);
              breathDummy.rotateZ(p.roll);
              breathDummy.scale.set(grow, grow * (0.85 + (1.0 - ratio) * 0.45), 1);
              breathDummy.updateMatrix();
              breathSmokeMesh.setMatrixAt(i, breathDummy.matrix);
              breathSmokeAlpha[i] = alpha;
              breathSmokePhase[i] = p.phase;
              breathSmokeHeat[i] = Math.pow(ratio, 0.75);
            } else {
              breathSmokeAlpha[i] = 0;
              breathDummy.position.set(0, -999, 0);
              breathDummy.scale.setScalar(0.001);
              breathDummy.updateMatrix();
              breathSmokeMesh.setMatrixAt(i, breathDummy.matrix);
            }
          }
          breathSmokeMesh.instanceMatrix.needsUpdate = true;
          breathSmokeGeo.attributes.aAlpha.needsUpdate = true;
          breathSmokeGeo.attributes.aPhase.needsUpdate = true;
          breathSmokeGeo.attributes.aHeat.needsUpdate = true;

          // Update dense black ink/ash particles
          let anyAlive = false;
          for (let i = 0; i < HISS_COUNT; i++) {
            const em = breathEmbers[i];
            if (em.life > 0) {
              anyAlive = true;
              em.life -= 0.016;
              em.pos.x += em.vel.x + Math.sin(t * 6.5 + em.phase) * 0.012;
              em.pos.y += em.vel.y + Math.cos(t * 5.5 + em.phase) * 0.012;
              em.pos.z += em.vel.z;
              em.vel.multiplyScalar(0.958);
              hissPositions[i * 3]     = em.pos.x;
              hissPositions[i * 3 + 1] = em.pos.y;
              hissPositions[i * 3 + 2] = em.pos.z;
            } else {
              hissPositions[i * 3]     = 0;
              hissPositions[i * 3 + 1] = -999;
              hissPositions[i * 3 + 2] = 0;
            }
          }
          hissMat.opacity = anyAlive ? 0.92 : 0;
          hissGeo.attributes.position.needsUpdate = true;
        }
        // Deep Space Starfield
        const FIELD_COUNT = 1200;
        const fieldPos = new Float32Array(FIELD_COUNT * 3);
        const fieldCol = new Float32Array(FIELD_COUNT * 3);
        const cA = new THREE.Color(0x9ab65a);
        const cB = new THREE.Color(0xa98bdc);
        const cC = new THREE.Color(0x1b1912);
        for (let i = 0; i < FIELD_COUNT; i++) {
          fieldPos[i * 3] = (Math.random() - 0.5) * 58;
          fieldPos[i * 3 + 1] = (Math.random() - 0.5) * 44;
          fieldPos[i * 3 + 2] = (Math.random() - 0.5) * 40 - 4;
          const mix = i % 3 === 0 ? cC : cA.clone().lerp(cB, Math.random());
          fieldCol[i * 3] = mix.r; fieldCol[i * 3 + 1] = mix.g; fieldCol[i * 3 + 2] = mix.b;
        }
        const fieldGeo = new THREE.BufferGeometry();
        fieldGeo.setAttribute('position', new THREE.BufferAttribute(fieldPos, 3));
        fieldGeo.setAttribute('color', new THREE.BufferAttribute(fieldCol, 3));
        scene.add(new THREE.Points(fieldGeo, new THREE.PointsMaterial({ size: 0.095, vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false })));

        // Floating Edible Cosmic Dots
        const MOTE_COUNT = 24;
        const moteData = [];
        const moteInstanced = new THREE.InstancedMesh(
          new THREE.OctahedronGeometry(0.14, 0),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0.88 }),
          MOTE_COUNT
        );
        scene.add(moteInstanced);
        function respawnMote(m) {
          m.pos.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6 - 1.2);
          m.vel.set((Math.random() - 0.5) * 0.006, (Math.random() - 0.5) * 0.006, (Math.random() - 0.5) * 0.004);
          m.scale = 0.7 + Math.random() * 0.65;
          m.phase = Math.random() * Math.PI * 2;
        }
        for (let i = 0; i < MOTE_COUNT; i++) {
          const m = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), scale: 1, phase: 0 };
          respawnMote(m);
          moteData.push(m);
        }

        // Moon Explosion Shards + Shockwave Ring
        const BURST_COUNT = 340;
        const burstPos = new Float32Array(BURST_COUNT * 3);
        const burstCol = new Float32Array(BURST_COUNT * 3);
        const burstVel = [];
        const bGold = new THREE.Color(0xa98bdc);
        const bOrange = new THREE.Color(0x6d4fb0);
        const bWhite = new THREE.Color(0x1b1912);
        for (let i = 0; i < BURST_COUNT; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 0.04 + Math.random() * 0.16;
          burstVel.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * speed, Math.sin(phi) * Math.sin(theta) * speed, Math.cos(phi) * speed));
          const col = i % 3 === 0 ? bWhite : (i % 2 === 0 ? bGold : bOrange);
          burstCol[i * 3] = col.r; burstCol[i * 3 + 1] = col.g; burstCol[i * 3 + 2] = col.b;
        }
        const burstGeo = new THREE.BufferGeometry();
        burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
        burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
        const burstMat = new THREE.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
        scene.add(new THREE.Points(burstGeo, burstMat));

        const shockRingMat = new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
        const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.3, 48), shockRingMat);
        shockRing.visible = false;
        scene.add(shockRing);

        // Mini Particle Explosion & Shockwave Ring
        const MINI_BURST_COUNT = 36;
        const miniBurstPos = new Float32Array(MINI_BURST_COUNT * 3);
        const miniBurstCol = new Float32Array(MINI_BURST_COUNT * 3);
        const miniBurstVel = [];
        for (let i = 0; i < MINI_BURST_COUNT; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 0.03 + Math.random() * 0.085;
          miniBurstVel.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * speed, Math.sin(phi) * Math.sin(theta) * speed, Math.cos(phi) * speed));
          const col = i % 3 === 0 ? bWhite : (i % 2 === 0 ? bGold : bOrange);
          miniBurstCol[i * 3] = col.r; miniBurstCol[i * 3 + 1] = col.g; miniBurstCol[i * 3 + 2] = col.b;
        }
        const miniBurstGeo = new THREE.BufferGeometry();
        miniBurstGeo.setAttribute('position', new THREE.BufferAttribute(miniBurstPos, 3));
        miniBurstGeo.setAttribute('color', new THREE.BufferAttribute(miniBurstCol, 3));
        const miniBurstMat = new THREE.PointsMaterial({ size: 0.2, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
        scene.add(new THREE.Points(miniBurstGeo, miniBurstMat));

        const miniRingMat = new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
        const miniRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 32), miniRingMat);
        miniRing.visible = false;
        scene.add(miniRing);

        let miniBurstLife = 0;
        function triggerMiniParticleExplosion(origin) {
          miniBurstLife = 1.0;
          const arr = miniBurstGeo.attributes.position.array;
          for (let i = 0; i < MINI_BURST_COUNT; i++) {
            arr[i * 3] = origin.x;
            arr[i * 3 + 1] = origin.y;
            arr[i * 3 + 2] = origin.z;
          }
          miniBurstGeo.attributes.position.needsUpdate = true;
          miniRing.position.copy(origin);
          miniRing.scale.setScalar(0.4);
          miniRing.lookAt(camera.position);
        }

        // 3D Tumbling UFO & Planet Debris when shattered or crushed
        const ufoDebrisGroup = new THREE.Group();
        scene.add(ufoDebrisGroup);
        const ufoDebrisPieces = [];
        const debrisGeos = [
          new THREE.TetrahedronGeometry(0.42, 0),
          new THREE.BoxGeometry(0.55, 0.14, 0.35),
          new THREE.ConeGeometry(0.28, 0.45, 5),
          new THREE.OctahedronGeometry(0.24, 0),
        ];
        const debrisMats = [
          new THREE.MeshLambertMaterial({ color: 0xcfc2a0, transparent: true, opacity: 1 }),
          new THREE.MeshLambertMaterial({ color: 0xa98bdc, emissive: 0x6d4fb0, emissiveIntensity: 0.4, transparent: true, opacity: 1 }),
          new THREE.MeshLambertMaterial({ color: 0xa98bdc, emissive: 0x7a5fc0, emissiveIntensity: 0.45, transparent: true, opacity: 1 }),
          new THREE.MeshLambertMaterial({ color: 0x9ab65a, emissive: 0x2b281d, emissiveIntensity: 0.35, transparent: true, opacity: 1 }),
        ];

        function shatterUFO(worldOrigin) {
          triggerMiniParticleExplosion(worldOrigin);
          SoundEngine.playUfoBreak();
          for (let i = 0; i < 16; i++) {
            const geo = debrisGeos[i % debrisGeos.length];
            const mat = debrisMats[i % debrisMats.length].clone();
            const piece = new THREE.Mesh(geo, mat);
            piece.position.copy(worldOrigin);
            piece.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const spd = 0.045 + Math.random() * 0.11;
            ufoDebrisGroup.add(piece);
            ufoDebrisPieces.push({
              mesh: piece,
              vel: new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * spd, Math.sin(phi) * Math.sin(theta) * spd, Math.cos(phi) * spd),
              rotVel: new THREE.Vector3((Math.random() - 0.5) * 0.18, (Math.random() - 0.5) * 0.18, (Math.random() - 0.5) * 0.18),
              life: 1.0,
            });
          }
        }

        function crushPlanet(worldOrigin, planet) {
          triggerMiniParticleExplosion(worldOrigin);
          SoundEngine.playEclipseBoom();
          const baseColor = new THREE.Color(planet.colorHex || 0x8a8366);
          const accentColor = planet.isDeathStar ? new THREE.Color(0x9ab65a) : new THREE.Color(0xa98bdc);
          const coreColor = new THREE.Color(0x6d4fb0);
          const chunkCount = planet.isDeathStar ? 42 : 30;
          for (let i = 0; i < chunkCount; i++) {
            const geo = debrisGeos[i % debrisGeos.length];
            const col = i % 4 === 0 ? accentColor : (i % 3 === 0 ? coreColor : baseColor);
            const mat = new THREE.MeshLambertMaterial({
              color: col,
              emissive: i % 3 === 0 ? col : 0x1b1912,
              emissiveIntensity: i % 3 === 0 ? 0.55 : 0.18,
              transparent: true,
              opacity: 1,
            });
            const piece = new THREE.Mesh(geo, mat);
            piece.position.copy(worldOrigin);
            piece.scale.setScalar(1.3 + Math.random() * 1.6);
            piece.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const spd = 0.06 + Math.random() * 0.16;
            ufoDebrisGroup.add(piece);
            ufoDebrisPieces.push({
              mesh: piece,
              vel: new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * spd, Math.sin(phi) * Math.sin(theta) * spd, Math.cos(phi) * spd),
              rotVel: new THREE.Vector3((Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16),
              life: 1.35,
            });
          }
          flashEl.style.opacity = planet.isDeathStar ? '0.55' : '0.32';
          setTimeout(() => { if (!eclipseActive) flashEl.style.opacity = '0'; }, 240);
        }

        // Hidden Track Pills Mapped to Spine Nodes
        const trackPills = PROJECTS.map((proj, idx) => {
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'node-track-pill inline-flex items-center gap-1.5 rounded-full border border-iris/60 bg-paper/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-md hover:border-ink hover:bg-sand/40';
          pill.innerHTML = `<span class="h-2 w-2 rounded-full bg-iris"></span><span>${proj.title}</span>`;
          pill.addEventListener('click', (e) => {
            e.stopPropagation();
            setBehavior('lunging');
            openProjectModal(proj.id);
          });
          labelsLayer.appendChild(pill);
          return { pill, segIndex: trackNodeIndices[idx], proj };
        });

        // Flashing Project Icon Easter Eggs at Cosmic Milestones
        const eggMilestones = PROJECTS.map((proj, idx) => ({
          proj,
          threshold: 0.08 + idx * (0.76 / Math.max(1, PROJECTS.length - 1)),
          side: idx % 2 === 0 ? 'left' : 'right',
          topPct: 24 + (idx % 3) * 20,
        }));
        let activeEggId = null;
        let lastEggIndex = -1;
        let eggHideTimer = null;

        eggBtn.addEventListener('click', () => {
          if (activeEggId) openProjectModal(activeEggId);
        });

        function flashProjectEasterEgg(idx) {
          const m = eggMilestones[idx];
          if (!m) return;
          activeEggId = m.proj.id;
          eggTitle.textContent = getProjTitle(m.proj);
          eggIconWrap.innerHTML = `<i data-lucide="${m.proj.icon}" class="h-4 w-4"></i>`;
          refreshIcons();

          eggBtn.style.top = `${m.topPct}%`;
          if (m.side === 'left') {
            eggBtn.style.left = '6%';
            eggBtn.style.right = 'auto';
          } else {
            eggBtn.style.right = '6%';
            eggBtn.style.left = 'auto';
          }
          eggBtn.classList.remove('opacity-0', 'pointer-events-none');
          eggBtn.classList.add('opacity-100');
          SoundEngine.playPing();

          if (eggHideTimer) clearTimeout(eggHideTimer);
          eggHideTimer = setTimeout(() => {
            eggBtn.classList.add('opacity-0', 'pointer-events-none');
            eggBtn.classList.remove('opacity-100');
          }, 2100);
        }

        // State & Randomized Circular Seeds
        const rSeed1 = 0.7 + Math.random() * 0.4;
        const rSeed2 = 1.15 + Math.random() * 0.45;
        const rSeed3 = 0.42 + Math.random() * 0.25;
        const rPhaseA = Math.random() * Math.PI * 2;
        const rPhaseB = Math.random() * Math.PI * 2;

        let tracksVisible = false;
        let behavior = 'roaming';
        let behaviorTimer = 0;
        let targetX = 0;
        let targetY = 0;
        let curX = 0;
        let curY = 0;
        let scrollRatio = 0;
        let scrollInputTimer = 0;
        let lastScrollY = window.scrollY || 0;
        let smoothScroll = 0;
        let t = 0;

        let eclipseActive = false;
        let eclipseTime = 0;
        let moonDevoured = false;

        const EC_A = 5.0, EC_B = 9.4, EC_C = 10.6, EC_D = 14.8, EC_E = 16.2;
        let eclipseLastMs = 0, eclipseStartRatio = 1, ecPhase = '', ecLastTheta = 0, ecLastR = 4.3;
        const ecDummy = new THREE.Object3D();
        const ecHeadMark = new THREE.Vector3();
        const ecHeadWant = new THREE.Vector3();
        const ecAim = new THREE.Vector3();
        const ecCamWant = new THREE.Vector3();
        const ecLookWant = new THREE.Vector3();
        const ecCamLook = new THREE.Vector3();
        const ecTmp = new THREE.Vector3();
        const ecTarget = new THREE.Vector3();
        const ecMoon = new THREE.Vector3(0, 0.4, 0);
        const ecSmooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
        const ecFit = (hw) => hw / (Math.tan(THREE.MathUtils.degToRad(26)) * Math.max(0.3, camera.aspect));

        let targetMoteIdx = -1;
        let munchCooldown = 5.5;
        let munchStage = 0;
        let munchTimer = 0;
        let biteSoundTimer = 0;

        const behaviorBtns = document.querySelectorAll('.behavior-btn');
        function setBehavior(next) {
          behavior = next;
          behaviorTimer = 0;
          if (next === 'hissing') SoundEngine.playHiss();
          else if (next === 'roaring') SoundEngine.playRoar();
          else if (next === 'biting') {
            SoundEngine.playBite();
            biteSoundTimer = 0;
          }
          behaviorBtns.forEach((btn) => {
            const isMatch = btn.getAttribute('data-behavior') === next;
            btn.className = isMatch
              ? 'behavior-btn rounded-full bg-leaf px-2.5 py-1 font-semibold text-ink transition'
              : 'behavior-btn rounded-full bg-paper2 px-2.5 py-1 text-ink/80 transition hover:bg-sand/40';
          });
        }
        behaviorBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!eclipseActive) setBehavior(btn.getAttribute('data-behavior'));
          });
        });

        function toggleTracks() {
          tracksVisible = !tracksVisible;
          if (tracksVisible) {
            labelsLayer.classList.remove('opacity-0', 'pointer-events-none');
            labelsLayer.classList.add('opacity-100');
            setBehavior('hissing');
          } else {
            labelsLayer.classList.add('opacity-0', 'pointer-events-none');
            labelsLayer.classList.remove('opacity-100');
          }
        }

        function triggerEclipseAscent() {
          if (eclipseActive) return;
          if (autoTourActive) setAutoTour(false);
          eclipseActive = true;
          eclipseTime = 0;
          moonDevoured = false;
          eclipseLastMs = performance.now();
          eclipseStartRatio = Math.max(0.9, smoothScroll);
          ecPhase = '';
          camera.getWorldDirection(ecTmp);
          ecCamLook.copy(camera.position).addScaledVector(ecTmp, 10);
          if (tracksVisible) toggleTracks();
        }

        function applyScrollRatio(nextRatio, fromSlider = false) {
          scrollRatio = Math.min(1, Math.max(0, nextRatio));
          scrollInputTimer = 0.45;
          if (!fromSlider && depthSlider) {
            depthSlider.value = String(Math.round(scrollRatio * 2000));
          }
          if (!eclipseActive) {
            if (scrollRatio < 0.08) lastEggIndex = -1;
            for (let i = eggMilestones.length - 1; i >= 0; i--) {
              if (scrollRatio >= eggMilestones[i].threshold && scrollRatio < eggMilestones[i].threshold + 0.04 && lastEggIndex !== i) {
                lastEggIndex = i;
                flashProjectEasterEgg(i);
                break;
              }
            }
            if (scrollRatio >= 0.985 && smoothScroll >= 0.96) triggerEclipseAscent();
          }
        }

        function updateScroll() {
          if (is2DMode) return;
          const curScrollY = window.scrollY || document.documentElement.scrollTop || 0;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          if (maxScroll <= 10) return;
          if (Math.abs(curScrollY - lastScrollY) > 1) {
            lastScrollY = curScrollY;
            applyScrollRatio(curScrollY / maxScroll, false);
          }
        }
        window.addEventListener('scroll', updateScroll, { passive: true });

        // Depth slider works in BOTH normal pages and fixed-height Google Sites embeds
        if (depthSlider) {
          depthSlider.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (autoTourActive) setAutoTour(false); });
          depthSlider.addEventListener('input', (e) => {
            if (is2DMode || eclipseActive) return;
            const r = Number(e.target.value) / 2000;
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            if (maxScroll > 10) {
              try { window.scrollTo(0, Math.floor(r * maxScroll)); } catch (err) {}
            }
            applyScrollRatio(r, true);
          });
        }

        // Gentle wheel fallback when embedded in a non-scrolling fixed Google Sites iframe
        window.addEventListener('wheel', (e) => {
          if (is2DMode || eclipseActive) return;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          if (maxScroll <= 10) {
            e.preventDefault();
            const clampedDelta = Math.max(-140, Math.min(140, e.deltaY));
            applyScrollRatio(scrollRatio + clampedDelta * 0.00009, false);
          }
        }, { passive: false });



        const raycaster = new THREE.Raycaster();
        const pointerNDC = new THREE.Vector2();
        const cursorGlow = document.getElementById('cursor-glow');

        const tmpWorldPos = new THREE.Vector3();
        let isDragging = false;
        let dragMoved = false;
        let downX = 0;
        let downY = 0;
        const dragWorldTarget = new THREE.Vector3();
        let dragMode = null; // 'head' when holding Bakunawa's head, 'orbit' when dragging background
        let orbitYaw = ISO_YAW, orbitPitch = ISO_PITCH;
        let orbitYawSmooth = ISO_YAW, orbitPitchSmooth = ISO_PITCH;
        let lastDragX = 0, lastDragY = 0;
        const headDragPlane = new THREE.Plane();
        const camForwardTmp = new THREE.Vector3();
        const originVec = new THREE.Vector3(0, 0, 0);
        let eggOrbitIdx = -1;
        let eggOrbitAngle = 0;
        let eggOrbitTimer = 0;

        // Auto-Showcase Play Tour state (unhurried cruise + natural flow-aligned 3D diagonal orbit once per Easter egg)
        let autoTourActive = false;
        let tourEggIdx = -1;
        let tourOrbitAngle = 0;
        let tourOrbitAccum = 0;
        let tourStartRadius = 3.2;
        let tourTargetRadius = 3.2;
        let tourEccentricity = 1.0;
        const tourU = new THREE.Vector3(1, 0, 0);
        const tourV = new THREE.Vector3(0, 1, 0);
        const tourN = new THREE.Vector3(0, 0, 1);
        const tourInVel = new THREE.Vector3();
        const tourVisitedEggs = new Set();

        const autoplayBtn = document.getElementById('autoplay-btn');
        const autoplayLabel = document.getElementById('autoplay-btn-label');
        onLangChange(() => {
          trackPills.forEach(({ pill, proj }) => {
            const lbl = pill.querySelector("span:last-child");
            if (lbl) lbl.textContent = getProjTitle(proj);
          });
          if (autoplayLabel) autoplayLabel.textContent = autoTourActive ? tr("pause") : tr("play");
          const sumieLbl = document.getElementById('sumie-btn-label');
          if (sumieLbl) sumieLbl.textContent = tr("sumie");
        });

        function setAutoTour(active) {
          autoTourActive = active;
          if (!active) {
            tourEggIdx = -1;
            tourOrbitAccum = 0;
          } else {
            planetWrapIdx = -1;
            eggOrbitIdx = -1;
            clickRush.active = false;
            if (scrollRatio >= 0.96) {
              scrollRatio = 0;
              smoothScroll = 0;
              prevSmoothScroll = 0;
              tourVisitedEggs.clear();
              if (depthSlider) depthSlider.value = '0';
              try { window.scrollTo(0, 0); } catch (e) {}
            } else if (scrollRatio < 0.03) {
              tourVisitedEggs.clear();
            }
          }
          if (autoplayBtn && autoplayLabel) {
            autoplayBtn.setAttribute('aria-pressed', String(active));
            autoplayLabel.textContent = active ? tr('pause') : tr('play');
            autoplayBtn.className = active
              ? 'inline-flex items-center gap-1 rounded-full bg-leaf px-2.5 py-1 font-semibold text-ink transition hover:bg-leafhi'
              : 'inline-flex items-center gap-1 rounded-full bg-iris px-2.5 py-1 font-semibold text-ink transition hover:bg-irishi';
            const ic = autoplayBtn.querySelector('i, svg');
            if (ic) {
              ic.outerHTML = `<i data-lucide="${active ? 'pause' : 'play'}" class="h-3.5 w-3.5"></i>`;
            }
            refreshIcons();
          }
        }
        const toggleSumieBtn = document.getElementById('toggle-sumie-btn');
        const sumieDotEl = document.getElementById('sumie-dot');
        if (toggleSumieBtn) {
          toggleSumieBtn.addEventListener('click', () => {
            sumiLandscapeEnabled = !sumiLandscapeEnabled;
            sumiLandscapeGroup.visible = sumiLandscapeEnabled;
            sumiBackdropMesh.visible = sumiLandscapeEnabled;
            toggleSumieBtn.setAttribute('aria-pressed', String(sumiLandscapeEnabled));
            toggleSumieBtn.className = sumiLandscapeEnabled
              ? 'inline-flex items-center gap-1 rounded-full border border-[#C8A24A]/70 bg-paper2 px-2.5 py-1 font-semibold text-ink transition hover:bg-sand/40'
              : 'inline-flex items-center gap-1 rounded-full border border-sand bg-paper2/60 px-2.5 py-1 font-medium text-ink/55 transition hover:bg-sand/40';
            if (sumieDotEl) {
              sumieDotEl.className = sumiLandscapeEnabled
                ? 'inline-block h-2 w-2 rounded-full bg-[#C8A24A]'
                : 'inline-block h-2 w-2 rounded-full bg-sand';
            }
          });
        }

        if (autoplayBtn) {
          autoplayBtn.addEventListener('click', () => {
            if (eclipseActive || is2DMode) return;
            setAutoTour(!autoTourActive);
          });
        }
        let planetWrapIdx = -1;
        let planetWrapAngle = 0;
        let planetWrapTimer = 0;
        let planetConstrictTimer = 0;
        let planetConstricting = false;
        let planetRoarPlayed = false;

        const clickPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.4);

        function getRayTargets(clientX, clientY) {
          const { w, h } = getViewportSize();
          pointerNDC.set((clientX / w) * 2 - 1, -(clientY / h) * 2 + 1);
          raycaster.setFromCamera(pointerNDC, camera);

          const moonHit = raycaster.intersectObjects(isLowPolyForm ? [inkMoonCore] : [moonMesh, moonHalo], false).length > 0;

          let hitUfoIdx = -1;
          let bestUfoDist = camera.aspect < 0.85 ? 3.2 : 2.6;
          for (let i = 0; i < ufos.length; i++) {
            if (ufos[i].destroyed) continue;
            ufos[i].mesh.getWorldPosition(tmpWorldPos);
            if (tmpWorldPos.y < -18 || tmpWorldPos.y > 18) continue;
            const d = raycaster.ray.distanceToPoint(tmpWorldPos);
            if (d < bestUfoDist) { bestUfoDist = d; hitUfoIdx = i; }
          }

          let hitPlanetIdx = -1;
          let bestPlanetDist = 4.6;
          for (let i = 0; i < planets.length; i++) {
            if (planets[i].destroyed) continue;
            planets[i].obj.getWorldPosition(tmpWorldPos);
            if (tmpWorldPos.y < -18 || tmpWorldPos.y > 18) continue;
            const d = raycaster.ray.distanceToPoint(tmpWorldPos);
            if (d < bestPlanetDist) { bestPlanetDist = d; hitPlanetIdx = i; }
          }

          let hitEggIdx = -1;
          let bestEggDist = camera.aspect < 0.85 ? 3.8 : 3.0;
          for (let i = 0; i < spaceEggs.length; i++) {
            spaceEggs[i].obj.getWorldPosition(tmpWorldPos);
            if (tmpWorldPos.y < -18 || tmpWorldPos.y > 18) continue;
            const d = raycaster.ray.distanceToPoint(tmpWorldPos);
            if (d < bestEggDist) { bestEggDist = d; hitEggIdx = i; }
          }

          let hitMoteIdx = -1;
          let bestMoteDist = 2.2;
          for (let i = 0; i < MOTE_COUNT; i++) {
            const d = raycaster.ray.distanceToPoint(moteData[i].pos);
            if (d < bestMoteDist) { bestMoteDist = d; hitMoteIdx = i; }
          }

          let creatureHit = raycaster.intersectObjects(creatureClickables.filter((o) => o.visible), false).length > 0;
          if (!creatureHit) {
            if (raycaster.ray.distanceToPoint(headGroup.position) < 1.65) {
              creatureHit = true;
            } else {
              for (let s = 0; s < SEGMENTS; s += 4) {
                const hitR = isLowPolyForm ? (lpSegRadii[s] + 0.55) : 0.72;
                if (raycaster.ray.distanceToPoint(segPositions[s]) < hitR) {
                  creatureHit = true;
                  break;
                }
              }
            }
          }
          camera.getWorldDirection(camForwardTmp);
          clickPlane.setFromNormalAndCoplanarPoint(camForwardTmp, originVec);
          const clickWorld = new THREE.Vector3();
          raycaster.ray.intersectPlane(clickPlane, clickWorld);

          return { moonHit, hitUfoIdx, hitPlanetIdx, hitEggIdx, hitMoteIdx, creatureHit, clickWorld };
        }

        canvas.addEventListener('pointerdown', (e) => {
          if (is2DMode || eclipseActive) return;
          downX = e.clientX;
          downY = e.clientY;
          lastDragX = e.clientX;
          lastDragY = e.clientY;
          dragMoved = false;
          isDragging = true;

          const { w, h } = getViewportSize();
          pointerNDC.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
          raycaster.setFromCamera(pointerNDC, camera);

          // Grab Bakunawa's head if clicking/holding directly on headGroup or within generous grab radius
          const headHit = raycaster.intersectObject(headGroup, true).length > 0
                       || raycaster.ray.distanceToPoint(headCurrent) < 2.35;
          if (headHit) {
            dragMode = 'head';
            camera.getWorldDirection(camForwardTmp);
            headDragPlane.setFromNormalAndCoplanarPoint(camForwardTmp, headCurrent);
            raycaster.ray.intersectPlane(headDragPlane, dragWorldTarget);
          } else {
            dragMode = 'orbit';
          }
        });

        window.addEventListener('pointermove', (e) => {
          if (is2DMode) return;
          if (cursorGlow) {
            cursorGlow.style.left = `${e.clientX}px`;
            cursorGlow.style.top = `${e.clientY}px`;
          }
          if (isDragging && !eclipseActive) {
            const movedDist = Math.hypot(e.clientX - downX, e.clientY - downY);
            if (movedDist > 6) {
              dragMoved = true;
              if (autoTourActive) setAutoTour(false);
            }
            if (dragMode === 'head') {
              if (dragMoved) {
                eggOrbitIdx = -1;
                planetWrapIdx = -1;
                clickRush.active = false;
              }
              const { w, h } = getViewportSize();
              pointerNDC.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
              raycaster.setFromCamera(pointerNDC, camera);
              raycaster.ray.intersectPlane(headDragPlane, dragWorldTarget);
            } else if (dragMode === 'orbit') {
              const dx = e.clientX - lastDragX;
              const dy = e.clientY - lastDragY;
              lastDragX = e.clientX;
              lastDragY = e.clientY;
              orbitYaw -= dx * 0.0068;
              orbitPitch = Math.max(-0.52, Math.min(0.62, orbitPitch + dy * 0.0054));
            }
            return;
          }
          const hits = getRayTargets(e.clientX, e.clientY);
          canvas.classList.toggle('hovering-target', hits.moonHit || hits.hitUfoIdx >= 0 || hits.hitPlanetIdx >= 0 || hits.hitEggIdx >= 0 || hits.creatureHit);
        });

        window.addEventListener('pointerup', () => { isDragging = false; dragMode = null; });
        window.addEventListener('pointercancel', () => { isDragging = false; dragMode = null; });

        canvas.addEventListener('click', (e) => {
          if (is2DMode || eclipseActive || dragMoved) return;
          const hits = getRayTargets(e.clientX, e.clientY);

          if (hits.moonHit) {
            openInfoModal();
            return;
          }

          if (hits.hitUfoIdx >= 0) {
            eggOrbitIdx = -1;
            planetWrapIdx = -1;
            clickRush.active = true;
            clickRush.mode = 'ufo';
            clickRush.timer = 0;
            clickRush.ufoIdx = hits.hitUfoIdx;
            clickRush.moteIdx = -1;
            ufos[hits.hitUfoIdx].mesh.getWorldPosition(clickRush.target);
            munchStage = 0;
            return;
          }

          if (hits.hitPlanetIdx >= 0) {
            eggOrbitIdx = -1;
            planetWrapIdx = hits.hitPlanetIdx;
            planets[hits.hitPlanetIdx].obj.getWorldPosition(tmpWorldPos);
            planetWrapAngle = Math.atan2(headCurrent.z - tmpWorldPos.z, headCurrent.x - tmpWorldPos.x);
            planetWrapTimer = 0;
            planetConstrictTimer = 0;
            planetConstricting = false;
            planetRoarPlayed = false;
            clickRush.active = false;
            munchStage = 0;
            return;
          }

          if (hits.hitEggIdx >= 0) {
            planetWrapIdx = -1;
            const egg = spaceEggs[hits.hitEggIdx];
            egg.reactTimer = 2.6;
            eggOrbitIdx = hits.hitEggIdx;
            egg.obj.getWorldPosition(tmpWorldPos);
            eggOrbitAngle = Math.atan2(headCurrent.z - tmpWorldPos.z, headCurrent.x - tmpWorldPos.x);
            eggOrbitTimer = 0;
            clickRush.active = false;
            munchStage = 0;
            if (egg.kind === 'sputnik') SoundEngine.playSputnikBeep();
            else if (egg.kind === 'voyager' || egg.kind === 'paledot') SoundEngine.playGoldenChord();
            else SoundEngine.playPing();
            return;
          }

          if (hits.hitMoteIdx >= 0) {
            eggOrbitIdx = -1;
            planetWrapIdx = -1;
            clickRush.active = true;
            clickRush.mode = 'mote';
            clickRush.timer = 0;
            clickRush.moteIdx = hits.hitMoteIdx;
            clickRush.ufoIdx = -1;
            clickRush.planetIdx = -1;
            clickRush.target.copy(moteData[hits.hitMoteIdx].pos);
            munchStage = 0;
            targetMoteIdx = hits.hitMoteIdx;
            return;
          }

          if (hits.creatureHit) {
            toggleTracks();
            return;
          }

          eggOrbitIdx = -1;
          planetWrapIdx = -1;
          clickRush.active = true;
          clickRush.mode = 'point';
          clickRush.timer = 0;
          clickRush.moteIdx = -1;
          clickRush.ufoIdx = -1;
          clickRush.planetIdx = -1;
          clickRush.target.copy(hits.clickWorld);
          munchStage = 0;
          targetMoteIdx = -1;
        });

        const SEG_SPACING = 0.24;
        const headCurrent = new THREE.Vector3(5.8, 0.4, -1.4);
        const headPrev = new THREE.Vector3(5.6, 0.2, -1.4);
        const headLookDir = new THREE.Vector3(0, 1, 0);
        let cursorOrbitAngle = 0;
        let prevSmoothScroll = 0;

        const clickRush = {
          active: false,
          mode: 'point',
          target: new THREE.Vector3(),
          timer: 0,
          moteIdx: -1,
          ufoIdx: -1,
          planetIdx: -1,
        };

        function getWideCoilPoint(phase) {
          const xFit = camera.aspect < 0.85 ? 0.54 : (camera.aspect < 1.15 ? 0.78 : 1.0);
          const orbitR = 5.9 + Math.sin(phase * rSeed3 + rPhaseA) * 3.1 + Math.cos(phase * 0.23 + rPhaseB) * 2.1;
          const subR = 2.6 + Math.cos(phase * 0.31) * 1.35;
          return new THREE.Vector3(
            (Math.cos(phase * rSeed1) * orbitR + Math.sin(phase * rSeed2 + rPhaseA) * subR) * xFit,
            Math.sin(phase * rSeed1) * (orbitR * 0.56) + Math.cos(phase * 0.63 + rPhaseB) * 2.2,
            Math.sin(phase * 0.85 + rPhaseA) * 4.6 + Math.cos(phase * 0.41) * 2.0 - 1.6
          );
        }

        const descentRand = {
          timer: 0,
          duration: 1.8,
          mode: 'loop',
          dir: 1,
          radius: 2.6,
          anchorX: 0,
          anchorZ: -1.6,
          angle: 0,
          angSpeed: 0.045,
          tiltY: 0.42,
        };

        function rollDescentRandomness() {
          descentRand.timer = 0;
          descentRand.duration = 1.1 + Math.random() * 2.1;
          descentRand.mode = Math.random() < 0.68 ? 'loop' : 'glide';
          descentRand.dir = Math.random() < 0.5 ? 1 : -1;
          descentRand.radius = descentRand.mode === 'loop'
            ? (1.0 + Math.random() * 3.4)
            : (0.4 + Math.random() * 1.1);
          descentRand.anchorX = (Math.random() - 0.5) * 9.5;
          descentRand.anchorZ = -1.6 + (Math.random() - 0.5) * 4.5;
          descentRand.angSpeed = 0.028 + Math.random() * 0.042;
          descentRand.tiltY = 0.25 + Math.random() * 0.45;
        }

        function seedInitialSerpent() {
          const startHead = getWideCoilPoint(0);
          headCurrent.copy(startHead);
          headPrev.copy(getWideCoilPoint(-0.04));
          for (let i = 0; i < SEGMENTS; i++) {
            segPositions[i].copy(getWideCoilPoint(-(i + 1) * 0.082));
          }
          const tmpDir = new THREE.Vector3();
          for (let pass = 0; pass < 2; pass++) {
            for (let i = 0; i < SEGMENTS; i++) {
              const prev = i === 0 ? headCurrent : segPositions[i - 1];
              tmpDir.copy(segPositions[i]).sub(prev);
              const d = tmpDir.length();
              if (d > 0.0001) segPositions[i].copy(prev).addScaledVector(tmpDir, SEG_SPACING / d);
            }
          }
        }
        seedInitialSerpent();

        const chainTmp = new THREE.Vector3();
        const colCenter = new THREE.Vector3();
        const colOffset = new THREE.Vector3();
        const activeColliders = [];

        function updateSerpentChain(headPos, scrollShiftY, spacingOverride = SEG_SPACING) {
          const clampedShift = Math.max(-1.6, Math.min(1.6, scrollShiftY));
          for (let i = 0; i < SEGMENTS; i++) {
            segPositions[i].y += clampedShift;
          }

          activeColliders.length = 0;
          moonGroup.getWorldPosition(colCenter);
          if (Math.abs(colCenter.y) < 16 && moonGroup.scale.x > 0.2) {
            activeColliders.push({ x: colCenter.x, y: colCenter.y, z: colCenter.z, r: 1.18 * moonGroup.scale.x });
          }
          for (let p = 0; p < planets.length; p++) {
            const pl = planets[p];
            if (pl.destroyed) continue;
            pl.obj.getWorldPosition(colCenter);
            if (Math.abs(colCenter.y) < 20) {
              activeColliders.push({ x: colCenter.x, y: colCenter.y, z: colCenter.z, r: pl.surfaceRadius * pl.obj.scale.x });
            }
          }

          for (let iter = 0; iter < 3; iter++) {
            for (let i = 0; i < SEGMENTS; i++) {
              const prev = i === 0 ? headPos : segPositions[i - 1];
              chainTmp.copy(segPositions[i]).sub(prev);
              const dist = chainTmp.length();
              if (dist > 0.0001) {
                segPositions[i].copy(prev).addScaledVector(chainTmp, spacingOverride / dist);
              }

              const segR = segRadii[i] * 0.9;
              for (let c = 0; c < activeColliders.length; c++) {
                const col = activeColliders[c];
                colOffset.set(segPositions[i].x - col.x, segPositions[i].y - col.y, segPositions[i].z - col.z);
                const d = colOffset.length();
                const minD = col.r + segR;
                if (d < minD && d > 0.0001) {
                  colOffset.multiplyScalar(minD / d);
                  segPositions[i].set(col.x + colOffset.x, col.y + colOffset.y, col.z + colOffset.z);
                }
              }
            }
          }
        }


        // Floaty, weightless zero-gravity space collision for Easter eggs & alive UFOs
        const zgObjPos = new THREE.Vector3();
        const zgPush = new THREE.Vector3();
        const zgHeadVel = new THREE.Vector3();
        function applyZeroGCollisions(headPos) {
          zgHeadVel.copy(headPos).sub(headPrev);

          function collideFloaty(objMesh, radius, driftVel, spinVel, skipThis) {
            if (skipThis) return;
            objMesh.getWorldPosition(zgObjPos);
            if (zgObjPos.y < -17 || zgObjPos.y > 17) return;

            // Check Bakunawa head + sampled body segments (every 8th segment)
            for (let s = -1; s < SEGMENTS; s += 8) {
              const segP = s < 0 ? headPos : segPositions[s];
              const segR = s < 0 ? 0.72 : segRadii[s];
              zgPush.copy(zgObjPos).sub(segP);
              const dist = zgPush.length();
              const minD = radius + segR;
              if (dist < minD && dist > 0.0001) {
                zgPush.divideScalar(dist);
                const overlap = Math.min(1.0, (minD - dist) / minD);
                // Ultra-gentle, floaty space nudge (no heavy bounce!)
                const nudge = 0.0075 + overlap * 0.0085;
                driftVel.addScaledVector(zgPush, nudge);
                if (s < 0) driftVel.addScaledVector(zgHeadVel, 0.06);
                // Clamp max float speed so it glides lazily in zero-G
                if (driftVel.length() > 0.055) driftVel.setLength(0.055);
                // Slow weightless tumble impulse
                spinVel.x = Math.max(-0.022, Math.min(0.022, spinVel.x + zgPush.y * 0.0035));
                spinVel.y = Math.max(-0.022, Math.min(0.022, spinVel.y - zgPush.x * 0.0035));
                spinVel.z = Math.max(-0.022, Math.min(0.022, spinVel.z + (zgPush.x - zgPush.y) * 0.0025));
                break;
              }
            }
          }

          for (let i = 0; i < spaceEggs.length; i++) {
            const eg = spaceEggs[i];
            collideFloaty(eg.obj, eg.radius * 0.85, eg.driftVel, eg.spinVel, autoTourActive && tourEggIdx === i);
          }
          for (let i = 0; i < ufos.length; i++) {
            const u = ufos[i];
            if (u.destroyed) continue;
            const isBeingBitten = clickRush.active && clickRush.mode === 'ufo' && clickRush.ufoIdx === i;
            collideFloaty(u.mesh, u.radius, u.driftVel, u.spinVel, isBeingBitten);
          }
        }

        const projVec = new THREE.Vector3();
        const tmpColor = new THREE.Color();
        const fighterTmp = new THREE.Vector3();

        function animateCosmos() {
          // 1. Planets + Death Star & Starfighter Dogfight
          planets.forEach((p) => {
            if (!p.destroyed) p.obj.rotation.y += p.spin;
          });

          const dsMeta = planets.find((p) => p.isDeathStar);
          const dsAlive = dsMeta && !dsMeta.destroyed;
          dogfightGroup.visible = dsAlive;
          if (dsAlive) {
            if (deathStar.userData.laserCore) {
              const pulse = 0.85 + Math.sin(t * 14) * 0.25;
              deathStar.userData.laserCore.scale.setScalar(pulse);
            }
            starfighters.forEach((f) => {
              f.prevPos.copy(f.mesh.position);
              f.angle += f.speed;
              const x = Math.cos(f.angle) * f.orbitR;
              const z = Math.sin(f.angle) * f.orbitR;
              const y = f.yOffset + Math.sin(f.angle * 2.0) * f.orbitR * f.inclination * 0.45;
              f.mesh.position.set(x, y, z);
              fighterTmp.copy(f.mesh.position).sub(f.prevPos);
              if (fighterTmp.lengthSq() > 0.00001) {
                f.mesh.lookAt(f.mesh.position.clone().add(fighterTmp));
                f.mesh.rotation.z += f.isRebel ? 0.45 : -0.45;
              }
            });

            laserSpawnTimer += 0.016;
            if (laserSpawnTimer > 0.09) {
              laserSpawnTimer = 0;
              const slot = laserBolts.find((b) => b.life <= 0);
              if (slot) {
                const shooter = starfighters[Math.floor(Math.random() * starfighters.length)];
                const target = starfighters[Math.floor(Math.random() * starfighters.length)];
                slot.mesh.position.copy(shooter.mesh.position);
                const aimPoint = (shooter !== target && Math.random() < 0.72)
                  ? target.mesh.position.clone()
                  : new THREE.Vector3((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 3.5);
                slot.vel.copy(aimPoint).sub(shooter.mesh.position).normalize().multiplyScalar(0.46);
                slot.mesh.lookAt(aimPoint);
                slot.mesh.visible = true;
                slot.life = 1.0;
              }
            }

            laserBolts.forEach((b) => {
              if (b.life > 0) {
                b.life -= 0.032;
                b.mesh.position.add(b.vel);
                if (b.life <= 0) b.mesh.visible = false;
              }
            });
          }

          // 2. Alive UFOs (responsive horizontal glide + floaty zero-G collision drift)
          ufos.forEach((u) => {
            if (u.destroyed) return;
            const { mesh, cfg } = u;
            cfg.phase += cfg.speed;
            u.driftOffset.add(u.driftVel);
            u.driftVel.multiplyScalar(0.985);
            u.driftOffset.multiplyScalar(0.995);
            u.spinOffset.add(u.spinVel);
            u.spinVel.multiplyScalar(0.985);
            u.spinOffset.multiplyScalar(0.992);

            const ufoAmp = Math.min(cfg.amp, Math.max(2.0, getVisibleHalfWidth(cfg.z) * 0.6));
            mesh.position.x = Math.sin(cfg.phase) * ufoAmp + u.driftOffset.x;
            mesh.position.y = cfg.y + u.driftOffset.y;
            mesh.position.z = cfg.z + Math.cos(cfg.phase * 1.4) * 2.0 + u.driftOffset.z;
            mesh.rotation.x = u.spinOffset.x;
            mesh.rotation.y += 0.03 + u.spinVel.y;
            mesh.rotation.z = Math.sin(cfg.phase * 2) * 0.14 + u.spinOffset.z;
          });

          // 3. Space-history Easter eggs (gentle ambient motion + floaty zero-G collision drift)
          spaceEggs.forEach((e) => {
            e.phase += 0.016;
            const react = e.reactTimer > 0 ? e.reactTimer : 0;
            if (e.reactTimer > 0) e.reactTimer = Math.max(0, e.reactTimer - 0.016);
            const boost = react > 0 ? 2.4 : 1.0;

            e.driftOffset.add(e.driftVel);
            e.driftVel.multiplyScalar(0.986);
            e.driftOffset.multiplyScalar(0.995);
            e.spinOffset.add(e.spinVel);
            e.spinVel.multiplyScalar(0.985);
            e.spinOffset.multiplyScalar(0.992);

            if (e.kind === 'apollo') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              e.obj.rotation.set(e.spinOffset.x, Math.sin(e.phase * 0.45) * 0.16 + e.spinOffset.y, e.spinOffset.z);
              const arm = e.obj.userData.armstrong;
              if (arm && arm.userData.wavePivot) {
                arm.userData.wavePivot.rotation.z = Math.sin(e.phase * 4.2 * boost) * 0.36;
                arm.position.y = e.obj.userData.baseY + (react > 0 ? Math.abs(Math.sin(e.phase * 4.5)) * 0.55 : Math.sin(e.phase * 1.4) * 0.04);
              }
            } else if (e.kind === 'sputnik') {
              const spAmp = Math.min(6.4, Math.max(2.0, getVisibleHalfWidth(e.baseZ) * 0.6));
              e.obj.position.x = Math.sin(e.phase * 0.55) * spAmp + e.driftOffset.x;
              e.obj.position.y = e.baseY + e.driftOffset.y;
              e.obj.position.z = e.baseZ + Math.cos(e.phase * 0.7) * 1.8 + e.driftOffset.z;
              e.obj.rotation.x = e.spinOffset.x;
              e.obj.rotation.y += 0.012 * boost + e.spinVel.y;
              e.obj.rotation.z = Math.sin(e.phase) * 0.18 + e.spinOffset.z;
              const ring = e.obj.userData.pulseRing;
              if (ring) {
                ring.lookAt(camera.position);
                if (react > 0) {
                  const p = (e.phase * 2.5) % 1;
                  ring.scale.setScalar(1 + p * 3.5);
                  ring.material.opacity = (1 - p) * 0.65;
                } else {
                  ring.material.opacity = 0;
                }
              }
            } else if (e.kind === 'cosmonaut') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              e.obj.rotation.set(e.spinOffset.x, Math.sin(e.phase * 0.4) * 0.22 + e.spinOffset.y, e.spinOffset.z);
              const c = e.obj.userData.cosmo;
              if (c) {
                c.position.y = 0.1 + Math.sin(e.phase * 1.5) * 0.22;
                c.rotation.z = -0.18 + Math.sin(e.phase * 1.1) * 0.16 + (react > 0 ? react * 1.2 : 0);
                if (c.userData.wavePivot) c.userData.wavePivot.rotation.z = Math.sin(e.phase * 3.8 * boost) * 0.38;
              }
            } else if (e.kind === 'laika') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + Math.sin(e.phase * 1.2) * 0.45 + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              e.obj.rotation.set(e.spinOffset.x, Math.sin(e.phase * 0.6) * 0.35 + e.spinOffset.y, Math.cos(e.phase * 0.8) * 0.12 + e.spinOffset.z);
            } else if (e.kind === 'botanical') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + Math.sin(e.phase * 1.1) * 0.4 + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              e.obj.rotation.set(e.spinOffset.x, Math.sin(e.phase * 0.5) * 0.3 + e.spinOffset.y, e.spinOffset.z);
              const c = e.obj.userData.cosmo;
              if (c && c.userData.wavePivot) c.userData.wavePivot.rotation.z = Math.sin(e.phase * 3.2 * boost) * 0.32;
              if (e.obj.userData.lotus) e.obj.userData.lotus.rotation.y += 0.018 * boost;
            } else if (e.kind === 'microsat') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              e.obj.rotation.y += 0.009 * boost + e.spinVel.y;
              e.obj.rotation.x = Math.sin(e.phase * 0.7) * 0.2 + e.spinOffset.x;
              e.obj.rotation.z = e.spinOffset.z;
              if (e.obj.userData.flashDot) {
                e.obj.userData.flashDot.material.opacity = (Math.sin(e.phase * 5 * boost) > 0.65) ? 1.0 : 0.18;
              }
            } else if (e.kind === 'jwst') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              e.obj.rotation.set(0.22 + Math.cos(e.phase * 0.45) * 0.08 + e.spinOffset.x, Math.sin(e.phase * 0.35) * 0.35 + e.spinOffset.y, e.spinOffset.z);
              if (e.obj.userData.shieldLayers) {
                e.obj.userData.shieldLayers.forEach((sh, idx) => {
                  sh.position.y = -0.65 - idx * (react > 0 ? 0.21 : 0.13);
                });
              }
            } else if (e.kind === 'voyager') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              e.obj.rotation.x = e.spinOffset.x;
              e.obj.rotation.y += 0.008 * boost + e.spinVel.y;
              e.obj.rotation.z = 0.25 + Math.sin(e.phase * 0.5) * 0.1 + e.spinOffset.z;
              if (e.obj.userData.record) e.obj.userData.record.rotation.y += 0.03 * boost;
            } else if (e.kind === 'paledot') {
              e.obj.position.set(e.responsiveX + e.driftOffset.x, e.baseY + e.driftOffset.y, e.baseZ + e.driftOffset.z);
              if (e.obj.userData.halo) {
                e.obj.userData.halo.lookAt(camera.position);
                const pulse = 1 + Math.sin(e.phase * 2.2) * 0.18 + (react > 0 ? 0.5 : 0);
                e.obj.userData.halo.scale.setScalar(pulse);
              }
            }
          });
        }

        function updateEnvironmentFromScroll(ratio) {
          worldGroup.position.y = ratio * WORLD_DEPTH;
          const km = Math.round(ratio * 384400);
          depthBadge.textContent = `${km.toLocaleString()} km`; { const dm = document.getElementById('depth-badge-mobile'); if (dm) dm.textContent = depthBadge.textContent; }
          SoundEngine.updateDepth(ratio, false);

          if (ratio < 0.12) {
            storyCaptionText.textContent = tracksVisible
              ? tr('captionTracksOpen')
              : tr('captionIntro');
          } else if (ratio < 0.5) {
            storyCaptionText.textContent = tr('captionSpiral');
          } else if (ratio < 0.85) {
            storyCaptionText.textContent = tr('captionDeeper');
          } else {
            storyCaptionText.textContent = tr('captionEdge');
          }

          if (ratio < 0.45) {
            const p = ratio / 0.45;
            tmpColor.copy(topSpaceColor).lerp(nebulaColor, p);
            scene.fog.density = 0.016 + p * 0.008;
            blackoutEl.style.opacity = '0';
          } else if (ratio < 0.82) {
            const p = (ratio - 0.45) / 0.37;
            tmpColor.copy(nebulaColor).lerp(deepSpaceColor, p);
            scene.fog.density = 0.024 + p * 0.02;
            blackoutEl.style.opacity = (p * 0.35).toFixed(2);
          } else {
            const p = (ratio - 0.82) / 0.18;
            tmpColor.copy(deepSpaceColor).lerp(voidColor, p);
            scene.fog.density = 0.044 + p * 0.045;
            blackoutEl.style.opacity = Math.min(1, 0.35 + p * 0.65).toFixed(2);
          }
          scene.background.copy(tmpColor);
          scene.fog.color.copy(tmpColor);

          if (sumiLandscapeEnabled) {
            sumiBackdropMesh.position.copy(camera.position);
            sumiSharedUniforms.u_Time.value = t * 0.65;
            sumiSharedUniforms.u_FogColor.value.copy(tmpColor);
            sumiSharedUniforms.u_ScrollRatio.value = ratio;
            kintsugiDustMat.opacity = 0.48 + ratio * 0.42;
          }
        }

        function animate() {
          requestAnimationFrame(animate);
          if (is2DMode) {
            syncViewportSize();
            t += 0.008;
            const max2D = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const r2D = Math.min(1, Math.max(0, (window.scrollY || 0) / max2D));
            worldGroup.position.y = r2D * 88;
            scene.background.copy(topSpaceColor);
            scene.fog.color.copy(topSpaceColor);
            sumiSharedUniforms.u_Time.value = t * 0.55;
            sumiSharedUniforms.u_FogColor.value.copy(topSpaceColor);
            sumiSharedUniforms.u_ScrollRatio.value = r2D * 0.14;
            kintsugiDustMat.opacity = 0.52;
            camera.position.set(0, 0.3, baseCamZ);
            camera.lookAt(0, 0, 0);
            renderer.render(scene, camera);
            return;
          }

          // Keep Google Sites iframe size synced even if mounted at 0x0
          syncViewportSize();

          curX += (targetX - curX) * 0.035;
          curY += (targetY - curY) * 0.035;
          if (autoTourActive && !eclipseActive) {
            // Feather scroll speed smoothly: unhurried cruise between objects, soft drift while orbiting
            const orbitProgress = tourEggIdx >= 0 ? Math.min(1, tourOrbitAccum / (Math.PI * 2)) : 0;
            const cruiseRate = tourEggIdx < 0
              ? 0.00028
              : 0.00004 + Math.pow(Math.abs(orbitProgress - 0.5) * 2, 2.2) * 0.00014;
            const nextR = Math.min(1, scrollRatio + cruiseRate);
            applyScrollRatio(nextR, false);
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            if (maxScroll > 10) {
              try { window.scrollTo(0, Math.floor(nextR * maxScroll)); } catch (err) {}
            }

            if (tourEggIdx < 0) {
              for (let i = 0; i < spaceEggs.length; i++) {
                if (tourVisitedEggs.has(i)) continue;
                spaceEggs[i].obj.getWorldPosition(tmpWorldPos);
                if (Math.abs(tmpWorldPos.y) < 2.2) {
                  tourEggIdx = i;
                  tourVisitedEggs.add(i);
                  tourOrbitAccum = 0;
                  tourOrbitAngle = 0;

                  // Build a natural 3D tilted orbital plane from the Bakunawa's exact current position & flow!
                  tourU.copy(headCurrent).sub(tmpWorldPos);
                  tourStartRadius = Math.max(spaceEggs[i].radius + 1.3, Math.min(5.2, tourU.length()));
                  tourTargetRadius = spaceEggs[i].radius + 1.45;
                  if (tourU.lengthSq() < 0.01) tourU.set(1, 0.3, 0.2);
                  tourU.normalize();

                  // Project incoming flow onto the plane perpendicular to tourU, with a graceful diagonal tilt
                  tourInVel.copy(headCurrent).sub(headPrev);
                  if (tourInVel.lengthSq() < 0.0001) tourInVel.set(0.4, -0.7, 0.5);
                  tourInVel.normalize();
                  // Add organic per-egg diagonal pitch so each orbit sweeps at a unique angle (over-under, diagonal, tilted)
                  const tiltAngle = ((i % 2 === 0 ? 1 : -1) * (0.45 + (i % 3) * 0.22));
                  tourV.copy(tourInVel)
                    .add(new THREE.Vector3(Math.cos(tiltAngle) * 0.35, Math.sin(tiltAngle) * 0.65, 0.45))
                    .addScaledVector(tourU, -tourU.dot(tourInVel));
                  // Re-orthogonalize cleanly
                  tourV.addScaledVector(tourU, -tourU.dot(tourV));
                  if (tourV.lengthSq() < 0.01) tourV.set(-tourU.y, tourU.x, 0.3);
                  tourV.normalize();
                  tourN.crossVectors(tourU, tourV).normalize();
                  tourEccentricity = 0.88 + (i % 3) * 0.14;

                  spaceEggs[i].reactTimer = 3.2;
                  if (spaceEggs[i].kind === 'sputnik') SoundEngine.playSputnikBeep();
                  else if (spaceEggs[i].kind === 'voyager' || spaceEggs[i].kind === 'paledot') SoundEngine.playGoldenChord();
                  else SoundEngine.playPing();
                  break;
                }
              }
            }
          }

          const scrollDiff = scrollRatio - smoothScroll;
          const maxStep = 0.0014;
          const step = Math.max(-maxStep, Math.min(maxStep, scrollDiff * 0.028));
          smoothScroll += step;
          if (!eclipseActive && scrollRatio >= 0.985 && smoothScroll >= 0.96) {
            triggerEclipseAscent();
          }
          animateCosmos();

          if (eclipseActive) {
            const nowMs = performance.now();
            const dt = Math.min(0.05, Math.max(0.001, (nowMs - eclipseLastMs) / 1000));
            eclipseLastMs = nowMs;
            eclipseTime += dt;
            const et = eclipseTime;
            t += dt * 0.75;

            const headWant = ecHeadWant;
            let jaw = 0.1;
            let camShake = 0;
            let fovWant = 52;
            let bodyMode = 'swim';
            let coilTheta = 0, coilR = 3, swimPhase = et * 7.5;

            if (et < EC_A) {
              if (ecPhase !== 'ascent') {
                ecPhase = 'ascent'; ecHeadMark.copy(headGroup.position);
                moonGroup.scale.setScalar(1); moonMesh.material.emissiveIntensity = 0.22;
              }
              const a = et / EC_A;
              const e = ecSmooth(a);
              const r = eclipseStartRatio * (1 - e);
              const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
              if (maxScroll > 10) {
                try { window.scrollTo(0, Math.floor(r * maxScroll)); } catch (err) {}
              }
              if (depthSlider) depthSlider.value = String(Math.round(r * 2000));
              updateEnvironmentFromScroll(r);
              SoundEngine.updateDepth(0, true);
              storyCaptionText.textContent = tr('captionSurging');

              ecTmp.set(Math.sin(et * 3.1) * 0.9 * (1 - e * 0.5), -2.6 + e * 2.2, 1.2);
              headWant.lerpVectors(ecHeadMark, ecTmp, ecSmooth(et / 0.9));
              ecAim.set(headWant.x + Math.cos(et * 3.1) * 0.5, headWant.y + 3, headWant.z - 0.2);
              jaw = 0.75 + Math.sin(et * 14) * 0.12;
              fovWant = 52 + 9 * Math.sin(Math.PI * Math.min(1, a));

              const side = ecSmooth((a - 0.45) / 0.55) * 6.0;
              ecCamWant.set(headWant.x * 0.5 + side, headWant.y - 5.2 - e * 0.8, Math.max(11.5, ecFit(3.4)));
              ecLookWant.set(headWant.x * 0.4, headWant.y + 3.2 + e * 1.8, 0);
              camShake = 0.05 * (1 - e);
              swimPhase = et * 7.5;

            } else if (et < EC_B) {
              if (ecPhase !== 'circle') {
                ecPhase = 'circle'; ecHeadMark.copy(headGroup.position);
                try { window.scrollTo(0, 0); } catch (err) {}
                if (depthSlider) depthSlider.value = '0';
                worldGroup.position.y = 0; depthBadge.textContent = '0 km';
                updateEnvironmentFromScroll(0);
              }
              const b = et - EC_A;
              const u = Math.min(1, b / (EC_B - EC_A));
              storyCaptionText.textContent = tr('captionCircling');
              const theta = Math.PI * 6.5 * Math.pow(u, 1.35);
              const R = 4.3 * (1 - 0.62 * ecSmooth(u));
              ecLastTheta = theta; ecLastR = R;
              ecTmp.set(Math.cos(theta) * R, 0.4 + Math.sin(theta * 1.2) * R * 0.45, Math.sin(theta) * R);
              headWant.lerpVectors(ecHeadMark, ecTmp, ecSmooth(b / 1.0));
              ecAim.set(Math.cos(theta + 0.22) * R, 0.4 + Math.sin((theta + 0.22) * 1.2) * R * 0.45, Math.sin(theta + 0.22) * R);
              jaw = 0.65 + u * 0.45;
              moonGroup.scale.setScalar(1 + Math.sin(b * 9) * 0.05 * u);
              bodyMode = 'coil'; coilTheta = theta; coilR = R;

              const az = theta * 0.28;
              const Rc = Math.max(12 - u * 1.5, ecFit(4.9));
              ecCamWant.set(Math.sin(az) * Rc, 1.6 + Math.sin(theta * 0.22) * 1.1, Math.cos(az) * Rc);
              ecLookWant.copy(ecMoon).lerp(headWant, 0.3);

            } else if (et < EC_C) {
              if (ecPhase !== 'bite') { ecPhase = 'bite'; ecHeadMark.copy(headGroup.position); storyCaptionText.textContent = tr('captionEclipse'); }
              const c = (et - EC_B) / (EC_C - EC_B);
              const theta = ecLastTheta + (et - EC_B) * 3.2;
              const R = 1.65 + (ecLastR - 1.65) * (1 - ecSmooth(c));
              ecTmp.copy(ecHeadMark).sub(ecMoon).normalize().multiplyScalar(0.75).add(ecMoon);
              headWant.lerpVectors(ecHeadMark, ecTmp, c * c);
              ecAim.copy(ecMoon);
              jaw = 1.1 * (1 - ecSmooth((c - 0.8) / 0.12)) + 0.03;
              moonGroup.scale.setScalar(1 + 0.2 * c * c + Math.sin(et * 40) * 0.03 * c);
              moonMesh.material.emissiveIntensity = 0.22 + c * 1.2;
              moonHalo.rotation.z += dt * 6;
              bodyMode = 'coil'; coilTheta = theta; coilR = R;

              const az = ecLastTheta * 0.28 + c * 0.3;
              const Rc = Math.max(11 - c * 1.2, ecFit(4.2));
              ecCamWant.set(Math.sin(az) * Rc, 1.3, Math.cos(az) * Rc);
              ecLookWant.copy(ecMoon);
              camShake = 0.12 * c;

            } else if (et < EC_E) {
              if (ecPhase !== 'blast') {
                ecPhase = 'blast'; ecHeadMark.copy(headGroup.position);
                moonDevoured = true;
                SoundEngine.playEclipseBoom();
                const bArr = burstGeo.attributes.position.array;
                for (let i = 0; i < BURST_COUNT; i++) {
                  bArr[i * 3] = ecMoon.x; bArr[i * 3 + 1] = ecMoon.y; bArr[i * 3 + 2] = ecMoon.z;
                }
                burstGeo.attributes.position.needsUpdate = true;
                burstMat.opacity = 1;
                shockRing.position.copy(ecMoon);
                shockRing.lookAt(camera.position);
                storyCaptionText.textContent = tr('captionEclipse');
              }
              const ts = et - EC_C;
              const d = ts / (EC_D - EC_C);
              moonGroup.scale.setScalar(Math.max(0.001, 1 - ecSmooth(ts / 0.22)));
              moonHalo.scale.setScalar(1 + ts * 7);
              moonHalo.material.opacity = Math.max(0, 0.3 * (1 - ts / 1.5));

              const decay = Math.exp(-0.55 * ts) * 60 * dt;
              const bArr = burstGeo.attributes.position.array;
              for (let i = 0; i < BURST_COUNT; i++) {
                bArr[i * 3] += burstVel[i].x * decay; bArr[i * 3 + 1] += burstVel[i].y * decay; bArr[i * 3 + 2] += burstVel[i].z * decay;
              }
              burstGeo.attributes.position.needsUpdate = true;
              burstMat.opacity = Math.max(0, 1 - Math.max(0, d - 0.15) * 1.05);
              shockRing.visible = shockRingMat.opacity > 0.01;
            shockRing.scale.setScalar(0.5 + (1 - Math.exp(-ts * 1.8)) * 20);
              shockRingMat.opacity = Math.max(0, 1 - ts / 2.4);
              flashEl.style.opacity = (0.4 * Math.exp(-ts * 10)).toFixed(2);

              ecTmp.set(0.7, 3.2, 2.0);
              headWant.lerpVectors(ecHeadMark, ecTmp, ecSmooth(ts / 1.4));
              ecAim.set(headWant.x + 0.2, headWant.y + 3, headWant.z - 0.5);
              jaw = 0.95 * (1 - ecSmooth(ts / 2.2)) + 0.05;
              swimPhase = et * 6;

              const Rc = Math.max(10.5 + ts * 0.9, ecFit(5.6));
              ecCamWant.set(Math.sin(ts * 0.25) * 1.2, 1.8 + ts * 0.25, Rc);
              ecLookWant.copy(ecMoon).lerp(headWant, 0.45);
              camShake = 0.45 * Math.exp(-ts * 4);

              if (et > EC_D) {
                const f = ecSmooth((et - EC_D) / (EC_E - EC_D));
                blackoutEl.style.opacity = f.toFixed(2);
              }

            } else {
              eclipseActive = false;
              moonDevoured = false;
              ecPhase = '';
              blackoutEl.style.opacity = '0';
              flashEl.style.opacity = '0';
              burstMat.opacity = 0; shockRingMat.opacity = 0;
            shockRing.visible = false;
              moonGroup.scale.setScalar(1);
              moonMesh.material.emissiveIntensity = 0.22;
              moonHalo.scale.setScalar(1); moonHalo.material.opacity = 0.3; moonHalo.rotation.z = 0;
              worldGroup.position.y = 0;
              scrollRatio = 0;
              smoothScroll = 0;
              prevSmoothScroll = 0;
              if (depthSlider) depthSlider.value = '0';
              eggOrbitIdx = -1;
              planetWrapIdx = -1;
              clickRush.active = false;
              isDragging = false;
              planetWrapIdx = -1;
              ufos.forEach((u) => { u.destroyed = false; u.mesh.visible = true; u.driftOffset.set(0, 0, 0); u.driftVel.set(0, 0, 0); u.spinOffset.set(0, 0, 0); u.spinVel.set(0, 0, 0); });
              planets.forEach((p) => { p.destroyed = false; p.obj.visible = true; p.obj.scale.setScalar(1); });
              spaceEggs.forEach((e) => { e.reactTimer = 0; e.driftOffset.set(0, 0, 0); e.driftVel.set(0, 0, 0); e.spinOffset.set(0, 0, 0); e.spinVel.set(0, 0, 0); });
              toggleEclipseDualForm();
              seedInitialSerpent();
              if (typeof resetEyeTrails === 'function') resetEyeTrails();
              camera.fov = 52; camera.updateProjectionMatrix();
              orbitYaw = ISO_YAW; orbitPitch = ISO_PITCH;
              orbitYawSmooth = ISO_YAW; orbitPitchSmooth = ISO_PITCH;
              camera.position.set(
                Math.sin(ISO_YAW) * Math.cos(ISO_PITCH) * baseCamZ,
                0.2 + Math.sin(ISO_PITCH) * baseCamZ,
                Math.cos(ISO_YAW) * Math.cos(ISO_PITCH) * baseCamZ
              );
              camera.lookAt(0, -0.15, 0);
              setBehavior('roaming');
              set2DMode(false);
              return;
            }

            if (ecPhase !== 'ascent') SoundEngine.updateDepth(0, true);
            headGroup.position.copy(headWant);
            ecDummy.position.copy(headWant);
            ecDummy.lookAt(ecAim);
            headGroup.quaternion.slerp(ecDummy.quaternion, Math.min(1, dt * 10));
            lowerJawGroup.rotation.x += (jaw - lowerJawGroup.rotation.x) * Math.min(1, dt * 12);

            const bodyK = Math.min(1, dt * (bodyMode === 'coil' ? 14 : 7));
            for (let i = 0; i < SEGMENTS; i++) {
              if (bodyMode === 'coil') {
                const ang = coilTheta - (i + 1) * 0.095;
                const rr = coilR + Math.min(2.8, i * 0.015);
                ecTarget.set(Math.cos(ang) * rr, 0.4 + Math.sin(ang * 1.2) * (rr * 0.45), Math.sin(ang) * rr);
              } else {
                const ramp = Math.min(1, (i + 1) / 22);
                const amp = ramp * (1.1 + Math.min(3.2, i * 0.02));
                ecTarget.set(
                  headWant.x + Math.sin(swimPhase - i * 0.2) * amp,
                  headWant.y - (i + 1) * 0.22,
                  headWant.z + Math.cos(swimPhase - i * 0.2) * 1.3 * ramp
                );
              }
              if (i < 8) ecTarget.lerpVectors(headWant, ecTarget, (i + 1) / 9);
              segPositions[i].lerp(ecTarget, bodyK);
            }
            syncInstancedSegments(headGroup.position);
            updateInkMoon();

            camera.position.lerp(ecCamWant, 1 - Math.exp(-dt * 3.2));
            ecCamLook.lerp(ecLookWant, 1 - Math.exp(-dt * 5));
            camera.lookAt(
              ecCamLook.x + (Math.random() - 0.5) * camShake,
              ecCamLook.y + (Math.random() - 0.5) * camShake,
              ecCamLook.z
            );
            camera.fov += (fovWant - camera.fov) * Math.min(1, dt * 6);
            camera.updateProjectionMatrix();

            renderer.render(scene, camera);
            return;
          }

          updateEnvironmentFromScroll(smoothScroll);

          const scrollDelta = smoothScroll - prevSmoothScroll;
          prevSmoothScroll = smoothScroll;
          const isDescending = smoothScroll > 0.015;
          const scrollSpeedAbs = Math.abs(scrollDelta);
          if (scrollInputTimer > 0) scrollInputTimer = Math.max(0, scrollInputTimer - 0.016);
          const isActivelyScrolling = scrollInputTimer > 0 || scrollSpeedAbs > 0.00022;

          if (isActivelyScrolling) {
            if (behavior !== 'roaming') setBehavior('roaming');
            behaviorTimer = 0;
            if (munchStage === 1) {
              munchStage = 0;
              targetMoteIdx = -1;
            }
          } else {
            behaviorTimer += 0.016;
            if (behavior === 'roaming' && behaviorTimer > 11.0) setBehavior('hissing');
            else if (behavior === 'hissing' && behaviorTimer > 2.8) setBehavior('roaring');
            else if (behavior === 'roaring' && behaviorTimer > 2.2) setBehavior('roaming');
            else if (behavior === 'lunging' && behaviorTimer > 2.2) setBehavior('biting');
            else if (behavior === 'biting' && behaviorTimer > 2.0) setBehavior('roaming');

            if (behavior === 'biting') {
              biteSoundTimer += 0.016;
              if (biteSoundTimer > 0.42) {
                biteSoundTimer = 0;
                SoundEngine.playBite();
              }
            }
          }

          const speedMult = autoTourActive ? 0.68 : (isActivelyScrolling ? 0.95 : (behavior === 'lunging' ? 1.85 : (behavior === 'hissing' || behavior === 'roaring') ? 0.55 : 0.9));
          t += 0.00155 * speedMult;

          const wideCoilTarget = getWideCoilPoint(t * 9.5);
          const desiredHead = wideCoilTarget.clone();

          if (isActivelyScrolling && isDescending) {
            descentRand.timer += 0.016 + scrollSpeedAbs * 42.0;
            if (descentRand.timer >= descentRand.duration) {
              rollDescentRandomness();
            }
            descentRand.angle += (descentRand.angSpeed * speedMult + scrollSpeedAbs * 36.0) * descentRand.dir;
            const descBlend = Math.min(1, (smoothScroll - 0.015) / 0.06);

            const descX = descentRand.mode === 'loop'
              ? descentRand.anchorX + Math.cos(descentRand.angle) * descentRand.radius
              : descentRand.anchorX + Math.sin(descentRand.angle * 0.6) * descentRand.radius;
            const descY = descentRand.mode === 'loop'
              ? -2.8 + Math.sin(descentRand.angle) * (descentRand.radius * descentRand.tiltY)
              : -3.6 + Math.cos(descentRand.angle * 0.5) * 0.9;
            const descZ = descentRand.anchorZ + Math.sin(descentRand.angle) * (descentRand.radius * 0.65);

            desiredHead.lerp(new THREE.Vector3(descX, descY, descZ), descBlend * 0.92);
          }

          let activeSpacing = SEG_SPACING;
          if (autoTourActive && tourEggIdx >= 0 && spaceEggs[tourEggIdx]) {
            const eg = spaceEggs[tourEggIdx];
            eg.obj.getWorldPosition(tmpWorldPos);
            const progress = Math.min(1, tourOrbitAccum / (Math.PI * 2));
            // Lazy, unhurried pace: slightly slower mid-orbit to savor the view, gentle ease in/out
            const angStep = 0.022 + Math.sin(progress * Math.PI) * 0.008;
            tourOrbitAngle += angStep;
            tourOrbitAccum += angStep;

            // Smoothly blend radius from natural entry distance into a graceful tilted elliptical halo
            const easeIn = Math.min(1, progress / 0.25);
            const rBase = tourStartRadius * (1 - easeIn) + tourTargetRadius * easeIn;
            const rU = rBase;
            const rV = rBase * tourEccentricity;
            const waveN = Math.sin(tourOrbitAngle * 2.0) * 0.42;

            const ca = Math.cos(tourOrbitAngle);
            const sa = Math.sin(tourOrbitAngle);
            desiredHead.copy(tmpWorldPos)
              .addScaledVector(tourU, ca * rU)
              .addScaledVector(tourV, sa * rV)
              .addScaledVector(tourN, waveN);

            if (tourOrbitAccum >= Math.PI * 2) {
              tourEggIdx = -1;
              tourOrbitAccum = 0;
            }
          }

          if (eggOrbitIdx >= 0 && spaceEggs[eggOrbitIdx]) {
            const eg = spaceEggs[eggOrbitIdx];
            eg.obj.getWorldPosition(tmpWorldPos);
            if (tmpWorldPos.y > 16 || tmpWorldPos.y < -18 || eggOrbitTimer > 4.2) {
              eggOrbitIdx = -1;
              eggOrbitTimer = 0;
            } else {
              eggOrbitTimer += 0.016;
              eggOrbitAngle += 0.085;
              const wr = eg.radius + 0.95;
              desiredHead.set(
                tmpWorldPos.x + Math.cos(eggOrbitAngle) * wr,
                tmpWorldPos.y + Math.sin(eggOrbitAngle * 0.7) * 0.85,
                tmpWorldPos.z + Math.sin(eggOrbitAngle) * wr
              );
            }
          }

          if (planetWrapIdx >= 0 && planets[planetWrapIdx]) {
            const pl = planets[planetWrapIdx];
            if (pl.destroyed) {
              planetWrapIdx = -1;
            } else {
              pl.obj.getWorldPosition(tmpWorldPos);
              if (tmpWorldPos.y > 15.5 || tmpWorldPos.y < -17.5) {
                pl.obj.scale.setScalar(1);
                planetWrapIdx = -1;
              } else {
                planetWrapTimer += 0.016;
                const orbitAngularSpd = planetConstricting ? 0.14 : 0.115;
                planetWrapAngle += orbitAngularSpd + scrollSpeedAbs * 14.0;

                const tailPos = segPositions[SEGMENTS - 12];
                const tailDist = tailPos.distanceTo(tmpWorldPos);
                if (!planetConstricting && (tailDist < pl.surfaceRadius + 2.4 || planetWrapTimer > 7.5)) {
                  planetConstricting = true;
                  planetConstrictTimer = 0;
                  if (!planetRoarPlayed) {
                    planetRoarPlayed = true;
                    SoundEngine.playRoar();
                  }
                }

                let constrictP = 0;
                if (planetConstricting) {
                  planetConstrictTimer += 0.016;
                  constrictP = Math.min(1, planetConstrictTimer / 1.45);
                  activeSpacing = SEG_SPACING * (1 - constrictP * 0.12);
                  const tremor = 1 - constrictP * 0.2 + Math.sin(planetConstrictTimer * 56) * 0.055;
                  pl.obj.scale.setScalar(Math.max(0.58, tremor));
                }

                const wr = (pl.surfaceRadius * pl.obj.scale.x) + (planetConstricting ? 0.42 : 0.62);
                const latWave = Math.sin(planetWrapAngle * 0.42) * 0.78;
                const cosLat = Math.cos(latWave);
                desiredHead.set(
                  tmpWorldPos.x + Math.cos(planetWrapAngle) * cosLat * wr,
                  tmpWorldPos.y + Math.sin(latWave) * wr,
                  tmpWorldPos.z + Math.sin(planetWrapAngle) * cosLat * wr
                );

                if (planetConstricting && planetConstrictTimer >= 1.45) {
                  pl.destroyed = true;
                  pl.obj.visible = false;
                  pl.obj.scale.setScalar(1);
                  crushPlanet(tmpWorldPos, pl);

                  for (let i = 0; i < SEGMENTS; i++) {
                    colOffset.copy(segPositions[i]).sub(tmpWorldPos);
                    const d = colOffset.length();
                    if (d > 0.01 && d < 8.0) {
                      segPositions[i].addScaledVector(colOffset.normalize(), 1.35 * (1 - d / 8.0));
                    }
                  }
                  planetWrapIdx = -1;
                  planetWrapTimer = 0;
                  planetConstrictTimer = 0;
                  planetConstricting = false;
                  planetRoarPlayed = false;
                  setBehavior('roaming');
                }
              }
            }
          }

          if (isDragging && dragMode === 'head' && dragMoved) {
            desiredHead.copy(dragWorldTarget);
          }

          if (!isActivelyScrolling) munchCooldown -= 0.016;
          if (!isActivelyScrolling && munchStage === 0 && munchCooldown <= 0 && (behavior === 'roaming' || behavior === 'biting')) {
            let bestIdx = -1;
            let bestDist = 7.5;
            for (let i = 0; i < MOTE_COUNT; i++) {
              const d = moteData[i].pos.distanceTo(headCurrent);
              if (d < bestDist) { bestDist = d; bestIdx = i; }
            }
            if (bestIdx >= 0) {
              targetMoteIdx = bestIdx;
              munchStage = 1;
              munchTimer = 0;
            } else {
              munchCooldown = 2.0;
            }
          }

          for (let i = 0; i < MOTE_COUNT; i++) {
            const m = moteData[i];
            m.phase += 0.025;
            m.pos.x += m.vel.x + Math.sin(m.phase) * 0.003;
            m.pos.y += m.vel.y + (0.005 + smoothScroll * 0.02 + scrollDelta * 180);
            m.pos.z += m.vel.z;
            if (m.pos.y > 9.5) m.pos.y = -9.5;
            if (m.pos.y < -9.5) m.pos.y = 9.5;
            if (Math.abs(m.pos.x) > 10) m.vel.x *= -1;
            dummyObj.position.copy(m.pos);
            dummyObj.rotation.set(m.phase, m.phase * 0.7, 0);
            const pulse = m.scale * (0.88 + Math.sin(m.phase * 2) * 0.18);
            dummyObj.scale.setScalar(i === targetMoteIdx && munchStage === 1 ? pulse * 1.4 : pulse);
            dummyObj.updateMatrix();
            moteInstanced.setMatrixAt(i, dummyObj.matrix);
          }
          moteInstanced.instanceMatrix.needsUpdate = true;

          if (miniBurstLife > 0) {
            miniBurstLife = Math.max(0, miniBurstLife - 0.022);
            miniBurstMat.opacity = miniBurstLife;
            const mbArr = miniBurstGeo.attributes.position.array;
            for (let i = 0; i < MINI_BURST_COUNT; i++) {
              mbArr[i * 3] += miniBurstVel[i].x;
              mbArr[i * 3 + 1] += miniBurstVel[i].y;
              mbArr[i * 3 + 2] += miniBurstVel[i].z;
            }
            miniBurstGeo.attributes.position.needsUpdate = true;
            miniRingMat.opacity = miniBurstLife * 0.85;
            miniRing.scale.setScalar(0.4 + (1 - miniBurstLife) * 6.5);
            miniRing.lookAt(camera.position);
          } else {
            miniBurstMat.opacity = 0;
            miniRingMat.opacity = 0;
            miniRing.visible = false;
          }

          for (let i = ufoDebrisPieces.length - 1; i >= 0; i--) {
            const dp = ufoDebrisPieces[i];
            dp.life -= 0.011;
            if (dp.life <= 0) {
              ufoDebrisGroup.remove(dp.mesh);
              dp.mesh.material.dispose();
              ufoDebrisPieces.splice(i, 1);
            } else {
              dp.mesh.position.add(dp.vel);
              dp.vel.multiplyScalar(0.992);
              dp.mesh.rotation.x += dp.rotVel.x;
              dp.mesh.rotation.y += dp.rotVel.y;
              dp.mesh.rotation.z += dp.rotVel.z;
              dp.mesh.material.opacity = dp.life;
            }
          }

          if (clickRush.active) {
            clickRush.timer += 0.016;
            if (clickRush.mode === 'ufo' && clickRush.ufoIdx >= 0 && !ufos[clickRush.ufoIdx].destroyed) {
              ufos[clickRush.ufoIdx].mesh.getWorldPosition(clickRush.target);
            } else if (clickRush.moteIdx >= 0) {
              clickRush.target.copy(moteData[clickRush.moteIdx].pos);
            }
            desiredHead.copy(clickRush.target);
            const distToClick = headCurrent.distanceTo(clickRush.target);
            const hitThreshold = clickRush.mode === 'ufo' ? 1.85 : 0.88;
            if (distToClick < hitThreshold || clickRush.timer > 2.0) {
              if (clickRush.mode === 'ufo' && clickRush.ufoIdx >= 0 && !ufos[clickRush.ufoIdx].destroyed) {
                const targetUfo = ufos[clickRush.ufoIdx];
                targetUfo.mesh.getWorldPosition(tmpWorldPos);
                targetUfo.destroyed = true;
                targetUfo.mesh.visible = false;
                shatterUFO(tmpWorldPos);
                munchStage = 2;
                munchTimer = 0;
                biteSoundTimer = 0;
              } else {
                let eatenIdx = clickRush.moteIdx;
                if (eatenIdx < 0) {
                  for (let i = 0; i < MOTE_COUNT; i++) {
                    if (moteData[i].pos.distanceTo(clickRush.target) < 1.55) {
                      eatenIdx = i;
                      break;
                    }
                  }
                }
                SoundEngine.playBite();
                if (eatenIdx >= 0) {
                  triggerMiniParticleExplosion(moteData[eatenIdx].pos);
                  respawnMote(moteData[eatenIdx]);
                  munchStage = 2;
                  munchTimer = 0;
                  biteSoundTimer = 0;
                }
              }
              clickRush.active = false;
              clickRush.moteIdx = -1;
              clickRush.ufoIdx = -1;
              targetMoteIdx = -1;
            }
          } else if (munchStage === 1 && targetMoteIdx >= 0) {
            munchTimer += 0.016;
            const mPos = moteData[targetMoteIdx].pos;
            desiredHead.copy(mPos);
            if (headCurrent.distanceTo(mPos) < 0.78 || munchTimer > 2.4) {
              munchStage = 2;
              munchTimer = 0;
              biteSoundTimer = 0;
              SoundEngine.playBite();
              triggerMiniParticleExplosion(moteData[targetMoteIdx].pos);
              respawnMote(moteData[targetMoteIdx]);
              targetMoteIdx = -1;
            }
          } else if (munchStage === 2) {
            munchTimer += 0.016;
            biteSoundTimer += 0.016;
            if (biteSoundTimer > 0.26 && munchTimer < 0.95) {
              biteSoundTimer = 0;
              SoundEngine.playBite();
            }
            if (munchTimer > 1.05) {
              munchStage = 0;
              munchCooldown = 5.5 + Math.random() * 4.5;
            }
          }

          headPrev.copy(headCurrent);
          const steerLerp = clickRush.active ? 0.15 : (isDragging && dragMoved) ? 0.11 : (planetWrapIdx >= 0 || eggOrbitIdx >= 0) ? 0.2 : tourEggIdx >= 0 ? 0.055 : (munchStage === 1 ? 0.075 : (0.045 + Math.min(0.08, scrollSpeedAbs * 14.0)));
          headCurrent.lerp(desiredHead, steerLerp);

          const headPos = headCurrent.clone();
          if (behavior === 'hissing') {
            headPos.x += Math.sin(t * 210) * 0.04;
            headPos.y += Math.cos(t * 195) * 0.04;
          } else if (behavior === 'roaring') {
            headPos.x += Math.sin(t * 145) * 0.065;
            headPos.y += 0.22 + Math.cos(t * 135) * 0.065;
          }

          const velDir = headCurrent.clone().sub(headPrev);
          const pureDescent = isActivelyScrolling && isDescending && !clickRush.active && eggOrbitIdx < 0 && planetWrapIdx < 0 && tourEggIdx < 0 && !(isDragging && dragMoved);
          if (pureDescent) {
            const downDir = new THREE.Vector3(velDir.x * 1.4, -1.0, velDir.z * 1.4).normalize();
            headLookDir.lerp(downDir, 0.2).normalize();
          } else if (velDir.lengthSq() > 0.00001) {
            velDir.normalize();
            headLookDir.lerp(velDir, 0.14).normalize();
          }
          const lookTarget = headPos.clone().add(headLookDir);
          headGroup.position.copy(headPos);
          headGroup.lookAt(lookTarget);

          let jawAngle = 0.06 + Math.sin(t * 4.5) * 0.035;
          if (clickRush.active) {
            jawAngle = 0.78;
          } else if (munchStage === 1) {
            jawAngle = 0.65;
          } else if (munchStage === 2) {
            const chomp = Math.sin(munchTimer * 22);
            jawAngle = chomp > 0 ? chomp * 0.72 : 0.02;
          } else if (behavior === 'hissing') {
            jawAngle = 0.48 + Math.sin(t * 90) * 0.08;
          } else if (behavior === 'roaring') {
            jawAngle = 0.92 + Math.sin(t * 55) * 0.1;
          } else if (behavior === 'lunging') {
            jawAngle = 0.68;
          } else if (behavior === 'biting') {
            const snap = Math.sin(behaviorTimer * 7.5);
            jawAngle = snap > 0 ? snap * 0.88 : 0.02;
          }
          lowerJawGroup.rotation.x = jawAngle;

          updateDragonBreath(
            behavior === 'hissing' || behavior === 'roaring',
            behavior === 'roaring',
            headPos,
            headLookDir
          );

          const trailShiftY = scrollDelta * 260.0 + (isActivelyScrolling && isDescending ? 0.015 : 0);
          updateSerpentChain(headPos, trailShiftY, activeSpacing);
          applyZeroGCollisions(headPos);
          syncInstancedSegments(headPos);

          moonMesh.rotation.y += 0.0022;
          moonHalo.rotation.z += 0.006;
          moonHalo.lookAt(camera.position);
          updateInkMoon();

          const fArr = fieldGeo.attributes.position.array;
          const driftUp = 0.007 + smoothScroll * 0.036;
          for (let i = 0; i < FIELD_COUNT; i++) {
            fArr[i * 3 + 1] += driftUp;
            if (fArr[i * 3 + 1] > 22) fArr[i * 3 + 1] = -22;
          }
          fieldGeo.attributes.position.needsUpdate = true;

          orbitYawSmooth += (orbitYaw - orbitYawSmooth) * 0.11;
          orbitPitchSmooth += (orbitPitch - orbitPitchSmooth) * 0.11;
          const camRad = baseCamZ - smoothScroll * 1.1;
          const cosPitch = Math.cos(orbitPitchSmooth);
          const wantCamX = Math.sin(orbitYawSmooth) * cosPitch * camRad;
          const wantCamY = 0.2 + Math.sin(orbitPitchSmooth) * camRad;
          const wantCamZ = Math.cos(orbitYawSmooth) * cosPitch * camRad;
          camera.position.x += (wantCamX - camera.position.x) * 0.14;
          camera.position.y += (wantCamY - camera.position.y) * 0.14;
          camera.position.z += (wantCamZ - camera.position.z) * 0.14;
          camera.lookAt(0, -0.15, 0);

          cursorLight.position.x = curX * 8;
          cursorLight.position.y = curY * 6;

          renderer.render(scene, camera);

          if (tracksVisible) {
            const { w, h } = getViewportSize();
            const minY = 68;
            const maxY = h - 68;
            const padX = 76;

            trackPills.forEach(({ pill, segIndex }) => {
              projVec.copy(segPositions[segIndex]);
              projVec.project(camera);
              const sx = (projVec.x * 0.5 + 0.5) * w;
              const sy = (-projVec.y * 0.5 + 0.5) * h;
              const clampedX = Math.max(padX, Math.min(w - padX, sx));
              const clampedY = Math.max(minY, Math.min(maxY, sy));
              const depthOpacity = projVec.z < 1 ? Math.max(0.55, Math.min(1, 1.15 - (projVec.z - 0.6))) : 0;
              pill.style.opacity = depthOpacity.toFixed(2);
              pill.style.transform = `translate(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px) translate(-50%, -50%)`;
            });
          }
        }
        animate();
      }
  return { set2DMode, initBakunawaCosmos };
}
