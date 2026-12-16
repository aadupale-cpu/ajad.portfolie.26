import * as THREE from "three";

      function createPaperMat(colorHex, tex, emissiveHex = 0x000000, emissiveIntensity = 0.0, extra = {}) {
        return new THREE.MeshLambertMaterial(Object.assign({
          color: colorHex,
          map: tex || null,
          emissive: emissiveHex,
          emissiveIntensity: emissiveIntensity
        }, extra));
      }

      function addSoftEdges(mesh, edgeMat, threshold = 22) {
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), edgeMat));
        return mesh;
      }

      function createPaperAstronaut(tex, edgeMat, suitHex, accentHex) {
        const astro = new THREE.Group();
        const suitMat = createPaperMat(suitHex, tex, 0x1b1912, 0.08);
        const accentMat = createPaperMat(accentHex, tex, 0x1b1912, 0.1);
        const visorMat = createPaperMat(0x1b1912, tex, 0x4a3a78, 0.25);

        const torso = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.3), suitMat), edgeMat);
        const pack = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.18), accentMat), edgeMat);
        pack.position.set(0, 0.04, -0.22);

        const helmet = addSoftEdges(new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), suitMat), edgeMat);
        helmet.position.set(0, 0.46, 0.02);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.12), visorMat);
        visor.position.set(0, 0.46, 0.18);

        const leftLeg = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.18), suitMat), edgeMat);
        leftLeg.position.set(-0.13, -0.48, 0);
        const rightLeg = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.18), suitMat), edgeMat);
        rightLeg.position.set(0.13, -0.48, 0);

        const leftArm = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), suitMat), edgeMat);
        leftArm.position.set(-0.32, 0.02, 0.04);
        leftArm.rotation.z = 0.22;

        // Waving right arm pivot
        const wavePivot = new THREE.Group();
        wavePivot.position.set(0.28, 0.2, 0);
        const rightArm = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), suitMat), edgeMat);
        rightArm.position.set(0.06, 0.18, 0.04);
        rightArm.rotation.z = -0.35;
        wavePivot.add(rightArm);

        astro.add(torso, pack, helmet, visor, leftLeg, rightLeg, leftArm, wavePivot);
        astro.userData.wavePivot = wavePivot;
        return astro;
      }

      // 1. Apollo 11: Crater ridge, boxy Lunar Module, planted flag & waving Neil Armstrong
      function createApolloScene(tex, edgeMat) {
        const g = new THREE.Group();
        const craterMat = createPaperMat(0xd9ccaa, tex, 0x2b281d, 0.08);
        const rock = addSoftEdges(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.75, 0.75, 7), craterMat), edgeMat);
        rock.position.y = -1.05;
        g.add(rock);

        // Boxy Lunar Module
        const lem = new THREE.Group();
        lem.position.set(-0.95, -0.15, -0.35);
        const descent = addSoftEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.48, 8), createPaperMat(0xd9ccaa, tex, 0x3e3418, 0.12)), edgeMat);
        const ascent = addSoftEdges(new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), createPaperMat(0xfbf6e9, tex, 0x1b1912, 0.08)), edgeMat);
        ascent.position.y = 0.52;
        lem.add(descent, ascent);
        [0, 1, 2, 3].forEach((k) => {
          const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 4), createPaperMat(0x2b281d, tex));
          strut.position.set(Math.cos(a) * 0.72, -0.32, Math.sin(a) * 0.72);
          strut.rotation.z = -Math.cos(a) * 0.42;
          strut.rotation.x = Math.sin(a) * 0.42;
          lem.add(strut);
        });
        g.add(lem);

        // Planted Flag (stylized paper flag using brand ink, paper & iris/sand stripes)
        const flagGroup = new THREE.Group();
        flagGroup.position.set(0.32, -0.68, 0.45);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.85, 5), createPaperMat(0x2b281d, tex));
        pole.position.y = 0.92;
        const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.96, 5), createPaperMat(0x2b281d, tex));
        crossbar.rotation.z = Math.PI / 2;
        crossbar.position.set(0.48, 1.82, 0);

        const flagCanvas = document.createElement('canvas');
        flagCanvas.width = 128; flagCanvas.height = 80;
        const fc = flagCanvas.getContext('2d');
        fc.fillStyle = '#fbf6e9'; fc.fillRect(0, 0, 128, 80);
        fc.fillStyle = '#a98bdc';
        for (let r = 0; r < 13; r += 2) fc.fillRect(0, r * (80 / 13), 128, 80 / 13);
        fc.fillStyle = '#1b1912'; fc.fillRect(0, 0, 54, 44);
        fc.fillStyle = '#fbf6e9';
        for (let sx = 8; sx < 50; sx += 10) {
          for (let sy = 7; sy < 40; sy += 10) {
            fc.fillRect(sx, sy, 3, 3);
          }
        }
        const flagTex = new THREE.CanvasTexture(flagCanvas);
        const cloth = new THREE.Mesh(
          new THREE.PlaneGeometry(0.95, 0.58),
          new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide })
        );
        cloth.position.set(0.48, 1.52, 0);
        flagGroup.add(pole, crossbar, cloth);
        g.add(flagGroup);

        // Waving Astronaut
        const armstrong = createPaperAstronaut(tex, edgeMat, 0xfbf6e9, 0xd9ccaa);
        armstrong.position.set(1.18, 0.02, 0.55);
        armstrong.rotation.y = -0.35;
        g.add(armstrong);

        g.userData.armstrong = armstrong;
        g.userData.baseY = 0.02;
        return g;
      }

      // 2. Sputnik 1: Iconic matte sphere + 4 swept-back antennas
      function createSputnik(tex, edgeMat) {
        const g = new THREE.Group();
        const body = addSoftEdges(
          new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), createPaperMat(0xd9ccaa, tex, 0x2b281d, 0.1)),
          edgeMat
        );
        g.add(body);
        const antMat = createPaperMat(0x1b1912, tex);
        [0, 1, 2, 3].forEach((i) => {
          const a = (i / 4) * Math.PI * 2 + 0.4;
          const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 3.2, 4), antMat);
          ant.position.set(Math.cos(a) * 0.52 - 1.05, Math.sin(a) * 0.52, -0.35);
          ant.rotation.z = Math.PI / 2 + Math.sin(a) * 0.34;
          ant.rotation.y = Math.cos(a) * 0.32;
          g.add(ant);
        });
        const pulseRing = new THREE.Mesh(
          new THREE.RingGeometry(0.9, 1.04, 28),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide })
        );
        g.add(pulseRing);
        g.userData.pulseRing = pulseRing;
        return g;
      }

      // 3. Soviet Cosmonaut (Vostok spherical capsule + tethered waving cosmonaut)
      function createCosmonautScene(tex, edgeMat) {
        const g = new THREE.Group();
        const capsule = addSoftEdges(
          new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), createPaperMat(0xd9ccaa, tex, 0x2b281d, 0.1)),
          edgeMat
        );
        capsule.position.set(-1.35, 0.15, -0.3);
        const hatch = addSoftEdges(
          new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 8), createPaperMat(0x2b281d, tex)),
          edgeMat
        );
        hatch.rotation.z = Math.PI / 2;
        hatch.position.set(-0.22, 0.2, -0.2);
        const finTail = addSoftEdges(
          new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.95, 6), createPaperMat(0x55702a, tex, 0x1b1912, 0.12)),
          edgeMat
        );
        finTail.rotation.z = Math.PI / 2;
        finTail.position.set(-2.55, 0.15, -0.3);
        g.add(capsule, hatch, finTail);

        // Tethered Cosmonaut in warm sand/leaf Soviet-inspired paper suit
        const cosmo = createPaperAstronaut(tex, edgeMat, 0xd9ccaa, 0x9ab65a);
        cosmo.position.set(1.25, 0.1, 0.35);
        cosmo.rotation.y = -0.45;
        cosmo.rotation.z = -0.18;
        g.add(cosmo);

        // Matte ink tether curve connecting capsule to cosmonaut
        const tetherPts = [
          new THREE.Vector3(-0.22, 0.2, -0.2),
          new THREE.Vector3(0.45, -0.45, 0.1),
          new THREE.Vector3(1.1, 0.05, 0.28)
        ];
        const tetherCurve = new THREE.CatmullRomCurve3(tetherPts);
        const tetherGeo = new THREE.BufferGeometry().setFromPoints(tetherCurve.getPoints(16));
        g.add(new THREE.Line(tetherGeo, new THREE.LineBasicMaterial({ color: 0x1b1912, transparent: true, opacity: 0.7 })));

        g.userData.cosmo = cosmo;
        return g;
      }

      // 4. Laika (Sputnik 2 retro capsule + origami dog peering through porthole)
      function createLaikaCapsule(tex, edgeMat) {
        const g = new THREE.Group();
        const shell = addSoftEdges(
          new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.5, 6), createPaperMat(0xfbf6e9, tex, 0x2b281d, 0.1)),
          edgeMat
        );
        shell.rotation.z = -Math.PI / 2.2;
        const rim = addSoftEdges(
          new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 12), createPaperMat(0x1b1912, tex)),
          edgeMat
        );
        rim.position.set(0.15, 0.18, 0.72);
        const glass = new THREE.Mesh(
          new THREE.CircleGeometry(0.38, 12),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0.32 })
        );
        glass.position.set(0.15, 0.18, 0.7);

        // Origami dog head + ears inside porthole
        const dog = new THREE.Group();
        dog.position.set(0.15, 0.14, 0.62);
        const snout = addSoftEdges(new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), createPaperMat(0xd9ccaa, tex)), edgeMat);
        const earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 3), createPaperMat(0x2b281d, tex));
        earL.position.set(-0.14, 0.18, -0.02); earL.rotation.z = 0.28;
        const earR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 3), createPaperMat(0x2b281d, tex));
        earR.position.set(0.14, 0.18, -0.02); earR.rotation.z = -0.28;
        dog.add(snout, earL, earR);

        g.add(shell, rim, glass, dog);
        g.userData.dog = dog;
        return g;
      }

      // 5. Pham Tuan (Cosmonaut floating with a folded matcha-green & lavender origami lotus)
      function createBotanicalCosmonaut(tex, edgeMat) {
        const g = new THREE.Group();
        const cosmo = createPaperAstronaut(tex, edgeMat, 0xfbf6e9, 0x9ab65a);
        cosmo.scale.setScalar(1.08);
        g.add(cosmo);

        const lotus = new THREE.Group();
        lotus.position.set(-0.55, 0.22, 0.35);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 4), createPaperMat(0x6f8a3a, tex));
        stem.position.y = -0.25;
        lotus.add(stem);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const petal = addSoftEdges(
            new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 3), createPaperMat(i % 2 === 0 ? 0xa98bdc : 0x9ab65a, tex, 0x3e2a66, 0.18)),
            edgeMat
          );
          petal.position.set(Math.cos(a) * 0.14, 0.08, Math.sin(a) * 0.14);
          petal.rotation.z = -Math.cos(a) * 0.55;
          petal.rotation.x = Math.sin(a) * 0.55;
          lotus.add(petal);
        }
        g.add(lotus);
        g.userData.cosmo = cosmo;
        g.userData.lotus = lotus;
        return g;
      }

      // 6. Diwata-1 Microsatellite: Boxy origami cube + folded matcha solar wings + camera blink
      function createMicrosat(tex, edgeMat) {
        const g = new THREE.Group();
        const bus = addSoftEdges(
          new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), createPaperMat(0xfbf6e9, tex, 0x2b281d, 0.1)),
          edgeMat
        );
        const panelMat = createPaperMat(0x6f8a3a, tex, 0x2b3b14, 0.18);
        const wingL = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.06), panelMat), edgeMat);
        wingL.position.x = -1.55;
        const wingR = addSoftEdges(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.06), panelMat), edgeMat);
        wingR.position.x = 1.55;
        const lens = addSoftEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.26, 8), createPaperMat(0x1b1912, tex)), edgeMat);
        lens.rotation.x = Math.PI / 2;
        lens.position.z = 0.56;
        const flashDot = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc, transparent: true, opacity: 0.75 })
        );
        flashDot.position.set(0.32, 0.32, 0.55);
        g.add(bus, wingL, wingR, lens, flashDot);
        g.userData.flashDot = flashDot;
        return g;
      }

      // 7. James Webb Space Telescope: Hexagonal origami mirror cluster + 4-layer diamond sunshield
      function createJWST(tex, edgeMat) {
        const g = new THREE.Group();
        const shieldLayers = [];
        for (let s = 0; s < 4; s++) {
          const shield = addSoftEdges(
            new THREE.Mesh(
              new THREE.PlaneGeometry(3.4 - s * 0.16, 2.2 - s * 0.12),
              createPaperMat(s % 2 === 0 ? 0xa98bdc : 0xd9ccaa, tex, 0x2b2244, 0.14, { side: THREE.DoubleSide })
            ),
            edgeMat
          );
          shield.rotation.x = Math.PI / 2.2;
          shield.rotation.z = Math.PI / 4;
          shield.position.y = -0.65 - s * 0.13;
          g.add(shield);
          shieldLayers.push(shield);
        }

        const mirrorMat = createPaperMat(0xd9ccaa, tex, 0x55702a, 0.2);
        const hexGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.08, 6);
        hexGeo.rotateX(Math.PI / 2);
        const hexOffsets = [[0, 0]];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          hexOffsets.push([Math.cos(a) * 0.64, Math.sin(a) * 0.64]);
        }
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          hexOffsets.push([Math.cos(a) * 1.24, Math.sin(a) * 1.24]);
        }
        hexOffsets.forEach(([hx, hy]) => {
          const tile = addSoftEdges(new THREE.Mesh(hexGeo, mirrorMat), edgeMat);
          tile.position.set(hx, hy + 0.65, 0);
          g.add(tile);
        });
        g.userData.shieldLayers = shieldLayers;
        return g;
      }

      // 8. Voyager 1 & Golden Record
      function createVoyager(tex, edgeMat) {
        const g = new THREE.Group();
        const dish = addSoftEdges(
          new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.55, 10, 1, true), createPaperMat(0xfbf6e9, tex, 0x2b281d, 0.14, { side: THREE.DoubleSide })),
          edgeMat
        );
        dish.rotation.x = Math.PI / 2;
        const bus = addSoftEdges(
          new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 10), createPaperMat(0x2b281d, tex)),
          edgeMat
        );
        bus.rotation.x = Math.PI / 2;
        bus.position.z = -0.45;

        const boomMat = createPaperMat(0xd9ccaa, tex);
        const boom1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.8, 4), boomMat);
        boom1.rotation.z = Math.PI / 2.6;
        boom1.position.set(1.5, 0.55, -0.5);
        const boom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 4), boomMat);
        boom2.rotation.z = -Math.PI / 3;
        boom2.position.set(-1.1, -0.45, -0.5);

        const record = addSoftEdges(
          new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), createPaperMat(0xd9ccaa, tex, 0x9ab65a, 0.35)),
          edgeMat
        );
        record.rotation.x = Math.PI / 2;
        record.position.set(0.48, -0.22, -0.18);

        g.add(dish, bus, boom1, boom2, record);
        g.userData.record = record;
        return g;
      }

      // 9. Pale Blue Dot suspended in a faint diagonal sunbeam near the void
      function createPaleBlueDot() {
        const g = new THREE.Group();
        const beam = new THREE.Mesh(
          new THREE.PlaneGeometry(1.1, 14.0),
          new THREE.MeshBasicMaterial({ color: 0xf4ecd9, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
        );
        beam.rotation.z = -0.32;
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xa98bdc })
        );
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(0.18, 0.28, 24),
          new THREE.MeshBasicMaterial({ color: 0xfbf6e9, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })
        );
        g.add(beam, dot, halo);
        g.userData.halo = halo;
        return g;
      }

      /* Destroyable Cosmic Craft & Battle Station (matte paper-friendly <m4n palette) */
      function createUFO(tex, edgeMat) {
        const ufo = new THREE.Group();
        const disc = addSoftEdges(
          new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 0.28, 12), createPaperMat(0xcfc2a0, tex, 0x2b281d, 0.08)),
          edgeMat
        );
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
          createPaperMat(0xa98bdc, tex, 0x6d4fb0, 0.45, { transparent: true, opacity: 0.88 })
        );
        dome.position.y = 0.14;
        const beam = new THREE.Mesh(
          new THREE.ConeGeometry(1.1, 3.2, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x9ab65a, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
        );
        beam.position.y = -1.7;
        ufo.add(disc, dome, beam);

        const lightMat = new THREE.MeshBasicMaterial({ color: 0xa98bdc });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), lightMat);
          orb.position.set(Math.cos(a) * 1.12, -0.02, Math.sin(a) * 1.12);
          ufo.add(orb);
        }
        return ufo;
      }

      function createDeathStar(tex, edgeMat) {
        const ds = new THREE.Group();
        const hull = addSoftEdges(
          new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 2), createPaperMat(0x8a8366, tex, 0x2b281d, 0.16)),
          edgeMat,
          28
        );
        const grid = new THREE.Mesh(
          new THREE.IcosahedronGeometry(3.23, 2),
          new THREE.MeshBasicMaterial({ color: 0xcfc2a0, wireframe: true, transparent: true, opacity: 0.16 })
        );
        const trench = new THREE.Mesh(
          new THREE.TorusGeometry(3.21, 0.13, 6, 42),
          createPaperMat(0x1b1912, tex)
        );
        trench.rotation.x = Math.PI / 2;

        const dishGroup = new THREE.Group();
        dishGroup.position.set(-1.15, 1.45, 2.55);
        dishGroup.lookAt(-2.3, 2.9, 5.1);
        const dishRim = new THREE.Mesh(
          new THREE.TorusGeometry(0.92, 0.08, 8, 24),
          createPaperMat(0x3b3727, tex)
        );
        const dishInner = new THREE.Mesh(
          new THREE.CircleGeometry(0.88, 24),
          createPaperMat(0x2b281d, tex, 0x000000, 0, { side: THREE.DoubleSide })
        );
        const laserCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0x9ab65a })
        );
        laserCore.position.z = 0.08;
        dishGroup.add(dishRim, dishInner, laserCore);

        ds.add(hull, grid, trench, dishGroup);
        ds.userData.laserCore = laserCore;
        return ds;
      }

      function createXWing(tex) {
        const ship = new THREE.Group();
        const bodyMat = createPaperMat(0xebe2c8, tex);
        const redMat = new THREE.MeshBasicMaterial({ color: 0x6d4fb0 });
        const glowMat = new THREE.MeshBasicMaterial({ color: 0xa98bdc });

        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.75, 4), bodyMat);
        nose.rotation.x = Math.PI / 2;
        nose.position.z = 0.2;
        ship.add(nose);

        [0.36, -0.36].forEach((rotZ) => {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.035, 0.24), bodyMat);
          wing.position.set(0, 0, -0.05);
          wing.rotation.z = rotZ;
          ship.add(wing);
        });
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.25), redMat);
        stripe.position.set(0, 0.04, 0.05);
        const engine = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), glowMat);
        engine.position.set(0, 0, -0.22);
        ship.add(stripe, engine);
        ship.scale.setScalar(1.15);
        return ship;
      }

      function createTIEFighter(tex) {
        const ship = new THREE.Group();
        const podMat = createPaperMat(0xcfc2a0, tex);
        const panelMat = createPaperMat(0x1b1912, tex, 0x2b281d, 0.2, { side: THREE.DoubleSide });
        const pod = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), podMat);
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 6), podMat);
        strut.rotation.z = Math.PI / 2;
        const panelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.03, 6);
        const leftW = new THREE.Mesh(panelGeo, panelMat);
        leftW.rotation.z = Math.PI / 2; leftW.position.x = -0.28;
        const rightW = new THREE.Mesh(panelGeo, panelMat);
        rightW.rotation.z = Math.PI / 2; rightW.position.x = 0.28;
        ship.add(pod, strut, leftW, rightW);
        ship.scale.setScalar(1.15);
        return ship;
      }

      let is2DMode = false;
      let on2DModeChange = null;

export {
  createPaperMat, addSoftEdges, createPaperAstronaut, createApolloScene,
  createSputnik, createCosmonautScene, createLaikaCapsule, createBotanicalCosmonaut,
  createMicrosat, createJWST, createVoyager, createPaleBlueDot,
  createUFO, createDeathStar, createXWing, createTIEFighter
};
