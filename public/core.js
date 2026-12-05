'use strict';
/* SCU Whole Health — core: config, state, utilities, router, sound, shared components. */

const APP_VERSION = '2.0.0';

/* ---------- Config ---------- */
const DEFAULT_CONFIG = {
  appName: 'SCU Whole Health',
  org: 'Southern California University of Health Sciences',
  siteUrl: '',
  study: {
    title: 'Vicarious massage', status: 'In development. Not yet submitted for IRB review.', irbProtocol: '',
    collectionEnabled: false, endpoint: '/api/study-submit', statsEndpoint: '/api/study-stats',
    withdrawEndpoint: '/api/study-withdraw', videoUrl: '', controlVideoUrl: '', durationSec: 600,
    followupDays: 14, consentVersion: 'draft-2026-12'
  },
  care: {
    name: 'SCU Health University Health Center', address: '16200 Amber Valley Drive, Whittier, CA 90604',
    phone: '(562) 582-8562', hours: 'Monday to Saturday, 8 am to 5 pm',
    appointmentUrl: 'https://scuhealth.org/contact/', servicesUrl: 'https://scuhealth.org/services/',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=16200+Amber+Valley+Drive+Whittier+CA+90604'
  },
  reviewer: { demoName: 'Zia', fastForwardSec: 30 },
  circleStyle: 'rings',
  grove: { feedbackEmail: 'JosephEggleston@scuhs.edu' }
};
function deepMerge(a, b) {
  const out = Array.isArray(a) ? a.slice() : Object.assign({}, a);
  for (const k in b) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a && a[k] && typeof a[k] === 'object') out[k] = deepMerge(a[k], b[k]);
    else if (b[k] !== undefined) out[k] = b[k];
  }
  return out;
}
const CFG = deepMerge(DEFAULT_CONFIG, window.SCU_CONFIG || {});
const C = WH_CONTENT;
const AREAS = C.areas;
const AREA = Object.fromEntries(AREAS.map(a => [a.id, a]));
const SKILL = Object.fromEntries(C.skills.map(s => [s.id, s]));
const MED = Object.fromEntries(C.meditations.map(m => [m.id, m]));
const LIB = Object.fromEntries(C.practices.map(p => [p.id, p]));

/* ---------- Small utilities ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round1 = v => Math.round(v * 10) / 10;
function dkey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function fromKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function daysBetween(a, b) { return Math.round((fromKey(dkey(b)) - fromKey(dkey(a))) / 86400000); }
function uuid() {
  if (window.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* insecure context */ } }
  const b = (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint8Array(16)) : Uint8Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function normalFrom(rnd) { return () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }; }
const fmt = {
  long: d => d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }),
  short: d => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  medium: d => d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }),
  time: d => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
};
function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return 'Good evening';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
function dayOfYear(d = new Date()) { return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); }
function prefersReducedMotion() {
  return document.documentElement.dataset.motion === 'reduce' ||
    (document.documentElement.dataset.motion !== 'full' && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }
function plural(n, one, many) { return `${n} ${n === 1 ? one : (many || one + 's')}`; }
function download(name, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}

/* ---------- Storage (falls back to memory where localStorage is blocked) ---------- */
const KEYS = { real: 'scu-wh:v1', demo: 'scu-wh:demo:v1', mode: 'scu-wh:mode', seen: 'scu-wh:tour' };
const memStore = {};
const Store = {
  read(k) {
    try { const v = window.localStorage.getItem(k); return v == null ? null : JSON.parse(v); }
    catch (e) { return k in memStore ? JSON.parse(memStore[k]) : null; }
  },
  write(k, v) {
    const s = JSON.stringify(v);
    try { window.localStorage.setItem(k, s); } catch (e) { memStore[k] = s; }
  },
  remove(k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } delete memStore[k]; },
  persistent() { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return true; } catch (e) { return false; } }
};

function freshState() {
  return {
    v: 1, createdAt: new Date().toISOString(), onboarded: false,
    profile: { name: '', whyChips: [], whyText: '', map: {} },
    practices: [],
    log: {},
    assessments: [],
    journal: [],
    study: { pid: null, consent: null, gad7: [], sessions: [], queue: [], followupDue: null },
    roots: { layers: [], history: [], nextAt: null, snoozeUntil: null, done: false },
    focus: null, focusHistory: [], lastReflection: null, snooze: {},
    settings: { theme: 'auto', textSize: 'normal', motion: 'auto', voice: true, chimes: true, haptics: true, pattern: 'box', pace: 4, sound: 'rain' }
  };
}
function migrate(s) {
  const f = freshState();
  if (!s || typeof s !== 'object') return f;
  for (const k in f) if (s[k] === undefined) s[k] = f[k];
  s.profile = Object.assign(f.profile, s.profile);
  s.study = Object.assign(f.study, s.study);
  s.settings = Object.assign(f.settings, s.settings);
  return s;
}
let MODE = Store.read(KEYS.mode) === 'demo' ? 'demo' : 'real';
let S = migrate(Store.read(MODE === 'demo' ? KEYS.demo : KEYS.real));
let saveTimer = null;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 120); }
function saveNow() { clearTimeout(saveTimer); Store.write(MODE === 'demo' ? KEYS.demo : KEYS.real, S); }
window.addEventListener('pagehide', saveNow);

/* ---------- Day log & petal logic ---------- */
const EMPTY_LOG = Object.freeze({ done: {}, skills: [], calm: [], checkin: null, reflection: '', study: 0 });
function peekLog(k = dkey()) { return S.log[k] || EMPTY_LOG; }
function dayLog(k = dkey()) {
  if (!S.log[k]) S.log[k] = { done: {}, skills: [], calm: [], checkin: null, reflection: '', study: 0 };
  return S.log[k];
}
function petalLevels(k = dkey()) {
  const L = peekLog(k);
  const lv = Object.fromEntries(AREAS.map(a => [a.id, 0]));
  for (const pid in L.done) {
    if (!L.done[pid]) continue;
    const p = S.practices.find(x => x.id === pid);
    if (p && lv[p.area] != null) lv[p.area] += 0.5;
  }
  (L.skills || []).forEach(id => { const sk = SKILL[id]; if (sk) lv[sk.area] += 0.5; });
  (L.calm || []).forEach(c => { const a = AREA[c.area] ? c.area : 'mind'; lv[a] += 0.5; });
  if (L.checkin && AREA[L.checkin.area]) lv[L.checkin.area] += 0.15;
  if (L.reflection) lv.spirit += 0.5;
  if (L.study) lv.rest += 0.5;
  for (const a in lv) lv[a] = Math.min(1, lv[a]);
  return lv;
}
function tendedCount(k = dkey()) { return Object.values(petalLevels(k)).filter(v => v >= 0.5).length; }
function streak() {
  let n = 0, d = new Date();
  if (tendedCount(dkey(d)) === 0) d = addDays(d, -1);
  while (tendedCount(dkey(d)) > 0 && n < 4000) { n++; d = addDays(d, -1); }
  return n;
}
function practiceStreak(pid) {
  let n = 0, d = new Date();
  if (!peekLog(dkey(d)).done[pid]) d = addDays(d, -1);
  while (peekLog(dkey(d)).done[pid] && n < 4000) { n++; d = addDays(d, -1); }
  return n;
}
function latestAssessment() { return S.assessments.length ? S.assessments[S.assessments.length - 1] : null; }
function daysActive() { return Math.max(1, daysBetween(new Date(S.createdAt), new Date()) + 1); }
function logCalm(type, area, sec, id) {
  const L = dayLog();
  L.calm.push({ type, area, sec: Math.round(sec), id: id || null, at: new Date().toISOString() });
  save();
}
function whyLine() {
  const p = S.profile;
  if (p.whyText && p.whyText.trim()) return p.whyText.trim();
  if (p.whyChips && p.whyChips.length) return 'For ' + p.whyChips.map(s => s.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.';
  return '';
}

/* ---------- Icons (24px line set) ---------- */
const ICONS = {
  refresh: '<path d="M20 11a8 8 0 1 0-2.4 5.7"/><path d="M20 4.5V11h-6.5"/>',
  drop: '<path d="M12 3.5c3.6 4.3 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 2.4-6.3 6-10.6z"/>',
  users: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.3A4.6 4.6 0 0 1 21 18.6"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/>',
  today: '<path d="M3 18.5h18"/><path d="M7 18.5a5 5 0 0 1 10 0"/><path d="M12 5v3"/><path d="M5.4 9.4l2 1.7"/><path d="M18.6 9.4l-2 1.7"/>',
  circle: '<path d="M12 9.4c-1.8-2.7-1.3-5.6 0-6.4 1.3.8 1.8 3.7 0 6.4z"/><path d="M14.6 12c2.7-1.8 5.6-1.3 6.4 0-.8 1.3-3.7 1.8-6.4 0z"/><path d="M12 14.6c1.8 2.7 1.3 5.6 0 6.4-1.3-.8-1.8-3.7 0-6.4z"/><path d="M9.4 12c-2.7 1.8-5.6 1.3-6.4 0 .8-1.3 3.7-1.8 6.4 0z"/><circle cx="12" cy="12" r="2.1"/>',
  calm: '<path d="M3 9h10.5a3 3 0 1 0-3-3"/><path d="M3 13h14.5a3 3 0 1 1-3 3"/><path d="M3 17h5"/>',
  learn: '<path d="M4 5.6C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.4V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/>',
  care: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.1a4.2 4.2 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z"/><path d="M12 10.2v4.6M9.7 12.5h4.6"/>',
  research: '<path d="M9 3h6"/><path d="M10 3v6.2L4.9 18a1.9 1.9 0 0 0 1.6 2.9h11a1.9 1.9 0 0 0 1.6-2.9L14 9.2V3"/><path d="M7.4 15h9.2"/>',
  journal: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  settings: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
  check: '<path d="M5 12.5l4.3 4.3L19 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>',
  sound: '<path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z"/><path d="M16.5 9a4.2 4.2 0 0 1 0 6"/>',
  mute: '<path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z"/><path d="M17 10l4 4M21 10l-4 4"/>',
  voice: '<path d="M4.5 5h15v10H10l-4.5 4z"/><path d="M8.5 9.2h7M8.5 11.8h4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  phone: '<path d="M5 4h3.6l1.9 4.7-2.4 1.6a11 11 0 0 0 5.6 5.6l1.6-2.4L20 15.4V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  pin: '<path d="M12 21s-6.2-5.6-6.2-11a6.2 6.2 0 0 1 12.4 0c0 5.4-6.2 11-6.2 11z"/><circle cx="12" cy="10" r="2.2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="1.5"/><path d="M7 14h10v6H7z"/>',
  download: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  upload: '<path d="M12 20V9"/><path d="M7 14l5-5 5 5"/><path d="M5 4h14"/>',
  trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  sparkle: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  install: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M12 7.5v6M9.5 11L12 13.5 14.5 11"/><path d="M10.5 18h3"/>',
  shield: '<path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19l7-7"/>'
};
function icon(name, extra = '') {
  return `<svg class="ic ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

/* ---------- Rosette: the living Circle of Health ---------- */
const PETAL_D = 'M0,-24 C31,-38 51,-88 0,-138 C-51,-88 -31,-38 0,-24 Z';
function petalScale(level) { return 0.16 + 0.84 * clamp(level || 0, 0, 1); }
function areaColor(a) { return document.documentElement.dataset.dark === '1' ? (a.dark || a.color) : a.color; }
function labelLines(name) {
  if (name.includes(' & ')) { const [x, y] = name.split(' & '); return [x + ' &', y]; }
  if (name.includes(' the ')) { const [x, y] = name.split(' the '); return [x, 'the ' + y]; }
  return [name];
}
function rosetteSVG({ values = {}, wants = null, labels = false, rings = false, center = 'plain', id = '', title = 'Circle of Health', interactive = true } = {}) {
  rings = rings && labels;
  const c = labels ? 220 : 150;
  const vb = labels ? (rings ? '-32 14 548 402' : '-20 18 520 396') : '0 0 300 300';
  let petals = '';
  AREAS.forEach((a, i) => {
    const s = petalScale(values[a.id]);
    const w = wants && wants[a.id] != null ? petalScale(wants[a.id]) : null;
    const pct = Math.round(clamp(values[a.id] || 0, 0, 1) * 100);
    const attrs = interactive ? ` role="button" tabindex="0" data-act="petal" data-id="${a.id}" aria-label="${esc(a.name)}, ${pct} percent"` : '';
    petals += `<g class="petal" data-area="${a.id}" transform="translate(${c} ${c}) rotate(${i * 45})" style="--pc:${areaColor(a)}"${attrs}>
      <path class="petal-bed" d="${PETAL_D}"/>
      <path class="petal-fill" d="${PETAL_D}" transform="scale(${s.toFixed(3)})" data-s="${s.toFixed(3)}"/>
      ${w ? `<path class="petal-want" d="${PETAL_D}" transform="scale(${w.toFixed(3)})"/>` : ''}
      <path class="petal-edge" d="${PETAL_D}"/>
    </g>`;
  });
  let lbl = '';
  if (labels) {
    AREAS.forEach((a, i) => {
      const th = i * Math.PI / 4, r = rings ? 168 : 152;
      const x = c + r * Math.sin(th), y = c - r * Math.cos(th);
      const sn = Math.sin(th), cs = Math.cos(th);
      const anchor = sn > 0.3 ? 'start' : sn < -0.3 ? 'end' : 'middle';
      const lines = labelLines(a.name);
      const lh = 18;
      let y0 = y + 4 - (lines.length - 1) * lh / 2;
      if (cs > 0.9) y0 = y - (lines.length - 1) * lh;
      if (cs < -0.9) y0 = y + 12;
      lbl += `<text class="ros-label" text-anchor="${anchor}" data-act="petal" data-id="${a.id}">${lines.map((t, j) => `<tspan x="${x.toFixed(1)}" y="${(y0 + j * lh).toFixed(1)}">${esc(t)}</tspan>`).join('')}</text>`;
    });
  }
  const cr = labels ? 40 : 22;
  const centerText = center === 'label'
    ? `<text class="ros-center-text" text-anchor="middle"><tspan x="${c}" y="${c - 3}">Meaning</tspan><tspan x="${c}" y="${c + 12}">&amp; purpose</tspan></text>` : '';
  return `<svg class="rosette${labels ? ' is-labeled' : ''}" ${id ? `id="${id}"` : ''} viewBox="${vb}" role="img" aria-label="${esc(title)}">
    ${rings ? `<g class="rings" aria-hidden="true"><circle class="ring-self-fill" cx="${c}" cy="${c}" r="142"/><circle class="ring ring-self" cx="${c}" cy="${c}" r="142"/><circle class="ring ring-pro" cx="${c}" cy="${c}" r="147.5"/><circle class="ring ring-com" cx="${c}" cy="${c}" r="153"/></g>` : ''}<g class="petals">${petals}</g>
    <g class="ros-hit" data-act="go" data-to="why" role="link" tabindex="0" aria-label="My why: meaning and purpose">
      <circle class="ros-center-halo" cx="${c}" cy="${c}" r="${cr + 5}"/>
      <circle class="ros-center" cx="${c}" cy="${c}" r="${cr}"/>${centerText}
    </g>${lbl}
  </svg>`;
}
function tweenScale(path, to, dur = 700, delay = 0) {
  const from = parseFloat((path.getAttribute('transform') || 'scale(0.16)').replace(/[^\d.]/g, '')) || 0.16;
  path.dataset.s = to.toFixed(3);
  if (prefersReducedMotion() || Math.abs(to - from) < 0.002) { path.setAttribute('transform', `scale(${to.toFixed(3)})`); return; }
  const start = performance.now() + delay;
  const step = t => {
    const k = clamp((t - start) / dur, 0, 1);
    const e = 1 - Math.pow(1 - k, 3);
    path.setAttribute('transform', `scale(${(from + (to - from) * e).toFixed(4)})`);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function bloom(svg) {
  if (!svg || prefersReducedMotion()) return;
  $$('.petal-fill', svg).forEach((p, i) => {
    const to = parseFloat(p.dataset.s);
    p.setAttribute('transform', 'scale(0.16)');
    tweenScale(p, to, 900, 140 + i * 75);
  });
}
function setPetal(svg, areaId, level) {
  if (!svg) return;
  const p = svg.querySelector(`.petal[data-area="${areaId}"] .petal-fill`);
  if (p) tweenScale(p, petalScale(level), 650);
}
/* Growth glyphs for the 1-5 rating scale: seed, sprout, seedling, leafy, bloom. */
function plantSVG(level) {
  const leaf = (y, dir, s) => { const d = dir * s; return `<path class="pl-leaf" d="M16 ${y}c${(-0.55 * d).toFixed(2)} 0 ${(-0.95 * d).toFixed(2)} ${(-0.3 * s).toFixed(2)} ${(-1.02 * d).toFixed(2)} ${(-0.78 * s).toFixed(2)}c${(0.55 * d).toFixed(2)} 0 ${(0.95 * d).toFixed(2)} ${(0.3 * s).toFixed(2)} ${(1.02 * d).toFixed(2)} ${(0.78 * s).toFixed(2)}z"/>`; };
  const stem = top => `<path class="pl-stem" d="M16 27.5V${top}"/>`;
  let g = '<path class="pl-soil" d="M6.5 27.5h19"/>';
  if (level === 1) g += '<ellipse class="pl-leaf" cx="16" cy="24.7" rx="3.4" ry="2.4" transform="rotate(-14 16 24.7)"/>';
  if (level === 2) g += stem(21) + leaf(21.6, 1, 5.6) + leaf(20.6, -1, 5.6);
  if (level === 3) g += stem(15) + leaf(21.4, 1, 7.4) + leaf(18.4, -1, 7.4);
  if (level === 4) g += stem(9) + leaf(23, 1, 7.6) + leaf(20.2, -1, 7.6) + leaf(15.6, 1, 6) + leaf(13, -1, 6) + leaf(9.6, 1, 4.4);
  if (level === 5) {
    g += stem(12) + leaf(23.4, 1, 7.6) + leaf(20.4, -1, 7.6) + leaf(16.6, 1, 5.6);
    for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; g += `<circle class="pl-petal" cx="${(16 + 3.5 * Math.sin(t)).toFixed(2)}" cy="${(8.6 - 3.5 * Math.cos(t)).toFixed(2)}" r="2.35"/>`; }
    g += '<circle cx="16" cy="8.6" r="2.2" fill="#FFC730"/>';
  }
  return `<svg class="plant" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${g}</svg>`;
}
function areaGlyph(areaId, size = 38) {
  const idx = AREAS.findIndex(a => a.id === areaId);
  let g = '';
  AREAS.forEach((a, i) => {
    const on = i === idx;
    g += `<path d="${PETAL_D}" transform="translate(150 150) rotate(${i * 45})" fill="${areaColor(a)}" fill-opacity="${on ? .9 : .12}"/>`;
  });
  return `<svg class="row-glyph" viewBox="0 0 300 300" width="${size}" height="${size}" aria-hidden="true">${g}<circle cx="150" cy="150" r="22" style="fill:var(--gold)"/></svg>`;
}
/* Official SCU logo files (public/brand). Blue on light surfaces, white on dark. */
const LOGO = {
  horizontal: ['brand/scu-horizontal-blue.png', 'brand/scu-horizontal-white.png'],
  tagline: ['brand/scu-horizontal-tagline-blue.png', 'brand/scu-horizontal-white.png'],
  stacked: ['brand/scu-stacked-blue.png', 'brand/scu-stacked-white.png']
};
function scuLogo(kind = 'horizontal', cls = '') {
  const [light, dark] = LOGO[kind] || LOGO.horizontal;
  return `<span class="scu-logo ${cls}"><img class="logo-light" src="${light}" alt="Southern California University of Health Sciences"><img class="logo-dark" src="${dark}" alt="" aria-hidden="true"></span>`;
}
function brandMark(cls = 'brand-mark') {
  let g = '';
  AREAS.forEach((a, i) => { g += `<path d="${PETAL_D}" transform="translate(150 150) rotate(${i * 45})" fill="${areaColor(a)}" fill-opacity=".85" style="mix-blend-mode:var(--petal-blend)"/>`; });
  return `<svg class="${cls}" viewBox="0 0 300 300" aria-hidden="true">${g}<circle cx="150" cy="150" r="30" style="fill:var(--bg)"/><circle cx="150" cy="150" r="24" fill="#FFC730"/></svg>`;
}

/* ---------- Charts ---------- */
function spreadLabels(items, minGap, lo, hi) {
  const arr = items.slice().sort((a, b) => a.y - b.y);
  for (let i = 1; i < arr.length; i++) if (arr[i].y - arr[i - 1].y < minGap) arr[i].y = arr[i - 1].y + minGap;
  const over = arr.length ? arr[arr.length - 1].y - hi : 0;
  if (over > 0) arr.forEach(it => { it.y -= over; });
  for (let i = arr.length - 2; i >= 0; i--) if (arr[i + 1].y - arr[i].y < minGap) arr[i].y = arr[i + 1].y - minGap;
  arr.forEach(it => { it.y = Math.max(lo, it.y); });
  return items;
}
function slopeChart({ series, aLabel = 'Before', bLabel = 'After', min = 0, max = 100, w = 560, h = 260, ci = false }) {
  const top = 30, bot = h - 34, x1 = Math.round(clamp(w * 0.3, 104, 190)), x2 = w - x1;
  const y = v => bot - (clamp(v, min, max) - min) / (max - min) * (bot - top);
  let out = `<line class="c-axis" x1="${x1}" y1="${top - 6}" x2="${x1}" y2="${bot}"/><line class="c-axis" x1="${x2}" y1="${top - 6}" x2="${x2}" y2="${bot}"/>`;
  out += `<text class="c-label" x="${x1}" y="${h - 10}" text-anchor="middle">${esc(aLabel)}</text><text class="c-label" x="${x2}" y="${h - 10}" text-anchor="middle">${esc(bLabel)}</text>`;
  const L = series.map((s, i) => ({ i, y: y(s.a) })), R = series.map((s, i) => ({ i, y: y(s.b) }));
  spreadLabels(L, 30, top, bot); spreadLabels(R, 30, top, bot);
  series.forEach((s, i) => {
    const ya = y(s.a), yb = y(s.b);
    if (ci && s.aLo != null) {
      out += `<line x1="${x1}" x2="${x1}" y1="${y(s.aLo)}" y2="${y(s.aHi)}" stroke="${s.color}" stroke-width="7" stroke-opacity=".22" stroke-linecap="round"/>`;
      out += `<line x1="${x2}" x2="${x2}" y1="${y(s.bLo)}" y2="${y(s.bHi)}" stroke="${s.color}" stroke-width="7" stroke-opacity=".22" stroke-linecap="round"/>`;
    }
    out += `<line x1="${x1}" y1="${ya}" x2="${x2}" y2="${yb}" stroke="${s.color}" stroke-width="3" stroke-linecap="round"${s.dash ? ' stroke-dasharray="6 6"' : ''}/>`;
    out += `<circle cx="${x1}" cy="${ya}" r="6" fill="${s.color}"/><circle cx="${x2}" cy="${yb}" r="6" fill="${s.color}"/>`;
    const ly = L.find(o => o.i === i).y, ry = R.find(o => o.i === i).y;
    out += `<text x="${x1 - 14}" y="${ly - 2}" text-anchor="end" class="c-big">${esc(s.fmt ? s.fmt(s.a) : Math.round(s.a))}</text><text x="${x1 - 14}" y="${ly + 13}" text-anchor="end">${esc(s.label)}</text>`;
    out += `<text x="${x2 + 14}" y="${ry - 2}" class="c-big">${esc(s.fmt ? s.fmt(s.b) : Math.round(s.b))}</text><text x="${x2 + 14}" y="${ry + 13}">${esc(s.label)}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(series.map(s => `${s.label}: ${Math.round(s.a)} before, ${Math.round(s.b)} after`).join('; '))}">${out}</svg>`;
}
function ciChart({ rows, min = -30, max = 5, w = 560, unit = 'points', label = 'Change' }) {
  const left = Math.round(clamp(w * 0.36, 116, 190)), right = w - 56, rh = 46, h = rows.length * rh + 46;
  const x = v => left + (clamp(v, min, max) - min) / (max - min) * (right - left);
  let out = '';
  for (let t = Math.ceil(min / 5) * 5; t <= max; t += 5) {
    out += `<line class="${t === 0 ? 'c-axis' : 'c-grid'}" x1="${x(t)}" x2="${x(t)}" y1="10" y2="${h - 30}"/><text x="${x(t)}" y="${h - 12}" text-anchor="middle">${t > 0 ? '+' + t : t}</text>`;
  }
  rows.forEach((r, i) => {
    const cy = 30 + i * rh;
    out += `<text x="${left - 14}" y="${cy + 4}" text-anchor="end" class="c-label">${esc(r.label)}</text>`;
    out += `<line x1="${x(r.lo)}" x2="${x(r.hi)}" y1="${cy}" y2="${cy}" stroke="${r.color}" stroke-width="4" stroke-linecap="round" stroke-opacity=".55"/>`;
    out += `<circle cx="${x(r.mean)}" cy="${cy}" r="8" fill="${r.color}"/>`;
    out += `<text x="${x(Math.max(r.hi, r.mean)) + 12}" y="${cy + 4}" class="c-big">${r.mean > 0 ? '+' : ''}${round1(r.mean)}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${out}</svg>`;
}
function dotStrip({ values, color = 'var(--brand)', min = -40, max = 20, w = 560, mean = null, seed = 7 }) {
  const left = 30, right = w - 30, h = 120, rnd = mulberry32(seed);
  const x = v => left + (clamp(v, min, max) - min) / (max - min) * (right - left);
  let out = `<line class="c-axis" x1="${x(0)}" x2="${x(0)}" y1="12" y2="${h - 28}"/>`;
  for (let t = Math.ceil(min / 10) * 10; t <= max; t += 10) out += `<text x="${x(t)}" y="${h - 8}" text-anchor="middle">${t > 0 ? '+' + t : t}</text>`;
  values.forEach(v => { out += `<circle cx="${x(v).toFixed(1)}" cy="${(24 + rnd() * 54).toFixed(1)}" r="4.5" style="fill:${color}" fill-opacity=".55"/>`; });
  if (mean != null) out += `<line x1="${x(mean)}" x2="${x(mean)}" y1="10" y2="${h - 28}" style="stroke:var(--gold)" stroke-width="3"/><text x="${x(mean) + 6}" y="16" class="c-big">mean ${round1(mean)}</text>`;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Distribution of individual differences">${out}</svg>`;
}
function sparkline(vals, color, w = 140, h = 34) {
  if (vals.length < 2) return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><line x1="0" x2="${w}" y1="${h / 2}" y2="${h / 2}" style="stroke:var(--line)" stroke-dasharray="3 4"/></svg>`;
  const x = i => 4 + i * (w - 8) / (vals.length - 1), y = v => h - 4 - (v - 1) / 4 * (h - 8);
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(vals.length - 1)}" cy="${y(vals[vals.length - 1])}" r="3.5" fill="${color}"/></svg>`;
}
function heatmap(weeks = 12) {
  const today = new Date();
  const dow = (today.getDay() + 6) % 7;
  const start = addDays(today, -(weeks - 1) * 7 - dow);
  const cell = 15, gap = 4, left = 24, top = 4, born = fromKey(dkey(new Date(S.createdAt)));
  let out = '';
  ['M', '', 'W', '', 'F', '', ''].forEach((d, i) => { if (d) out += `<text x="0" y="${top + i * (cell + gap) + 11}" font-size="10">${d}</text>`; });
  let tended = 0, days = 0;
  for (let wk = 0; wk < weeks; wk++) {
    for (let d = 0; d < 7; d++) {
      const day = addDays(start, wk * 7 + d);
      if (day > today) continue;
      const n = tendedCount(dkey(day));
      if (day >= born) { days++; if (n > 0) tended++; }
      const op = n === 0 ? 0 : 0.22 + 0.78 * Math.min(1, n / 5);
      out += `<rect x="${left + wk * (cell + gap)}" y="${top + d * (cell + gap)}" width="${cell}" height="${cell}" rx="3" style="fill:${n ? 'var(--moss)' : 'var(--well)'}" fill-opacity="${n ? op.toFixed(2) : 1}"><title>${fmt.short(day)}: ${plural(n, 'area')} tended</title></rect>`;
    }
  }
  const W = left + weeks * (cell + gap), H = top + 7 * (cell + gap) + 18;
  out += `<text x="${left}" y="${H - 2}" font-size="10">${weeks} weeks ago</text><text x="${W - gap}" y="${H - 2}" font-size="10" text-anchor="end">This week</text>`;
  return { svg: `<svg class="heat chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily rhythm over ${weeks} weeks: ${tended} of ${days} days with at least one area tended">${out}</svg>`, tended, days };
}

/* ---------- Visual analog scale (no default value, to avoid anchoring) ---------- */
function vasHTML({ id, q, lo, hi, value = null }) {
  const has = value != null && value !== '';
  return `<div class="vas" data-vas="${id}" data-value="${has ? value : ''}">
    <div class="vas-q" id="vq-${id}">${esc(q)}</div>
    <div class="vas-track" role="slider" tabindex="0" aria-labelledby="vq-${id}" aria-valuemin="0" aria-valuemax="100" ${has ? `aria-valuenow="${value}"` : ''} aria-valuetext="${has ? value + ' out of 100' : 'Not rated yet'}">
      <div class="vas-line"></div><div class="vas-thumb" ${has ? '' : 'hidden'} style="left:${has ? value : 50}%"></div>
    </div>
    <div class="vas-anchors"><span>${esc(lo)}</span><span>${esc(hi)}</span></div>
    <div class="vas-hint">${has ? '' : 'Tap or drag along the line'}</div>
  </div>`;
}
function mountVAS(root, onChange) {
  $$('.vas', root).forEach(v => {
    const tr = $('.vas-track', v), th = $('.vas-thumb', v);
    const set = val => {
      val = Math.round(clamp(val, 0, 100));
      v.dataset.value = val; th.hidden = false; th.style.left = val + '%';
      tr.setAttribute('aria-valuenow', val); tr.setAttribute('aria-valuetext', val + ' out of 100');
      $('.vas-hint', v).textContent = '';
      if (onChange) onChange(v.dataset.vas, val);
    };
    const pos = e => { const r = tr.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    tr.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { tr.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      set(pos(e));
      const mv = ev => set(pos(ev));
      const up = () => { tr.removeEventListener('pointermove', mv); tr.removeEventListener('pointerup', up); tr.removeEventListener('pointercancel', up); };
      tr.addEventListener('pointermove', mv); tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
    });
    tr.addEventListener('keydown', e => {
      const cur = v.dataset.value === '' ? 50 : +v.dataset.value, step = e.shiftKey ? 10 : 2;
      const map = { ArrowRight: cur + step, ArrowUp: cur + step, ArrowLeft: cur - step, ArrowDown: cur - step, Home: 0, End: 100, PageUp: cur + 10, PageDown: cur - 10 };
      if (e.key in map) { e.preventDefault(); set(map[e.key]); }
    });
  });
}
function vasValues(root) { const o = {}; $$('.vas', root).forEach(v => { o[v.dataset.vas] = v.dataset.value === '' ? null : +v.dataset.value; }); return o; }

/* ---------- Sheets, toasts, immersive overlays ---------- */
let lastFocus = null;
function openSheet(html, { label = 'Dialog', onMount } = {}) {
  closeSheet();
  lastFocus = document.activeElement;
  const root = $('#sheet-root');
  root.innerHTML = `<div class="sheet-backdrop" data-act="sheet-backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}"><button class="icon-btn sheet-close" data-act="sheet-close" aria-label="Close">${icon('close')}</button>${html}</div></div>`;
  const sh = $('.sheet', root);
  if (onMount) onMount(sh);
  const f = sh.querySelector('h2') || sh.querySelector('.sheet-close');
  if (f) { f.setAttribute('tabindex', '-1'); f.focus(); }
}
function closeSheet() {
  const r = $('#sheet-root');
  if (r && r.innerHTML) { r.innerHTML = ''; if (lastFocus && document.contains(lastFocus)) try { lastFocus.focus(); } catch (e) { /* ignore */ } }
}
let toastTimer = null;
function toast(msg) {
  const r = $('#toast-root');
  r.innerHTML = `<div class="toast" role="status">${esc(msg)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { r.innerHTML = ''; }, 2600);
}
let IM = null;
function openImmersive({ title = '', onClose } = {}) {
  closeImmersive();
  closeSheet();
  lastFocus = document.activeElement;
  const el = document.createElement('div');
  el.className = 'immersive';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
  el.innerHTML = `<div class="im-top"><span class="im-title">${esc(title)}</span><button class="icon-btn im-close" data-act="im-close" aria-label="Close">${icon('close')}</button></div><div class="im-body"></div><div class="im-foot"></div>`;
  $('#immersive-root').appendChild(el);
  document.body.classList.add('is-locked');
  IM = { el, onClose, body: $('.im-body', el), foot: $('.im-foot', el) };
  keepAwake(true);
  setTimeout(() => { const b = $('.im-close', el); if (b) b.focus(); }, 40);
  return IM;
}
function closeImmersive() {
  if (!IM) return;
  const cur = IM; IM = null;
  try { if (cur.onClose) cur.onClose(); } catch (e) { console.error(e); }
  cur.el.remove();
  document.body.classList.remove('is-locked');
  keepAwake(false);
  Voice.stop();
  if (lastFocus && document.contains(lastFocus)) try { lastFocus.focus(); } catch (e) { /* ignore */ }
}
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); }
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}
function buzz(ms = 18) { if (S.settings.haptics && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* ignore */ } }

/* ---------- Sound: synthesized in the browser, no audio files ---------- */
const Sound = (() => {
  let ctx = null, master = null, bed = null, timers = [], nodes = [];
  const cache = {};
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function noise(kind, seconds = 6) {
    const key = kind + seconds;
    if (cache[key]) return cache[key];
    const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'white') d[i] = w * 0.5;
        else if (kind === 'pink') {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      }
      const fade = Math.floor(ctx.sampleRate * 0.05);
      for (let i = 0; i < fade; i++) { const k = i / fade; d[i] *= k; d[len - 1 - i] *= k; }
    }
    cache[key] = buf; return buf;
  }
  function loop(kind) { const s = ctx.createBufferSource(); s.buffer = noise(kind); s.loop = true; nodes.push(s); return s; }
  function osc(freq, type = 'sine') { const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; nodes.push(o); return o; }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function filt(type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; }
  function panner(v = 0) { if (!ctx.createStereoPanner) return null; const p = ctx.createStereoPanner(); p.pan.value = v; return p; }
  function every(ms, fn) { const id = setInterval(() => { if (bed) fn(); }, ms); timers.push(id); }
  function bowlStrike(out, f = 196, vol = 0.22) {
    const t = ctx.currentTime + 0.02;
    [[1, 1, 9], [2.76, 0.45, 6], [5.4, 0.2, 4], [8.93, 0.08, 3]].forEach(([r, a, d]) => {
      [0, 1.4].forEach(det => {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * r + det;
        const e = ctx.createGain();
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol * a * 0.5, t + 0.012); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(e).connect(out); o.start(t); o.stop(t + d + 0.1);
      });
    });
  }
  const BEDS = {
    rain(out) {
      const s = loop('pink'); s.connect(filt('highpass', 350)).connect(filt('lowpass', 5200)).connect(gain(0.55)).connect(out); s.start();
      const drop = () => {
        const b = ctx.createBufferSource(); b.buffer = noise('white', 1);
        const e = ctx.createGain(), t = ctx.currentTime;
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.08, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.05 + Math.random() * 0.06);
        const p = panner(Math.random() * 2 - 1);
        let n = b.connect(filt('bandpass', 2400 + Math.random() * 3600, 6)).connect(e);
        if (p) n = n.connect(p);
        n.connect(out);
        b.start(t, Math.random() * 0.8, 0.14);
      };
      every(120, () => { const k = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) setTimeout(() => { if (bed) drop(); }, Math.random() * 100); });
    },
    ocean(out) {
      const s = loop('brown'), g = gain(0.42), lfo = osc(0.085), lg = gain(0.32);
      lfo.connect(lg).connect(g.gain); s.connect(filt('lowpass', 650)).connect(g).connect(out); s.start(); lfo.start();
      const s2 = loop('pink'), g2 = gain(0.11), lfo2 = osc(0.085), lg2 = gain(0.1);
      lfo2.connect(lg2).connect(g2.gain); s2.connect(filt('bandpass', 1400, 0.6)).connect(g2).connect(out); s2.start(); lfo2.start(ctx.currentTime + 1.4);
    },
    stream(out) {
      const s = loop('pink'), bp = filt('bandpass', 1900, 0.5); s.connect(bp).connect(gain(0.5)).connect(out); s.start();
      const s2 = loop('white'), g2 = gain(0.03); s2.connect(filt('highpass', 3500)).connect(g2).connect(out); s2.start();
      every(180, () => { const t = ctx.currentTime; g2.gain.setTargetAtTime(0.012 + Math.random() * 0.04, t, 0.08); bp.frequency.setTargetAtTime(1600 + Math.random() * 700, t, 0.3); });
      every(2600, () => {
        if (Math.random() > 0.45) return;
        const t = ctx.currentTime + 0.05, base = 2600 + Math.random() * 1400, n = 2 + Math.floor(Math.random() * 3), p = panner(Math.random() * 1.6 - 0.8);
        for (let i = 0; i < n; i++) {
          const o = ctx.createOscillator(), e = ctx.createGain(), st = t + i * 0.13;
          o.frequency.setValueAtTime(base, st); o.frequency.exponentialRampToValueAtTime(base * 1.45, st + 0.05); o.frequency.exponentialRampToValueAtTime(base * 0.9, st + 0.1);
          e.gain.setValueAtTime(0, st); e.gain.linearRampToValueAtTime(0.03, st + 0.015); e.gain.exponentialRampToValueAtTime(0.0001, st + 0.11);
          o.connect(e); (p ? e.connect(p) : e).connect(out); o.start(st); o.stop(st + 0.14);
        }
      });
    },
    bowl(out) {
      const s = loop('brown'); s.connect(filt('lowpass', 300)).connect(gain(0.12)).connect(out); s.start();
      bowlStrike(out, 196, 0.22); every(14000, () => bowlStrike(out, 196, 0.22));
    },
    film(out) {
      [110, 110.7, 164.8].forEach(f => { const o = osc(f); o.connect(gain(0.022)).connect(out); o.start(); });
      const s = loop('brown'); s.connect(filt('lowpass', 380)).connect(gain(0.1)).connect(out); s.start();
      let dir = 1;
      const stroke = () => {
        const b = ctx.createBufferSource(); b.buffer = noise('pink');
        const bp = filt('bandpass', 950, 1.1), e = ctx.createGain(), t = ctx.currentTime + 0.05, dur = 2.4 + Math.random() * 0.8;
        bp.frequency.setValueAtTime(950, t); bp.frequency.exponentialRampToValueAtTime(420, t + dur);
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.36, t + dur * 0.4); e.gain.linearRampToValueAtTime(0, t + dur);
        let n = b.connect(bp).connect(e);
        if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.setValueAtTime(-0.7 * dir, t); p.pan.linearRampToValueAtTime(0.7 * dir, t + dur); n = n.connect(p); }
        n.connect(out); b.start(t, Math.random() * 3, dur + 0.1); dir *= -1;
      };
      stroke(); every(3600, stroke);
    }
  };
  function stopBed(fade = 0.6) {
    timers.forEach(clearInterval); timers = [];
    if (!ctx || !bed) return;
    const old = nodes, oldBed = bed, t = ctx.currentTime;
    nodes = []; bed = null;
    try { oldBed.gain.cancelScheduledValues(t); oldBed.gain.setValueAtTime(oldBed.gain.value, t); oldBed.gain.linearRampToValueAtTime(0, t + fade); } catch (e) { /* ignore */ }
    setTimeout(() => { old.forEach(n => { try { n.stop(); } catch (e) { /* ignore */ } try { n.disconnect(); } catch (e) { /* ignore */ } }); try { oldBed.disconnect(); } catch (e) { /* ignore */ } }, fade * 1000 + 100);
  }
  function startBed(kind, vol = 1) {
    if (!ac() || !BEDS[kind]) return;
    stopBed(0.3);
    bed = ctx.createGain(); bed.gain.value = 0; bed.connect(master);
    bed.gain.linearRampToValueAtTime(vol, ctx.currentTime + 1.6);
    try { BEDS[kind](bed); } catch (e) { console.warn('sound', e); }
  }
  function chime(kind) {
    if (!S.settings.chimes || !ac()) return;
    const f = { in: 523.25, in2: 587.33, hold: 392, out: 329.63, hold2: 392, done: 261.63 }[kind] || 440, t = ctx.currentTime + 0.01;
    [[1, 0.11, 1.5], [2, 0.03, 0.8], [3.01, 0.012, 0.5]].forEach(([r, a, d]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * r;
      const e = ctx.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + 0.015); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(e).connect(master); o.start(t); o.stop(t + d + 0.05);
    });
  }
  function bell() { if (ac()) bowlStrike(master, 220, 0.3); }
  let vout = null;
  function voiceOut() { if (!ac()) return null; if (!vout) { vout = ctx.createGain(); vout.gain.value = 1; vout.connect(ctx.destination); } return vout; }
  return { startBed, stopBed, chime, bell, unlock: ac, ctx: ac, voiceOut, playing: () => !!bed };
})();

/* ---------- Voice guidance: recorded natural voice (public/audio/voice), device voice as fallback ---------- */
const Voice = (() => {
  const tts = 'speechSynthesis' in window;
  let ttsVoice = null, token = 0, current = null;
  const buffers = {};
  function pick() {
    if (!tts) return;
    const vs = speechSynthesis.getVoices(); if (!vs.length) return;
    const pref = [/Aria.*Natural/i, /Jenny.*Natural/i, /Michelle.*Natural/i, /Samantha/i, /Ava/i, /Allison/i, /Google US English/i, /Natural/i];
    for (const re of pref) { const v = vs.find(x => re.test(x.name) && /^en/i.test(x.lang)); if (v) { ttsVoice = v; return; } }
    ttsVoice = vs.find(x => /^en-US/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang)) || null;
  }
  if (tts) { pick(); try { speechSynthesis.addEventListener('voiceschanged', pick); } catch (e) { speechSynthesis.onvoiceschanged = pick; } }
  function key(text) {
    const s = String(text).trim().replace(/\s+/g, ' '), bytes = new TextEncoder().encode(s);
    let h = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0');
  }
  function recorded(text) { return typeof VOICE_FILES !== 'undefined' && !!VOICE_FILES[key(text)]; }
  function load(text) {
    const k = key(text);
    if (buffers[k]) return buffers[k];
    const ctx = Sound.ctx(); if (!ctx) return Promise.resolve(null);
    buffers[k] = fetch(`audio/voice/${k}.mp3`).then(r => (r.ok ? r.arrayBuffer() : null))
      .then(ab => (ab ? new Promise(res => { try { ctx.decodeAudioData(ab, res, () => res(null)); } catch (e) { res(null); } }) : null))
      .catch(() => null);
    return buffers[k];
  }
  function preload(list) { if (!S.settings.voice) return; (list || []).forEach(t => { if (t && recorded(t)) load(t); }); }
  function stop() {
    token++;
    if (current) { try { current.stop(); } catch (e) { /* ignore */ } current = null; }
    if (tts) try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  async function say(text, rate = 0.9) {
    if (!S.settings.voice || !text) return;
    stop(); const my = token;
    if (recorded(text)) {
      const buf = await load(text);
      if (my !== token || !S.settings.voice) return;
      const out = Sound.voiceOut();
      if (buf && out) {
        const src = Sound.ctx().createBufferSource(); src.buffer = buf; src.connect(out);
        src.onended = () => { if (current === src) current = null; };
        src.start(); current = src; return;
      }
    }
    if (!tts) return;
    try { const u = new SpeechSynthesisUtterance(text); if (ttsVoice) u.voice = ttsVoice; u.rate = rate; u.pitch = 1; speechSynthesis.speak(u); } catch (e) { /* ignore */ }
  }
  return { available: true, say, stop, preload, key, recorded };
})();

/* ---------- Router & actions ---------- */
const ROUTES = [];
function route(pattern, view) { ROUTES.push({ parts: pattern.split('/'), view }); }
function currentPath() { return ((location.hash || '').replace(/^#\/?/, '').split('?')[0]) || 'today'; }
function currentQuery() { const q = (location.hash || '').split('?')[1] || ''; return Object.fromEntries(new URLSearchParams(q)); }
function matchRoute(path) {
  const parts = path.split('/').filter(Boolean);
  for (const r of ROUTES) {
    if (r.parts.length !== parts.length) continue;
    const params = {}; let ok = true;
    r.parts.forEach((p, i) => { if (p.startsWith(':')) params[p.slice(1)] = decodeURIComponent(parts[i]); else if (p !== parts[i]) ok = false; });
    if (ok) return { view: r.view, params };
  }
  return null;
}
function go(path) { const h = '#/' + path; if (location.hash === h) render(); else location.hash = h; }
const ACT = {};
ACT.go = el => go(el.dataset.to);
ACT['sheet-close'] = () => closeSheet();
ACT['sheet-backdrop'] = (el, e) => { if (e.target === el) closeSheet(); };
ACT['im-close'] = () => closeImmersive();
