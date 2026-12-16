const STORAGE_KEY = 'ajad_m4n_lang';
const listeners = new Set();

const VOWELS = {
  a: '\u1700',
  e: '\u1701',
  i: '\u1701',
  o: '\u1702',
  u: '\u1702',
};

const CONSONANTS = {
  k: '\u1703',
  g: '\u1704',
  '\u014A': '\u1705', // ng
  t: '\u1706',
  d: '\u1707',
  r: '\u1707',
  n: '\u1708',
  p: '\u1709',
  b: '\u170A',
  m: '\u170B',
  y: '\u170C',
  l: '\u170E',
  w: '\u170F',
  s: '\u1710',
  h: '\u1711',
};

const PROTECT_RE = new RegExp(
  [
    '\\{\\{[^}]+\\}\\}',
    'https?:\\/\\/\\S+',
    '[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}',
    '<m4n>?',
    '[\\w./-]+\\.(?:ipynb|pdf|md|apk|scr|webp|png|jpg|jpeg|json|py|js|ts|cs|gdshader|gguf)\\b',
    '\\bDockerfile\\b',
    '\\b(?:stem-bio-geo-eval-qa|desi-bao-w0wa-qa-oracle|farm-ops-docker-verifier|majorana-1wp|Majorana-1|termux-cad|dalat-farm-call|dalat-turnaround-advisor|van-thanh-mp|farmbook|herdbook|meo-cafe-pos|project-m|matsukazegame|seed-to-forest|vibescontinue|aadupale-cpu|ajad\\.portfolie\\.26)\\b',
    '~?\\d+(?:[.,\\u2013/-]\\d+)*(?:\\s*(?:km\\s*s\\u207B\\u00B9\\s*Mpc\\u207B\\u00B9|Mpc|t\\/ha|g\\/L|kg\\/day|km|mm|m\\u00B2|ha|kg|mL|\\u00B0C|KB|MB|pt|h|s|m|%|\\+|\\u00B0|\\u00D7|x|D|v\\d[\\d.]*))?\\b',
    '\\b(?:2D|3D|2\\.5D|HD-2D|SI|GitHub|Colab|Docker|Python|Vite|React|Three\\.js|Godot|Mono|Fastify|Vitest|VietQR|Zalo|Zapier|TESOL|UPLB|IRRI|ECHO|IMRaD|MILP|HiGHS|BAO|CPL|DNA|ETL|PWA|POS|APK|PDF|CV|EN|FIL|VI|NIM|LLM|AI|CAD|DXF|YAML|AMOLED|L4|CPU|GPU|AJ|EC|pH|R1|R2)\\b',
  ].join('|'),
  'g'
);

function wordToBaybayin(word) {
  let w = word.toLowerCase();
  if (w === 'mga') w = 'manga';
  else if (w === 'ng') w = 'nang';

  w = w
    .replace(/ng/g, '\u014A')
    .replace(/ch/g, 'ts')
    .replace(/sh/g, 'sy')
    .replace(/\u00F1/g, 'ny')
    .replace(/qu/g, 'k')
    .replace(/c([ei])/g, 's$1')
    .replace(/c/g, 'k')
    .replace(/f/g, 'p')
    .replace(/v/g, 'b')
    .replace(/z/g, 's')
    .replace(/j/g, 'dy')
    .replace(/x/g, 'ks');

  let out = '';
  let i = 0;
  while (i < w.length) {
    const ch = w[i];
    if (VOWELS[ch]) {
      out += VOWELS[ch];
      i += 1;
      continue;
    }
    const base = CONSONANTS[ch];
    if (base) {
      const next = w[i + 1];
      if (next === 'a') {
        out += base;
        i += 2;
      } else if (next === 'e' || next === 'i') {
        out += base + '\u1712';
        i += 2;
      } else if (next === 'o' || next === 'u') {
        out += base + '\u1713';
        i += 2;
      } else {
        out += base + '\u1714';
        i += 1;
      }
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

export function filipinoToBaybayin(filStr) {
  if (!filStr) return '';
  const tokens = [];
  const masked = String(filStr).replace(PROTECT_RE, (m) => {
    const clean = m.startsWith('{{') && m.endsWith('}}') ? m.slice(2, -2) : m;
    const idx = tokens.push(clean) - 1;
    return `\uE000${idx}\uE001`;
  });

  const converted = masked.replace(/[A-Za-z\u00F1\u00D1]+/g, (word) => wordToBaybayin(word));
  return converted.replace(/\uE000(\d+)\uE001/g, (_, idx) => tokens[Number(idx)] ?? '');
}

export function getLang() {
  if (typeof window === 'undefined') return 'en';
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'fil') return q;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'fil' ? 'fil' : 'en';
  } catch {
    return 'en';
  }
}

let currentLang = getLang();

export function applyLangToDocument(lang = currentLang) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang === 'fil' ? 'tl' : 'en';
  }
}

export function setLang(nextLang) {
  const normalized = nextLang === 'fil' ? 'fil' : 'en';
  currentLang = normalized;
  applyLangToDocument(normalized);
  try {
    window.localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    /* ignore storage errors */
  }
  listeners.forEach((cb) => cb(normalized));
  return normalized;
}

export function onLangChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function formatText(enStr, filStr, lang = currentLang) {
  if (lang === 'fil') {
    return filipinoToBaybayin(filStr || enStr);
  }
  return enStr;
}
