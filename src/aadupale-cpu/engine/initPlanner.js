import * as THREE from 'three';
import { createIcons, icons } from 'lucide';
import { PRESENTER_AUDIO_URLS } from '../data/presenterAudio.js';
import { parseSavedPlannerState } from './savedPlannerState.js';

let _initialized = false;

export function initPlanner() {
  if (_initialized) return;
  _initialized = true;


      const STORAGE_KEY = 'van_thanh_360_iso_v3';

      // Catalog of Modular Features to Put In / Take Out
      const CATALOG = [
        { id: 'strawberry_gh', name: 'Strawberry Growing Station', jp: 'Zone 6 · Elevated Troughs', cat: 'agro', pax: 35, color: '#6eb891', desc: 'Elevated coco-peat troughs, certified ≥8–10mm crowns, EC 1.2–1.8 drip fertigation.' },
        { id: 'tomato_gh', name: 'Tomato Growing Station', jp: 'Zone 6 · Trellised Vines', cat: 'agro', pax: 30, color: '#d9483b', desc: 'Tall trellised vine & cherry tomatoes on drip-irrigated tan tarps with harvest ladder.' },
        { id: 'pumpkin_gh', name: 'Giant Pumpkin & Gourd Station', jp: 'Zone 6 · Bí Ngô Khổng Lồ', cat: 'agro', pax: 35, color: '#e88b35', desc: 'Signature 40 Vạn Thành giant 100kg pumpkins & overhead ornamental gourds.' },
        { id: 'butterfly_dome', name: 'Butterfly Conservatory', jp: 'Zone 5 · 24–30°C Dome', cat: 'agro', pax: 320, color: '#e5c158', desc: 'Heated glass flight dome, double-door airlocks, emergence room & drift netting.' },
        { id: 'aquaponics_bay', name: 'Aquaponics & Microgreens', jp: 'Zone 6 · Closed Loop', cat: 'agro', pax: 30, color: '#4d92a8', desc: 'Highland koi & food-safe microgreens feeding Zones 14–16 & Saigon B2B.' },
        { id: 'biome_bed', name: 'World Floral Biome', jp: 'Zones 10/12 · Global Flora', cat: 'agro', pax: 110, color: '#c45e7e', desc: 'MARD-cleared regional beds: Europe, Japan, Mediterranean, SE Asia, Americas.' },
        { id: 'indoor_flower_gh', name: 'Indoor Flower Glasshouse', jp: 'Zones 3 & 5 · Vườn hoa trong nhà', cat: 'agro', pax: 70, color: '#e86f88', desc: 'Covered glasshouse displaying vibrant rows of potted red, pink, and yellow Đà Lạt flowers.' },
        { id: 'hydrangea_bed', name: 'Hydrangea Garden Bed', jp: 'Zone 12 · Vườn cẩm tú cầu', cat: 'agro', pax: 65, color: '#6b9be0', desc: 'Classic Đà Lạt blue and periwinkle hydrangea (cẩm tú cầu) beds.' },
        { id: 'kids_play', name: 'Kids Rainbow Slide Zone', jp: 'Zone 4 · Khu vui chơi trẻ em', cat: 'structure', pax: 60, color: '#f2b84b', desc: 'Covered children’s play pavilion featuring the colorful rainbow slide.' },
        { id: 'lavender_bed', name: 'Purple Salvia / Lavender', jp: 'Zone 10 · Concentric Beds', cat: 'agro', pax: 80, color: '#845ec2', desc: 'Sweeping purple floral waves surrounding the central Statue of Liberty plaza.' },
        { id: 'tea_pavilion', name: 'Tea Party Pavilion', jp: 'Zone 5 · Botanical Tea', cat: 'structure', pax: 120, color: '#b86852', desc: 'Timber red-roofed pavilion serving botanical tea beside nectar gardens.' },
        { id: 'gabled_arcade', name: 'Gabled Commercial Bay', jp: 'Zones 13–15 · Arched Hall', cat: 'structure', pax: 90, color: '#c9a679', desc: 'Signature 40 Vạn Thành arched wood-slat hall with glazed triangular gables.' },
        { id: 'homestay_cabin', name: 'Homestay Cabin', jp: 'East Ridge · 7-House Row', cat: 'structure', pax: 18, color: '#b56e4d', desc: 'Boutique highland villa along the eastern Cổng phụ floral walkway.' },
        { id: 'cold_chain', name: 'Cold-Chain Packing Hub', jp: 'Zone 7 · 4–8°C Pre-Cool', cat: 'structure', pax: 20, color: '#5c727d', desc: 'Grade A/B/C sorting & <2h pre-cooling for the midnight Saigon truck.' },
        { id: 'windmill', name: 'Green Dutch Windmill', jp: 'Zone 3 · Park Landmark', cat: 'structure', pax: 60, color: '#4f7a5a', desc: 'Greenery-clad iconic windmill beside the sawtooth glasshouse.' },
        { id: 'gold_seam', name: 'Kintsugi Gold Walkway', jp: '2,000-Pax Bus-Rush Path', cat: 'kintsugi', pax: 75, color: '#e5c158', desc: 'Wide, slip-resistant stone walkway joined with luminous gold lacquer seams.' },
        { id: 'pine_grove', name: 'Đà Lạt Pine & Bonsai', jp: 'Sumi-e Ink Canopy', cat: 'kintsugi', pax: 25, color: '#3f6e52', desc: 'Highland pines and sculpted bonsai framing guest sightlines.' }
      ];
      const CATALOG_MAP = Object.fromEntries(CATALOG.map(c => [c.id, c]));

      // Planned Features from index.html Masterplan Deck
      const PLANNED_TRACKS = [
        {
          id: 'track1',
          badge: 'Track 01 · Zones 6 & 7',
          title: 'Highland Strawberry Production',
          subtitle: 'Baguio / La Trinidad Standardization',
          color: '#6eb891',
          focus: { x: -8.0, z: -8.0, az: 0.68, zoom: 2.85 },
          bullets: [
            'Certified ≥8–10mm crowns in flushed coco-peat (zero raw horse manure).',
            'Calibrated drip fertigation: EC 1.2–1.8, pH 5.5–6.2; thin to 5–7 berries/truss.',
            'Grade A (>20g, ≥9–11% Brix) pre-cooled 4–8°C (<2h) for midnight Saigon truck.'
          ],
          spawnModule: 'strawberry_gh'
        },
        {
          id: 'track2',
          badge: 'Track 02 · Zone 5 Retrofit',
          title: 'Butterfly Conservatory & Tea Garden',
          subtitle: '2,000-Pax Heated Flight House',
          color: '#e5c158',
          focus: { x: -7.8, z: -3.8, az: 0.52, zoom: 3.1 },
          bullets: [
            'Heated 24–30°C, 70–85% RH glass flight house overcoming 11°C Jan lows.',
            'Thermal mass rock/water walls, double-door airlocks & pesticide-drift netting.',
            '3 sub-zones: Heated Flight Area, Propagation/Emergence Room & Tea Garden.'
          ],
          spawnModule: 'butterfly_dome'
        },
        {
          id: 'track3',
          badge: 'Track 03 · Zone 6 → Zones 14–16',
          title: 'Aquaponics & Microgreens Greenhouse',
          subtitle: 'Closed-Loop Farm-to-Table Core',
          color: '#4d92a8',
          focus: { x: -5.8, z: -7.2, az: 0.85, zoom: 3.2 },
          bullets: [
            'Closed-loop highland fish & greens alongside gourds and Lollo Rosso.',
            'Food-safe microgreen sanitation & backup aeration for grid stability.',
            'Direct daily harvest to San Hô Đỏ Restaurant, café & Saigon B2B.'
          ],
          spawnModule: 'aquaponics_bay'
        },
        {
          id: 'track4',
          badge: 'Track 04 · Zones 5, 10 & 12',
          title: '"Flowers Around the World" Biomes',
          subtitle: '5 Global Regions & 2,000-Pax Flow',
          color: '#d45d48',
          focus: { x: 0.8, z: -0.6, az: 0.35, zoom: 2.35 },
          bullets: [
            '5 MARD-cleared biomes: Europe, Japan, Mediterranean, SE Asia & The Americas.',
            'Custom regional substrates linked directly to Zone 5 butterfly pollinators.',
            'Wide slip-resistant 09:00–11:30 tour-bus pathways & bilingual signage.'
          ],
          spawnModule: 'biome_bed'
        },
        {
          id: 'phase01',
          badge: 'Phase 0/1 · Park-Wide Turnaround',
          title: 'PRA Field Audit & 4-Week Specialist Sprint',
          subtitle: 'Stabilize First · Scale Second',
          color: '#c9a679',
          focus: { x: 0.5, z: 1.0, az: 0.35, zoom: 1.0 },
          bullets: [
            'Plug-and-play AORs for 12+ staff & 7-house Homestay floral refresh routes.',
            'Written 07:00 opening / 17:00 closing checklists & verified purchase logs.',
            '5 ASEAN specialist briefs (Strawberry, Butterfly, Aquaponics, Floriculture, Design).'
          ],
          spawnModule: 'gold_seam'
        }
      ];

      // 16 Official Zone Pins matching 1000048007.png (auto-updates when Planned Tracks replace zones)
      const ZONE_PINS = [
        { num: '1', name: 'Phòng vé', plannedName: '1 · Ticketing & Bus Drop-off', track: 'phase01', x: -3.2, z: 9.8, y: 1.4 },
        { num: '2', name: 'Cổng trái tim', plannedName: '2 · World-Map Welcome Plaza', track: 'track4', x: -0.8, z: 7.4, y: 1.6 },
        { num: '3', name: 'Đào hoa + Windmill', plannedName: '3 · Đào Hoa Floral Tunnel & Windmill', track: 'track4', x: -4.2, z: 1.2, y: 2.6 },
        { num: '4', name: 'Khu vui chơi trẻ em', plannedName: '4 · Kids Rainbow Slide Pavilion', track: 'phase01', x: -2.6, z: 5.5, y: 1.8 },
        { num: '5', name: 'Vườn hoa trong nhà', plannedName: '5 · Heated Butterfly Conservatory & Tea Garden', track: 'track2', x: -7.5, z: -3.8, y: 2.6 },
        { num: '6', name: 'Khu canh nông (Tomato/Berry/Pumpkin)', plannedName: '6 · Baguio Strawberry, Tomato, Pumpkin & Aquaponics', track: 'track1', x: -8.2, z: -7.8, y: 2.6 },
        { num: '7', name: 'Khu đóng gói nông sản', plannedName: '7 · 4–8°C Cold-Chain Dispatch', track: 'track1', x: -2.4, z: -6.8, y: 2.4 },
        { num: '8', name: 'Đường trái tim', plannedName: '8 · Heart Arch Pathways', track: 'track4', x: -2.5, z: -3.5, y: 1.8 },
        { num: '9', name: 'Tượng Nữ Thần Tự Do', plannedName: '9 · Statue of Liberty & Kintsugi Ring', track: 'track4', x: 0.5, z: -0.6, y: 4.5 },
        { num: '10', name: 'Zone 10 · Floral Plaza', plannedName: '10 · Europe · Japan · Med Biomes', track: 'track4', x: 0.5, z: 2.4, y: 1.4 },
        { num: '11', name: 'Zone 11 · Sân khấu', plannedName: '11 · Refreshed Floral Stage', track: 'phase01', x: 0.5, z: 5.0, y: 2.3 },
        { num: '12', name: 'Zone 12 · Hydrangeas & Homestay', plannedName: '12 · SE Asia & Americas Biomes + 7 Villas', track: 'track4', x: 8.8, z: -1.0, y: 2.4 },
        { num: '13–15', name: 'Retail, Café & Fastfood', plannedName: '13–15 · Farm-to-Table Retail & Café', track: 'phase01', x: 5.4, z: 1.8, y: 2.5 },
        { num: '16', name: 'Nhà hàng San Hô Đỏ', plannedName: '16 · San Hô Đỏ Flagship Dining', track: 'phase01', x: 3.4, z: 7.8, y: 2.4 }
      ];

      // Exact baseline item IDs completely replaced when each Planned Track is turned ON
      const TRACK_REPLACEMENTS = {
        track1: ['base_z6_1', 'base_z6_2', 'base_z6_3', 'base_z6_4', 'base_z6_5', 'base_z7'],
        track2: ['base_z5_1', 'base_z5_2', 'base_z5_3', 'base_pine_1'],
        track3: ['base_z6_1'],
        track4: ['base_lav_1', 'base_lav_2', 'base_lav_3', 'base_lav_4', 'base_hyd_1', 'base_hyd_2', 'base_pine_1', 'base_pine_2', 'base_pine_3'],
        phase01: ['base_hs_1', 'base_hs_2', 'base_hs_3', 'base_arc_1', 'base_arc_2', 'base_arc_3', 'base_arc_4', 'base_sanho', 'base_pine_1', 'base_pine_2', 'base_pine_3']
      };

      // App State
      let state = {
        tool: 'orbit', // 'orbit' | 'place' | 'gold' | 'erase'
        activeTab: 'palette', // 'palette' | 'planned'
        catFilter: 'all',
        selectedCatalogId: 'butterfly_dome',
        placeRot: 0,
        selectedObjId: null,
        showPins: true,
        lightTheme: false,
        plannedActive: { track1: false, track2: false, track3: false, track4: false, phase01: false },
        items: [] // { id, type, x, z, rot, label, notes, locked? }
      };

      let history = [];
      let historyIdx = -1;

      // Baseline 40 Vạn Thành Initial Scene modeled from the 7 uploaded images
      function getBaselineItems() {
        return [
          // Zone 3: Đào Hoa Covered Floral Tunnel + Iconic Dutch Windmill
          { id: 'base_windmill', type: 'windmill', x: -4, z: -1, rot: 0, label: 'Zone 3 · Dutch Windmill', notes: 'Greenery-clad iconic windmill beside Đào Hoa covered arcade' },
          { id: 'base_z3_1', type: 'indoor_flower_gh', x: -4, z: 1, rot: 1, label: 'Zone 3 · Đào Hoa Floral Tunnel (North)', notes: 'Covered floral walkway & check-in tunnel' },
          { id: 'base_z3_2', type: 'indoor_flower_gh', x: -4, z: 3, rot: 1, label: 'Zone 3 · Đào Hoa Floral Tunnel (South)', notes: '' },

          // Zone 4: Khu vui chơi trẻ em (Kids Play Area & Rainbow Slide)
          { id: 'base_z4_kids', type: 'kids_play', x: -2.8, z: 5.4, rot: 0, label: 'Zone 4 · Khu vui chơi trẻ em', notes: 'Covered children’s play zone with colorful rainbow slide' },

          // Zone 5: Vườn hoa trong nhà (Indoor Flower Garden — Baseline before Track 2 Butterfly Conservatory)
          { id: 'base_z5_1', type: 'indoor_flower_gh', x: -6, z: -4, rot: 0, label: 'Zone 5 · Vườn hoa trong nhà (East)', notes: 'Potted indoor flowers · Target for Track 2 Butterfly Conservatory' },
          { id: 'base_z5_2', type: 'indoor_flower_gh', x: -8, z: -4, rot: 0, label: 'Zone 5 · Vườn hoa trong nhà (Center)', notes: 'Target for heated 24–30°C flight house' },
          { id: 'base_z5_3', type: 'indoor_flower_gh', x: -10, z: -4, rot: 0, label: 'Zone 5 · Vườn hoa trong nhà (West)', notes: 'Target for host nursery & emergence room' },

          // Zone 6: Distinct Crop Production Stations (Tomatoes, Strawberries, Giant Pumpkins & Gourds)
          { id: 'base_z6_1', type: 'tomato_gh', x: -6, z: -7, rot: 0, label: 'Zone 6 · Trellised Tomato Station A', notes: 'Tall staked cherry & vine tomatoes with drip lines & ladder' },
          { id: 'base_z6_2', type: 'strawberry_gh', x: -8, z: -7, rot: 0, label: 'Zone 6 · Strawberry Growing Station A', notes: 'Elevated troughs · Target for Baguio-grade SOPs' },
          { id: 'base_z6_3', type: 'pumpkin_gh', x: -10, z: -7, rot: 0, label: 'Zone 6 · Giant Pumpkin & Gourd Station', notes: 'Signature 100kg giant pumpkins (bí ngô khổng lồ) & hanging gourds' },
          { id: 'base_z6_4', type: 'strawberry_gh', x: -8, z: -9, rot: 0, label: 'Zone 6 · Strawberry Growing Station B', notes: '4 strawberry cultivars production block' },
          { id: 'base_z6_5', type: 'tomato_gh', x: -10, z: -9, rot: 0, label: 'Zone 6 · Trellised Tomato Station B', notes: 'Highland vine tomato & pepino melon bay' },

          // Zone 7: Packing & Cold-Chain
          { id: 'base_z7', type: 'cold_chain', x: -2, z: -7, rot: 0, label: 'Zone 7 · Packing & Cold-Chain', notes: 'Pre-cool 4–8°C (<2h) for midnight Saigon truck' },

          // Zone 10: Concentric Lavender/Salvia Beds around Statue of Liberty
          { id: 'base_lav_1', type: 'lavender_bed', x: -1, z: -2, rot: 0, label: 'Zone 10 · NW Lavender Wave', notes: 'Purple salvia & lavender ring' },
          { id: 'base_lav_2', type: 'lavender_bed', x: 2, z: -2, rot: 0, label: 'Zone 10 · NE Lavender Wave', notes: '' },
          { id: 'base_lav_3', type: 'lavender_bed', x: -1, z: 1, rot: 0, label: 'Zone 10 · SW Lavender Wave', notes: '' },
          { id: 'base_lav_4', type: 'lavender_bed', x: 2, z: 1, rot: 0, label: 'Zone 10 · SE Lavender Wave', notes: '' },

          // Zones 13-15: Multi-Gabled Arched Commercial & Café Arcade + Red-Roofed Pavilion Porch
          { id: 'base_arc_1', type: 'gabled_arcade', variant: 'retail', x: 5, z: -2, rot: 1, label: 'Zone 13 · Retail Hall', notes: 'Arched wood-slat retail hall & local goods' },
          { id: 'base_arc_2', type: 'tea_pavilion', x: 5, z: 0, rot: 1, label: 'Zone 13 · Red-Roofed Timber Porch', notes: 'Projecting pavilion overlooking lavender beds' },
          { id: 'base_arc_3', type: 'gabled_arcade', variant: 'cafe', x: 5, z: 2, rot: 1, label: 'Zone 14 · Café & Refreshments', notes: 'Receives Track 3 microgreens & Grade C berry goods' },
          { id: 'base_arc_4', type: 'gabled_arcade', variant: 'fastfood', x: 4, z: 4, rot: 0, label: 'Zone 15 · Fastfood Corner', notes: 'Quick-service snacks & drinks' },

          // Zone 12: Vườn cẩm tú cầu (Hydrangea Garden) & 7-House Homestay Row
          { id: 'base_hyd_1', type: 'hydrangea_bed', x: 8, z: -2, rot: 0, label: 'Zone 12 · Vườn cẩm tú cầu (North)', notes: 'Blue/violet hydrangea garden · Target for Track 4 World Biomes' },
          { id: 'base_hyd_2', type: 'hydrangea_bed', x: 8, z: 0, rot: 0, label: 'Zone 12 · Vườn cẩm tú cầu (South)', notes: 'Hydrangea beds beside eastern Homestay row' },
          { id: 'base_hs_1', type: 'homestay_cabin', x: 10, z: -3, rot: 3, label: 'Homestay House 1–2', notes: '7-house eastern ridge near Cổng phụ' },
          { id: 'base_hs_2', type: 'homestay_cabin', x: 10, z: -1, rot: 3, label: 'Homestay House 3–5', notes: 'Assigned Phase 1 AOR floral refresh route' },
          { id: 'base_hs_3', type: 'homestay_cabin', x: 10, z: 1, rot: 3, label: 'Homestay House 6–7', notes: '' },

          // Zone 16: San Hô Đỏ Restaurant
          { id: 'base_sanho', type: 'gabled_arcade', variant: 'restaurant', x: 3, z: 8, rot: 1, label: 'Zone 16 · Nhà Hàng San Hô Đỏ', notes: 'On-site dining supplied by Zone 6 aquaponics & berries' }
        ];
      }

      // ================= THREE.JS 360° ORTHOGRAPHIC ISOMETRIC ENGINE =================
      const viewport = document.getElementById('viewport');
      const scene = new THREE.Scene();

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      viewport.appendChild(renderer.domElement);

      // Orthographic Camera for true Isometric projection with 360° continuous orbit
      const frustumSize = 24;
      let aspect = window.innerWidth / window.innerHeight;
      const camera = new THREE.OrthographicCamera(
        (-frustumSize * aspect) / 2, (frustumSize * aspect) / 2,
        frustumSize / 2, -frustumSize / 2,
        -100, 200
      );

      // Smooth Damped Orbit Camera State
      const cam = {
        az: 0.42, targetAz: 0.42,       // Continuous 0..2PI (360° draggable)
        polar: 0.88, targetPolar: 0.88, // Elevation tilt (0.42..1.35 rad)
        zoom: 1.05, targetZoom: 1.05,
        panX: 0, targetPanX: 0,
        panZ: 0, targetPanZ: 0
      };

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xf6f0e4, 0.72);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xfff5dc, 0.88);
      dirLight.position.set(18, 30, 16);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      dirLight.shadow.camera.left = -22;
      dirLight.shadow.camera.right = 22;
      dirLight.shadow.camera.top = 22;
      dirLight.shadow.camera.bottom = -22;
      scene.add(dirLight);

      const rimLight = new THREE.DirectionalLight(0xe5c158, 0.28);
      rimLight.position.set(-16, 12, -18);
      scene.add(rimLight);

      // Groups
      const terrainGroup = new THREE.Group();
      const landmarkGroup = new THREE.Group();
      const userObjectsGroup = new THREE.Group();
      const plannedOverlayGroup = new THREE.Group();
      const particleGroup = new THREE.Group();
      scene.add(terrainGroup, landmarkGroup, userObjectsGroup, plannedOverlayGroup, particleGroup);

      // Helper: Add Sumi-e Ink Edges to any Mesh
      let inkEdgeMaterials = [];
      function addInkEdges(mesh, colorHex, opacity) {
        const edges = new THREE.EdgesGeometry(mesh.geometry, 20);
        const mat = new THREE.LineBasicMaterial({
          color: colorHex !== undefined ? colorHex : (state.lightTheme ? 0x1a1d1c : 0xe5c158),
          transparent: true,
          opacity: opacity !== undefined ? opacity : 0.42
        });
        inkEdgeMaterials.push({ mat, custom: colorHex !== undefined });
        const line = new THREE.LineSegments(edges, mat);
        mesh.add(line);
        return line;
      }

      // Build the Exact 40 Vạn Thành Irregular Polygon Site Base
      let siteSlabMesh = null;
      let goldBorderLine = null;
      function buildSiteTerrain() {
        while (terrainGroup.children.length) terrainGroup.remove(terrainGroup.children[0]);

        // Polygon matching 1000048007.png & 1000099299.jpg (clockwise in XZ)
        const pts = [
          [-12.5, -10.5], // NW Agro corner (Zone 6)
          [-3.5, -10.5],  // N Zone 6
          [-3.5, -9.0],   // Zone 7 step
          [-0.5, -9.0],
          [-0.5, -5.0],
          [11.5, -5.0],   // NE Homestay & Zone 12 corner
          [11.5, 2.5],    // SE Homestay / Cổng phụ
          [6.8, 2.5],
          [6.8, 5.5],     // SE Commercial/Café (Zone 14)
          [4.8, 5.5],
          [4.8, 9.6],     // San Hô Đỏ / Parking East
          [-3.8, 10.8],   // Ticket Booth / SW Parking
          [-4.8, 7.2],
          [-5.2, 5.5],    // SW Đào hoa
          [-5.2, -2.6],   // Junction to Zone 5
          [-12.5, -2.6]   // SW Zone 5 corner
        ];

        const shape = new THREE.Shape();
        shape.moveTo(pts[0][0], -pts[0][1]);
        for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], -pts[i][1]);
        shape.closePath();

        const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: false });
        extrudeGeo.rotateX(-Math.PI / 2);
        const slabMat = new THREE.MeshStandardMaterial({
          color: state.lightTheme ? 0xdfd7c5 : 0x161c1a,
          roughness: 0.92,
          metalness: 0.05
        });
        siteSlabMesh = new THREE.Mesh(extrudeGeo, slabMat);
        siteSlabMesh.position.y = -0.45;
        siteSlabMesh.receiveShadow = true;
        terrainGroup.add(siteSlabMesh);

        // Luminous Kintsugi Gold Perimeter Seam
        const borderPts = pts.map(([x, z]) => new THREE.Vector3(x, 0.04, z));
        borderPts.push(borderPts[0].clone());
        const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPts);
        const borderMat = new THREE.LineBasicMaterial({ color: 0xe5c158, transparent: true, opacity: 0.85 });
        goldBorderLine = new THREE.Line(borderGeo, borderMat);
        terrainGroup.add(goldBorderLine);

        // Subtle Placement Grid inside the site
        const gridHelper = new THREE.GridHelper(24, 24, 0xe5c158, 0xffffff);
        gridHelper.position.y = 0.015;
        gridHelper.material.transparent = true;
        gridHelper.material.opacity = state.lightTheme ? 0.14 : 0.08;
        terrainGroup.add(gridHelper);

        // Southern Parking Lot (Bãi xe) paved surface
        const parkGeo = new THREE.PlaneGeometry(7.8, 4.4);
        parkGeo.rotateX(-Math.PI / 2);
        const parkMat = new THREE.MeshStandardMaterial({ color: state.lightTheme ? 0xc2b9a7 : 0x252a2b, roughness: 0.95 });
        const parkMesh = new THREE.Mesh(parkGeo, parkMat);
        parkMesh.position.set(0.1, 0.025, 8.2);
        parkMesh.receiveShadow = true;
        terrainGroup.add(parkMesh);

        // Central Circular Floral Plaza Lawn + Concentric Ring Walkway (Zones 9 & 10)
        const lawnGeo = new THREE.PlaneGeometry(7.6, 9.6);
        lawnGeo.rotateX(-Math.PI / 2);
        const lawnMat = new THREE.MeshStandardMaterial({ color: state.lightTheme ? 0x8aa37c : 0x1e3328, roughness: 0.95 });
        const lawnMesh = new THREE.Mesh(lawnGeo, lawnMat);
        lawnMesh.position.set(0.5, 0.02, 0.4);
        lawnMesh.receiveShadow = true;
        terrainGroup.add(lawnMesh);

        // Concentric Tan Ring Walkway around Statue of Liberty
        const ringGeo = new THREE.RingGeometry(2.4, 3.1, 36);
        ringGeo.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshStandardMaterial({ color: 0xc9b086, roughness: 0.9 });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.set(0.5, 0.035, -0.6);
        ringMesh.receiveShadow = true;
        terrainGroup.add(ringMesh);

        // Curved Main Road (Hoàng Văn Thụ / Tà Nung ↔ Đà Lạt)
        const roadCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-8.5, 0.01, 12.2),
          new THREE.Vector3(-1.5, 0.01, 11.8),
          new THREE.Vector3(5.5, 0.01, 10.2),
          new THREE.Vector3(12.5, 0.01, 8.2)
        ]);
        const roadPts = roadCurve.getPoints(32);
        const roadGeo = new THREE.BufferGeometry().setFromPoints(roadPts);
        const roadLine = new THREE.Line(roadGeo, new THREE.LineBasicMaterial({ color: 0x888e8b, transparent: true, opacity: 0.55 }));
        terrainGroup.add(roadLine);
      }

      // Build Permanent Recognizable Site Landmarks (Audited against 40 Vạn Thành site photos & scale proportions)
      function buildPermanentLandmarks() {
        while (landmarkGroup.children.length) landmarkGroup.remove(landmarkGroup.children[0]);

        const goldAccent = new THREE.MeshStandardMaterial({ color: 0xe5c158, metalness: 0.55, roughness: 0.3 });
        const whiteTrim = new THREE.MeshStandardMaterial({ color: 0xeae5d9, roughness: 0.7 });

        // 1. ZONE 9: Elaborate Statue of Liberty Monument, Viewing Railing, Golden Fan Sculptures & Floral Collar
        const liberty = new THREE.Group();
        liberty.position.set(0.5, 0, -0.6);

        // Raised Circular Floral Lawn Collar around Monument (distinctive garden element)
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.85, 0.16, 28), new THREE.MeshStandardMaterial({ color: 0x325e42, roughness: 0.9 }));
        collar.position.y = 0.08;
        collar.receiveShadow = true;
        addInkEdges(collar, 0xe5c158, 0.55);
        liberty.add(collar);

        // Low White Stone Planter Ring + Colorful Accent Blooms around Plinth Base
        const curbRing = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.05, 6, 28), whiteTrim);
        curbRing.rotation.x = Math.PI / 2;
        curbRing.position.y = 0.17;
        liberty.add(curbRing);

        const collarColors = [0x9b59b6, 0xe74c3c, 0xf1c40f, 0xe895a7];
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), new THREE.MeshStandardMaterial({ color: collarColors[i % 4] }));
          tuft.position.set(Math.cos(ang) * 1.48, 0.22, Math.sin(ang) * 1.48);
          liberty.add(tuft);
        }

        // Low Floral Collar Accents flanking the Pedestal (cleaned of bare dead-tree fan sticks)

        // Multi-Tiered Carved Brick-Terracotta Pedestal with Corner Pilasters
        const tier1 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 1.48), new THREE.MeshStandardMaterial({ color: 0x8c4f3b, roughness: 0.85 }));
        tier1.position.y = 0.34;
        tier1.castShadow = true;
        addInkEdges(tier1, 0xe5c158, 0.5);
        liberty.add(tier1);

        const tier2 = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.58, 1.16), new THREE.MeshStandardMaterial({ color: 0xa66149, roughness: 0.82 }));
        tier2.position.y = 0.81;
        tier2.castShadow = true;
        addInkEdges(tier2, 0xe5c158, 0.55);
        liberty.add(tier2);

        // Corner Buttress Pilasters on Pedestal
        [[-0.56, -0.56], [0.56, -0.56], [-0.56, 0.56], [0.56, 0.56]].forEach(([px, pz]) => {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, 0.14), new THREE.MeshStandardMaterial({ color: 0x7d4331 }));
          pil.position.set(px, 0.82, pz);
          liberty.add(pil);
        });

        // Upper Viewing Balcony Cornice + White Steel Railing (seen in 1000099302.jpg)
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.1, 1.28), whiteTrim);
        cornice.position.y = 1.14;
        liberty.add(cornice);

        const railTop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.04, 1.24), new THREE.MeshStandardMaterial({ color: 0xd9e2e0, wireframe: true }));
        railTop.position.y = 1.28;
        liberty.add(railTop);

        // Inner Stone Plinth under Statue Feet
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.76), new THREE.MeshStandardMaterial({ color: 0x6b7d7a }));
        plinth.position.y = 1.3;
        liberty.add(plinth);

        // Detailed Patina-Green Statue of Liberty (Hero Scale ~4.2 units tall)
        const patinaMat = new THREE.MeshStandardMaterial({ color: 0x4ba192, roughness: 0.52, metalness: 0.15 });
        const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.38, 1.85, 10), patinaMat);
        robe.position.y = 2.34;
        robe.castShadow = true;
        addInkEdges(robe, 0x1a3833, 0.45);
        liberty.add(robe);

        // Draped Sash & Left Arm Holding Tablet
        const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.24), patinaMat);
        tablet.position.set(-0.24, 2.72, 0.12);
        tablet.rotation.z = 0.25;
        liberty.add(tablet);

        // Head + 7-Ray Spiked Crown
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), patinaMat);
        head.position.y = 3.38;
        liberty.add(head);

        for (let r = -3; r <= 3; r++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.22, 4), patinaMat);
          const ang = r * 0.35;
          spike.position.set(Math.sin(ang) * 0.22, 3.52 + Math.cos(ang) * 0.08, 0.06);
          spike.rotation.z = -ang;
          liberty.add(spike);
        }

        // Raised Right Torch Arm + Torch Balcony + Luminous Golden Flame
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.05, 6), patinaMat);
        arm.position.set(0.22, 3.62, 0);
        arm.rotation.z = -0.14;
        liberty.add(arm);

        const torchCup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.14, 8), goldAccent);
        torchCup.position.set(0.3, 4.14, 0);
        liberty.add(torchCup);

        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 6), new THREE.MeshStandardMaterial({ color: 0xffd75e, emissive: 0xe5c158, emissiveIntensity: 0.9 }));
        flame.position.set(0.3, 4.3, 0);
        liberty.add(flame);

        landmarkGroup.add(liberty);

        // 2. ZONE 11: Stepped Living Floral Wall, Vạn Hoa Crest, Cascading Floral Gowns & Twin Golden Phoenixes
        const stage = new THREE.Group();
        stage.position.set(0.5, 0, 4.9);

        const wall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.45, 0.48), new THREE.MeshStandardMaterial({ color: 0x1f3a2a, roughness: 0.92 }));
        wall.position.y = 0.725;
        wall.castShadow = true;
        addInkEdges(wall, 0xe5c158, 0.55);
        stage.add(wall);

        // Curved Green Floral Dome Crest + Vạn Hoa Emblem Medallion
        const domeCrest = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3b6e47 }));
        domeCrest.scale.set(1.2, 0.85, 0.55);
        domeCrest.position.set(0, 1.42, 0);
        stage.add(domeCrest);

        const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 16), goldAccent);
        crest.rotation.x = Math.PI / 2;
        crest.position.set(0, 1.65, 0.24);
        stage.add(crest);

        // Cascading Purple & Magenta Floral Waterfalls (Princess Gown & Peacock Tail from 1000099300.jpg)
        [[-1.1, 0x8e44ad], [-0.25, 0xc44569], [0.75, 0x7b52b8]].forEach(([gx, col]) => {
          const gown = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.25, 7), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }));
          gown.position.set(gx, 0.62, 0.42);
          gown.rotation.x = 0.32;
          stage.add(gown);
        });

        // Twin Elaborate Golden-Crimson Phoenix Sculptures with Layered Outstretched Wings
        [-2.25, 2.25].forEach(ox => {
          const ph = new THREE.Group();
          ph.position.set(ox, 0, 0.55);
          const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0xd45d48 }));
          pBody.position.y = 0.45;
          ph.add(pBody);
          [-1, 1].forEach(side => {
            const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.08), goldAccent);
            w1.position.set(side * 0.36, 0.82, 0);
            w1.rotation.z = side * 0.58;
            ph.add(w1);
            const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0xd45d48 }));
            w2.position.set(side * 0.28, 0.62, 0.04);
            w2.rotation.z = side * 0.35;
            ph.add(w2);
          });
          stage.add(ph);
        });

        // Sculpted Bonsai Trees in Stone Planters along the Central Plaza (seen in 1000099303.jpg)
        [[-2.2, 2.9], [-0.9, 3.2], [1.9, 3.2], [3.0, 2.9]].forEach(([bx, bz]) => {
          const bGroup = new THREE.Group();
          bGroup.position.set(bx, 0, bz);
          const pot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.36), new THREE.MeshStandardMaterial({ color: 0x6b6862 }));
          pot.position.y = 0.11;
          bGroup.add(pot);
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.32, 5), new THREE.MeshStandardMaterial({ color: 0x4f3b2c }));
          tr.position.y = 0.32;
          bGroup.add(tr);
          const pad = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 6), new THREE.MeshStandardMaterial({ color: 0x2e5e3e }));
          pad.scale.set(1.25, 0.55, 1.0);
          pad.position.y = 0.52;
          bGroup.add(pad);
          landmarkGroup.add(bGroup);
        });

        landmarkGroup.add(stage);

        // Decorations directly below & in front of the Zone 11 Main Floral Wall (1000099300.jpg & 1000099303.jpg)
        const stageApron = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.35), new THREE.MeshStandardMaterial({ color: 0xc2b59b, roughness: 0.9 }));
        stageApron.position.set(0, 0.07, -0.78);
        stageApron.receiveShadow = true;
        stage.add(stageApron);

        // Row of White Planter Boxes with Vibrant Red, Pink & Yellow Blooms directly below the Main Wall
        for (let i = -2; i <= 2; i++) {
          const px = i * 1.02;
          const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.34), whiteTrim);
          pBox.position.set(px, 0.22, -0.35);
          stage.add(pBox);
          const bloomCol = [0xd9384a, 0xf2c94c, 0xe87ea1, 0x9b59b6, 0xd9384a][i + 2];
          const blooms = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.28), new THREE.MeshStandardMaterial({ color: bloomCol }));
          blooms.position.set(px, 0.38, -0.35);
          stage.add(blooms);
        }

        // Decorative Garden Boulders flanking the Stage Apron
        [[-2.55, -0.95], [2.55, -0.95]].forEach(([rx, rz]) => {
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0x6f7570, roughness: 0.95 }));
          rock.scale.set(1.2, 0.72, 1.0);
          rock.position.set(rx, 0.2, rz);
          stage.add(rock);
        });

        // Canopied Vintage Horse Carriage Photo Prop on the Paved Plaza (1000099303.jpg)
        const carriage = new THREE.Group();
        carriage.position.set(0.35, 0, -1.25);
        const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.48), new THREE.MeshStandardMaterial({ color: 0x3b4f6e }));
        cBody.position.y = 0.36; carriage.add(cBody);
        const cCanopy = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.78, 8, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x4ca68a }));
        cCanopy.rotation.z = Math.PI / 2; cCanopy.position.y = 0.78; carriage.add(cCanopy);
        [[-0.26, 0.26], [0.26, 0.26], [-0.26, -0.26], [0.26, -0.26]].forEach(([wx, wz]) => {
          const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), new THREE.MeshStandardMaterial({ color: 0x2a2d2e }));
          wheel.position.set(wx, 0.17, wz); carriage.add(wheel);
        });
        stage.add(carriage);

        // Water Buffalo Sculpture on the West Lawn beside the Plaza (1000099303.jpg)
        const buffalo = new THREE.Group();
        buffalo.position.set(-1.55, 0, -1.25);
        const bTorso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.3), new THREE.MeshStandardMaterial({ color: 0x3a3d40 }));
        bTorso.position.y = 0.34; buffalo.add(bTorso);
        const bHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.22), new THREE.MeshStandardMaterial({ color: 0x333638 }));
        bHead.position.set(-0.38, 0.42, 0); buffalo.add(bHead);
        [[-0.22, -0.1], [-0.22, 0.1], [0.22, -0.1], [0.22, 0.1]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 5), new THREE.MeshStandardMaterial({ color: 0x2e3133 }));
          leg.position.set(lx, 0.11, lz); buffalo.add(leg);
        });
        stage.add(buffalo);

        // 3. ZONE 2: Grounded Heart Flower Entry Gate (Solid Stone Plinths + Welcome Pad + Grounded Arch)
        const gate = new THREE.Group();
        gate.position.set(-0.6, 0, 6.2);

        // Welcome Carpet / Stone Entry Threshold Pad
        const gatePad = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.06, 0.85), new THREE.MeshStandardMaterial({ color: 0x8f453b, roughness: 0.9 }));
        gatePad.position.y = 0.03;
        gate.add(gatePad);

        // Grounded Left & Right Floral Stone Plinth Pillars (y = 0 to 0.56)
        [-0.75, 0.75].forEach(px => {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.56, 0.38), whiteTrim);
          pillar.position.set(px, 0.28, 0);
          pillar.castShadow = true;
          addInkEdges(pillar, 0xe5c158, 0.5);
          gate.add(pillar);
          const capBloom = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 7), new THREE.MeshStandardMaterial({ color: 0xd45d48 }));
          capBloom.position.set(px, 0.6, 0);
          gate.add(capBloom);
        });

        // Properly Grounded Arch resting directly on top of the 0.56-tall Pillars
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.14, 8, 18, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd45d48, roughness: 0.6 }));
        arch.position.y = 0.52;
        arch.castShadow = true;
        addInkEdges(arch, 0xe5c158, 0.6);
        gate.add(arch);

        // Golden Crown Medallion at Top of Entry Arch
        const archTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldAccent);
        archTop.position.set(0, 1.38, 0);
        gate.add(archTop);

        landmarkGroup.add(gate);

        // 4. ZONE 1: Phòng vé (Ticket Booth Kiosk + Entry Awning at SW Corner of Parking Lot)
        const ticket = new THREE.Group();
        ticket.position.set(-3.2, 0, 9.6);
        const tkBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.82, 0.85), new THREE.MeshStandardMaterial({ color: 0xded3be }));
        tkBody.position.y = 0.41; tkBody.castShadow = true; addInkEdges(tkBody, 0xe5c158, 0.5); ticket.add(tkBody);
        const tkRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 4), new THREE.MeshStandardMaterial({ color: 0x2e5947 }));
        tkRoof.rotation.y = Math.PI / 4; tkRoof.position.y = 1.04; addInkEdges(tkRoof, 0xe5c158, 0.6); ticket.add(tkRoof);
        const tkWindow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.08), new THREE.MeshStandardMaterial({ color: 0x222928 }));
        tkWindow.position.set(0, 0.48, 0.44); ticket.add(tkWindow);
        landmarkGroup.add(ticket);

        // 5. ZONE 8: Đường trái tim (Twin Grounded Heart-Arch Pathways at NW & NE Corners of Central Garden)
        [[-2.5, -3.5], [3.4, -3.5]].forEach(([hx, hz]) => {
          const hp = new THREE.Group();
          hp.position.set(hx, 0, hz);
          [-0.45, 0.45].forEach(ox => {
            const base = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.18), whiteTrim);
            base.position.set(ox, 0.19, 0); hp.add(base);
          });
          const hArch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xe66a88 }));
          hArch.position.y = 0.36; hp.add(hArch);
          landmarkGroup.add(hp);
        });
      }

      // Procedural 3D Mesh Builder for Modular Features
            const _buildingSignTexCache = {};
      function createBuildingSign(iconType, title, subtitle, accentHex) {
        const cacheKey = `${iconType}|${title}|${subtitle}|${accentHex}`;
        let tex = _buildingSignTexCache[cacheKey];
        if (!tex) {
          const canvas = document.createElement('canvas');
          canvas.width = 512;
          canvas.height = 192;
          const ctx = canvas.getContext('2d');

          // Deep sumi-ink signboard background with rounded corners
          ctx.fillStyle = '#131817';
          ctx.beginPath();
          ctx.roundRect(6, 6, 500, 180, 22);
          ctx.fill();

          // Accent outer border + subtle inner gold hairline
          ctx.strokeStyle = accentHex;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.roundRect(10, 10, 492, 172, 20);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(229, 193, 88, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(20, 20, 472, 152, 14);
          ctx.stroke();

          // Circular icon medallion on left
          const cx = 92, cy = 96;
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.beginPath();
          ctx.arc(cx, cy, 52, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = accentHex;
          ctx.lineWidth = 3.5;
          ctx.stroke();

          ctx.save();
          ctx.strokeStyle = '#faf3e0';
          ctx.fillStyle = '#faf3e0';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          if (iconType === 'coffee') {
            // Steaming coffee cup + saucer
            ctx.beginPath();
            ctx.moveTo(cx - 24, cy - 4);
            ctx.lineTo(cx + 16, cy - 4);
            ctx.quadraticCurveTo(cx + 14, cy + 26, cx - 4, cy + 26);
            ctx.quadraticCurveTo(cx - 22, cy + 26, cx - 24, cy - 4);
            ctx.fill();
            // Handle
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(cx + 18, cy + 8, 9, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
            // Saucer
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(cx - 28, cy + 32);
            ctx.lineTo(cx + 22, cy + 32);
            ctx.stroke();
            // Steam wisps
            ctx.strokeStyle = accentHex;
            ctx.lineWidth = 4;
            [-12, -2, 8].forEach(dx => {
              ctx.beginPath();
              ctx.moveTo(cx + dx, cy - 12);
              ctx.quadraticCurveTo(cx + dx - 5, cy - 22, cx + dx + 2, cy - 31);
              ctx.stroke();
            });
          } else if (iconType === 'dining') {
            // Fork (left), plate (center), knife (right)
            ctx.lineWidth = 4.5;
            // Plate
            ctx.strokeStyle = accentHex;
            ctx.beginPath();
            ctx.arc(cx, cy + 2, 20, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, cy + 2, 11, 0, Math.PI * 2);
            ctx.stroke();
            // Fork
            ctx.strokeStyle = '#faf3e0';
            ctx.beginPath();
            ctx.moveTo(cx - 30, cy - 24); ctx.lineTo(cx - 30, cy + 28);
            ctx.moveTo(cx - 36, cy - 24); ctx.lineTo(cx - 36, cy - 8);
            ctx.lineTo(cx - 24, cy - 8); ctx.lineTo(cx - 24, cy - 24);
            ctx.stroke();
            // Knife
            ctx.beginPath();
            ctx.moveTo(cx + 30, cy - 24); ctx.lineTo(cx + 30, cy + 28);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx + 30, cy - 24);
            ctx.quadraticCurveTo(cx + 39, cy - 12, cx + 30, cy + 2);
            ctx.fill();
          } else if (iconType === 'retail') {
            // Shopping bag
            ctx.fillStyle = '#faf3e0';
            ctx.beginPath();
            ctx.roundRect(cx - 22, cy - 8, 44, 38, 6);
            ctx.fill();
            ctx.strokeStyle = accentHex;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(cx, cy - 8, 13, Math.PI, 0);
            ctx.stroke();
            ctx.fillStyle = '#131817';
            ctx.beginPath();
            ctx.arc(cx, cy + 11, 6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Fastfood burger / snack icon
            ctx.fillStyle = accentHex;
            ctx.beginPath();
            ctx.arc(cx, cy - 4, 24, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#faf3e0';
            ctx.fillRect(cx - 26, cy + 1, 52, 8);
            ctx.fillStyle = '#d9534f';
            ctx.fillRect(cx - 24, cy + 11, 48, 7);
            ctx.fillStyle = accentHex;
            ctx.beginPath();
            ctx.roundRect(cx - 24, cy + 20, 48, 9, 4);
            ctx.fill();
          }
          ctx.restore();

          // Text block on right
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#faf6ec';
          ctx.font = '800 50px system-ui, -apple-system, sans-serif';
          ctx.fillText(title, 162, 76);

          ctx.fillStyle = accentHex;
          ctx.font = '700 24px system-ui, -apple-system, sans-serif';
          ctx.fillText(subtitle, 164, 128);

          tex = new THREE.CanvasTexture(canvas);
          tex.anisotropy = 4;
          _buildingSignTexCache[cacheKey] = tex;
        }

        const sg = new THREE.Group();
        const frameW = 1.48, frameH = 0.56;
        // Slim dark metallic backing board
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(frameW, frameH, 0.06),
          new THREE.MeshStandardMaterial({ color: 0x1a1e1d, roughness: 0.5 })
        );
        addInkEdges(board, 0xe5c158, 0.7);
        sg.add(board);

        const faceMat = new THREE.MeshBasicMaterial({ map: tex });
        const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 0.04, frameH - 0.04), faceMat);
        frontFace.position.z = 0.032;
        sg.add(frontFace);

        const backFace = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 0.04, frameH - 0.04), faceMat);
        backFace.position.z = -0.032;
        backFace.rotation.y = Math.PI;
        sg.add(backFace);

        // Brass mounting posts
        const postMat = new THREE.MeshStandardMaterial({ color: 0xc5a044, metalness: 0.45, roughness: 0.35 });
        [-0.48, 0.48].forEach(px => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.38, 6), postMat);
          post.position.set(px, -frameH / 2 - 0.16, 0);
          sg.add(post);
        });
        return sg;
      }

      function createFeatureMesh(item) {
        const g = new THREE.Group();
        g.position.set(item.x, 0, item.z);
        g.rotation.y = (item.rot || 0) * (Math.PI / 2);
        g.userData = { itemId: item.id };

        const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5c158, metalness: 0.65, roughness: 0.28, emissive: 0x8a6918, emissiveIntensity: 0.25 });

        switch (item.type) {
          case 'strawberry_gh': {
            // Translucent Highland Greenhouse with Visible Trellised Crop Rows (1000099301.jpg)
            const floor = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 1.55), new THREE.MeshStandardMaterial({ color: 0x8f7a58 }));
            floor.position.y = 0.04;
            g.add(floor);
            [-0.45, 0, 0.45].forEach(rz => {
              const vines = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.48, 0.2), new THREE.MeshStandardMaterial({ color: 0x3b7a4a }));
              vines.position.set(0, 0.3, rz);
              g.add(vines);
              const fruit = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 0.22), new THREE.MeshStandardMaterial({ color: 0xd9483b }));
              fruit.position.set(0, 0.42, rz);
              g.add(fruit);
            });
            const walls = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.78, 1.55), new THREE.MeshStandardMaterial({ color: 0xa8dec2, transparent: true, opacity: 0.32, roughness: 0.15 }));
            walls.position.y = 0.44;
            addInkEdges(walls, 0x90cfb0, 0.55);
            g.add(walls);
            const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.85, 3), new THREE.MeshStandardMaterial({ color: 0xd4f5e4, transparent: true, opacity: 0.28, roughness: 0.12 }));
            roof.rotation.z = Math.PI / 2;
            roof.position.y = 1.08;
            addInkEdges(roof, 0x6eb891, 0.65);
            g.add(roof);
            // Emerald Berry Ridge Stripe
            const berryTag = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: 0x6eb891, emissive: 0x2e7a52, emissiveIntensity: 0.4 }));
            berryTag.position.y = 1.48;
            g.add(berryTag);
            break;
          }
          case 'tomato_gh': {
            // Trellised Vine Tomato Station modeled directly on 1000099301.jpg (tan ground tarp + vertical stakes + red/amber clusters + harvest ladder)
            const tarp = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.07, 1.55), new THREE.MeshStandardMaterial({ color: 0xd9be8c }));
            tarp.position.y = 0.035;
            g.add(tarp);
            // Tall Vertical Vine Rows with Red & Amber Tomato Clusters
            [-0.48, 0.48].forEach(rz => {
              const vineWall = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.72, 0.18), new THREE.MeshStandardMaterial({ color: 0x2f6e38 }));
              vineWall.position.set(0, 0.42, rz);
              g.add(vineWall);
              for (let tx = -0.55; tx <= 0.55; tx += 0.36) {
                const tom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 7), new THREE.MeshStandardMaterial({ color: tx > 0 ? 0xe03a2f : 0xe87b2c }));
                tom.position.set(tx, 0.48, rz + (rz < 0 ? 0.12 : -0.12));
                g.add(tom);
              }
            });
            // Miniature Bamboo/Steel Harvesting Ladder Frame in center aisle (1000099301.jpg)
            const ladMat = new THREE.MeshStandardMaterial({ color: 0x8f6b43 });
            [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].forEach(([lx, lz]) => {
              const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 5), ladMat);
              post.position.set(lx, 0.34, lz);
              g.add(post);
            });
            // Translucent Glasshouse Shell + Crimson Tomato Ridge Stripe
            const walls = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.82, 1.55), new THREE.MeshStandardMaterial({ color: 0xf0dcd5, transparent: true, opacity: 0.24, roughness: 0.15 }));
            walls.position.y = 0.45;
            addInkEdges(walls, 0xd9483b, 0.55);
            g.add(walls);
            const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.85, 3), new THREE.MeshStandardMaterial({ color: 0xf7eae4, transparent: true, opacity: 0.22, roughness: 0.12 }));
            roof.rotation.z = Math.PI / 2;
            roof.position.y = 1.1;
            addInkEdges(roof, 0xd9483b, 0.65);
            g.add(roof);
            const tomTag = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: 0xd9483b, emissive: 0x8f241b, emissiveIntensity: 0.4 }));
            tomTag.position.y = 1.5;
            g.add(tomTag);
            break;
          }
          case 'pumpkin_gh': {
            // Giant Pumpkin & Gourd Growing Station (Bí ngô khổng lồ 100kg + overhead hanging gourds)
            const bed = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 1.55), new THREE.MeshStandardMaterial({ color: 0x6e533b }));
            bed.position.y = 0.04;
            g.add(bed);
            const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b733e });
            const leaves = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.1, 1.3), vineMat);
            leaves.position.y = 0.12;
            g.add(leaves);
            // Big Round Ribbed Orange Giant Pumpkins sitting on Mulch Pads
            [[-0.5, -0.32, 0.26], [0.42, -0.28, 0.28], [-0.15, 0.34, 0.3], [0.55, 0.32, 0.22]].forEach(([px, pz, rad]) => {
              const pump = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe87a24, roughness: 0.6 }));
              pump.scale.set(1.15, 0.78, 1.15);
              pump.position.set(px, 0.14 + rad * 0.72, pz);
              g.add(pump);
              const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.12, 5), vineMat);
              stem.position.set(px, 0.14 + rad * 1.45, pz);
              g.add(stem);
            });
            // Translucent Glasshouse Shell + Warm Pumpkin-Orange Ridge Stripe
            const walls = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.82, 1.55), new THREE.MeshStandardMaterial({ color: 0xf2e4cc, transparent: true, opacity: 0.24, roughness: 0.15 }));
            walls.position.y = 0.45;
            addInkEdges(walls, 0xe88b35, 0.6);
            g.add(walls);
            const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.85, 3), new THREE.MeshStandardMaterial({ color: 0xf7efe0, transparent: true, opacity: 0.22, roughness: 0.12 }));
            roof.rotation.z = Math.PI / 2;
            roof.position.y = 1.1;
            addInkEdges(roof, 0xe88b35, 0.65);
            g.add(roof);
            const pTag = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: 0xe88b35, emissive: 0x9c5314, emissiveIntensity: 0.45 }));
            pTag.position.y = 1.5;
            g.add(pTag);
            break;
          }
          case 'butterfly_dome': {
            const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x2d3834 }));
            plinth.position.y = 0.11;
            addInkEdges(plinth, 0xe5c158, 0.7);
            g.add(plinth);
            const dome = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.22, roughness: 0.08, depthWrite: false }));
            dome.position.y = 0.22;
            addInkEdges(dome, 0xe5c158, 0.85);
            g.add(dome);
            const core = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x5ca886 }));
            core.position.y = 0.55;
            g.add(core);
            break;
          }
          case 'aquaponics_bay': {
            const tank = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.45, 1.4), new THREE.MeshStandardMaterial({ color: 0x35454a }));
            tank.position.y = 0.225;
            addInkEdges(tank);
            g.add(tank);
            const water = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 1.2), new THREE.MeshStandardMaterial({ color: 0x4d92a8, roughness: 0.15, metalness: 0.2 }));
            water.position.y = 0.46;
            g.add(water);
            const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.45), new THREE.MeshStandardMaterial({ color: 0x6eb891 }));
            rack.position.set(0, 0.65, 0);
            addInkEdges(rack, 0xe5c158, 0.5);
            g.add(rack);
            break;
          }
          case 'biome_bed': {
            const bed = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 1.5), new THREE.MeshStandardMaterial({ color: 0x2e4a3b }));
            bed.position.y = 0.1;
            addInkEdges(bed);
            g.add(bed);
            const colors = [0xd45d48, 0xe5c158, 0xc45e7e, 0x845ec2, 0xf29cb8];
            colors.forEach((col, i) => {
              const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: col }));
              b.position.set(-0.5 + (i % 3) * 0.5, 0.3, -0.35 + Math.floor(i / 3) * 0.65);
              g.add(b);
            });
            break;
          }
          case 'indoor_flower_gh': {
            // Covered Indoor Flower Glasshouse (Zones 3 & 5: rows of vibrant red, pink & yellow potted blooms)
            const floor = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.07, 1.55), new THREE.MeshStandardMaterial({ color: 0x3b473e }));
            floor.position.y = 0.035; g.add(floor);
            const rowCols = [0xe84a5f, 0xf28ca8, 0xf4c430];
            [-0.46, 0, 0.46].forEach((rz, idx) => {
              const bench = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.22, 0.28), new THREE.MeshStandardMaterial({ color: 0x3a6e47 }));
              bench.position.set(0, 0.18, rz); g.add(bench);
              const blooms = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 0.24), new THREE.MeshStandardMaterial({ color: rowCols[idx % 3] }));
              blooms.position.set(0, 0.35, rz); g.add(blooms);
            });
            const walls = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.78, 1.55), new THREE.MeshStandardMaterial({ color: 0xf7e6eb, transparent: true, opacity: 0.24, roughness: 0.12 }));
            walls.position.y = 0.43; addInkEdges(walls, 0xe86f88, 0.5); g.add(walls);
            const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.85, 3), new THREE.MeshStandardMaterial({ color: 0xfff0f5, transparent: true, opacity: 0.22, roughness: 0.12 }));
            roof.rotation.z = Math.PI / 2; roof.position.y = 1.06; addInkEdges(roof, 0xe5c158, 0.55); g.add(roof);
            break;
          }
          case 'hydrangea_bed': {
            // Zone 12 Vườn cẩm tú cầu (Lush green foliage studded with round blue & periwinkle hydrangea heads)
            const base = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 1.68), new THREE.MeshStandardMaterial({ color: 0x2a5236 }));
            base.position.y = 0.07; addInkEdges(base, 0x6b9be0, 0.45); g.add(base);
            const hydCols = [0x6b9be0, 0x8bb4f0, 0x867ae9, 0x5c8ad6];
            for (let r = -1; r <= 1; r++) {
              for (let c = -1; c <= 1; c++) {
                const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ color: hydCols[(Math.abs(r + c)) % 4] }));
                head.position.set(c * 0.52, 0.24, r * 0.46); g.add(head);
              }
            }
            break;
          }
          case 'kids_play': {
            // Zone 4 Khu vui chơi trẻ em (Covered Kids Pavilion + Colorful Rainbow Slide from 1000048007.png)
            const pad = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 1.45), new THREE.MeshStandardMaterial({ color: 0xd9d2c5 }));
            pad.position.y = 0.05; g.add(pad);
            const slideCols = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db];
            slideCols.forEach((col, i) => {
              const lane = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.24), new THREE.MeshStandardMaterial({ color: col }));
              lane.position.set(0.05, 0.36, -0.38 + i * 0.25);
              lane.rotation.z = -0.45;
              g.add(lane);
            });
            const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 1.42), new THREE.MeshStandardMaterial({ color: 0xf7f2e6, transparent: true, opacity: 0.55 }));
            canopy.position.y = 1.02; addInkEdges(canopy, 0xe5c158, 0.6); g.add(canopy);
            [[-0.78, -0.62], [0.78, -0.62], [-0.78, 0.62], [0.78, 0.62]].forEach(([px, pz]) => {
              const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.96, 6), new THREE.MeshStandardMaterial({ color: 0x6b7070 }));
              p.position.set(px, 0.52, pz); g.add(p);
            });
            break;
          }
          case 'lavender_bed': {
            // Low, delicate organic purple salvia/lavender wave with white planter border (proportional to buildings)
            const soil = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.09, 1.6), new THREE.MeshStandardMaterial({ color: 0x2c4733 }));
            soil.position.y = 0.045;
            g.add(soil);
            const curb = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.07), new THREE.MeshStandardMaterial({ color: 0xe6e0d3 }));
            curb.position.set(0, 0.06, 0.8);
            g.add(curb);
            for (let r = -1; r <= 1; r++) {
              for (let c = -2; c <= 2; c++) {
                const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 5), new THREE.MeshStandardMaterial({ color: (c + r) % 2 === 0 ? 0x7e52bd : 0x976ad9 }));
                spike.position.set(c * 0.34, 0.18, r * 0.44);
                g.add(spike);
              }
            }
            break;
          }
          case 'tea_pavilion': {
            // Projecting Red-Roofed Timber Pavilion Porch with Railings & Entry Steps (1000099304.jpg)
            const deck = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.24, 1.65), new THREE.MeshStandardMaterial({ color: 0x6b4830 }));
            deck.position.y = 0.12;
            addInkEdges(deck, 0xe5c158, 0.45);
            g.add(deck);
            const steps = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.32), new THREE.MeshStandardMaterial({ color: 0x543825 }));
            steps.position.set(0, 0.07, 0.94);
            g.add(steps);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(1.32, 0.72, 4), new THREE.MeshStandardMaterial({ color: 0xb84c3d }));
            roof.rotation.y = Math.PI / 4;
            roof.position.y = 1.24;
            roof.castShadow = true;
            addInkEdges(roof, 0xe5c158, 0.7);
            g.add(roof);
            [[-0.65,-0.62],[0.65,-0.62],[-0.65,0.62],[0.65,0.62]].forEach(([px,pz]) => {
              const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.78,6), new THREE.MeshStandardMaterial({ color: 0x4f3524 }));
              col.position.set(px, 0.62, pz);
              g.add(col);
            });
            break;
          }
          case 'gabled_arcade': {
            const v = item.variant || 'default';
            const bodyCol = v === 'cafe' ? 0xede0cc : v === 'restaurant' ? 0xe8d9c0 : v === 'fastfood' ? 0xe8d2ae : 0xcfa982;
            const roofCol = v === 'cafe' ? 0x4f3122 : v === 'restaurant' ? 0xb33f32 : v === 'fastfood' ? 0xb86632 : 0x2e5947;
            const bW = v === 'restaurant' ? 2.15 : 1.88;
            const bH = v === 'restaurant' ? 1.08 : 0.96;
            const bD = v === 'restaurant' ? 1.56 : 1.42;

            const body = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bD), new THREE.MeshStandardMaterial({ color: bodyCol }));
            body.position.y = bH / 2;
            body.castShadow = true;
            addInkEdges(body);
            g.add(body);

            // Dark Arched Portal Doorway
            const archDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 12, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1a1e1d }));
            archDoor.rotation.x = Math.PI / 2;
            archDoor.position.set(0, 0.38, bD / 2 + 0.01);
            g.add(archDoor);

            // Pitched Roof + Glazed Triangular Gable Dormer
            const roofR = v === 'restaurant' ? 1.05 : 0.95;
            const roof = new THREE.Mesh(new THREE.CylinderGeometry(roofR, roofR, bW + 0.06, 3), new THREE.MeshStandardMaterial({ color: roofCol }));
            roof.rotation.z = Math.PI / 2;
            roof.position.y = bH + 0.28;
            roof.castShadow = true;
            addInkEdges(roof, 0xe5c158, 0.6);
            g.add(roof);
            const dormer = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.48, 3), new THREE.MeshStandardMaterial({ color: 0xe8d9a9 }));
            dormer.position.set(0, bH + 0.30, bD / 2 - 0.15);
            addInkEdges(dormer, roofCol, 0.7);
            g.add(dormer);

            if (v === 'cafe') {
              // Warm espresso-and-cream striped café awning + bistro deck with 2 tiny coffee tables
              for (let s = 0; s < 5; s++) {
                const strip = new THREE.Mesh(
                  new THREE.BoxGeometry(0.34, 0.05, 0.42),
                  new THREE.MeshStandardMaterial({ color: s % 2 === 0 ? 0x6b3e26 : 0xf7efe0 })
                );
                strip.position.set(-0.68 + s * 0.34, 0.78, bD / 2 + 0.18);
                strip.rotation.x = 0.28;
                g.add(strip);
              }
              const deck = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.56), new THREE.MeshStandardMaterial({ color: 0x7a563a }));
              deck.position.set(0, 0.03, bD / 2 + 0.32);
              g.add(deck);
              [-0.56, 0.56].forEach(tx => {
                const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 10), new THREE.MeshStandardMaterial({ color: 0xf7efe0 }));
                tTop.position.set(tx, 0.24, bD / 2 + 0.36);
                g.add(tTop);
                const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.2, 6), new THREE.MeshStandardMaterial({ color: 0x2e211b }));
                tLeg.position.set(tx, 0.13, bD / 2 + 0.36);
                g.add(tLeg);
              });
              // 3D Steaming Coffee Cup emblem on front gable
              const cupGroup = new THREE.Group();
              const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.04, 12), new THREE.MeshStandardMaterial({ color: 0xfaf3e0 }));
              cupGroup.add(saucer);
              const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0xfaf3e0 }));
              cup.position.y = 0.11;
              cupGroup.add(cup);
              const coffeeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 10), new THREE.MeshStandardMaterial({ color: 0x4a2a18 }));
              coffeeTop.position.y = 0.195;
              cupGroup.add(coffeeTop);
              const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 10), new THREE.MeshStandardMaterial({ color: 0xfaf3e0 }));
              handle.position.set(0.14, 0.11, 0);
              cupGroup.add(handle);
              cupGroup.position.set(0, bH + 0.62, bD / 2 - 0.12);
              g.add(cupGroup);

              const sign = createBuildingSign('coffee', 'CAFÉ', 'COFFEE & TEA', '#e8a85a');
              sign.position.set(0, bH + 1.26, 0);
              g.add(sign);
            } else if (v === 'restaurant') {
              // Warm glowing dining windows + coral-red veranda lanterns
              const winMat = new THREE.MeshStandardMaterial({ color: 0xffdf99, emissive: 0xd98a2b, emissiveIntensity: 0.55 });
              [-0.68, 0.68].forEach(wx => {
                const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.06), winMat);
                win.position.set(wx, 0.52, bD / 2 + 0.01);
                g.add(win);
              });
              const lanternMat = new THREE.MeshStandardMaterial({ color: 0xe85a47, emissive: 0xd94330, emissiveIntensity: 0.55 });
              [-0.82, -0.35, 0.35, 0.82].forEach(lx => {
                const lant = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), lanternMat);
                lant.position.set(lx, bH - 0.06, bD / 2 + 0.14);
                g.add(lant);
              });
              // 3D Golden Dining Cloche emblem on front gable
              const clocheGroup = new THREE.Group();
              const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.035, 14), goldMat);
              clocheGroup.add(platter);
              const dome = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe6c86e, metalness: 0.55, roughness: 0.25 }));
              dome.position.y = 0.02;
              clocheGroup.add(dome);
              const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), goldMat);
              knob.position.y = 0.22;
              clocheGroup.add(knob);
              clocheGroup.position.set(0, bH + 0.64, bD / 2 - 0.12);
              g.add(clocheGroup);

              const sign = createBuildingSign('dining', 'SAN HÔ ĐỎ', 'RESTAURANT', '#f07864');
              sign.position.set(0, bH + 1.38, 0);
              g.add(sign);
            } else if (v === 'retail') {
              // Sage & cream market awning + Retail rooftop signboard
              for (let s = 0; s < 5; s++) {
                const strip = new THREE.Mesh(
                  new THREE.BoxGeometry(0.34, 0.05, 0.36),
                  new THREE.MeshStandardMaterial({ color: s % 2 === 0 ? 0x2e5947 : 0xf4ecd8 })
                );
                strip.position.set(-0.68 + s * 0.34, 0.78, bD / 2 + 0.16);
                strip.rotation.x = 0.28;
                g.add(strip);
              }
              const sign = createBuildingSign('retail', 'RETAIL', 'LOCAL GOODS', '#7fd4a8');
              sign.position.set(0, bH + 1.24, 0);
              g.add(sign);
            } else if (v === 'fastfood') {
              // Terracotta & cream takeaway canopy + serving counter + Fastfood signboard
              for (let s = 0; s < 5; s++) {
                const strip = new THREE.Mesh(
                  new THREE.BoxGeometry(0.34, 0.05, 0.38),
                  new THREE.MeshStandardMaterial({ color: s % 2 === 0 ? 0xc95b2b : 0xfaf0d7 })
                );
                strip.position.set(-0.68 + s * 0.34, 0.78, bD / 2 + 0.17);
                strip.rotation.x = 0.28;
                g.add(strip);
              }
              const counter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 0.24), new THREE.MeshStandardMaterial({ color: 0x6e472c }));
              counter.position.set(0, 0.16, bD / 2 + 0.14);
              g.add(counter);
              const sign = createBuildingSign('fastfood', 'FASTFOOD', 'SNACKS & DRINKS', '#f29b4b');
              sign.position.set(0, bH + 1.24, 0);
              g.add(sign);
            }
            break;
          }
          case 'homestay_cabin': {
            const body = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.78, 1.3), new THREE.MeshStandardMaterial({ color: 0xded0bc }));
            body.position.y = 0.39;
            body.castShadow = true;
            addInkEdges(body);
            g.add(body);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.58, 4), new THREE.MeshStandardMaterial({ color: 0xb86442 }));
            roof.rotation.y = Math.PI / 4;
            roof.position.y = 1.06;
            addInkEdges(roof, 0xe5c158, 0.6);
            g.add(roof);
            break;
          }
          case 'cold_chain': {
            const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.05, 1.65), new THREE.MeshStandardMaterial({ color: 0x5c727d }));
            body.position.y = 0.525;
            body.castShadow = true;
            addInkEdges(body, 0xe5c158, 0.55);
            g.add(body);
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.1, 1.68), goldMat);
            stripe.position.y = 0.92;
            g.add(stripe);
            break;
          }
          case 'windmill': {
            // Iconic Tall Green-Clad Dutch Windmill with Circular Plaque & Lattice Sails (1000099302.jpg)
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.76, 2.15, 10), new THREE.MeshStandardMaterial({ color: 0x355e40 }));
            tower.position.y = 1.08;
            tower.castShadow = true;
            addInkEdges(tower, 0xe5c158, 0.55);
            g.add(tower);
            const cap = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.62, 10), new THREE.MeshStandardMaterial({ color: 0x5e3c2c }));
            cap.position.y = 2.46;
            g.add(cap);
            const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), goldMat);
            plaque.rotation.x = Math.PI / 2;
            plaque.position.set(0, 1.55, 0.56);
            g.add(plaque);
            const blades = new THREE.Group();
            blades.position.set(0, 2.02, 0.54);
            const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.05), goldMat);
            const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 0.05), goldMat);
            blades.add(b1, b2);
            blades.rotation.z = 0.4;
            blades.userData.isWindmillBlades = true;
            g.add(blades);
            break;
          }
          case 'gold_seam': {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.96), new THREE.MeshStandardMaterial({ color: 0x262c2a }));
            slab.position.y = 0.04;
            g.add(slab);
            const seam = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.11, 0.22), goldMat);
            seam.position.y = 0.055;
            g.add(seam);
            break;
          }
          case 'pine_grove': {
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x5c4636 }));
            trunk.position.y = 0.3;
            g.add(trunk);
            const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 7), new THREE.MeshStandardMaterial({ color: 0x3b694d }));
            cone1.position.y = 0.95;
            cone1.castShadow = true;
            addInkEdges(cone1);
            g.add(cone1);
            const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 7), new THREE.MeshStandardMaterial({ color: 0x4f8262 }));
            cone2.position.y = 1.45;
            g.add(cone2);
            break;
          }
        }

        // Selection Halo
        if (state.selectedObjId === item.id) {
          const halo = new THREE.Mesh(
            new THREE.RingGeometry(0.95, 1.15, 24),
            new THREE.MeshBasicMaterial({ color: 0xe5c158, side: THREE.DoubleSide })
          );
          halo.rotation.x = -Math.PI / 2;
          halo.position.y = 0.08;
          g.add(halo);
        }

        return g;
      }

      function getReplacedBaselineIds() {
        const replaced = new Set();
        Object.keys(TRACK_REPLACEMENTS).forEach(trackId => {
          if (state.plannedActive[trackId]) {
            TRACK_REPLACEMENTS[trackId].forEach(id => replaced.add(id));
          }
        });
        return replaced;
      }

      function tagPlanned(obj, info) {
        obj.userData.plannedInfo = info;
        return obj;
      }

      // Summary map for user-placed planned modules from Site Palette
      const MODULE_TRACK_SUMMARIES = {
        tomato_gh: {
          badge: 'Zone 6 · Active Agro Production',
          color: '#d9483b',
          title: 'Trellised Tomato Growing Station',
          what: 'Highland glasshouse bay with tall staked cherry & vine tomatoes, tan ground tarps, drip irrigation lines, and a center harvesting ladder.',
          why: 'Core agritourism & clean-vegetable station in Khu Canh Nông where visitors observe safe highland cultivation and harvest produce.',
          specs: ['Trellised Vine Tomatoes', 'Drip Irrigation', 'Zone 6 Agro']
        },
        pumpkin_gh: {
          badge: 'Zone 6 · Signature Agro Attraction',
          color: '#e88b35',
          title: 'Giant Pumpkin & Gourd Station',
          what: 'Dedicated production bay cultivating 40 Vạn Thành’s famous giant pumpkins (up to ~100 kg), ornamental gourds, and pepino melons.',
          why: 'One of KDL Vạn Hoa’s highest-engagement family check-in stops bridging commercial agriculture with educational farm tours.',
          specs: ['Giant 100kg Pumpkins', 'Ornamental Gourds', 'Zone 6 Agro']
        },
        strawberry_gh: {
          badge: 'Track 01 · Zones 6 & 7',
          color: '#6eb891',
          title: 'Highland Strawberry High-Tunnel',
          what: 'Baguio/La Trinidad-grade elevated coco-peat trough bay growing certified ≥8–10mm strawberry crowns across 4 cultivars.',
          why: 'Replaces ad-hoc raw-manure beds to eliminate root burn, stabilize berry size & ≥9–11% Brix sweetness, and isolate Grade A commercial fruit from tourist traffic.',
          specs: ['EC 1.2–1.8 · pH 5.5–6.2', '5–7 Berries / Truss', 'Grade A Saigon B2B']
        },
        cold_chain: {
          badge: 'Track 01 · Zone 7',
          color: '#6eb891',
          title: '4–8°C Cold-Chain Packing Hub',
          what: 'Dedicated Grade A/B/C sorting, clamshell packing, and rapid pre-cooling station positioned right beside Zone 6.',
          why: 'Pre-cools berries and Lollo Rosso within 2 hours of morning harvest so produce arrives crisp on the midnight Saigon truck without spoilage.',
          specs: ['4–8°C Pre-Cool (<2h)', 'Grade A / B / C Split', 'Midnight Saigon Truck']
        },
        butterfly_dome: {
          badge: 'Track 02 · Zone 5 Retrofit',
          color: '#e5c158',
          title: 'Heated Butterfly Conservatory Dome',
          what: 'A 2,000-pax climate-buffered glass flight house holding 24–30°C & 70–85% RH with double-door airlocks and thermal mass.',
          why: 'Overcomes Đà Lạt’s cool 11–14°C mornings and shields native butterflies from neighboring Vạn Thành farm pesticide drift.',
          specs: ['24–30°C · 70–85% RH', '2,000-Pax Pathways', 'Pesticide-Drift Netting']
        },
        tea_pavilion: {
          badge: 'Track 02 · Zone 5 East',
          color: '#e5c158',
          title: 'Botanical Tea Party Garden',
          what: 'Ambient outdoor timber tea pavilion framed by nectar-rich lantana, pentas, ixora, and zinnia beds.',
          why: 'Extends visitor dwell time right outside the Butterfly Conservatory and drives high-margin botanical tea & pastry spend.',
          specs: ['Outdoor Tea Service', 'Nectar Pollinator Border', 'Zone 5 Sub-Zone 3']
        },
        aquaponics_bay: {
          badge: 'Track 03 · Zone 6 → Zones 14–16',
          color: '#4d92a8',
          title: 'Closed-Loop Aquaponics & Microgreens',
          what: 'Integrated highland fish raceways, bio-filtration, and food-safe microgreens racks alongside gourds and Lollo Rosso.',
          why: 'Closes the farm-to-table loop—supplying daily living greens to San Hô Đỏ Restaurant & café while adding high-margin Saigon B2B greens.',
          specs: ['Cool-Tolerant Fish', 'Backup Aeration', 'San Hô Đỏ + B2B']
        },
        biome_bed: {
          badge: 'Track 04 · Zones 10 & 12',
          color: '#d45d48',
          title: 'World Floral Biome Showcase',
          what: 'MARD-cleared global botanical region with custom regional substrates and bilingual educational signage.',
          why: 'Pivots the park beyond standard Đà Lạt hydrangeas into a cohesive 5-region living showcase linked to Zone 5 butterfly pollinators.',
          specs: ['MARD-Cleared Flora', 'Zero Invasive Species', '2,000-Pax Flow']
        },
        gold_seam: {
          badge: 'Track 04 · Park-Wide Flow',
          color: '#e5c158',
          title: '2,000-Pax Kintsugi Walkway',
          what: 'Wide, slip-resistant stone spine connecting the main gate, central Statue of Liberty plaza, Butterfly Conservatory, and World Biomes.',
          why: 'Absorbs 09:00–11:30 tour-bus peak crushes smoothly without guests trampling floral beds or bottlenecking.',
          specs: ['09:00–11:30 Bus Rush', 'Slip-Resistant Surface', 'Unified Guest Loop']
        },
        homestay_cabin: {
          badge: 'Phase 0/1 · East Ridge',
          color: '#c9a679',
          title: '7-House Homestay & AOR Refresh',
          what: 'Boutique highland guest villas along the eastern Cổng phụ ridge paired with dedicated daily floral maintenance.',
          why: 'Eliminates "Not My Job" deflection on wilted homestay pathways by assigning named staff AORs and written 07:00/17:00 checklists.',
          specs: ['7-House Homestay', 'Named Staff AORs', 'Daily Floral Refresh']
        }
      };

      // Rebuild Planned Masterplan Zones (COMPLETE REPLACEMENT of replaced baseline structures)
      function rebuildPlannedOverlays() {
        while (plannedOverlayGroup.children.length) plannedOverlayGroup.remove(plannedOverlayGroup.children[0]);

        const goldGlowMat = new THREE.MeshStandardMaterial({
          color: 0xe5c158, metalness: 0.6, roughness: 0.25, emissive: 0xb8891f, emissiveIntensity: 0.42
        });
        const glassMat = new THREE.MeshStandardMaterial({
          color: 0xc2f0dc, transparent: true, opacity: 0.36, roughness: 0.12, metalness: 0.1
        });

        // ===== TRACK 1: Complete Baguio/La Trinidad Strawberry Complex (Zones 6 & 7) =====
        if (state.plannedActive.track1) {
          // Upgraded Zone 6 Production Area: Dedicated Baguio Strawberry High-Tunnels + Preserved Giant Pumpkin & Tomato Stations
          const berryBays = state.plannedActive.track3
            ? [[-8.2, -7.2], [-8.2, -9.3]]
            : [[-5.8, -7.2], [-8.2, -7.2], [-8.2, -9.3]];

          // Dedicated Upgraded Giant Pumpkin Station & Trellised Tomato Station on the NW side of Zone 6
          const pStation = createFeatureMesh({ id: 'planned_t1_pumpkin', type: 'pumpkin_gh', x: -10.5, z: -7.2, rot: 0 });
          plannedOverlayGroup.add(tagPlanned(pStation, MODULE_TRACK_SUMMARIES.pumpkin_gh));

          const tStation = createFeatureMesh({ id: 'planned_t1_tomato', type: 'tomato_gh', x: -10.5, z: -9.3, rot: 0 });
          plannedOverlayGroup.add(tagPlanned(tStation, MODULE_TRACK_SUMMARIES.tomato_gh));

          berryBays.forEach(([bx, bz]) => {
            const bay = new THREE.Group();
            bay.position.set(bx, 0, bz);
            // Concrete floor pad
            const pad = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 1.7), new THREE.MeshStandardMaterial({ color: 0x26332e }));
            pad.position.y = 0.06;
            bay.add(pad);
            // 3 Elevated Coco-Peat Trough Rows with emerald foliage & crimson berries
            [-0.48, 0, 0.48].forEach(rz => {
              const trough = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.34, 0.24), new THREE.MeshStandardMaterial({ color: 0x3b8a62 }));
              trough.position.set(0, 0.35, rz);
              bay.add(trough);
              const berryStrip = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 0.26), new THREE.MeshStandardMaterial({ color: 0xd44b4b }));
              berryStrip.position.set(0, 0.54, rz);
              bay.add(berryStrip);
            });
            // Arch glass high-tunnel shell + gold ridge
            const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 2.0, 12, 1, false, 0, Math.PI), glassMat);
            tunnel.rotation.z = Math.PI / 2;
            tunnel.position.y = 0.22;
            addInkEdges(tunnel, 0x6eb891, 0.6);
            bay.add(tunnel);
            const ridge = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.06, 0.06), goldGlowMat);
            ridge.position.y = 1.09;
            bay.add(ridge);
            plannedOverlayGroup.add(tagPlanned(bay, MODULE_TRACK_SUMMARIES.strawberry_gh));
          });

          // EC/pH Drip Fertigation Nutrient Tanks
          [-4.2, -4.9].forEach(tx => {
            const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.95, 12), new THREE.MeshStandardMaterial({ color: 0x3b7a8c, roughness: 0.3 }));
            tank.position.set(tx, 0.48, -9.2);
            addInkEdges(tank, 0xe5c158, 0.7);
            plannedOverlayGroup.add(tagPlanned(tank, {
              badge: 'Track 01 · Fertigation Telemetry',
              color: '#6eb891',
              title: 'EC / pH Drip Fertigation Station',
              what: 'Calibrated nutrient mixing tanks feeding drip emitters across all Zone 6 strawberry troughs.',
              why: 'Replaces scoop-guessed feeding and raw horse manure with weather-adjusted EC 1.2–1.8 and pH 5.5–6.2 dosing for uniform sweetness.',
              specs: ['EC 1.2–1.8', 'pH 5.5–6.2', 'Zero Raw Manure']
            }));
          });

          // Upgraded Zone 7: 4–8°C Cold-Chain Packing & Saigon B2B Hub
          const z7 = new THREE.Group();
          z7.position.set(-2.2, 0, -7.2);
          const coldBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.9), new THREE.MeshStandardMaterial({ color: 0x456370, roughness: 0.35 }));
          coldBody.position.y = 0.58;
          coldBody.castShadow = true;
          addInkEdges(coldBody, 0xe5c158, 0.8);
          z7.add(coldBody);
          const coldRoof = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.14, 2.02), goldGlowMat);
          coldRoof.position.y = 1.2;
          z7.add(coldRoof);
          plannedOverlayGroup.add(tagPlanned(z7, MODULE_TRACK_SUMMARIES.cold_chain));

          // Dedicated Isolated Cold-Chain Transfer Corridor (Zone 6 -> Zone 7)
          const coldLane = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.1, 0.38), new THREE.MeshStandardMaterial({ color: 0x6eb891, emissive: 0x3b8a62, emissiveIntensity: 0.45 }));
          coldLane.position.set(-6.0, 0.06, -8.25);
          plannedOverlayGroup.add(tagPlanned(coldLane, MODULE_TRACK_SUMMARIES.cold_chain));
        }

        // ===== TRACK 2: Complete Zone 5 Heated Butterfly Conservatory & Tea Garden =====
        if (state.plannedActive.track2) {
          const z5Pad = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0x203029 }));
          z5Pad.position.set(-7.8, 0.07, -3.8);
          addInkEdges(z5Pad, 0xe5c158, 0.85);
          plannedOverlayGroup.add(tagPlanned(z5Pad, MODULE_TRACK_SUMMARIES.butterfly_dome));

          // Sub-zone 1: Grand Heated Butterfly Flight Dome (24–30°C)
          const dome = createFeatureMesh({ id: 'planned_t2_dome', type: 'butterfly_dome', x: -7.8, z: -3.8, rot: 0 });
          dome.scale.set(1.75, 1.75, 1.75);
          plannedOverlayGroup.add(tagPlanned(dome, MODULE_TRACK_SUMMARIES.butterfly_dome));

          // Sub-zone 2: West Propagation & Emergence Glasshouse + Thermal Mass Water Wall
          const propGroup = new THREE.Group();
          propGroup.position.set(-10.3, 0, -3.8);
          const prop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 1.65), glassMat);
          prop.position.y = 0.62;
          addInkEdges(prop, 0xe5c158, 0.8);
          propGroup.add(prop);
          const thermalPool = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 1.25), new THREE.MeshStandardMaterial({ color: 0x4d92a8, roughness: 0.15 }));
          thermalPool.position.y = 0.22;
          propGroup.add(thermalPool);
          plannedOverlayGroup.add(tagPlanned(propGroup, {
            badge: 'Track 02 · Zone 5 West',
            color: '#e5c158',
            title: 'Host Nursery & Emergence Room',
            what: 'Organic host-plant nursery (citrus, curry leaf, passionflower), caterpillar rearing racks, emergence cage, and thermal-mass water basin.',
            why: 'Keeps butterfly populations self-sustaining with zero pesticide residue while holding overnight passive solar heat.',
            specs: ['Organic Host Nursery', 'Thermal Mass Water', 'Licensed Native Pupae']
          }));

          // Sub-zone 3: East Botanical Tea Conservatory Gazebo with Table & Two Seats
          const gazebo = new THREE.Group();
          gazebo.position.set(-5.25, 0, -3.8);
          const woodDark = new THREE.MeshStandardMaterial({ color: 0x6b4730, roughness: 0.8 });
          const woodWarm = new THREE.MeshStandardMaterial({ color: 0xa67851, roughness: 0.75 });
          const cushionMat = new THREE.MeshStandardMaterial({ color: 0xf2e6d0, roughness: 0.85 });

          // Hexagonal Raised Timber Gazebo Deck + Step
          const gDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.16, 6), woodWarm);
          gDeck.position.y = 0.20;
          gDeck.castShadow = true;
          gDeck.receiveShadow = true;
          addInkEdges(gDeck, 0xe5c158, 0.65);
          gazebo.add(gDeck);

          // 6 Slender Timber Gazebo Columns + Open Lattice Railings
          for (let p = 0; p < 6; p++) {
            const ang = (p / 6) * Math.PI * 2;
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.96, 6), woodDark);
            col.position.set(Math.cos(ang) * 0.82, 0.74, Math.sin(ang) * 0.82);
            col.castShadow = true;
            gazebo.add(col);
          }
          // Tiered Terracotta & Gold-Finial Hexagonal Gazebo Roof
          const gRoof = new THREE.Mesh(new THREE.ConeGeometry(1.16, 0.56, 6), new THREE.MeshStandardMaterial({ color: 0xb84c3d, roughness: 0.72 }));
          gRoof.position.y = 1.48;
          gRoof.castShadow = true;
          addInkEdges(gRoof, 0xe5c158, 0.75);
          gazebo.add(gRoof);
          const gFinial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), goldGlowMat);
          gFinial.position.y = 1.80;
          gazebo.add(gFinial);

          // Helper: Round Botanical Tea Table + Two Seats facing each other
          function buildTeaTableAndTwoSeats(tx, ty, tz, rotY = 0) {
            const set = new THREE.Group();
            set.position.set(tx, ty, tz);
            set.rotation.y = rotY;
            // Round Tea Table (base, stem, tabletop, miniature teapot & two cups)
            const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.04, 10), woodDark);
            tBase.position.y = 0.02; set.add(tBase);
            const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.28, 8), woodDark);
            tStem.position.y = 0.16; set.add(tStem);
            const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14), woodWarm);
            tTop.position.y = 0.31; tTop.castShadow = true; set.add(tTop);
            const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshStandardMaterial({ color: 0xf7f2e6 }));
            teapot.position.set(0, 0.37, 0); set.add(teapot);
            [-0.12, 0.12].forEach(cx => {
              const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.035, 8), new THREE.MeshStandardMaterial({ color: 0xe5c158 }));
              cup.position.set(cx, 0.35, 0.03); set.add(cup);
            });
            // Two Garden Seats flanking the Table
            [-0.44, 0.44].forEach(sx => {
              const chair = new THREE.Group();
              chair.position.set(sx, 0, 0);
              const seat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.22), cushionMat);
              seat.position.y = 0.20; chair.add(seat);
              const back = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.22), woodDark);
              back.position.set(sx < 0 ? -0.095 : 0.095, 0.33, 0); chair.add(back);
              [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]].forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.20, 5), woodDark);
                leg.position.set(lx, 0.10, lz); chair.add(leg);
              });
              set.add(chair);
            });
            return set;
          }

          // Place Two Seats & Tea Table inside the Gazebo + a Nectar Flower Border around it
          gazebo.add(buildTeaTableAndTwoSeats(0, 0.28, 0, 0.3));
          const nectarCols = [0xe85d38, 0xf4c430, 0xd9487b, 0x9b59b6];
          for (let n = 0; n < 8; n++) {
            const na = (n / 8) * Math.PI * 2 + 0.2;
            const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({ color: nectarCols[n % 4] }));
            bush.position.set(Math.cos(na) * 1.06, 0.22, Math.sin(na) * 1.06);
            gazebo.add(bush);
          }
          plannedOverlayGroup.add(tagPlanned(gazebo, MODULE_TRACK_SUMMARIES.tea_pavilion));

          // Also place a cozy Two-Seat Tea Table right on the Conservatory Terrace beside the Dome
          const terraceSeating = buildTeaTableAndTwoSeats(-6.35, 0.14, -3.15, -0.4);
          plannedOverlayGroup.add(tagPlanned(terraceSeating, MODULE_TRACK_SUMMARIES.tea_pavilion));

          // 14 Colorful Flying Butterflies with Two Small Triangular Wings fluttering INSIDE the Heated Glass Dome
          const bfColors = [0xff7b29, 0x38bdf8, 0xfacc15, 0xf472b6, 0x4ade80, 0xc084fc, 0xfb7185];
          function makeTriWingGeo(side) {
            const g = new THREE.BufferGeometry();
            const verts = new Float32Array([
              0, 0, 0.045,
              side * 0.14, 0.03, 0.095,
              side * 0.11, 0.01, -0.075
            ]);
            g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
            g.computeVertexNormals();
            return g;
          }
          const leftWingGeo = makeTriWingGeo(-1);
          const rightWingGeo = makeTriWingGeo(1);

          for (let i = 0; i < 14; i++) {
            const bf = new THREE.Group();
            const col = bfColors[i % bfColors.length];
            const wingMat = new THREE.MeshStandardMaterial({
              color: col,
              emissive: col,
              emissiveIntensity: 0.32,
              roughness: 0.35,
              side: THREE.DoubleSide
            });
            const body = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.09, 5), new THREE.MeshStandardMaterial({ color: 0x241e1b }));
            body.rotation.x = Math.PI / 2;
            bf.add(body);

            const wingL = new THREE.Mesh(leftWingGeo, wingMat);
            const wingR = new THREE.Mesh(rightWingGeo, wingMat);
            bf.add(wingL);
            bf.add(wingR);

            const rOrb = 0.38 + (i % 4) * 0.21; // Strictly inside the r=1.575 glass dome!
            const baseY = 0.56 + (i % 3) * 0.26;
            const phase = i * 0.92;
            bf.position.set(-7.8 + Math.cos(phase) * rOrb, baseY, -3.8 + Math.sin(phase) * rOrb);
            bf.userData = {
              isButterfly: true,
              centerX: -7.8,
              centerZ: -3.8,
              rOrb,
              baseY,
              phase,
              speed: 0.75 + (i % 3) * 0.22,
              flapSpeed: 13 + (i % 4) * 2.2,
              wingL,
              wingR
            };
            plannedOverlayGroup.add(tagPlanned(bf, MODULE_TRACK_SUMMARIES.butterfly_dome));
          }
        }

        // ===== TRACK 3: Complete Aquaponics & Microgreens Greenhouse (Zone 6 SE -> F&B) =====
        if (state.plannedActive.track3) {
          const aquaGroup = new THREE.Group();
          aquaGroup.position.set(-5.8, 0, -7.2);
          const shell = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.8), glassMat);
          shell.position.y = 0.56;
          addInkEdges(shell, 0x4d92a8, 0.85);
          aquaGroup.add(shell);

          [-0.42, 0.42].forEach(tz => {
            const basin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.35, 0.62), new THREE.MeshStandardMaterial({ color: 0x3b869e, roughness: 0.15 }));
            basin.position.set(0, 0.26, tz);
            aquaGroup.add(basin);
            const greens = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.42), new THREE.MeshStandardMaterial({ color: 0x74d19c }));
            greens.position.set(0, 0.52, tz);
            aquaGroup.add(greens);
          });
          plannedOverlayGroup.add(tagPlanned(aquaGroup, MODULE_TRACK_SUMMARIES.aquaponics_bay));

          const curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(-5.8, 0.8, -7.2),
            new THREE.Vector3(2.2, 3.2, 0.5),
            new THREE.Vector3(3.2, 1.0, 8.0)
          );
          plannedOverlayGroup.add(new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
            new THREE.LineBasicMaterial({ color: 0x56b8d4 })
          ));
        }

        // ===== TRACK 4: Unified, Fluidly Blended "Flowers Around the World" Masterplan (Zero Grid Boxes) =====
        if (state.plannedActive.track4) {
          // Helper: Rounded Rectangle 2D Shape for organic, seamless ground carpets
          function makeRoundedRectShape(w, h, r) {
            const s = new THREE.Shape();
            const x = -w / 2, y = -h / 2;
            s.moveTo(x + r, y);
            s.lineTo(x + w - r, y);
            s.quadraticCurveTo(x + w, y, x + w, y + r);
            s.lineTo(x + w, y + h - r);
            s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            s.lineTo(x + r, y + h);
            s.quadraticCurveTo(x, y + h, x, y + h - r);
            s.lineTo(x, y + r);
            s.quadraticCurveTo(x, y, x + r, y);
            return s;
          }

          // =========================================================================
          // UNIFIED CENTRAL PLAZA (ZONE 10): 4 SEAMLESSLY BLENDED GARDENS MELTED INTO ONE
          // Centered directly around the Statue of Liberty (0.5, -0.6) — no grid boxes!
          // =========================================================================
          const centralMaster = new THREE.Group();
          centralMaster.position.set(0.5, 0, -0.6);

          // 1. Single Continuous Organic Garden Carpet (7.1 × 5.7, soft rounded corners)
          const outerGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(7.1, 5.7, 1.35), { depth: 0.10, bevelEnabled: false });
          outerGeo.rotateX(Math.PI / 2);
          const outerCarpet = new THREE.Mesh(outerGeo, new THREE.MeshStandardMaterial({ color: 0x2d3a30, roughness: 0.94 }));
          outerCarpet.position.y = 0.10;
          outerCarpet.receiveShadow = true;
          centralMaster.add(outerCarpet);

          // Subtle Kintsugi Gold Perimeter Ribbon outlining the unified central garden
          const outerOutlinePts = makeRoundedRectShape(7.14, 5.74, 1.37).getPoints(48).map(p => new THREE.Vector3(p.x, 0.115, p.y));
          outerOutlinePts.push(outerOutlinePts[0].clone());
          centralMaster.add(new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(outerOutlinePts),
            new THREE.LineBasicMaterial({ color: 0xe5c158, transparent: true, opacity: 0.72 })
          ));

          // 2. Seamless Flush-Level Biome Ground Layers (organic overlapping sectors that melt together)
          const makeSectorFloor = (xMin, xMax, zMin, zMax, rad, color, yPos) => {
            const w = xMax - xMin, h = zMax - zMin;
            const g = new THREE.ExtrudeGeometry(makeRoundedRectShape(w, h, rad), { depth: 0.03, bevelEnabled: false });
            g.rotateX(Math.PI / 2);
            const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));
            m.position.set((xMin + xMax) / 2, yPos, (zMin + zMax) / 2);
            m.receiveShadow = true;
            return m;
          };

          // --- QUADRANT NW: EUROPE · FRENCH VERSAILLES BOXWOOD LABYRINTH (melds into SW Med & NE Japan) ---
          const frenchGroup = new THREE.Group();
          frenchGroup.add(makeSectorFloor(-3.42, 0.18, -2.72, 0.12, 0.95, 0xc7bea9, 0.125));

          const boxwoodMat = new THREE.MeshStandardMaterial({ color: 0x234d31, roughness: 0.86 });
          const boxwoodTrimMat = new THREE.MeshStandardMaterial({ color: 0x336b45, roughness: 0.82 });
          const addMazeWall = (w, d, x, z, h = 0.25, rotY = 0) => {
            const wg = new THREE.Group();
            wg.position.set(x, 0.125, z);
            wg.rotation.y = rotY;
            const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxwoodMat);
            wall.position.y = h / 2;
            wall.castShadow = true;
            wg.add(wall);
            const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.015, 0.035, d + 0.015), boxwoodTrimMat);
            top.position.y = h + 0.015;
            wg.add(top);
            frenchGroup.add(wg);
          };

          // Flowing Concentric & Geometric French Boxwood Maze Walls scaled proportionally to the Liberty monument
          // Outer NW labyrinth perimeter with open garden passages
          addMazeWall(1.45, 0.09, -2.35, -2.52);
          addMazeWall(0.95, 0.09, -0.65, -2.52);
          addMazeWall(0.09, 1.05, -3.22, -1.96);
          addMazeWall(0.09, 0.98, -3.22, -0.65);

          // Inner labyrinth corridors wrapping gracefully around the French Fountain Rotunda at (-2.12, -1.48)
          addMazeWall(1.18, 0.08, -2.28, -2.20, 0.23);
          addMazeWall(0.08, 0.82, -2.90, -1.75, 0.23);
          addMazeWall(0.08, 0.78, -2.90, -0.72, 0.23);
          addMazeWall(0.92, 0.08, -2.36, -0.34, 0.23);
          addMazeWall(0.68, 0.08, -1.18, -2.18, 0.22);
          addMazeWall(0.08, 0.62, -1.36, -1.62, 0.22);
          addMazeWall(0.58, 0.08, -2.22, -0.82, 0.22);
          addMazeWall(0.08, 0.56, -2.56, -1.42, 0.21);
          addMazeWall(0.52, 0.08, -1.84, -1.92, 0.21);

          // Curved Broderie Floral Scrolls (crimson & gold tulips/roses) nestled inside the labyrinth alcoves
          [
            [-3.06, -1.98, 0xd9384a], [-3.06, -0.88, 0xf2c94c],
            [-2.22, -2.36, 0xf2c94c], [-1.10, -2.36, 0xd9384a],
            [-2.38, -0.58, 0xd9384a], [-1.62, -2.06, 0xf2c94c]
          ].forEach(([fx, fz, col]) => {
            const bloom = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.34), new THREE.MeshStandardMaterial({ color: col }));
            bloom.position.set(fx, 0.18, fz);
            frenchGroup.add(bloom);
          });

          // Proportionally Scaled Classical Marble Fountain Rotunda inside the French Maze
          const fRot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0xe6dfd0 }));
          fRot.position.set(-2.06, 0.14, -1.38);
          frenchGroup.add(fRot);
          const fBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xf0ece1 }));
          fBasin.position.set(-2.06, 0.23, -1.38);
          frenchGroup.add(fBasin);
          const fWater = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), new THREE.MeshStandardMaterial({ color: 0x6bc1db }));
          fWater.position.set(-2.06, 0.31, -1.38);
          frenchGroup.add(fWater);
          const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.075, 0.36, 8), new THREE.MeshStandardMaterial({ color: 0xf0ece1 }));
          fSpire.position.set(-2.06, 0.48, -1.38);
          frenchGroup.add(fSpire);

          // Delicate White & Rose Entrance Archway on the North-West Promenade
          const roseArch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf5dce2 }));
          roseArch.position.set(-1.38, 0.32, -2.52);
          frenchGroup.add(roseArch);

          centralMaster.add(tagPlanned(frenchGroup, {
            badge: 'Track 04 · Biome 01 (Unified West-North)',
            color: '#d9384a',
            title: 'Europe · French Boxwood Labyrinth',
            what: 'Continuous French Versailles boxwood hedge maze with winding limestone corridors, tulip broderie inlays, rose arch, and marble fountain.',
            why: 'Melts seamlessly into the circular Statue of Liberty promenade and flows directly into the Mediterranean and Japanese gardens.',
            specs: ['French Hedge Maze', 'Marble Fountain', 'Unified Promenade']
          }));

          // --- QUADRANT SW: MEDITERRANEAN · SUN-WARMED LAVENDER & CYPRESS TERRACE (melded directly to French Maze) ---
          const medGroup = new THREE.Group();
          medGroup.add(makeSectorFloor(-3.42, 0.18, -0.14, 2.72, 0.95, 0xc99c74, 0.123));

          // Seamless Terracotta Arched Transition Portal connecting French Labyrinth directly to Mediterranean
          const westPortal = new THREE.Group();
          westPortal.position.set(-2.45, 0.125, -0.05);
          [-0.30, 0.30].forEach(px => {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.56, 8), new THREE.MeshStandardMaterial({ color: 0xd9a87e }));
            p.position.set(px, 0.28, 0);
            westPortal.add(p);
          });
          const wArch = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.045, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xc26546 }));
          wArch.position.set(0, 0.56, 0);
          westPortal.add(wArch);
          medGroup.add(westPortal);

          // Sweeping Curved Lavender & Silver-Rosemary Ribbons echoing the central circular ring
          const lavMat = new THREE.MeshStandardMaterial({ color: 0x7b52b8, roughness: 0.85 });
          const roseMat = new THREE.MeshStandardMaterial({ color: 0x567f5e, roughness: 0.88 });
          [
            [-2.82, 0.55, 0.72, 0.20, 0.18, lavMat],
            [-2.78, 1.05, 0.78, 0.20, 0.26, roseMat],
            [-2.62, 1.56, 0.86, 0.20, 0.34, lavMat],
            [-2.28, 2.04, 0.92, 0.20, 0.42, roseMat],
            [-1.35, 2.26, 0.88, 0.20, 0.12, lavMat],
            [-0.52, 2.38, 0.66, 0.18, 0.04, roseMat]
          ].forEach(([lx, lz, lw, ld, ry, mat]) => {
            const ribbon = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.18, ld), mat);
            ribbon.position.set(lx, 0.21, lz);
            ribbon.rotation.y = ry;
            ribbon.castShadow = true;
            medGroup.add(ribbon);
          });

          // Proportionally Scaled Slender Evergreen Mediterranean Cypresses + Terracotta Amphorae
          [[-3.12, 0.42], [-3.08, 1.72], [-2.18, 2.42], [-0.95, 2.48]].forEach(([cx, cz]) => {
            const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.72, 7), new THREE.MeshStandardMaterial({ color: 0x1f472e }));
            c1.position.set(cx, 0.48, cz);
            c1.castShadow = true;
            medGroup.add(c1);
            const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.46, 7), new THREE.MeshStandardMaterial({ color: 0x2c613f }));
            c2.position.set(cx, 0.74, cz);
            medGroup.add(c2);
          });
          [[-1.92, 1.15], [-1.05, 1.98]].forEach(([ux, uz]) => {
            const urn = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), new THREE.MeshStandardMaterial({ color: 0xb85637 }));
            urn.scale.set(0.85, 1.35, 0.85);
            urn.position.set(ux, 0.25, uz);
            medGroup.add(urn);
          });

          centralMaster.add(tagPlanned(medGroup, {
            badge: 'Track 04 · Biome 03 (Unified West-South)',
            color: '#845ec2',
            title: 'Mediterranean · Lavender & Cypress Sweep',
            what: 'Sun-warmed terracotta terrace curving smoothly out of the French labyrinth with sweeping lavender & rosemary ribbons, slender cypresses, and amphorae.',
            why: 'Blends Europe, the central Liberty ring, and the southern edible-flower corridor into one uninterrupted botanical walk.',
            specs: ['Sweeping Herb Ribbons', 'Slender Cypresses', 'Melded Estate Walk']
          }));

          // --- QUADRANT NE: JAPAN · KYOTO MOSS, WINDING KOI STREAM, SAKURA & TORII (non-white mossy base!) ---
          const jpGroup = new THREE.Group();
          // Deep Emerald Kyoto Moss Floor sweeping cleanly from the North Liberty Ring to the East Edge
          jpGroup.add(makeSectorFloor(-0.14, 3.42, -2.72, 0.20, 0.95, 0x35663e, 0.125));

          // Sculpted Organic Moss Mounds (rich varied greens, never all white!)
          [[1.65, -2.05, 0.68], [2.82, -1.78, 0.62], [2.75, -0.55, 0.56], [0.95, -2.32, 0.48]].forEach(([mx, mz, mr]) => {
            const mound = new THREE.Mesh(new THREE.SphereGeometry(mr, 10, 7), new THREE.MeshStandardMaterial({ color: 0x457d4d, roughness: 0.95 }));
            mound.scale.set(1.25, 0.20, 0.95);
            mound.position.set(mx, 0.14, mz);
            jpGroup.add(mound);
          });

          // Small Recessed Warm Stone-Sand Zen Pocket + Dark Basalt Boulders (subtle accent, not white)
          const zenPocket = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.03, 14), new THREE.MeshStandardMaterial({ color: 0xb0a795, roughness: 0.95 }));
          zenPocket.scale.set(1.25, 1.0, 0.85);
          zenPocket.position.set(2.75, 0.142, -2.12);
          jpGroup.add(zenPocket);
          [[2.62, -2.16, 0.11], [2.88, -2.06, 0.08], [2.15, -1.02, 0.09]].forEach(([rx, rz, rr]) => {
            const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), new THREE.MeshStandardMaterial({ color: 0x4a504c, roughness: 0.92 }));
            rock.scale.set(1.25, 0.72, 1.0);
            rock.position.set(rx, 0.20, rz);
            jpGroup.add(rock);
          });

          // Winding Curved Turquoise-Indigo Koi Stream curving naturally through the NE moss garden into the SE Nectar border
          const streamCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.55, 0.145, -2.42),
            new THREE.Vector3(1.48, 0.145, -1.82),
            new THREE.Vector3(2.15, 0.145, -1.12),
            new THREE.Vector3(2.45, 0.145, -0.32),
            new THREE.Vector3(2.38, 0.145, 0.35)
          ]);
          const streamTube = new THREE.Mesh(
            new THREE.TubeGeometry(streamCurve, 28, 0.24, 6, false),
            new THREE.MeshStandardMaterial({ color: 0x2d7b93, roughness: 0.18 })
          );
          streamTube.scale.y = 0.14;
          streamTube.position.y = 0.135;
          jpGroup.add(streamTube);

          // Tiny Orange & Gold Koi Fish Swimming in the Stream
          [[1.42, -1.84, 0xe86a33], [2.16, -1.08, 0xf2c94c], [2.42, -0.35, 0xe86a33]].forEach(([kx, kz, kc]) => {
            const koi = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.045), new THREE.MeshStandardMaterial({ color: kc }));
            koi.position.set(kx, 0.168, kz);
            koi.rotation.y = 0.6;
            jpGroup.add(koi);
          });

          // Proportionally Scaled Curved Vermilion Taiko Bridge arching gracefully over the Koi Stream
          const taikoBridge = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.055, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xc94134 }));
          taikoBridge.position.set(1.86, 0.15, -1.44);
          taikoBridge.rotation.y = -0.68;
          jpGroup.add(taikoBridge);

          // Vermilion Torii Gate framing the Japan ↔ Nectar Garden Stepping-Stone Walk
          const torii = new THREE.Group();
          torii.position.set(1.62, 0.125, -0.22);
          torii.rotation.y = 0.25;
          [-0.24, 0.24].forEach(px => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.64, 6), new THREE.MeshStandardMaterial({ color: 0xd44638 }));
            post.position.set(px, 0.32, 0);
            torii.add(post);
          });
          const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 0.08), new THREE.MeshStandardMaterial({ color: 0xd44638 }));
          tTop.position.set(0, 0.62, 0);
          torii.add(tTop);
          const tTie = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.05), new THREE.MeshStandardMaterial({ color: 0xd44638 }));
          tTie.position.set(0, 0.50, 0);
          torii.add(tTie);
          jpGroup.add(torii);

          // Tobi-ishi Slate Stepping Stones weaving from the Liberty Ring through the Torii & Taiko Bridge into the Nectar Garden
          [[1.45, -0.65], [1.56, -0.44], [1.68, -0.02], [1.74, 0.22], [1.78, 0.46]].forEach(([sx, sz]) => {
            const st = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.035, 7), new THREE.MeshStandardMaterial({ color: 0x767c75 }));
            st.position.set(sx, 0.15, sz);
            jpGroup.add(st);
          });

          // Gracefully Scaled Multi-Cluster Pink Sakura Cherry Blossom Trees + Stone Toro Lantern
          [[1.02, -2.18, 0.30], [2.42, -1.68, 0.34], [2.95, -0.68, 0.28]].forEach(([sx, sz, rad]) => {
            const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.56, 6), new THREE.MeshStandardMaterial({ color: 0x4a352c }));
            tr.position.set(sx, 0.40, sz);
            tr.castShadow = true;
            jpGroup.add(tr);
            [[0, 0.72, 0, rad], [rad * 0.55, 0.66, rad * 0.35, rad * 0.72], [-rad * 0.48, 0.64, -rad * 0.28, rad * 0.68]].forEach(([ox, oy, oz, rr]) => {
              const bl = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 1), new THREE.MeshStandardMaterial({ color: 0xf7b2cc }));
              bl.scale.set(1.15, 0.72, 1.1);
              bl.position.set(sx + ox, oy, sz + oz);
              jpGroup.add(bl);
            });
          });
          const toro = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0x8f918d }));
          toro.position.set(2.12, 0.30, -0.48);
          jpGroup.add(toro);

          centralMaster.add(tagPlanned(jpGroup, {
            badge: 'Track 04 · Biome 02 (Unified East-North)',
            color: '#f7b2cc',
            title: 'Japan · Kyoto Moss, Koi Stream & Sakura',
            what: 'Emerald Kyoto moss garden threaded by a curved turquoise koi stream, arched vermilion Taiko bridge, Torii gate, slate stepping stones, and layered pink Sakura trees.',
            why: 'Flows organically from the north French labyrinth and carries its koi stream & stepping stones directly into the Edible Flower & Nectar Garden.',
            specs: ['Kyoto Moss Base', 'Curved Koi Stream', 'Melded Stepping Stones']
          }));

          // --- QUADRANT SE: EDIBLE FLOWER & NECTAR CORRIDOR (melded seamlessly into Japan & Mediterranean!) ---
          const nectarGroup = new THREE.Group();
          // Rich Dark Botanical Loam & Soft Meadow Floor melting right into Kyoto Moss & Med Terracotta
          nectarGroup.add(makeSectorFloor(-0.14, 3.42, -0.08, 2.72, 0.95, 0x3b593d, 0.123));

          // Flowing Curved Sandstone Garden Walk sweeping from the Japanese Torii/Stepping Stones through the Nectar Beds to the Café
          const nectarWalkCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.78, 0.14, 0.46),
            new THREE.Vector3(2.15, 0.14, 1.18),
            new THREE.Vector3(1.85, 0.14, 1.95),
            new THREE.Vector3(0.85, 0.14, 2.38),
            new THREE.Vector3(0.0, 0.14, 2.48)
          ]);
          const nectarWalk = new THREE.Mesh(
            new THREE.TubeGeometry(nectarWalkCurve, 28, 0.24, 6, false),
            new THREE.MeshStandardMaterial({ color: 0xc9beaa, roughness: 0.92 })
          );
          nectarWalk.scale.y = 0.12;
          nectarWalk.position.y = 0.132;
          nectarGroup.add(nectarWalk);

          // Curving Raised Cedar Planters & Lush Multi-Tiered Edible Flower Clusters (zero flat orange slab!)
          const cedarMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.85 });
          const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3d7349, roughness: 0.85 });
          const bloomPalette = [0xf4a226, 0xe85d38, 0x5c6bc0, 0xd9487b, 0xf2c94c];

          // Curved Ribbons of Raised Cedar Beds framing both sides of the winding nectar walk
          [
            [2.85, 0.62, 0.68, 0.34, -0.35],
            [2.92, 1.38, 0.72, 0.34, -0.05],
            [2.58, 2.08, 0.76, 0.34, 0.45],
            [1.62, 2.42, 0.76, 0.32, 0.18],
            [1.22, 1.48, 0.64, 0.30, -0.58],
            [0.62, 2.05, 0.62, 0.28, -0.25]
          ].forEach(([bx, bz, bw, bd, ry], idx) => {
            const bg = new THREE.Group();
            bg.position.set(bx, 0.125, bz);
            bg.rotation.y = ry;
            const box = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.18, bd), cedarMat);
            box.position.y = 0.09;
            box.castShadow = true;
            bg.add(box);
            for (let k = -1; k <= 1; k++) {
              const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 1), foliageMat);
              leaf.scale.set(1.1, 0.68, 0.95);
              leaf.position.set(k * (bw * 0.28), 0.22, 0);
              bg.add(leaf);
              const bl = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.068, 0),
                new THREE.MeshStandardMaterial({ color: bloomPalette[(idx + k + 3) % bloomPalette.length] })
              );
              bl.position.set(k * (bw * 0.28) + 0.03, 0.30, (k % 2 === 0 ? 0.03 : -0.03));
              bg.add(bl);
            }
            nectarGroup.add(bg);
          });

          // 3 Delicate Proportionally Scaled Cedar & Gold Arched Botanical Trellises spanning the winding nectar path
          [
            [2.05, 0.92, -0.32],
            [2.08, 1.62, 0.38],
            [1.32, 2.22, 1.15]
          ].forEach(([ax, az, ry], idx) => {
            const ag = new THREE.Group();
            ag.position.set(ax, 0.125, az);
            ag.rotation.y = ry;
            [-0.28, 0.28].forEach(px => {
              const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.64, 0.045), cedarMat);
              post.position.set(px, 0.32, 0);
              ag.add(post);
            });
            const arch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 6, 12, Math.PI), goldGlowMat);
            arch.position.set(0, 0.62, 0);
            ag.add(arch);
            const vine = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), foliageMat);
            vine.scale.set(1.3, 0.6, 0.75);
            vine.position.set(0, 0.88, 0);
            ag.add(vine);
            const fl = new THREE.Mesh(
              new THREE.SphereGeometry(0.05, 6, 6),
              new THREE.MeshStandardMaterial({ color: bloomPalette[idx % bloomPalette.length] })
            );
            fl.position.set(0.05, 0.94, 0);
            ag.add(fl);
            nectarGroup.add(ag);
          });

          centralMaster.add(tagPlanned(nectarGroup, {
            badge: 'Track 04 · Culinary & Nectar Corridor',
            color: '#e68a5c',
            title: 'Edible Flower & Nectar Garden Walk',
            what: 'Curving trellised botanical walk lined with raised cedar beds of edible marigolds, nasturtiums, butterfly pea, and zinnias flowing seamlessly from Japan to the Mediterranean.',
            why: 'Melts the four central plaza biomes into one continuous floral loop while supplying fresh kitchen garnishes to San Hô Đỏ & the Café.',
            specs: ['Edible Garnishes', 'Curved Trellis Walk', 'Seamless 4-Biome Loop']
          }));

          // 3. UNIFIED CIRCULAR PROMENADE RING & RADIAL BLENDED PATHWAYS AROUND STATUE OF LIBERTY
          const promenadeGroup = new THREE.Group();
          const stoneWalkMat = new THREE.MeshStandardMaterial({ color: 0xd4cbb8, roughness: 0.88 });

          // Flush Circular Stone Promenade Ring hugging Statue of Liberty (radius 1.74 -> 2.18)
          const ringGeo = new THREE.RingGeometry(1.73, 2.18, 40);
          ringGeo.rotateX(-Math.PI / 2);
          const ringMesh = new THREE.Mesh(ringGeo, stoneWalkMat);
          ringMesh.position.y = 0.145;
          ringMesh.receiveShadow = true;
          promenadeGroup.add(ringMesh);

          // Glowing Kintsugi Gold Inner & Outer Trim Rings binding all 4 gardens together
          [1.75, 2.17].forEach(rr => {
            const gRing = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.032, 6, 48), goldGlowMat);
            gRing.rotation.x = Math.PI / 2;
            gRing.position.y = 0.155;
            promenadeGroup.add(gRing);
          });

          // 4 Seamless Axial Radial Pathways radiating N, S, E, W out of the Liberty Ring to connect all 4 gardens
          const radN = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.95), stoneWalkMat);
          radN.position.set(0, 0.142, -2.52);
          promenadeGroup.add(radN);
          const radS = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.85), stoneWalkMat);
          radS.position.set(0, 0.142, 2.48);
          promenadeGroup.add(radS);
          const radW = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.03, 0.42), stoneWalkMat);
          radW.position.set(-2.78, 0.142, -0.05);
          promenadeGroup.add(radW);
          const radE = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.03, 0.42), stoneWalkMat);
          radE.position.set(2.78, 0.142, 0.05);
          promenadeGroup.add(radE);

          centralMaster.add(tagPlanned(promenadeGroup, MODULE_TRACK_SUMMARIES.gold_seam));
          plannedOverlayGroup.add(centralMaster);

          // 4. BIOME 04 · SOUTHEAST ASIA (Zone 12 North — Lotus Pond, Curved-Eave Water Gazebo, Palms & Orchids)
          const sea = new THREE.Group();
          sea.position.set(7.9, 0, -2.1);
          const seaDeck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, 2.2), new THREE.MeshStandardMaterial({ color: 0x364a3e }));
          seaDeck.position.y = 0.11; addInkEdges(seaDeck, 0xe5c158, 0.8); sea.add(seaDeck);
          const pondWater = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.8), new THREE.MeshStandardMaterial({ color: 0x2e8ca3, roughness: 0.12 }));
          pondWater.position.y = 0.23; sea.add(pondWater);
          // Tiered SE Asian Timber Water-Pavilion Gazebo with Gold Finial
          const gzBase = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.88), new THREE.MeshStandardMaterial({ color: 0x6e4f37 }));
          gzBase.position.set(-0.38, 0.3, -0.22); sea.add(gzBase);
          const gzRoof1 = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.42, 4), new THREE.MeshStandardMaterial({ color: 0x8f3e32 }));
          gzRoof1.rotation.y = Math.PI / 4; gzRoof1.position.set(-0.38, 0.92, -0.22); addInkEdges(gzRoof1, 0xe5c158, 0.8); sea.add(gzRoof1);
          const gzRoof2 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.34, 4), new THREE.MeshStandardMaterial({ color: 0xe5c158 }));
          gzRoof2.rotation.y = Math.PI / 4; gzRoof2.position.set(-0.38, 1.24, -0.22); sea.add(gzRoof2);
          // Floating Lotus Pads & Pink Lotus Blooms
          [[0.52, -0.45], [0.58, 0.35], [-0.15, 0.55], [0.22, 0.05]].forEach(([lx, lz]) => {
            const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 8), new THREE.MeshStandardMaterial({ color: 0x4ea874 }));
            pad.position.set(lx, 0.29, lz); sea.add(pad);
            const fl = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.2, 6), new THREE.MeshStandardMaterial({ color: 0xf48fb1 }));
            fl.position.set(lx, 0.4, lz); sea.add(fl);
          });
          // Tropical Orchid & Bamboo Arch on East Bank
          [[0.92, -0.75], [0.92, 0.72]].forEach(([bx, bz]) => {
            const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.15, 6), new THREE.MeshStandardMaterial({ color: 0x5ca856 }));
            stalk.position.set(bx, 0.78, bz); sea.add(stalk);
            const orchid = new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 7), new THREE.MeshStandardMaterial({ color: 0xc96be0 }));
            orchid.position.set(bx - 0.08, 1.18, bz); sea.add(orchid);
          });
          plannedOverlayGroup.add(tagPlanned(sea, {
            badge: 'Track 04 · Biome 04 (Zone 12 North)',
            color: '#52b788',
            title: 'Southeast Asia · Lotus Pond & Orchid Pavilion',
            what: 'Tropical sanctuary featuring a reflective lotus & koi pond, a tiered Southeast Asian water gazebo with golden spire, bamboo, and orchid clusters.',
            why: 'Celebrates native Vietnamese & ASEAN tropical flora while providing shaded photo seating along the eastern homestay corridor.',
            specs: ['Orchids & Lotus Pond', 'Water Pavilion Gazebo', 'Native Tropical Flora']
          }));

          // 5. BIOME 05 · THE AMERICAS (Zone 12 South — Terraced Sunflower & Dahlia Meadow + Rustic Timber Pergola)
          const am = new THREE.Group();
          am.position.set(7.9, 0, 0.4);
          const amBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, 2.2), new THREE.MeshStandardMaterial({ color: 0x5c4734 }));
          amBase.position.y = 0.11; addInkEdges(amBase, 0xe5c158, 0.75); am.add(amBase);
          const amMeadow = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.9), new THREE.MeshStandardMaterial({ color: 0x3b5c34 }));
          amMeadow.position.y = 0.24; am.add(amMeadow);
          // Tall Golden Sunflowers (Stalk + Yellow Disc + Dark Seed Center)
          [[-0.72, -0.52], [-0.28, -0.62], [0.22, -0.54], [-0.65, 0.08], [0.68, -0.45]].forEach(([sx, sz]) => {
            const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0x4a7a3a }));
            stalk.position.set(sx, 0.68, sz); am.add(stalk);
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0xf4c430 }));
            disc.rotation.x = Math.PI / 3; disc.position.set(sx, 1.12, sz); am.add(disc);
            const core = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), new THREE.MeshStandardMaterial({ color: 0x4a2c16 }));
            core.position.set(sx, 1.14, sz + 0.04); am.add(core);
          });
          // Fiery Andean Dahlias & Marigold Clusters
          [[-0.3, 0.52, 0xe76f51], [0.2, 0.45, 0xf4a261], [0.68, 0.35, 0xd9483b], [-0.72, 0.62, 0xf4a261]].forEach(([dx, dz, col]) => {
            const dah = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: col }));
            dah.position.set(dx, 0.46, dz); am.add(dah);
          });
          // Rustic Timber Pergola Beam on South-East Corner
          const pPost1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), new THREE.MeshStandardMaterial({ color: 0x7d5738 }));
          pPost1.position.set(0.75, 0.65, 0.72); am.add(pPost1);
          const pPost2 = pPost1.clone(); pPost2.position.set(-0.05, 0.65, 0.72); am.add(pPost2);
          const pBeam = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.24), new THREE.MeshStandardMaterial({ color: 0x8f6440 }));
          pBeam.position.set(0.35, 1.08, 0.72); am.add(pBeam);
          plannedOverlayGroup.add(tagPlanned(am, {
            badge: 'Track 04 · Biome 05 (Zone 12 South)',
            color: '#f4a261',
            title: 'The Americas · Sunflowers, Dahlias & Marigolds',
            what: 'Vibrant meadow of towering golden sunflowers, fiery Andean dahlias, orange marigolds, and a rustic timber viewing pergola.',
            why: 'Delivers warm golden-hour color contrast beside the Southeast Asian lotus pond and supplies abundant late-day nectar for pollinators.',
            specs: ['Andean Dahlias', 'Golden Sunflowers', 'Meadow Terraces']
          }));

          // Seamless 2,000-Pax Kintsugi Golden Walkway Spine & Cross-Links (joining cleanly into the Circular Liberty Ring)
          const southSpine = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 4.45), goldGlowMat);
          southSpine.position.set(0.5, 0.055, 4.42);
          plannedOverlayGroup.add(tagPlanned(southSpine, MODULE_TRACK_SUMMARIES.gold_seam));

          const northSpine = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.95), goldGlowMat);
          northSpine.position.set(0.5, 0.055, -3.55);
          plannedOverlayGroup.add(tagPlanned(northSpine, MODULE_TRACK_SUMMARIES.gold_seam));

          const crossLink = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.09, 0.40), goldGlowMat);
          crossLink.position.set(1.2, 0.055, -3.8);
          plannedOverlayGroup.add(tagPlanned(crossLink, MODULE_TRACK_SUMMARIES.gold_seam));
        }

        // ===== PHASE 0/1: Complete 7-House Homestay Villas, Refreshed Commercial Arcade & San Hô Đỏ =====
        if (state.plannedActive.phase01) {
          for (let i = 0; i < 7; i++) {
            const vz = -4.0 + i * 0.96;
            const villa = createFeatureMesh({ id: 'planned_hs_' + i, type: 'homestay_cabin', x: 10.35, z: vz, rot: 3 });
            villa.scale.set(0.68, 0.82, 0.68);
            plannedOverlayGroup.add(tagPlanned(villa, MODULE_TRACK_SUMMARIES.homestay_cabin));
          }
          const aorPath = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 6.6), goldGlowMat);
          aorPath.position.set(9.45, 0.06, -1.1);
          plannedOverlayGroup.add(tagPlanned(aorPath, MODULE_TRACK_SUMMARIES.homestay_cabin));

          [[-2, 'gabled_arcade', 'retail'], [0, 'tea_pavilion', 'default'], [2, 'gabled_arcade', 'cafe']].forEach(([az, type, variant], idx) => {
            const b = createFeatureMesh({ id: 'planned_arc_' + idx, type, variant, x: 5.2, z: az, rot: 1 });
            b.scale.set(1.06, 1.08, 1.06);
            plannedOverlayGroup.add(tagPlanned(b, {
              badge: 'Phase 0/1 · Zones 13–15',
              color: '#c9a679',
              title: 'Refreshed Retail & Café Arcade',
              what: 'Upgraded multi-gabled arched retail hall, café, and fastfood outlets selling 100% homegrown Grade C strawberry jams, wines, and teas.',
              why: 'Captures zero-waste F&B margins from Zone 6 berries and microgreens under unified 07:00–17:00 shift checklists.',
              specs: ['100% Homegrown Goods', 'Grade C Berry Processing', 'Shift Checklists']
            }));
          });
          const ff = createFeatureMesh({ id: 'planned_ff', type: 'gabled_arcade', variant: 'fastfood', x: 4.0, z: 4.1, rot: 0 });
          ff.scale.set(1.06, 1.08, 1.06);
          plannedOverlayGroup.add(tagPlanned(ff, {
            badge: 'Phase 0/1 · Zone 15',
            color: '#c9a679',
            title: 'Zone 15 · Fastfood & Grab-and-Go',
            what: 'High-throughput refreshment counter positioned at the south edge of the central plaza.',
            why: 'Handles 09:00–11:30 tour-bus peak surges quickly without bottlenecking San Hô Đỏ Restaurant.',
            specs: ['Peak Bus-Rush Service', 'Farm-Fresh Snacks', 'Zone 15']
          }));

          const sanho = createFeatureMesh({ id: 'planned_sanho', type: 'gabled_arcade', variant: 'restaurant', x: 3.1, z: 7.9, rot: 1 });
          sanho.scale.set(1.25, 1.2, 1.25);
          plannedOverlayGroup.add(tagPlanned(sanho, {
            badge: 'Phase 0/1 + Track 3 · Zone 16',
            color: '#4d92a8',
            title: 'Nhà Hàng San Hô Đỏ Flagship Dining',
            what: 'Full-service farm-to-table restaurant supplied directly by Zone 6 aquaponics greens, microgreens, and edible flowers.',
            why: 'Turns commercial agro output into signature dining dishes and closes the site’s internal revenue loop.',
            specs: ['Farm-to-Table Menu', 'Aquaponics Greens', 'Tour Group Dining']
          }));
        }
      }

      // Rebuild User / Baseline Items (automatically hides baseline items replaced by active Planned Tracks!)
      function rebuildUserObjects() {
        while (userObjectsGroup.children.length) userObjectsGroup.remove(userObjectsGroup.children[0]);
        const replacedIds = getReplacedBaselineIds();
        for (const item of state.items) {
          if (replacedIds.has(item.id)) continue;
          userObjectsGroup.add(createFeatureMesh(item));
        }
      }

      // Kintsugi Golden Ripple Particle
      let ripples = [];
      function spawnGoldRipple(x, z) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.2, 0.35, 24),
          new THREE.MeshBasicMaterial({ color: 0xe5c158, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, 0.14, z);
        particleGroup.add(ring);
        ripples.push({ mesh: ring, age: 0, maxAge: 32 });
      }

      // Hover Placement Ghost Marker
      const hoverCursor = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.58, 4),
        new THREE.MeshBasicMaterial({ color: 0xe5c158, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
      );
      hoverCursor.rotation.x = -Math.PI / 2;
      hoverCursor.rotation.z = Math.PI / 4;
      hoverCursor.position.y = 0.09;
      hoverCursor.visible = false;
      scene.add(hoverCursor);

      // Raycaster
      const raycaster = new THREE.Raycaster();
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const pointerNDC = new THREE.Vector2();

      function getGroundHit(clientX, clientY) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNDC, camera);
        const pt = new THREE.Vector3();
        raycaster.ray.intersectPlane(groundPlane, pt);
        return pt;
      }

      function getObjectHit(clientX, clientY) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(userObjectsGroup.children, true);
        if (!hits.length) return null;
        let obj = hits[0].object;
        while (obj && !obj.userData.itemId) obj = obj.parent;
        return obj ? obj.userData.itemId : null;
      }

      function getPlannedHit(clientX, clientY) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(plannedOverlayGroup.children, true);
        if (!hits.length) return null;
        let obj = hits[0].object;
        while (obj && !obj.userData.plannedInfo) obj = obj.parent;
        return obj ? obj.userData.plannedInfo : null;
      }

      // Floating Track Summary Card (Anchored to screen coords where clicked; stays fixed in place when view changes!)
      const floatingTrackCard = document.getElementById('floatingTrackCard');
      const ftcBadge = document.getElementById('ftcBadge');
      const ftcTitle = document.getElementById('ftcTitle');
      const ftcWhat = document.getElementById('ftcWhat');
      const ftcWhy = document.getElementById('ftcWhy');
      const ftcSpecs = document.getElementById('ftcSpecs');

      function showFloatingTrackCard(info, clickX, clickY) {
        ftcBadge.textContent = info.badge;
        ftcBadge.style.color = info.color || 'var(--gold)';
        ftcTitle.textContent = info.title;
        ftcWhat.textContent = info.what;
        ftcWhy.textContent = info.why;
        ftcSpecs.innerHTML = (info.specs || []).map(sp =>
          `<span class="px-2 py-0.5 rounded-full text-[10px] font-medium border" style="border-color: var(--glass-border); background: rgba(255,255,255,0.06); color: var(--ink-primary);">${sp}</span>`
        ).join('');

        floatingTrackCard.classList.remove('card-dragged');
        floatingTrackCard.classList.remove('hidden');
        // Measure card and position right above clicked spot, clamped cleanly inside viewport
        const cw = floatingTrackCard.offsetWidth || 300;
        const ch = floatingTrackCard.offsetHeight || 200;
        const pad = 14;
        let left = clickX - cw / 2;
        let top = clickY - ch - 18;
        if (top < 74) top = Math.min(window.innerHeight - ch - 70, clickY + 20);
        left = Math.max(pad, Math.min(window.innerWidth - cw - pad, left));
        top = Math.max(74, Math.min(window.innerHeight - ch - 68, top));

        floatingTrackCard.style.left = left + 'px';
        floatingTrackCard.style.top = top + 'px';
      }

      document.getElementById('btnCloseFloatingCard').addEventListener('click', () => {
        floatingTrackCard.classList.add('hidden');
      });

      function makeCardDraggable(card, handle) {
        let drag = null;

        function setPosition(left, top) {
          const rect = card.getBoundingClientRect();
          const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
          const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
          const x = Math.max(8, Math.min(maxLeft, left));
          const y = Math.max(8, Math.min(maxTop, top));
          card.style.setProperty('--drag-left', `${x}px`);
          card.style.setProperty('--drag-top', `${y}px`);
          card.classList.add('card-dragged');
        }

        handle.addEventListener('pointerdown', (event) => {
          if (!event.isPrimary || event.button !== 0) return;
          if (event.target instanceof Element) {
            const button = event.target.closest('button');
            if (button && button.id !== 'presenterDockDragHandle') return;
          }

          const rect = card.getBoundingClientRect();
          drag = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            left: rect.left,
            top: rect.top
          };
          handle.setPointerCapture(event.pointerId);
          card.classList.add('card-being-dragged');
          event.preventDefault();
        });

        handle.addEventListener('pointermove', (event) => {
          if (!drag || event.pointerId !== drag.pointerId) return;
          setPosition(
            drag.left + event.clientX - drag.startX,
            drag.top + event.clientY - drag.startY
          );
          event.preventDefault();
        });

        const stopDragging = (event) => {
          if (!drag || event.pointerId !== drag.pointerId) return;
          drag = null;
          card.classList.remove('card-being-dragged');
        };
        handle.addEventListener('pointerup', stopDragging);
        handle.addEventListener('pointercancel', stopDragging);

        window.addEventListener('resize', () => {
          if (!card.classList.contains('card-dragged') || card.classList.contains('hidden')) return;
          const rect = card.getBoundingClientRect();
          setPosition(rect.left, rect.top);
        });
      }

      makeCardDraggable(floatingTrackCard, document.getElementById('floatingTrackCardDragHandle'));
      makeCardDraggable(
        document.getElementById('presenterCard'),
        document.getElementById('presenterCardDragHandle')
      );
      const presenterDockElement = document.getElementById('presenterDock');
      makeCardDraggable(presenterDockElement, presenterDockElement);

      // ================= POINTER & MULTI-TOUCH 360° ORBIT CONTROLS =================
      const activePointers = new Map();
      let pointerButton = 0;
      let lastPos = { x: 0, y: 0 };
      let draggedDist = 0;
      let wasMultiTouch = false;
      let prevPinchDist = 0;
      let prevMid = { x: 0, y: 0 };

      viewport.addEventListener('pointerdown', (e) => {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        viewport.setPointerCapture(e.pointerId);

        if (activePointers.size === 1) {
          pointerButton = e.button;
          lastPos = { x: e.clientX, y: e.clientY };
          draggedDist = 0;
          wasMultiTouch = false;
        } else if (activePointers.size === 2) {
          wasMultiTouch = true;
          const pts = Array.from(activePointers.values());
          prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          prevMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        }
      });

      viewport.addEventListener('pointermove', (e) => {
        if (activePointers.has(e.pointerId)) {
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        // Hover marker for desktop mouse
        if (e.pointerType === 'mouse' && activePointers.size === 0) {
          const pt = getGroundHit(e.clientX, e.clientY);
          const gx = Math.round(pt.x);
          const gz = Math.round(pt.z);
          const inBounds = gx >= -12 && gx <= 11 && gz >= -10 && gz <= 10;
          if ((state.tool === 'place' || state.tool === 'gold') && inBounds) {
            hoverCursor.position.set(gx, 0.09, gz);
            hoverCursor.visible = true;
          } else {
            hoverCursor.visible = false;
          }
        }

        if (activePointers.size === 2) {
          if (typeof cancelPresenterFlight === 'function') cancelPresenterFlight();
          const pts = Array.from(activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };

          if (prevPinchDist > 0) {
            const scale = dist / prevPinchDist;
            cam.targetZoom = Math.max(0.5, Math.min(4.8, cam.targetZoom * scale));
          }
          const mdx = mid.x - prevMid.x;
          const mdy = mid.y - prevMid.y;
          const panSpeed = 0.032 / cam.zoom;
          const cos = Math.cos(cam.az);
          const sin = Math.sin(cam.az);
          cam.targetPanX -= (mdx * cos + mdy * sin) * panSpeed;
          cam.targetPanZ -= (-mdx * sin + mdy * cos) * panSpeed;

          prevPinchDist = dist;
          prevMid = mid;
          return;
        }

        if (activePointers.size !== 1 || wasMultiTouch) return;
        const dx = e.clientX - lastPos.x;
        const dy = e.clientY - lastPos.y;
        lastPos = { x: e.clientX, y: e.clientY };
        draggedDist += Math.hypot(dx, dy);
        if (draggedDist > 4 && typeof cancelPresenterFlight === 'function') cancelPresenterFlight();

        // Right-drag or Shift+Drag => Pan; Single-finger / Left-drag => 360° Continuous Orbit!
        if (pointerButton === 2 || e.shiftKey) {
          const panSpeed = 0.032 / cam.zoom;
          const cos = Math.cos(cam.az);
          const sin = Math.sin(cam.az);
          cam.targetPanX -= (dx * cos + dy * sin) * panSpeed;
          cam.targetPanZ -= (-dx * sin + dy * cos) * panSpeed;
        } else {
          cam.targetAz -= dx * 0.0085;
          cam.targetPolar = Math.max(0.42, Math.min(1.36, cam.targetPolar - dy * 0.0065));
        }
      });

      function onPointerEnd(e) {
        const wasOne = activePointers.size === 1;
        activePointers.delete(e.pointerId);
        if (wasOne && !wasMultiTouch && draggedDist < 8 && pointerButton === 0) {
          handleClickAction(e.clientX, e.clientY);
        }
        if (activePointers.size === 0) {
          wasMultiTouch = false;
          prevPinchDist = 0;
        }
      }

      viewport.addEventListener('pointerup', onPointerEnd);
      viewport.addEventListener('pointercancel', onPointerEnd);

      viewport.addEventListener('contextmenu', (e) => e.preventDefault());

      viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (typeof cancelPresenterFlight === 'function') cancelPresenterFlight();
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        cam.targetZoom = Math.max(0.6, Math.min(4.8, cam.targetZoom * factor));
      }, { passive: false });

      function handleClickAction(clientX, clientY) {
        const hitId = getObjectHit(clientX, clientY);
        const pt = getGroundHit(clientX, clientY);
        const gx = Math.round(pt.x);
        const gz = Math.round(pt.z);

        if (state.tool === 'orbit') {
          const plannedInfo = getPlannedHit(clientX, clientY);
          if (plannedInfo) {
            showFloatingTrackCard(plannedInfo, clientX, clientY);
            return;
          }
          state.selectedObjId = hitId;
          if (hitId) {
            const clickedItem = state.items.find(i => i.id === hitId);
            if (clickedItem && MODULE_TRACK_SUMMARIES[clickedItem.type]) {
              showFloatingTrackCard(MODULE_TRACK_SUMMARIES[clickedItem.type], clientX, clientY);
            }
          }
          rebuildUserObjects();
          renderInspector();
          return;
        }

        if (state.tool === 'erase') {
          if (hitId) {
            const target = state.items.find(i => i.id === hitId);
            state.items = state.items.filter(i => i.id !== hitId);
            if (state.selectedObjId === hitId) state.selectedObjId = null;
            if (target) spawnGoldRipple(target.x, target.z);
            snapshot();
            rebuildUserObjects();
            renderInspector();
            updateStats();
            showToast('Feature taken out');
          }
          return;
        }

        if (state.tool === 'place' || state.tool === 'gold') {
          if (gx < -12 || gx > 11 || gz < -10 || gz > 10) return;
          const type = state.tool === 'gold' ? 'gold_seam' : state.selectedCatalogId;
          const meta = CATALOG_MAP[type];
          const newItem = {
            id: 'mod_' + Date.now() + '_' + Math.floor(Math.random() * 999),
            type,
            x: gx,
            z: gz,
            rot: state.placeRot,
            label: meta ? meta.name : type,
            notes: ''
          };
          state.items.push(newItem);
          state.selectedObjId = newItem.id;
          spawnGoldRipple(gx, gz);
          snapshot();
          rebuildUserObjects();
          renderInspector();
          updateStats();
          showToast('Placed ' + newItem.label);
        }
      }

      // ================= UI & TABS =================
      const toastEl = document.getElementById('toast');
      const toastTextEl = document.getElementById('toastText');
      let toastTimer = null;
      function showToast(msg) {
        toastTextEl.textContent = msg;
        toastEl.style.opacity = '1';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toastEl.style.opacity = '0'; }, 2100);
      }

      function snapshot() {
        const snap = JSON.stringify({ items: state.items, plannedActive: state.plannedActive });
        if (historyIdx >= 0 && history[historyIdx] === snap) return;
        history = history.slice(0, historyIdx + 1);
        history.push(snap);
        if (history.length > 35) history.shift();
        historyIdx = history.length - 1;
        updateHistoryBtns();
        saveLocal();
      }

      function updateHistoryBtns() {
        document.getElementById('btnUndo').disabled = historyIdx <= 0;
        document.getElementById('btnRedo').disabled = historyIdx >= history.length - 1;
      }

      function undo() {
        if (historyIdx <= 0) return;
        historyIdx--;
        const parsed = JSON.parse(history[historyIdx]);
        state.items = parsed.items;
        state.plannedActive = parsed.plannedActive;
        updateHistoryBtns();
        rebuildUserObjects();
        rebuildPlannedOverlays();
        renderPlannedTab();
        renderInspector();
        updateStats();
        updateZonePinLabels();
        saveLocal();
        showToast('Undid last step');
      }

      function redo() {
        if (historyIdx >= history.length - 1) return;
        historyIdx++;
        const parsed = JSON.parse(history[historyIdx]);
        state.items = parsed.items;
        state.plannedActive = parsed.plannedActive;
        updateHistoryBtns();
        rebuildUserObjects();
        rebuildPlannedOverlays();
        renderPlannedTab();
        renderInspector();
        updateStats();
        updateZonePinLabels();
        saveLocal();
        showToast('Redid step');
      }

      function saveLocal() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            items: state.items,
            plannedActive: state.plannedActive,
            lightTheme: state.lightTheme
          }));
        } catch (e) {}
      }

      function setTool(tool) {
        state.tool = tool;
        viewport.className = 'mode-' + tool;
        const ids = { orbit: 'toolOrbit', place: 'toolPlace', gold: 'toolGold', erase: 'toolErase' };
        Object.values(ids).forEach(id => document.getElementById(id).classList.remove('active'));
        if (ids[tool]) document.getElementById(ids[tool]).classList.add('active');
        renderPalette();
      }

      function switchTab(tab) {
        state.activeTab = tab;
        document.getElementById('tabPalette').classList.toggle('active', tab === 'palette');
        document.getElementById('tabPlanned').classList.toggle('active', tab === 'planned');
        document.getElementById('viewPalette').classList.toggle('hidden', tab !== 'palette');
        document.getElementById('viewPlanned').classList.toggle('hidden', tab !== 'planned');
      }

      function renderPalette() {
        const list = document.getElementById('paletteList');
        const filtered = state.catFilter === 'all' ? CATALOG : CATALOG.filter(c => c.cat === state.catFilter);
        list.innerHTML = filtered.map(c => {
          const sel = state.selectedCatalogId === c.id && (state.tool === 'place' || state.tool === 'gold');
          return `
            <button type="button" data-cid="${c.id}" class="card-item ${sel ? 'selected' : ''} w-full rounded-xl p-2.5 text-left flex items-start gap-2.5">
              <div class="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border" style="background: ${c.color}28; border-color: ${c.color}66;">
                <span class="w-3 h-3 rounded-sm" style="background: ${c.color};"></span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-xs font-semibold truncate">${c.name}</div>
                <div class="text-[10px] truncate" style="color: var(--ink-muted);">${c.jp}</div>
              </div>
            </button>
          `;
        }).join('');

        list.querySelectorAll('[data-cid]').forEach(btn => {
          btn.addEventListener('click', () => {
            const cid = btn.getAttribute('data-cid');
            state.selectedCatalogId = cid;
            setTool(cid === 'gold_seam' ? 'gold' : 'place');
            if (window.innerWidth < 768) closeMobileDrawers();
          });
        });
      }

      function renderPlannedTab() {
        const container = document.getElementById('plannedList');
        const anyOff = Object.values(state.plannedActive).some(v => !v);
        const btnAll = document.getElementById('btnToggleAllPlanned');
        btnAll.textContent = anyOff ? 'View All' : 'View Current';
        btnAll.classList.toggle('active', !anyOff);

        container.innerHTML = PLANNED_TRACKS.map(tr => {
          const active = !!state.plannedActive[tr.id];
          return `
            <div class="card-item ${active ? 'selected' : ''} rounded-xl p-3 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="text-[10px] uppercase tracking-wider font-semibold" style="color: ${tr.color};">${tr.badge}</div>
                  <div class="font-serif-jp text-xs font-bold mt-0.5">${tr.title}</div>
                  <div class="text-[10px]" style="color: var(--ink-muted);">${tr.subtitle}</div>
                </div>
              </div>
              <ul class="space-y-1 text-[11px] leading-snug" style="color: var(--ink-muted);">
                ${tr.bullets.map(b => `<li class="flex gap-1.5"><span style="color: ${tr.color};">•</span><span>${b}</span></li>`).join('')}
              </ul>
              <div class="flex gap-1.5 pt-1">
                <button type="button" data-focus="${tr.id}" class="kintsugi-btn flex-1 rounded-lg py-1.5 px-2 text-[11px] font-medium">Focus Zone</button>
                <button type="button" data-toggle="${tr.id}" class="kintsugi-btn ${active ? 'active' : ''} flex-1 rounded-lg py-1.5 px-2 text-[11px] font-semibold">
                  ${active ? 'Planned Active' : 'View Planned'}
                </button>
              </div>
            </div>
          `;
        }).join('');

        container.querySelectorAll('[data-focus]').forEach(btn => {
          btn.addEventListener('click', () => {
            const tr = PLANNED_TRACKS.find(t => t.id === btn.getAttribute('data-focus'));
            if (!tr) return;
            cam.targetPanX = tr.focus.x;
            cam.targetPanZ = tr.focus.z;
            cam.targetAz = tr.focus.az;
            cam.targetZoom = window.innerWidth < 640 ? tr.focus.zoom * 0.72 : tr.focus.zoom;
            if (window.innerWidth < 768) closeMobileDrawers();
            showToast('Focused on ' + tr.title);
          });
        });

        container.querySelectorAll('[data-toggle]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-toggle');
            const tr = PLANNED_TRACKS.find(t => t.id === id);
            state.plannedActive[id] = !state.plannedActive[id];
            if (state.plannedActive[id] && tr) {
              cam.targetPanX = tr.focus.x;
              cam.targetPanZ = tr.focus.z;
              spawnGoldRipple(tr.focus.x, tr.focus.z);
            }
            snapshot();
            rebuildUserObjects();
            rebuildPlannedOverlays();
            renderPlannedTab();
            updateStats();
            updateZonePinLabels();
            showToast((state.plannedActive[id] ? 'Replaced with ' : 'Restored baseline for ') + tr.title);
          });
        });
      }

      function renderInspector() {
        const body = document.getElementById('inspectorBody');
        const item = state.items.find(i => i.id === state.selectedObjId);
        if (!item) {
          body.innerHTML = `<div class="text-xs leading-relaxed py-3 text-center" style="color: var(--ink-muted);">Click any structure on the 360° site map to inspect, rotate, edit notes, or remove it.</div>`;
          return;
        }
        const meta = CATALOG_MAP[item.type] || { name: item.type, desc: '', color: '#e5c158', pax: 0 };
        body.innerHTML = `
          <div class="space-y-2.5">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center border shrink-0" style="background: ${meta.color}28; border-color: ${meta.color}88;">
                <span class="w-3 h-3 rounded-sm" style="background: ${meta.color};"></span>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-semibold truncate">${meta.name}</div>
                <div class="text-[10px]" style="color: var(--ink-muted);">Pos (${item.x}, ${item.z}) · +${meta.pax} pax</div>
              </div>
            </div>
            <p class="text-[11px] leading-relaxed" style="color: var(--ink-muted);">${meta.desc}</p>
            <div>
              <label class="block text-[10px] uppercase tracking-wider mb-1" style="color: var(--ink-subtle);">Label</label>
              <input id="inspLabel" type="text" value="${(item.label || meta.name).replace(/"/g, '&quot;')}" class="w-full rounded-lg px-2.5 py-1.5 text-xs border bg-transparent focus:outline-none" style="border-color: var(--glass-border);" />
            </div>
            <div>
              <label class="block text-[10px] uppercase tracking-wider mb-1" style="color: var(--ink-subtle);">Notes</label>
              <textarea id="inspNotes" rows="2" class="w-full rounded-lg px-2.5 py-1.5 text-xs border bg-transparent focus:outline-none resize-none" style="border-color: var(--glass-border);">${item.notes || ''}</textarea>
            </div>
            <div class="flex gap-2 pt-1">
              <button type="button" id="inspRotate" class="kintsugi-btn flex-1 rounded-xl py-1.5 text-xs font-medium">Rotate 90°</button>
              <button type="button" id="inspRemove" class="rounded-xl px-3 py-1.5 text-xs font-semibold text-white" style="background: var(--vermilion);">Take Out</button>
            </div>
          </div>
        `;

        document.getElementById('inspLabel').addEventListener('input', (e) => { item.label = e.target.value; saveLocal(); });
        document.getElementById('inspNotes').addEventListener('input', (e) => { item.notes = e.target.value; saveLocal(); });
        document.getElementById('inspRotate').addEventListener('click', () => {
          item.rot = ((item.rot || 0) + 1) % 4;
          snapshot();
          rebuildUserObjects();
          spawnGoldRipple(item.x, item.z);
        });
        document.getElementById('inspRemove').addEventListener('click', () => {
          state.items = state.items.filter(i => i.id !== item.id);
          state.selectedObjId = null;
          spawnGoldRipple(item.x, item.z);
          snapshot();
          rebuildUserObjects();
          renderInspector();
          updateStats();
          showToast('Feature taken out');
        });
      }

      function updateStats() {
        const activeTracks = ['track1', 'track2', 'track3', 'track4'].filter(k => state.plannedActive[k]).length;
        let pax = 300;
        let goldCount = 0;
        for (const item of state.items) {
          const m = CATALOG_MAP[item.type];
          if (m) pax += m.pax;
          if (item.type === 'gold_seam') goldCount++;
        }
        if (state.plannedActive.track2) pax += 350;
        if (state.plannedActive.track4) pax += 450;

        document.getElementById('statTracks').textContent = `${activeTracks} / 4`;
        document.getElementById('statPax').textContent = pax.toLocaleString() + ' pax';
        document.getElementById('statModules').textContent = state.items.length;
        document.getElementById('statGold').textContent = goldCount + (state.plannedActive.track4 ? 1 : 0);
      }

      // Build 3D-Projected Zone Pin Elements
      const pinLayer = document.getElementById('pinLayer');
      const pinEls = ZONE_PINS.map(z => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'zone-pin';
        el.innerHTML = `<span class="pin-num">${z.num}</span>${z.name}`;
        el.addEventListener('click', () => {
          cam.targetPanX = z.x;
          cam.targetPanZ = z.z;
          cam.targetZoom = 1.45;
          showToast('Zone ' + z.num + ' · ' + z.name);
        });
        pinLayer.appendChild(el);
        return { z, el };
      });

      function updateZonePinLabels() {
        for (const { z, el } of pinEls) {
          const isPlanned = z.track && state.plannedActive[z.track];
          el.innerHTML = isPlanned
            ? `<span class="pin-num">✦</span>${z.plannedName}`
            : `<span class="pin-num">${z.num}</span>${z.name}`;
        }
      }

      function updateZonePins() {
        pinLayer.style.display = state.showPins ? 'block' : 'none';
        if (!state.showPins) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        for (const { z, el } of pinEls) {
          const v = new THREE.Vector3(z.x, z.y, z.z);
          v.project(camera);
          const sx = (v.x * 0.5 + 0.5) * w;
          const sy = (-v.y * 0.5 + 0.5) * h;
          el.style.left = sx + 'px';
          el.style.top = sy + 'px';
        }
      }

      // ================= EVENT WIRING =================
      document.getElementById('toolOrbit').addEventListener('click', () => setTool('orbit'));
      document.getElementById('toolPlace').addEventListener('click', () => setTool('place'));
      document.getElementById('toolGold').addEventListener('click', () => setTool('gold'));
      document.getElementById('toolErase').addEventListener('click', () => setTool('erase'));

      document.getElementById('tabPalette').addEventListener('click', () => switchTab('palette'));
      document.getElementById('tabPlanned').addEventListener('click', () => switchTab('planned'));

      document.getElementById('catTabs').querySelectorAll('[data-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.catFilter = btn.getAttribute('data-cat');
          document.getElementById('catTabs').querySelectorAll('[data-cat]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          renderPalette();
        });
      });

      document.getElementById('btnToggleAllPlanned').addEventListener('click', () => {
        const turnOn = Object.values(state.plannedActive).some(v => !v);
        Object.keys(state.plannedActive).forEach(k => { state.plannedActive[k] = turnOn; });
        if (turnOn) {
          cam.targetPanX = 0;
          cam.targetPanZ = -0.8;
          cam.targetAz = 0.42;
          cam.targetPolar = 0.88;
          cam.targetZoom = defaultZoomForScreen();
          spawnGoldRipple(0.5, -0.6);
          spawnGoldRipple(-7.5, -3.8);
          spawnGoldRipple(7.9, -1.0);
          if (window.innerWidth < 768) closeMobileDrawers();
        }
        snapshot();
        rebuildUserObjects();
        rebuildPlannedOverlays();
        renderPlannedTab();
        updateStats();
        updateZonePinLabels();
        showToast(turnOn ? 'Viewing Complete 2026 Planned Farm' : 'Returned to Current Baseline Farm');
      });

      document.getElementById('btnUndo').addEventListener('click', undo);
      document.getElementById('btnRedo').addEventListener('click', redo);

      document.getElementById('btnRotate').addEventListener('click', () => {
        state.placeRot = (state.placeRot + 1) % 4;
        document.getElementById('rotBadge').textContent = (state.placeRot * 90) + '°';
      });

      document.getElementById('btnPins').addEventListener('click', () => {
        state.showPins = !state.showPins;
        document.getElementById('btnPins').classList.toggle('active', state.showPins);
      });

      document.getElementById('btnTheme').addEventListener('click', () => {
        state.lightTheme = !state.lightTheme;
        document.body.classList.toggle('washi-light', state.lightTheme);
        document.getElementById('themeLabel').textContent = state.lightTheme ? 'Sumi' : 'Washi';
        buildSiteTerrain();
        rebuildUserObjects();
        rebuildPlannedOverlays();
        saveLocal();
      });

      document.getElementById('btnResetSite').addEventListener('click', () => {
        state.items = getBaselineItems();
        state.plannedActive = { track1: false, track2: false, track3: false, track4: false, phase01: false };
        state.selectedObjId = null;
        snapshot();
        rebuildUserObjects();
        rebuildPlannedOverlays();
        renderPlannedTab();
        renderInspector();
        updateStats();
        updateZonePinLabels();
        showToast('Reset to 40 Vạn Thành baseline');
      });

      document.getElementById('btnSnapshot').addEventListener('click', () => {
        renderer.render(scene, camera);
        const a = document.createElement('a');
        a.download = '40-van-thanh-360-masterplan.png';
        a.href = renderer.domElement.toDataURL('image/png');
        a.click();
        showToast('Saved 360° PNG Snapshot');
      });

      // Compass & Zoom Dock
      document.getElementById('snapN').addEventListener('click', () => { cam.targetAz = Math.PI; });
      document.getElementById('snapE').addEventListener('click', () => { cam.targetAz = Math.PI * 0.5; });
      document.getElementById('snapS').addEventListener('click', () => { cam.targetAz = 0; });
      document.getElementById('snapW').addEventListener('click', () => { cam.targetAz = Math.PI * 1.5; });
      document.getElementById('btnZoomIn').addEventListener('click', () => { cam.targetZoom = Math.min(4.8, cam.targetZoom * 1.15); });
      document.getElementById('btnZoomOut').addEventListener('click', () => { cam.targetZoom = Math.max(0.6, cam.targetZoom * 0.85); });
      const isMobileViewport = () => window.innerWidth < 768;
      const defaultZoomForScreen = () => (window.innerWidth < 640 ? 0.72 : (window.innerWidth < 1024 ? 0.9 : 1.05));

      const leftPanelEl = document.getElementById('leftPanel');
      const rightPanelEl = document.getElementById('rightPanel');
      const btnMobileStudio = document.getElementById('btnMobileStudio');
      const btnMobileTelemetry = document.getElementById('btnMobileTelemetry');

      function closeMobileDrawers() {
        leftPanelEl.classList.remove('mobile-open');
        rightPanelEl.classList.remove('mobile-open');
        btnMobileStudio.classList.remove('active');
        btnMobileTelemetry.classList.remove('active');
      }

      btnMobileStudio.addEventListener('click', () => {
        const willOpen = !leftPanelEl.classList.contains('mobile-open');
        closeMobileDrawers();
        if (willOpen) {
          leftPanelEl.classList.add('mobile-open');
          btnMobileStudio.classList.add('active');
        }
      });

      btnMobileTelemetry.addEventListener('click', () => {
        const willOpen = !rightPanelEl.classList.contains('mobile-open');
        closeMobileDrawers();
        if (willOpen) {
          rightPanelEl.classList.add('mobile-open');
          btnMobileTelemetry.classList.add('active');
        }
      });

      document.getElementById('btnCloseLeftMobile').addEventListener('click', closeMobileDrawers);
      document.getElementById('btnCloseRightMobile').addEventListener('click', closeMobileDrawers);

      document.getElementById('btnResetCam').addEventListener('click', () => {
        cam.targetAz = 0.42; cam.targetPolar = 0.88; cam.targetZoom = defaultZoomForScreen(); cam.targetPanX = 0; cam.targetPanZ = 0;
      });


      // ================= MASTERPLAN PRESENTER VIEW (9-STOP AUDIO & CINEMATIC PANNING) =================
      // Narration audio clips loaded from public/audio/stop_01.mp3 .. stop_09.mp3

      const PRESENTER_STOPS = [
        {
          id: 'stop1',
          badge: 'Stop 1 of 9 · Baseline Estate',
          title: 'Estate Overview & Baseline Reality',
          summary: '40 Vạn Thành at ~1,500m elevation: 16 zones, iconic Statue of Liberty, Dutch windmill, giant pumpkins, tomatoes, strawberries & Lollo Rosso—facing a 2,000-pax 09:00–11:30 bus rush.',
          tracks: { track1: false, track2: false, track3: false, track4: false, phase01: false },
          beacon: { x: 0.5, z: -0.6 },
          specs: ['~1,500m Elevation', '16 Official Zones', '2,000-Pax Peak Rush'],
          sway: 0.18,
          cues: [
            { at: 0.00, label: 'Wide Aerial · Full 16-Zone Estate', cam: { panX: 0.2, panZ: 0.2, az: 0.45, polar: 0.88, zoom: 1.05 } },
            { at: 0.34, label: 'Push In · Statue of Liberty & Dutch Windmill', cam: { panX: -1.2, panZ: -0.8, az: 0.68, polar: 1.04, zoom: 2.35 } },
            { at: 0.68, label: 'Pan North · Zone 6 Crops & Main Gate Spine', cam: { panX: -5.5, panZ: -5.2, az: 0.42, polar: 0.98, zoom: 1.85 } }
          ],
          script: "Welcome to 40 Vạn Thành, a 16-zone estate at 1,500 meters in Lâm Đồng. Up to 2,000 tour-bus visitors arrive between 9:00 and 11:30 daily. We fix operations first, then build a year-round botanical destination and commercial farm."
        },
        {
          id: 'stop2',
          badge: 'Stop 2 of 9 · Phase 0/1 Turnaround',
          title: 'Operational Turnaround & 7-House Homestay',
          summary: 'Plug-and-play AORs for 12+ staff, 07:00/17:00 checklists, daily floral refresh for the 7-House Homestay ridge, refreshed retail/café arcade, and a 4-week ASEAN specialist sprint.',
          tracks: { track1: false, track2: false, track3: false, track4: false, phase01: true },
          beacon: { x: 10.2, z: -1.0 },
          specs: ['12+ Staff AORs', '7-House Homestay', '5 ASEAN Specialists'],
          sway: 0.16,
          cues: [
            { at: 0.00, label: 'Close-Up East · 7-House Homestay & AOR Path', cam: { panX: 9.8, panZ: -1.0, az: 0.58, polar: 1.06, zoom: 2.95 } },
            { at: 0.40, label: 'Pan West · Zones 13–15 Refreshed Retail & Café', cam: { panX: 5.2, panZ: 1.5, az: 0.36, polar: 1.08, zoom: 3.05 } },
            { at: 0.72, label: 'Pan South · Zone 16 San Hô Đỏ Flagship Dining', cam: { panX: 3.2, panZ: 7.4, az: 0.22, polar: 1.06, zoom: 3.15 } }
          ],
          script: "Phases 0 and 1 stabilize operations: clear roles for 12-plus staff, 7:00 AM and 5:00 PM checklists, a daily floral refresh for the seven Homestay houses, and 100% homegrown produce in Zones 13 to 16. A four-week ASEAN sprint adds five specialists."
        },
        {
          id: 'stop3',
          badge: 'Stop 3 of 9 · Track 01 (Zone 6)',
          title: 'Highland Strawberry Production',
          summary: 'Baguio/La Trinidad standardization: elevated flushed coco-peat troughs (zero raw manure), certified ≥8–10mm crowns, EC 1.2–1.8 / pH 5.5–6.2 fertigation, alongside Giant Pumpkins & Tomatoes.',
          tracks: { track1: true, track2: false, track3: false, track4: false, phase01: true },
          beacon: { x: -8.2, z: -8.0 },
          specs: ['EC 1.2–1.8 · pH 5.5–6.2', '5–7 Berries / Truss', '≥9–11% Brix Target'],
          sway: 0.18,
          cues: [
            { at: 0.00, label: 'Zoom In · Zone 6 Baguio Strawberry High-Tunnels', cam: { panX: -7.8, panZ: -8.0, az: 0.65, polar: 1.06, zoom: 3.25 } },
            { at: 0.38, label: 'Pan Across · Elevated Coco-Peat Troughs & Drip', cam: { panX: -6.8, panZ: -7.6, az: 0.96, polar: 1.12, zoom: 3.65 } },
            { at: 0.70, label: 'Pan West · Giant Pumpkin & Trellised Tomato Bays', cam: { panX: -10.3, panZ: -8.2, az: 0.48, polar: 1.08, zoom: 3.35 } }
          ],
          script: "Zone 6, Track 1: strawberries upgrade to Baguio standards. Coco-peat troughs replace horse manure, planted with certified 8-to-10-millimeter crowns. Drip fertigation runs at EC 1.2 to 1.8, pH 5.5 to 6.2. Trusses are thinned to five to seven berries and harvested every two days, hitting 9 to 11 percent Brix."
        },
        {
          id: 'stop4',
          badge: 'Stop 4 of 9 · Track 01 (Zone 7)',
          title: '4–8°C Cold-Chain & Midnight Saigon Dispatch',
          summary: 'Isolated harvest corridor from Zone 6 into Zone 7 packing hub—pre-cooling Grade A berries (>20g) & Lollo Rosso within 2 hours for the midnight Saigon B2B truck.',
          tracks: { track1: true, track2: false, track3: false, track4: false, phase01: true },
          beacon: { x: -2.2, z: -7.2 },
          specs: ['4–8°C Pre-Cool (<2h)', 'Grade A / B / C Split', 'Midnight Saigon Truck'],
          sway: 0.16,
          cues: [
            { at: 0.00, label: 'Follow Corridor · Zone 6 → Zone 7 Cold-Chain Lane', cam: { panX: -4.4, panZ: -7.8, az: 0.58, polar: 1.05, zoom: 3.05 } },
            { at: 0.42, label: 'Close-Up Hub · 4–8°C Sorting & Clamshell Packing', cam: { panX: -2.2, panZ: -7.2, az: 0.24, polar: 1.10, zoom: 3.85 } }
          ],
          script: "Zone 7 packing shed: fruit is graded and pre-cooled to 4 to 8 degrees Celsius within two hours. Grade A, over 20 grams, rides the midnight Saigon B2B truck. Grade B, 12 to 20 grams, goes to retail and pick-your-own. Grade C becomes café jams and wine."
        },
        {
          id: 'stop5',
          badge: 'Stop 5 of 9 · Track 02 (Zone 5)',
          title: 'Heated Butterfly Conservatory & Tea Garden',
          summary: 'Climate-buffered 24–30°C / 70–85% RH flight dome overcoming 11°C Jan mornings, paired with west organic host nursery, thermal-mass water walls, drift netting & east Tea Party Pavilion.',
          tracks: { track1: true, track2: true, track3: false, track4: false, phase01: true },
          beacon: { x: -7.8, z: -3.8 },
          specs: ['24–30°C · 70–85% RH', 'Thermal Mass & Airlocks', 'Botanical Tea Pavilion'],
          sway: 0.18,
          cues: [
            { at: 0.00, label: 'Close-Up Center · Heated Butterfly Flight Dome', cam: { panX: -7.8, panZ: -3.8, az: 0.50, polar: 1.08, zoom: 3.35 } },
            { at: 0.38, label: 'Pan West · Host Nursery & Thermal-Mass Basin', cam: { panX: -10.2, panZ: -3.8, az: 0.82, polar: 1.12, zoom: 3.70 } },
            { at: 0.70, label: 'Pan East · Botanical Tea Party Pavilion', cam: { panX: -5.3, panZ: -3.8, az: 0.25, polar: 1.10, zoom: 3.65 } }
          ],
          script: "Zone 5, Track 2: a heated Butterfly Conservatory and Tea Garden. Đà Lạt dips to 11 degrees, so the glass flight house holds 24 to 30 degrees Celsius and 70 to 85 percent humidity, with airlocks and pesticide-drift netting. A host-plant nursery sustains the population, and the Tea Pavilion lifts F&B spend."
        },
        {
          id: 'stop6',
          badge: 'Stop 6 of 9 · Track 03 (Zone 6 → 16)',
          title: 'Closed-Loop Aquaponics & Microgreens',
          summary: 'Highland fish raceways, bio-filtration, and food-safe microgreens alongside gourds & Lollo Rosso—tracing a direct living-harvest supply line to San Hô Đỏ Restaurant & Saigon B2B.',
          tracks: { track1: true, track2: true, track3: true, track4: false, phase01: true },
          beacon: { x: -5.8, z: -7.2 },
          specs: ['Cool-Tolerant Fish', 'Food-Safe Microgreens', 'San Hô Đỏ + B2B'],
          sway: 0.16,
          cues: [
            { at: 0.00, label: 'Close-Up Bay · Aquaponics & Microgreens Hub', cam: { panX: -5.8, panZ: -7.2, az: 0.86, polar: 1.10, zoom: 3.80 } },
            { at: 0.48, label: 'Trace Supply Arc · Farm-to-Table to San Hô Đỏ', cam: { panX: -1.0, panZ: 0.2, az: 0.48, polar: 0.92, zoom: 1.45 } }
          ],
          script: "Southeast Zone 6, Track 3: closed-loop aquaponics and microgreens. Fish raceways fertilize microgreens and herbs under strict sanitation. Daily harvests feed the Zone 14 café and Zone 16 San Hô Đỏ, plus a second B2B line for Saigon."
        },
        {
          id: 'stop7',
          badge: 'Stop 7 of 9 · Track 04 (Zone 10)',
          title: 'Unified Central Plaza Biomes',
          summary: 'Four MARD-cleared gardens melted into one continuous stone-and-gold ring around Statue of Liberty: French Boxwood Labyrinth, Mediterranean Sweep, Kyoto Moss & Koi Stream, and Edible Nectar Walk.',
          tracks: { track1: true, track2: true, track3: true, track4: true, phase01: true },
          beacon: { x: 0.5, z: -0.6 },
          specs: ['MARD-Cleared Flora', '4 Melded Central Biomes', 'Circular Kintsugi Ring'],
          sway: 0.20,
          cues: [
            { at: 0.00, label: 'Low Hero Sweep · Unified Statue of Liberty Ring', cam: { panX: 0.5, panZ: -0.6, az: 0.35, polar: 1.04, zoom: 2.55 } },
            { at: 0.32, label: 'Close Pan West · French Labyrinth → Mediterranean', cam: { panX: -1.8, panZ: -0.5, az: 0.72, polar: 1.12, zoom: 3.45 } },
            { at: 0.64, label: 'Close Pan East · Kyoto Moss → Edible Nectar Walk', cam: { panX: 2.4, panZ: -0.3, az: -0.25, polar: 1.12, zoom: 3.45 } }
          ],
          script: "Zone 10, Track 4: Flowers Around the World, using only MARD-cleared, non-invasive plants. Four gardens wrap the Statue of Liberty: a French boxwood labyrinth, a Mediterranean terrace, a Japanese garden with a koi stream, and an Edible Flower and Nectar Walk linking to the café."
        },
        {
          id: 'stop8',
          badge: 'Stop 8 of 9 · Track 04 (Zone 12)',
          title: 'Eastern Biomes & 2,000-Pax Flow',
          summary: 'Southeast Asia Lotus Pond & Orchid Pavilion plus The Americas Sunflower & Dahlia Meadow—linked park-wide by wide, slip-resistant Kintsugi walkways engineered for peak bus rushes.',
          tracks: { track1: true, track2: true, track3: true, track4: true, phase01: true },
          beacon: { x: 7.9, z: -0.8 },
          specs: ['SE Asia Lotus Pavilion', 'Americas Sunflowers', '2,000-Pax Kintsugi Spine'],
          sway: 0.16,
          cues: [
            { at: 0.00, label: 'Close-Up North · Southeast Asia Lotus Pavilion', cam: { panX: 7.9, panZ: -2.1, az: 0.56, polar: 1.10, zoom: 3.65 } },
            { at: 0.40, label: 'Pan South · The Americas Sunflower Meadow', cam: { panX: 7.9, panZ: 0.4, az: 0.24, polar: 1.10, zoom: 3.65 } },
            { at: 0.72, label: 'Pull Back · Full 2,000-Pax Kintsugi Walkway Loop', cam: { panX: 2.2, panZ: 0.0, az: 0.42, polar: 0.94, zoom: 1.75 } }
          ],
          script: "Zone 12: a Southeast Asia lotus and koi pond to the north, an Americas sunflower and dahlia meadow to the south. A slip-resistant Kintsugi walkway with bilingual wayfinding absorbs the 2,000-visitor morning rush."
        },
        {
          id: 'stop9',
          badge: 'Stop 9 of 9 · Masterplan Finale',
          title: 'Full Estate Vision · Before & After',
          summary: 'Stabilize first, scale second: all 4 technical tracks and Phase 0/1 working in unison. Use the Before / After button above to compare baseline vs. masterplan from a locked camera angle.',
          tracks: { track1: true, track2: true, track3: true, track4: true, phase01: true },
          beacon: { x: 0.5, z: -0.6 },
          specs: ['All 4 Tracks Active', 'Locked Before / After', 'KDL Vạn Hoa 2026'],
          orbitFinale: true,
          cues: [
            { at: 0.00, label: 'Heroic Pull-Back · Complete 40 Vạn Thành Vision', cam: { panX: 0.4, panZ: -0.4, az: 0.45, polar: 0.86, zoom: 1.05 } },
            { at: 0.50, label: 'Gentle Finale Orbit · Try Before / After Flip (B)', cam: { panX: 0.4, panZ: -0.4, az: 0.95, polar: 0.90, zoom: 1.15 } }
          ],
          script: "Every track supports the others. Checklists protect quality, strawberries and aquaponics drive B2B and dining revenue, and the conservatory and floral biomes make this a destination. Stabilize first, scale second."
        }
      ];
      const PRESENTER_STOP_DURATIONS = [17.03, 17.77, 22.21, 18.76, 20.94, 15.64, 18.49, 14.81, 14.18];

      const pres = {
        active: false,
        stopIdx: 0,
        activeCueIdx: 0,
        autoAdvance: true,
        muted: false,
        showBefore: false,
        scriptOpen: false,
        userOverrodeCam: false,
        savedTracks: null,
        savedCam: null,
        savedShowPins: true,
        flight: null,
        // 3-Tier Guaranteed Playback Engine (Blob <audio> -> Web Audio -> Clock + SpeechSynthesis)
        blobUrls: {},
        audioEl: null,
        ctx: null,
        gainNode: null,
        waSource: null,
        waBuffers: {},
        mode: 'idle', // 'blob' | 'webaudio' | 'timer'
        isPlaying: false,
        elapsed: 0,
        duration: 45,
        lastTickMs: 0,
        loadToken: 0,
        autoAdvanceTimer: null
      };

      function base64ToUint8Array(b64) {
        const clean = b64.indexOf(',') !== -1 ? b64.split(',')[1] : b64;
        const binStr = atob(clean);
        const len = binStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = binStr.charCodeAt(i);
        return bytes;
      }

      function getStopBlobUrl(idx) {
        return PRESENTER_AUDIO_URLS[idx];
      }

      function ensureAudioEl() {
        if (!pres.audioEl) {
          pres.audioEl = document.createElement('audio');
          pres.audioEl.preload = 'auto';
          pres.audioEl.playsInline = true;
          pres.audioEl.setAttribute('playsinline', '');
          pres.audioEl.style.display = 'none';
          document.body.appendChild(pres.audioEl);
        }
        return pres.audioEl;
      }

      function ensureWebAudioCtx() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!pres.ctx) {
          pres.ctx = new AC();
          pres.gainNode = pres.ctx.createGain();
          pres.gainNode.gain.value = pres.muted ? 0 : 1;
          pres.gainNode.connect(pres.ctx.destination);
        }
        if (pres.ctx.state === 'suspended') pres.ctx.resume().catch(() => {});
        return pres.ctx;
      }

      function stopAllAudio() {
        if (pres.autoAdvanceTimer) {
          clearTimeout(pres.autoAdvanceTimer);
          pres.autoAdvanceTimer = null;
        }
        if (pres.audioEl) {
          try { pres.audioEl.pause(); } catch (e) {}
        }
        if (pres.waSource) {
          try { pres.waSource.onended = null; pres.waSource.stop(); pres.waSource.disconnect(); } catch (e) {}
          pres.waSource = null;
        }
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
      }

      function setVoiceStatus(text) {
        const el = document.getElementById('presVoiceTag');
        if (el) el.textContent = text;
      }

      function updatePresenterPlayUI() {
        const btn = document.getElementById('btnPresPlayPause');
        if (!btn) return;
        const svg = pres.isPlaying
          ? '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
          : '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
        btn.innerHTML = svg + `<span id="presPlayLabel">${pres.isPlaying ? 'Pause' : 'Play'}</span>`;
        btn.classList.toggle('active', pres.isPlaying);
      }

      function handleStopFinished(token) {
        if (token !== pres.loadToken || !pres.active) return;
        pres.isPlaying = false;
        pres.elapsed = pres.duration;
        updatePresenterPlayUI();
        setVoiceStatus('Kore · Done');
        if (pres.autoAdvance && pres.stopIdx < PRESENTER_STOPS.length - 1) {
          pres.autoAdvanceTimer = setTimeout(() => {
            if (pres.active && pres.autoAdvance) goToPresenterStop(pres.stopIdx + 1, true);
          }, 700);
        }
      }

      function startFallbackWebAudioOrSpeech(idx, offsetSec, token) {
        const ctx = ensureWebAudioCtx();
        if (ctx) {
          const playBuf = (buf) => {
            if (token !== pres.loadToken || !pres.active || !pres.isPlaying) return;
            pres.mode = 'webaudio';
            pres.duration = buf.duration || pres.duration;
            const srcNode = ctx.createBufferSource();
            srcNode.buffer = buf;
            srcNode.connect(pres.gainNode);
            pres.waSource = srcNode;
            pres.lastTickMs = performance.now();
            setVoiceStatus(pres.muted ? 'Kore · Muted' : 'Kore · Playing');
            srcNode.onended = () => {
              if (pres.isPlaying && pres.elapsed >= pres.duration - 0.5) handleStopFinished(token);
            };
            try { srcNode.start(0, Math.max(0, Math.min(buf.duration - 0.1, offsetSec))); } catch (e) {}
          };
          if (pres.waBuffers[idx]) {
            playBuf(pres.waBuffers[idx]);
            return;
          }
          fetch(PRESENTER_AUDIO_URLS[idx]).then((r) => r.arrayBuffer()).then((ab) => ctx.decodeAudioData(ab)).then((buf) => {
            pres.waBuffers[idx] = buf;
            playBuf(buf);
          }).catch(() => {
            if (token !== pres.loadToken || !pres.active) return;
            pres.mode = 'timer';
            setVoiceStatus(pres.muted ? 'Tour · Muted' : 'Browser Voice');
            try {
              if (window.speechSynthesis && !pres.muted) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(PRESENTER_STOPS[idx].script);
                u.rate = 0.96;
                window.speechSynthesis.speak(u);
              }
            } catch (e) {}
          });
        } else {
          pres.mode = 'timer';
          setVoiceStatus('Panning Tour');
        }
      }

      function startPresenterPlayback(offsetSec = 0) {
        const idx = pres.stopIdx;
        const token = ++pres.loadToken;
        stopAllAudio();

        pres.duration = PRESENTER_STOP_DURATIONS[idx] || 45;
        pres.elapsed = Math.max(0, Math.min(pres.duration - 0.1, offsetSec));
        pres.isPlaying = true;
        pres.lastTickMs = performance.now();
        updatePresenterPlayUI();

        // Tier 1: Standard MPEG-1 Blob URL <audio> (fastest, works in all modern browsers)
        const el = ensureAudioEl();
        const url = getStopBlobUrl(idx);
        pres.mode = 'blob';
        el.muted = pres.muted;
        el.volume = 1.0;
        if (el.src !== url) el.src = url;
        el.onloadedmetadata = () => {
          if (token === pres.loadToken && isFinite(el.duration) && el.duration > 0) {
            pres.duration = el.duration;
          }
        };
        el.onended = () => handleStopFinished(token);
        try {
          if (offsetSec > 0.05) el.currentTime = offsetSec;
          else el.currentTime = 0;
        } catch (e) {}

        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => {
            if (token !== pres.loadToken) return;
            setVoiceStatus(pres.muted ? 'Kore · Muted' : 'Kore · Playing');
          }).catch(() => {
            if (token !== pres.loadToken || !pres.isPlaying) return;
            startFallbackWebAudioOrSpeech(idx, pres.elapsed, token);
          });
        } else {
          setVoiceStatus(pres.muted ? 'Kore · Muted' : 'Kore · Playing');
        }
      }

      function pausePresenterPlayback() {
        pres.isPlaying = false;
        stopAllAudio();
        updatePresenterPlayUI();
        setVoiceStatus('Kore · Paused');
      }

      function shortestAngleTarget(current, target) {
        const twoPi = Math.PI * 2;
        let diff = ((target - current + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
        return current + diff;
      }

      function flyToCamera(targetCam, durationMs = 1450) {
        const mobileScale = window.innerWidth < 640 ? 0.74 : (window.innerWidth < 1024 ? 0.90 : 1.0);
        const finalZoom = Math.max(0.65, Math.min(4.6, targetCam.zoom * mobileScale));
        const finalAz = shortestAngleTarget(cam.az, targetCam.az);
        pres.cueBaseAz = finalAz;
        pres.cueArriveTime = performance.now() + durationMs;
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || durationMs <= 0) {
          pres.flight = null;
          cam.panX = cam.targetPanX = targetCam.panX;
          cam.panZ = cam.targetPanZ = targetCam.panZ;
          cam.az = cam.targetAz = finalAz;
          cam.polar = cam.targetPolar = targetCam.polar;
          cam.zoom = cam.targetZoom = finalZoom;
          return;
        }
        pres.flight = {
          startTime: performance.now(),
          duration: durationMs,
          from: { panX: cam.panX, panZ: cam.panZ, az: cam.az, polar: cam.polar, zoom: cam.zoom },
          to: { panX: targetCam.panX, panZ: targetCam.panZ, az: finalAz, polar: targetCam.polar, zoom: finalZoom }
        };
      }

      function cancelPresenterFlight() {
        if (pres.active) {
          pres.flight = null;
          pres.userOverrodeCam = true;
        }
      }

      function formatTimeSec(sec) {
        if (!isFinite(sec) || sec < 0) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return m + ':' + (s < 10 ? '0' + s : s);
      }

      function highlightCueBlock(cueIdx) {
        pres.activeCueIdx = cueIdx;
        document.querySelectorAll('#presCueBlocks .cue-block').forEach((el, i) => {
          el.classList.toggle('active', i === cueIdx);
        });
      }

      function applyPresenterTracks(stop) {
        const useBaseline = pres.showBefore;
        Object.keys(state.plannedActive).forEach(k => {
          state.plannedActive[k] = useBaseline ? false : !!stop.tracks[k];
        });
        rebuildUserObjects();
        rebuildPlannedOverlays();
        updateZonePinLabels();
        renderPlannedTab();
        updateStats();
        const baBtn = document.getElementById('btnPresBeforeAfter');
        const baLabel = document.getElementById('presBeforeAfterLabel');
        baBtn.classList.toggle('active', !useBaseline);
        baLabel.textContent = useBaseline ? 'Before' : 'After';
      }

      function goToPresenterStop(idx, autoPlayAudio = true) {
        if (idx < 0) idx = PRESENTER_STOPS.length - 1;
        if (idx >= PRESENTER_STOPS.length) idx = 0;
        stopAllAudio();
        pres.stopIdx = idx;
        pres.activeCueIdx = 0;
        pres.userOverrodeCam = false;
        pres.showBefore = false;
        pres.elapsed = 0;
        pres.duration = PRESENTER_STOP_DURATIONS[idx] || 45;
        pres.isPlaying = false;

        const stop = PRESENTER_STOPS[idx];
        applyPresenterTracks(stop);
        if (floatingTrackCard) floatingTrackCard.classList.add('hidden');

        document.getElementById('presTopLabel').textContent = `Stop ${idx + 1} of ${PRESENTER_STOPS.length} · ${stop.title}`;
        document.getElementById('presBadge').textContent = stop.badge;
        document.getElementById('presTitle').textContent = stop.title;
        document.getElementById('presSummary').textContent = stop.summary;
        document.getElementById('presScriptText').textContent = stop.script;
        document.getElementById('presSpecs').innerHTML = stop.specs.map(s =>
          `<span class="text-[10px] px-2 py-0.5 rounded-full border font-medium" style="border-color: var(--glass-border); background: rgba(255,255,255,0.04);">${s}</span>`
        ).join('');

        // Render Soft Visual Cue Blocks
        const cueContainer = document.getElementById('presCueBlocks');
        cueContainer.innerHTML = stop.cues.map((c, ci) => `
          <button type="button" data-cue-idx="${ci}" class="cue-block w-full flex items-center gap-2.5 ${ci === 0 ? 'active' : ''}">
            <span class="cue-dot"></span>
            <span class="text-[11px] font-medium leading-tight flex-1">${c.label}</span>
            <span class="text-[9px] uppercase tracking-wider opacity-60">${Math.round(c.at * 100)}%</span>
          </button>
        `).join('');

        cueContainer.querySelectorAll('[data-cue-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const ci = parseInt(btn.getAttribute('data-cue-idx'), 10);
            pres.userOverrodeCam = false;
            highlightCueBlock(ci);
            flyToCamera(stop.cues[ci].cam, 1250);
            const targetTime = stop.cues[ci].at * pres.duration;
            if (pres.isPlaying) startPresenterPlayback(targetTime);
            else { pres.elapsed = targetTime; tickPresenterPlayback(); }
          });
        });

        // Render 9-stop progress dots
        const dotsEl = document.getElementById('presDots');
        dotsEl.innerHTML = PRESENTER_STOPS.map((st, i) => `
          <button type="button" data-stop-dot="${i}" class="pres-dot ${i === idx ? 'active' : (i < idx ? 'done' : '')}" title="${i + 1}. ${st.title}"></button>
        `).join('');
        dotsEl.querySelectorAll('[data-stop-dot]').forEach(d => {
          d.addEventListener('click', () => goToPresenterStop(parseInt(d.getAttribute('data-stop-dot'), 10), true));
        });

        // Fly camera smoothly to first visual cue + drop Kintsugi gold beacon ripple
        flyToCamera(stop.cues[0].cam, 1050);
        if (stop.beacon) spawnGoldRipple(stop.beacon.x, stop.beacon.z);

        document.getElementById('presScrubFill').style.width = '0%';
        document.getElementById('presTimeReadout').textContent = '0:00 / ' + formatTimeSec(pres.duration);

        if (autoPlayAudio) {
          startPresenterPlayback(0);
        } else {
          updatePresenterPlayUI();
          setVoiceStatus('Kore · Ready');
        }
      }

      const presenterCardElement = document.getElementById('presenterCard');
      const presenterDock = document.getElementById('presenterDock');
      const presenterGuideToggle = document.getElementById('btnTogglePresenterGuide');
      const presenterControlsToggle = document.getElementById('btnTogglePresenterControls');

      function setPresenterGuideVisible(visible) {
        presenterCardElement.classList.toggle('hidden', !visible);
        presenterGuideToggle.classList.toggle('active', visible);
        presenterGuideToggle.setAttribute('aria-pressed', String(visible));
        if (visible) presenterCardElement.classList.remove('mobile-collapsed');
      }

      function startPresenterMode() {
        ensureWebAudioCtx();
        if (pres.active) return;
        const compact = window.innerWidth <= 1199 || window.matchMedia('(pointer: coarse)').matches;
        pres.active = true;
        pres.savedTracks = Object.assign({}, state.plannedActive);
        pres.savedCam = { panX: cam.targetPanX, panZ: cam.targetPanZ, az: cam.targetAz, polar: cam.targetPolar, zoom: cam.targetZoom };
        pres.savedShowPins = state.showPins;
        closeMobileDrawers();
        setTool('orbit');
        setPresenterGuideVisible(!compact);
        presenterDock.classList.toggle('dock-compact', compact);
        presenterControlsToggle.classList.toggle('active', !compact);
        presenterControlsToggle.setAttribute('aria-expanded', String(!compact));
        presenterControlsToggle.textContent = compact ? 'More' : 'Less';
        document.body.classList.add('presenter-mode');
        document.getElementById('presenterHud').classList.remove('hidden');
        document.getElementById('btnPresPins').classList.toggle('active', state.showPins);
        goToPresenterStop(0, true);
      }

      function exitPresenterMode() {
        if (!pres.active) return;
        pres.active = false;
        pres.flight = null;
        pres.isPlaying = false;
        stopAllAudio();
        document.body.classList.remove('presenter-mode');
        document.getElementById('presenterHud').classList.add('hidden');
        if (pres.savedTracks) {
          state.plannedActive = Object.assign({}, pres.savedTracks);
          rebuildUserObjects();
          rebuildPlannedOverlays();
          updateZonePinLabels();
          renderPlannedTab();
          updateStats();
        }
        if (pres.savedCam) {
          cam.targetPanX = pres.savedCam.panX;
          cam.targetPanZ = pres.savedCam.panZ;
          cam.targetAz = pres.savedCam.az;
          cam.targetPolar = pres.savedCam.polar;
          cam.targetZoom = pres.savedCam.zoom;
        }
        state.showPins = pres.savedShowPins;
        document.getElementById('btnPins').classList.toggle('active', state.showPins);
        showToast('Returned to 360° Site Planner');
      }

      function tickPresenterPlayback() {
        if (!pres.active) return;
        const now = performance.now();
        if (pres.isPlaying) {
          if (pres.mode === 'blob' && pres.audioEl && !pres.audioEl.paused && isFinite(pres.audioEl.currentTime)) {
            pres.elapsed = pres.audioEl.currentTime;
            if (isFinite(pres.audioEl.duration) && pres.audioEl.duration > 0) pres.duration = pres.audioEl.duration;
          } else {
            const dt = Math.min(0.25, Math.max(0, (now - pres.lastTickMs) / 1000));
            pres.elapsed += dt;
            if (pres.elapsed >= pres.duration) {
              handleStopFinished(pres.loadToken);
            }
          }
        }
        pres.lastTickMs = now;

        const pct = pres.duration > 0 ? Math.min(1, pres.elapsed / pres.duration) : 0;
        const fill = document.getElementById('presScrubFill');
        const readout = document.getElementById('presTimeReadout');
        if (fill) fill.style.width = (pct * 100).toFixed(1) + '%';
        if (readout) readout.textContent = formatTimeSec(pres.elapsed) + ' / ' + formatTimeSec(pres.duration);

        if (pres.isPlaying) {
          const stop = PRESENTER_STOPS[pres.stopIdx];
          let targetCue = 0;
          for (let i = 0; i < stop.cues.length; i++) {
            if (pct >= stop.cues[i].at) targetCue = i;
          }
          if (targetCue !== pres.activeCueIdx) {
            highlightCueBlock(targetCue);
            if (!pres.userOverrodeCam) {
              flyToCamera(stop.cues[targetCue].cam, 1150);
            }
          }
        }
      }

      // Wire Presenter Buttons
      document.getElementById('btnStartPresenter').addEventListener('click', startPresenterMode);
      document.getElementById('btnStartPresenterPlanned').addEventListener('click', startPresenterMode);
      document.getElementById('btnExitPresenter').addEventListener('click', exitPresenterMode);
      document.getElementById('btnPresPrev').addEventListener('click', () => goToPresenterStop(pres.stopIdx - 1, true));
      document.getElementById('btnPresNext').addEventListener('click', () => goToPresenterStop(pres.stopIdx + 1, true));
      presenterGuideToggle.addEventListener('click', () => {
        setPresenterGuideVisible(presenterCardElement.classList.contains('hidden'));
      });
      presenterControlsToggle.addEventListener('click', () => {
        const compact = !presenterDock.classList.contains('dock-compact');
        presenterDock.classList.toggle('dock-compact', compact);
        presenterControlsToggle.classList.toggle('active', !compact);
        presenterControlsToggle.setAttribute('aria-expanded', String(!compact));
        presenterControlsToggle.textContent = compact ? 'More' : 'Less';
      });

      document.getElementById('btnPresPlayPause').addEventListener('click', () => {
        ensureWebAudioCtx();
        if (pres.isPlaying) {
          pausePresenterPlayback();
        } else {
          const resumeAt = (pres.elapsed >= pres.duration - 0.25) ? 0 : pres.elapsed;
          startPresenterPlayback(resumeAt);
        }
      });

      document.getElementById('presScrubTrack').addEventListener('click', (e) => {
        if (pres.duration <= 0) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const seekTime = ratio * pres.duration;
        if (pres.isPlaying) startPresenterPlayback(seekTime);
        else {
          pres.elapsed = seekTime;
          tickPresenterPlayback();
        }
      });

      document.getElementById('btnPresAuto').addEventListener('click', (e) => {
        pres.autoAdvance = !pres.autoAdvance;
        e.currentTarget.classList.toggle('active', pres.autoAdvance);
      });

      document.getElementById('btnPresMute').addEventListener('click', (e) => {
        pres.muted = !pres.muted;
        if (pres.audioEl) pres.audioEl.muted = pres.muted;
        if (pres.gainNode) pres.gainNode.gain.value = pres.muted ? 0 : 1;
        e.currentTarget.classList.toggle('active', pres.muted);
        e.currentTarget.innerHTML = pres.muted
          ? '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
          : '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
        setVoiceStatus(pres.muted ? 'Kore · Muted' : (pres.isPlaying ? 'Kore · Playing' : 'Kore · Paused'));
      });

      document.getElementById('btnPresBeforeAfter').addEventListener('click', () => {
        pres.showBefore = !pres.showBefore;
        applyPresenterTracks(PRESENTER_STOPS[pres.stopIdx]);
      });

      document.getElementById('btnPresScript').addEventListener('click', (e) => {
        pres.scriptOpen = !pres.scriptOpen;
        e.currentTarget.classList.toggle('active', pres.scriptOpen);
        document.getElementById('presScriptDrawer').classList.toggle('hidden', !pres.scriptOpen);
      });

      document.getElementById('btnPresPins').addEventListener('click', (e) => {
        state.showPins = !state.showPins;
        e.currentTarget.classList.toggle('active', state.showPins);
        document.getElementById('btnPins').classList.toggle('active', state.showPins);
      });

      document.getElementById('btnPresRecenter').addEventListener('click', () => {
        pres.userOverrodeCam = false;
        const stop = PRESENTER_STOPS[pres.stopIdx];
        flyToCamera(stop.cues[pres.activeCueIdx].cam, 1200);
      });

      document.getElementById('btnTogglePresCardMobile').addEventListener('click', () => {
        document.getElementById('presenterCard').classList.toggle('mobile-collapsed');
      });

      // Keyboard Shortcuts
      document.addEventListener('keydown', (e) => {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        if (pres.active) {
          if (e.key === 'Escape') { e.preventDefault(); exitPresenterMode(); return; }
          if (e.key === 'ArrowRight') { e.preventDefault(); goToPresenterStop(pres.stopIdx + 1, true); return; }
          if (e.key === 'ArrowLeft') { e.preventDefault(); goToPresenterStop(pres.stopIdx - 1, true); return; }
          if (e.key === ' ') { e.preventDefault(); document.getElementById('btnPresPlayPause').click(); return; }
          if (e.key.toLowerCase() === 'b') { e.preventDefault(); document.getElementById('btnPresBeforeAfter').click(); return; }
          if (e.key.toLowerCase() === 'n') { e.preventDefault(); document.getElementById('btnPresScript').click(); return; }
          if (e.key.toLowerCase() === 'm') { e.preventDefault(); document.getElementById('btnPresMute').click(); return; }
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
        else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
        else if (e.key === '1') setTool('orbit');
        else if (e.key === '2') setTool('place');
        else if (e.key === '3') setTool('gold');
        else if (e.key === '4') setTool('erase');
        else if (e.key === 'r' || e.key === 'R') document.getElementById('btnRotate').click();
      });

      // Resize Handler
      function onResize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        aspect = w / h;
        renderer.setSize(w, h);
        camera.left = (-frustumSize * aspect) / 2;
        camera.right = (frustumSize * aspect) / 2;
        camera.top = frustumSize / 2;
        camera.bottom = -frustumSize / 2;
        camera.updateProjectionMatrix();
      }
      window.addEventListener('resize', onResize);
      onResize();

      // Animation Loop
      const azimuthReadout = document.getElementById('azimuthReadout');
      function animate(time) {
        requestAnimationFrame(animate);

        // Smooth time-based Presenter Flight OR Damped 360° Orbit Camera
        tickPresenterPlayback();
        if (pres.active && pres.flight) {
          const fl = pres.flight;
          const rawT = Math.min(1, (performance.now() - fl.startTime) / fl.duration);
          const ease = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
          cam.panX = cam.targetPanX = fl.from.panX + (fl.to.panX - fl.from.panX) * ease;
          cam.panZ = cam.targetPanZ = fl.from.panZ + (fl.to.panZ - fl.from.panZ) * ease;
          cam.az = cam.targetAz = fl.from.az + (fl.to.az - fl.from.az) * ease;
          cam.polar = cam.targetPolar = fl.from.polar + (fl.to.polar - fl.from.polar) * ease;
          cam.zoom = cam.targetZoom = fl.from.zoom + (fl.to.zoom - fl.from.zoom) * ease;
          if (rawT >= 1) pres.flight = null;
        } else {
          if (pres.active && !pres.userOverrodeCam && pres.isPlaying) {
            const st = PRESENTER_STOPS[pres.stopIdx];
            if (st && st.orbitFinale) {
              cam.targetAz += 0.00055;
            } else if (st && st.sway && typeof pres.cueBaseAz === 'number') {
              const dtSway = Math.max(0, (performance.now() - (pres.cueArriveTime || 0)) / 1000);
              cam.targetAz = pres.cueBaseAz + Math.sin(dtSway * 0.42) * st.sway;
            }
          }
          cam.az += (cam.targetAz - cam.az) * 0.12;
          cam.polar += (cam.targetPolar - cam.polar) * 0.12;
          cam.zoom += (cam.targetZoom - cam.zoom) * 0.12;
          cam.panX += (cam.targetPanX - cam.panX) * 0.12;
          cam.panZ += (cam.targetPanZ - cam.panZ) * 0.12;
        }

        const radius = 36;
        camera.position.set(
          cam.panX + radius * Math.sin(cam.polar) * Math.sin(cam.az),
          radius * Math.cos(cam.polar),
          cam.panZ + radius * Math.sin(cam.polar) * Math.cos(cam.az)
        );
        camera.lookAt(cam.panX, 0, cam.panZ);
        camera.zoom = cam.zoom;
        camera.updateProjectionMatrix();

        const deg = (((Math.round((cam.az * 180) / Math.PI) % 360) + 360) % 360);
        azimuthReadout.textContent = deg + '°';

        // Animate windmill blades & golden butterflies
        userObjectsGroup.traverse(obj => {
          if (obj.userData && obj.userData.isWindmillBlades) {
            obj.rotation.z -= 0.012;
          }
        });
        plannedOverlayGroup.traverse(obj => {
          if (obj.userData && obj.userData.isButterfly) {
            const d = obj.userData;
            const t = time * 0.001 * d.speed + d.phase;
            const nx = d.centerX + Math.cos(t) * d.rOrb;
            const nz = d.centerZ + Math.sin(t * 1.35) * (d.rOrb * 0.85);
            const dx = nx - obj.position.x;
            const dz = nz - obj.position.z;
            obj.position.set(nx, d.baseY + Math.sin(t * 2.8) * 0.14, nz);
            if (Math.abs(dx) + Math.abs(dz) > 0.0001) {
              obj.rotation.y = Math.atan2(dx, dz);
            }
            const flap = Math.sin(time * 0.001 * d.flapSpeed + d.phase) * 0.78;
            if (d.wingL) d.wingL.rotation.z = flap;
            if (d.wingR) d.wingR.rotation.z = -flap;
          }
        });

        // Animate Kintsugi ripples
        ripples = ripples.filter(r => {
          r.age++;
          const p = r.age / r.maxAge;
          r.mesh.scale.setScalar(1 + p * 3.2);
          r.mesh.material.opacity = 1 - p;
          if (r.age >= r.maxAge) {
            particleGroup.remove(r.mesh);
            return false;
          }
          return true;
        });

        renderer.render(scene, camera);
        updateZonePins();
      }

      // Initialize
      createIcons({ icons });
      let restored = false;
      try {
        const parsed = parseSavedPlannerState(localStorage.getItem(STORAGE_KEY));
        if (parsed) {
          state.items = parsed.items;
          state.plannedActive = Object.assign(state.plannedActive, parsed.plannedActive || {});
          state.lightTheme = !!parsed.lightTheme;
          document.body.classList.toggle('washi-light', state.lightTheme);
          document.getElementById('themeLabel').textContent = state.lightTheme ? 'Sumi' : 'Washi';
          restored = true;
        }
      } catch (e) {}

      if (!restored) state.items = getBaselineItems();
      cam.zoom = defaultZoomForScreen();
      cam.targetZoom = cam.zoom;
      if (isMobileViewport()) {
        state.showPins = false;
        document.getElementById('btnPins').classList.remove('active');
      }
      buildSiteTerrain();
      buildPermanentLandmarks();
      rebuildUserObjects();
      rebuildPlannedOverlays();
      updateZonePinLabels();
      snapshot();
      renderPalette();
      renderPlannedTab();
      renderInspector();
      updateStats();
      requestAnimationFrame(animate);
    
}
