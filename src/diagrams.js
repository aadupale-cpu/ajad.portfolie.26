// Bespoke <m4n> Sumi-e & Kintsugi inline SVG diagrams for cards without screenshots.

const W = '#F4ECD9';
const ABACA = '#F2E8D5';
const INK = '#1E1B18';
const GOLD = '#C8A24A';
const MATCHA = '#9BB858';
const IRIS = '#AB86DB';
const ASH = '#B3B0A8';

function frame(title, subtitle, body) {
  return `
    <svg class="m4n-diagram-svg" viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}">
      <rect x="1" y="1" width="598" height="238" rx="4" fill="${W}" stroke="${INK}" stroke-opacity="0.18" stroke-width="1"/>
      <path d="M 556 1 L 599 44" stroke="${GOLD}" stroke-width="1.2" stroke-opacity="0.75"/>
      <circle cx="577.5" cy="22.5" r="2.2" fill="${GOLD}"/>
      <text x="18" y="24" font-family="Open Sans, sans-serif" font-size="10" font-weight="600" letter-spacing="1.4" fill="${INK}" fill-opacity="0.72">${title.toUpperCase()}</text>
      <text x="546" y="24" text-anchor="end" font-family="Open Sans, sans-serif" font-size="9.5" fill="${GOLD}">${subtitle}</text>
      <line x1="18" y1="34" x2="582" y2="34" stroke="${INK}" stroke-opacity="0.12" stroke-width="1"/>
      ${body}
    </svg>
  `;
}

function box(x, y, w, h, head, line1, line2, accent = GOLD) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.22" stroke-width="1"/>
    <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${accent}" stroke-width="2"/>
    <text x="${x + 12}" y="${y + 22}" font-family="Questrial, sans-serif" font-size="12.5" fill="${INK}">${head}</text>
    <text x="${x + 12}" y="${y + 42}" font-family="Open Sans, sans-serif" font-size="10" fill="${INK}" fill-opacity="0.76">${line1}</text>
    <text x="${x + 12}" y="${y + 58}" font-family="Open Sans, sans-serif" font-size="10" fill="${INK}" fill-opacity="0.76">${line2}</text>
  `;
}

function arrow(x1, y1, x2, y2) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${GOLD}" stroke-width="1.3"/><circle cx="${x2}" cy="${y2}" r="2.3" fill="${GOLD}"/>`;
}

export function renderDiagram(key) {
  switch (key) {
    case 'stem-oracle':
      return frame(
        'Bioinformatics & Mekong Geo ETL',
        'SI UNITS · PYTEST',
        box(22, 54, 165, 78, '01 // Pure-Code', 'DP DNA Alignment', 'Mendelian Punnett', MATCHA) +
          arrow(187, 93, 215, 93) +
          box(217, 54, 165, 78, '02 // Mekong ETL', 't/ha · mm · °C · g/L', 'GeoJSON Provenance', GOLD) +
          arrow(382, 93, 410, 93) +
          box(412, 54, 165, 78, '03 // 6-LLM QA', '6 Failure Traps', '100-pt IMRaD Rubric', IRIS) +
          `<rect x="22" y="156" width="555" height="58" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.16"/>
           <text x="36" y="180" font-family="Open Sans, sans-serif" font-size="10.5" fill="${INK}">Verified JSON Snapshots → Kids Interactive Explainer + Colab Sandbox</text>
           <text x="36" y="198" font-family="Open Sans, sans-serif" font-size="9.5" fill="${INK}" fill-opacity="0.65">Zero-hallucination deterministic assertions · GitHub Actions CI</text>`
      );

    case 'desi-bao':
      return frame(
        'DESI BAO w0–wa Cosmology Oracle',
        'Mpc · km s⁻¹ Mpc⁻¹',
        box(22, 54, 165, 78, '01 // CPL E(z)', 'w(z) = w0 + wa·z/(1+z)', 'Friedmann Quadrature', GOLD) +
          arrow(187, 93, 215, 93) +
          box(217, 54, 165, 78, '02 // BAO Ratios', 'DM(z)/rd & DH(z)/rd', 'rd ≈ 147.09 Mpc', MATCHA) +
          arrow(382, 93, 410, 93) +
          box(412, 54, 165, 78, '03 // pytest Oracle', 'Sign & Horizon Traps', '100-pt IMRaD Rubric', IRIS) +
          `<rect x="22" y="156" width="555" height="58" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.16"/>
           <text x="36" y="180" font-family="Open Sans, sans-serif" font-size="10.5" fill="${INK}">Independent Python Physics Solver vs Multi-LLM Colab Benchmark</text>
           <text x="36" y="198" font-family="Open Sans, sans-serif" font-size="9.5" fill="${INK}" fill-opacity="0.65">Strict SI / Mpc units · Flat-ΛCDM boundary regression checks</text>`
      );

    case 'farm-ops-docker':
      return frame(
        'Containerized MILP & Docker Oracle',
        'HIGHS · PYTEST',
        box(22, 54, 165, 78, '01 // HiGHS MILP', '10 m Bed Rows', 'Crew h/shift Caps', MATCHA) +
          arrow(187, 93, 215, 93) +
          box(217, 54, 165, 78, '02 // Docker CI', 'pytest -v Oracle', 'Traps OPS-01..06', GOLD) +
          arrow(382, 93, 410, 93) +
          box(412, 54, 165, 78, '03 // Kids Lab', '6-LLM HF Benchmark', 'Bến Tre Salinity UI', IRIS) +
          `<rect x="22" y="156" width="555" height="58" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.16"/>
           <text x="36" y="180" font-family="Open Sans, sans-serif" font-size="10.5" fill="${INK}">Reproducible Container Image → 100-pt Rubric &amp; Live GitHub Pages Lab</text>
           <text x="36" y="198" font-family="Open Sans, sans-serif" font-size="9.5" fill="${INK}" fill-opacity="0.65">Deterministic constraint verification · Zero-drift Docker build</text>`
      );

    case 'm4n-factory':
      return frame(
        'm4n Factory × Agent OS v3 (v16.6)',
        'STDLIB · 60s SHIELD',
        box(18, 56, 102, 76, 'Shiranui', 'INJECT', 'mission.md', GOLD) +
          arrow(120, 94, 132, 94) +
          box(134, 56, 102, 76, 'Baiken', 'CODE', 'patch_file', MATCHA) +
          arrow(236, 94, 248, 94) +
          box(250, 56, 102, 76, 'Yuzuriha', 'GATE', 'Bash/pytest', GOLD) +
          arrow(352, 94, 364, 94) +
          box(366, 56, 102, 76, 'Ahri', 'INSPECT', 'git diff', IRIS) +
          arrow(468, 94, 480, 94) +
          box(482, 56, 100, 76, 'Ink Mai', 'HITL', 'Merge Gate', GOLD) +
          `<rect x="18" y="156" width="564" height="58" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.16"/>
           <text x="32" y="180" font-family="Open Sans, sans-serif" font-size="10.5" fill="${INK}">4-Tier Inference: Antigravity · Cline · 1M NVIDIA NIM (Free CPU) · Local L4</text>
           <text x="32" y="198" font-family="Open Sans, sans-serif" font-size="9.5" fill="${INK}" fill-opacity="0.65">Kintsugi Agent Valley 2.5D UI · Kid's Picture Guide 3rd Ed.</text>`
      );

    case 'termux-cad':
      return frame(
        'Termux-CAD Greenhouse Truss Blueprint',
        'MM / M · EZDXF',
        `<rect x="24" y="52" width="320" height="160" rx="3" fill="${INK}" fill-opacity="0.94"/>
         <polyline points="54,174 184,84 314,174 54,174" fill="none" stroke="${GOLD}" stroke-width="1.5"/>
         <line x1="184" y1="84" x2="184" y2="174" stroke="${MATCHA}" stroke-width="1.2"/>
         <line x1="119" y1="129" x2="119" y2="174" stroke="${ASH}" stroke-width="1"/>
         <line x1="249" y1="129" x2="249" y2="174" stroke="${ASH}" stroke-width="1"/>
         <text x="184" y="198" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="10" fill="${W}">SPAN: 6000 mm · PITCH: 28° · DXF + AMOLED</text>` +
          box(362, 52, 216, 74, 'cadcli Engine', '.scr + YAML → ezdxf', 'Metric (mm / m) Checks', GOLD) +
          box(362, 138, 216, 74, 'Live AMOLED Viewer', 'Android Termux arm64', 'pytest Geometry Suite', IRIS)
      );

    case 'dalat-turnaround':
      return frame(
        'Đà Lạt Turnaround & 360° Masterplan',
        '~300 KM · 4 °C',
        box(22, 54, 165, 78, '01 // Field Audit', '30-Day Agronomy SOP', 'Strawberry EC / pH', MATCHA) +
          arrow(187, 93, 215, 93) +
          box(217, 54, 165, 78, '02 // Cold-Chain', 'Midnight Đà Lạt → HCMC', '4 °C Salad Logistics', GOLD) +
          arrow(382, 93, 410, 93) +
          box(412, 54, 165, 78, '03 // 360° Studio', 'Three.js 16-Zone Map', '9-Stop Audio Tour', IRIS) +
          `<rect x="22" y="156" width="555" height="58" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.16"/>
           <text x="36" y="180" font-family="Open Sans, sans-serif" font-size="10.5" fill="${INK}">40 Vạn Thành Interactive Masterplan · Live on GitHub Pages</text>
           <text x="36" y="198" font-family="Open Sans, sans-serif" font-size="9.5" fill="${INK}" fill-opacity="0.65">React + Three.js + Tailwind CSS · Public Operational Framework</text>`
      );

    case 'farmbook':
      return frame(
        'FarmBook Closed-Loop Architecture',
        'KG / 10 M ROW',
        box(22, 54, 165, 78, '01 // Field & Zalo', '4 Farms · Mon/Thu', 'Python kg/10 m ETL', MATCHA) +
          arrow(187, 93, 215, 93) +
          box(217, 54, 165, 78, '02 // Event Bus', '21 Milestones', '13% → 26% Sell-Through', GOLD) +
          arrow(382, 93, 410, 93) +
          box(412, 54, 165, 78, '03 // 2.5D Canvas', '7 Crops · NPK / pH', 'Offline localStorage', IRIS) +
          `<rect x="22" y="156" width="555" height="58" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.16"/>
           <text x="36" y="180" font-family="Open Sans, sans-serif" font-size="10.5" fill="${INK}">445+ Varieties · 169 Species · 99 Beds · Bilingual EN/VI Tablet UI</text>
           <text x="36" y="198" font-family="Open Sans, sans-serif" font-size="9.5" fill="${INK}" fill-opacity="0.65">Zero-backend Vite build · Interactive Live Demo Modal</text>`
      );

    case 'project-m-rig':
      return frame(
        'Project M / Liela — 8-Locus Mendelian & 2.5D Rig',
        'GODOT 4.7.2 · .NET 10',
        box(22, 54, 165, 78, '8-Locus Genome', 'D | R1 | R2 Alleles', 'Punnett Breeding Lab', IRIS) +
          arrow(187, 93, 215, 93) +
          box(217, 54, 165, 78, '2.5D Socket Rig', '23 Bodies × 216 Parts', '9 Classes + Shiny', GOLD) +
          arrow(382, 93, 410, 93) +
          box(412, 54, 165, 78, '3v3 C# Battler', '14/14 .NET 10 Tests', '5 Custom .gdshaders', MATCHA) +
          `<rect x="22" y="156" width="555" height="58" rx="3" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.16"/>
           <text x="36" y="180" font-family="Open Sans, sans-serif" font-size="10.5" fill="${INK}">100% Offline Single-Player · Earned-Currency Shrines · EN / FIL</text>
           <text x="36" y="198" font-family="Open Sans, sans-serif" font-size="9.5" fill="${INK}" fill-opacity="0.65">Deterministic RngStream · Checksummed JSON Save Export</text>`
      );

    case 'matsukaze-hex':
      return frame(
        'Matsukaze — 29-Node Hexagonal Lattice',
        '60° WATERWHEEL',
        `<g transform="translate(115,134)">
           <polygon points="0,-64 55,-32 55,32 0,64 -55,32 -55,-32" fill="${ABACA}" stroke="${INK}" stroke-opacity="0.35" stroke-width="1.2"/>
           <polygon points="0,-36 31,-18 31,18 0,36 -31,18 -31,-18" fill="none" stroke="${GOLD}" stroke-width="1.2"/>
           <circle cx="0" cy="0" r="7" fill="${MATCHA}" stroke="${INK}" stroke-width="1"/>
           <circle cx="31" cy="-18" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>
           <circle cx="-31" cy="18" r="6" fill="${INK}"/>
           <circle cx="0" cy="-36" r="5" fill="${W}" stroke="${INK}" stroke-width="1"/>
           <circle cx="0" cy="36" r="5" fill="${W}" stroke="${INK}" stroke-width="1"/>
         </g>` +
          box(215, 52, 170, 74, 'Tactical Mechanics', '6-Axis Wind Ripple', 'Zen Bell & 60° Twist', MATCHA) +
          box(398, 52, 180, 74, 'Modes & Audio', '3-Tier AI + 2P Local', 'Pentatonic Web Audio', GOLD) +
          box(215, 138, 363, 74, '100% Offline Deployment', 'HTML5 Canvas + Vite · 6-Step Guided Tutorial', 'Playable on Web & Android APK', IRIS)
      );

    default:
      return '';
  }
}
