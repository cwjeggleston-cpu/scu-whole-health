'use strict';
/* SCU Whole Health — shell, routes, reviewer mode and boot. Loaded last. */

const NAV = [
  { to: 'today', label: 'Today', icon: 'today' },
  { to: 'circle', label: 'Circle', icon: 'circle', rail: 'My Circle' },
  { to: 'calm', label: 'Calm', icon: 'calm' },
  { to: 'learn', label: 'Learn', icon: 'learn' },
  { to: 'care', label: 'Care', icon: 'care', rail: 'Find care' }
];
const RAIL = [
  { to: 'today', label: 'Today', icon: 'today' },
  { to: 'circle', label: 'My Circle', icon: 'circle' },
  { to: 'calm', label: 'Calm', icon: 'calm' },
  { to: 'learn', label: 'Learn', icon: 'learn' },
  { to: 'grove', label: 'Grove', icon: 'leaf', tag: 'Preview' },
  { to: 'care', label: 'Find care', icon: 'care' },
  { to: 'study', label: 'Research preview', icon: 'research' },
  { to: 'journal', label: 'Reflections', icon: 'journal' }
];
const RAIL_FOOT = [
  { to: 'settings', label: 'Settings', icon: 'settings' },
  { to: 'about', label: 'About Whole Health', icon: 'info' }
];
const NAV_ALIAS = { why: 'circle', practices: 'today', privacy: 'settings', focus: 'today', reflect: 'circle', grove: 'care' };
const TOUR = [
  { to: 'today', title: 'Today', sub: 'Check in, tend petals and see your why and focus.' },
  { to: 'circle', title: 'My Circle', sub: 'Ratings with goals, your focus and a six-week rhythm.' },
  { to: 'calm', title: 'Calm', sub: 'Box breathing, grounding and guided meditations.' },
  { to: 'learn', title: 'Learn', sub: 'Skill of the day and research-based skills.' },
  { to: 'grove', title: 'Grove (preview)', sub: 'The community space, in development.' },
  { to: 'care', title: 'Find care', sub: 'SCU Health services and a visit snapshot.' },
  { to: 'study', title: 'Research preview', sub: 'The vicarious massage study and reviewer brief.' },
  { to: 'journal', title: 'Reflections', sub: 'New prompts and going deeper on past entries.' }
];

route('today', viewToday);
route('circle', viewCircle);
route('circle/assess', viewAssess);
route('circle/area/:id', viewArea);
route('why', viewWhy);
route('practices', viewPractices);
route('calm', viewCalm);
route('calm/box', () => { setTimeout(() => openBreath({ pattern: 'box' }), 60); return viewCalm(); });
route('learn', viewLearn);
route('learn/:id', viewSkill);
route('learn/area/:id', viewLearnArea);
route('care', viewCare);
route('care/snapshot', viewSnapshot);
route('study', viewStudy);
route('study/session', viewStudySession);
route('study/brief/:tab', viewBrief);
route('study/dashboard', viewDashboard);
route('journal', viewJournal);
route('settings', viewSettings);
route('about', viewAbout);
route('privacy', viewPrivacy);
route('onboarding', viewOnboarding);
route('focus', viewFocus);
route('reflect', viewReflect);
route('grove', viewGrove);

/* ---------- Display ---------- */
function isDark() {
  const t = S.settings.theme;
  return t === 'dark' || (t === 'auto' && !!window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
}
function applyDisplay() {
  const r = document.documentElement;
  if (S.settings.theme === 'auto') delete r.dataset.theme; else r.dataset.theme = S.settings.theme;
  r.dataset.dark = isDark() ? '1' : '0';
  r.dataset.text = S.settings.textSize;
  if (S.settings.motion === 'reduce') r.dataset.motion = 'reduce'; else delete r.dataset.motion;
  const meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', isDark() ? '#0F1D2B' : '#EDF1EC');
}

/* ---------- Shell ---------- */
function renderShell() {
  const demo = MODE === 'demo';
  const link = n => `<a class="rail-link" data-nav="${n.to}" href="#/${n.to}">${icon(n.icon)}${esc(n.label)}${n.tag ? `<span class="rail-tag">${esc(n.tag)}</span>` : ''}</a>`;
  $('#app').innerHTML = `${demo ? `<div class="demo-banner">Reviewer mode, showing sample data for ${esc(CFG.reviewer.demoName)} <button data-act="exit-demo">Exit</button></div>` : ''}
   <header class="topbar"><a class="brand" href="#/today" aria-label="${esc(CFG.appName)}, home">${scuLogo('horizontal')}</a>
     <button class="calm-pill" data-act="breathe" data-pattern="box"><span class="breath-dot"></span>Calm now</button><a class="icon-btn" href="#/settings" aria-label="Settings">${icon('settings')}</a></header>
   <nav class="rail" aria-label="Main"><a class="brand rail-brand" href="#/today" aria-label="${esc(CFG.appName)}, home">${scuLogo('stacked')}<span class="app-name">${esc(CFG.appName.replace(/^SCU\s+/, ''))}</span></a>
     <div class="rail-nav">${RAIL.map(link).join('')}</div>
     <button class="calm-big" data-act="breathe" data-pattern="box"><span class="breath-dot"></span><span>Calm now<small>One minute of box breathing</small></span></button>
     <div class="rail-foot"><div class="rail-foot-links">${RAIL_FOOT.map(n => `<a data-nav="${n.to}" href="#/${n.to}">${icon(n.icon)}${esc(n.label)}</a>`).join('')}</div>General wellness information, not medical advice. In crisis, call or text 988.</div></nav>
   <main id="view" tabindex="-1"></main>
   <aside class="aside" id="aside" aria-label="Share and tour"></aside>
   <nav class="tabbar" aria-label="Main">${NAV.map(n => `<a class="tab" data-nav="${n.to}" href="#/${n.to}">${icon(n.icon)}<span>${esc(n.label)}</span></a>`).join('')}</nav>
   ${demo ? `<button class="tour-pill" data-act="tour-sheet">${icon('sparkle')}Reviewer tour</button>` : ''}`;
}

function updateNav(path) {
  const first = path.split('/')[0], alias = NAV_ALIAS[first];
  $$('[data-nav]').forEach(a => {
    const exact = !!a.parentElement.querySelector(`[data-nav="${first}"]`);
    if (a.dataset.nav === first || (!exact && a.dataset.nav === alias)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

let lastPath = null;
function render(opts = {}) {
  const path = currentPath();
  if (!S.onboarded && MODE !== 'demo' && path !== 'onboarding' && path !== 'privacy') { location.replace('#/onboarding'); return; }
  if ((S.onboarded || MODE === 'demo') && path === 'onboarding') { location.replace('#/today'); return; }
  closeSheet();
  if (path !== 'study/session' && WATCH) stopWatch();
  const m = matchRoute(path) || matchRoute('today');
  let out;
  try { out = m.view(m.params) || {}; }
  catch (e) {
    console.error(e);
    out = { title: 'Something went wrong', html: '<h1>Something went wrong</h1><p class="muted">This page couldn’t load. Your data is safe.</p><a class="btn primary" href="#/today">Go to Today</a>' };
  }
  document.body.classList.toggle('is-onboarding', path === 'onboarding');
  const main = $('#view');
  main.innerHTML = out.html || '';
  document.title = (out.title ? out.title + ' – ' : '') + CFG.appName;
  updateNav(path);
  if (out.mount) { try { out.mount(main); } catch (e) { console.error(e); } }
  if (!opts.keepScroll) window.scrollTo(0, 0);
  if (lastPath !== null && lastPath !== path && !opts.keepScroll) { const h = main.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  lastPath = path;
  if (MODE === 'demo') markTour(path);
  renderAside();
}

/* ---------- Wide-screen aside: QR code + reviewer tour ---------- */
const QR_CACHE = {};
function drawQR(el, url) {
  if (!el) return;
  if (QR_CACHE[url]) { el.innerHTML = QR_CACHE[url]; return; }
  const make = () => {
    try { const q = qrcode(0, 'M'); q.addData(url); q.make(); QR_CACHE[url] = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true, title: 'QR code to open this app' }); el.innerHTML = QR_CACHE[url]; }
    catch (e) { el.innerHTML = ''; }
  };
  if (typeof qrcode === 'function') make(); else loadScript('vendor/qrcode.js').then(make).catch(() => {});
}
function tourSeen() { const s = Store.read(KEYS.seen); return Array.isArray(s) ? s : []; }
function markTour(path) { const seen = tourSeen(); if (TOUR.some(t => t.to === path) && !seen.includes(path)) { seen.push(path); Store.write(KEYS.seen, seen); } }
function tourHTML() {
  const seen = tourSeen();
  return `<div class="tour"><h2>Reviewer tour</h2><p>${seen.filter(s => TOUR.some(t => t.to === s)).length} of ${TOUR.length} stops visited.</p><ol>${TOUR.map(t => `<li><a href="#/${t.to}" class="${seen.includes(t.to) ? 'is-seen' : ''}"><span>${esc(t.title)}<span class="tour-sub">${esc(t.sub)}</span></span></a></li>`).join('')}</ol></div>`;
}
ACT['tour-sheet'] = () => openSheet(`<h2>Reviewer tour</h2>${tourHTML()}`, { label: 'Reviewer tour' });
function renderAside() {
  const el = $('#aside'); if (!el) return;
  if (!(window.matchMedia && matchMedia('(min-width: 1300px)').matches)) { el.innerHTML = ''; return; }
  const url = CFG.siteUrl || location.href.split('#')[0];
  el.innerHTML = `<div class="qr-card"><h2>Open on your phone</h2><p>Scan to try it live, then add it to your home screen for one-tap access.</p><div class="qr-box" id="qr-box"></div><div class="qr-url">${esc(url.replace(/^https?:\/\//, '').slice(0, 80))}</div></div>
    ${MODE === 'demo' ? tourHTML() : `<div class="tour"><h2>Presenting this app?</h2><p>Reviewer mode loads sample data and a guided tour.</p><button class="btn ghost small" data-act="enter-demo">${icon('sparkle')}Start reviewer mode</button></div>`}`;
  drawQR($('#qr-box', el), url);
}

/* ---------- Reviewer mode ---------- */
const DEMO_REFLECTIONS = [
  'Dinner outside with the kids. Nobody looked at a phone.',
  'The walk at lunch cleared my head before the big meeting.',
  'Grateful for a long talk with my sister.',
  'Slept better after dimming the lights early.',
  'Noticed I hold my breath when I read email. Box breathing helped.',
  'Proud of how I handled a tough conversation today.',
  'The jacaranda on my street is blooming again.'
];
function demoSession(dayOff, pre, post, tingles, pleasant) {
  const at = addDays(new Date(), dayOff); at.setHours(20, 15, 0, 0);
  return { id: uuid(), at: at.toISOString(), condition: 'massage', pre: { anx: pre[0], str: pre[1], rel: pre[2] }, post: { anx: post[0], str: post[1], rel: post[2], pleasant }, tingles, interrupted: 'no', watchedSec: 600, completed: true, ff: false };
}
function buildDemoState() {
  const s = freshState(), rnd = mulberry32(1234), now = new Date(), days = 56;
  s.onboarded = true; s.builtOn = dkey(now); s.createdAt = addDays(now, -days).toISOString();
  s.settings = Object.assign(s.settings, S && S.settings ? { theme: S.settings.theme, textSize: S.settings.textSize, motion: S.settings.motion } : {});
  s.profile = { name: CFG.reviewer.demoName, whyChips: ['Time with family', 'Adventure and travel'],
    whyText: 'I want the energy to hike with my kids on weekends, and to feel calm and clear at work.',
    map: { mission: 'My family, and work that helps people.', joy: 'Trails, cooking with my kids and live music.', aspiration: 'Sleep through the night and keep up on a long hike.' } };
  s.practices = ['walk10', 'lightslow', 'appreciate', 'boxbreath', 'warmwater'].map(id => ({ id, area: LIB[id].area, name: LIB[id].name, createdAt: s.createdAt }));
  const sessionDays = [-10, -7, -3];
  for (let i = days; i >= 1; i--) {
    const d = addDays(now, -i), k = dkey(d), prog = 1 - i / days;
    const L = { done: {}, skills: [], calm: [], checkin: null, reflection: '', study: 0 };
    s.practices.forEach((p, j) => { if (rnd() < [0.52, 0.42, 0.5, 0.58, 0.68][j] + 0.3 * prog) L.done[p.id] = true; });
    if (rnd() < 0.68) L.checkin = { mood: clamp(Math.round(2.6 + 1.6 * prog + (rnd() - 0.5) * 1.6), 1, 5), stress: clamp(Math.round(2.6 - 1.4 * prog + (rnd() - 0.5) * 1.6), 0, 4), area: AREAS[Math.floor(rnd() * 8)].id, breath: rnd() < 0.5, at: d.toISOString() };
    if (rnd() < 0.35) L.calm.push({ type: 'breath', area: 'mind', sec: 70, id: 'box', at: d.toISOString() });
    if (rnd() < 0.16) L.calm.push({ type: 'meditation', area: 'rest', sec: 600, id: 'bodyscan', at: d.toISOString() });
    if (rnd() < 0.2) L.skills.push(C.skills[Math.floor(rnd() * C.skills.length)].id);
    if (rnd() < 0.22) {
      L.reflection = DEMO_REFLECTIONS[Math.floor(rnd() * DEMO_REFLECTIONS.length)];
      const at = new Date(d); at.setHours(21, 10, 0, 0);
      s.journal.push({ id: uuid(), day: k, fromToday: true, at: at.toISOString(), prompt: reflectionPrompt(d), text: L.reflection });
    }
    if (i === 13 || i === 31 || i === 44) { L.done = {}; L.calm = []; L.skills = []; }
    if (sessionDays.includes(-i)) L.study = 1;
    s.log[k] = L;
  }
  s.log[dkey(now)] = { done: { warmwater: true, walk10: true }, skills: [], calm: [], checkin: null, reflection: '', study: 0 };
  const R = o => Object.fromEntries(AREAS.map(a => [a.id, { now: o[a.id][0], want: o[a.id][1] }]));
  s.assessments = [
    { at: addDays(now, -54).toISOString(), ratings: R({ mind: [2, 4], body: [3, 4], surroundings: [3, 4], relationships: [4, 5], food: [3, 4], rest: [2, 4], skills: [3, 4], spirit: [3, 4] }) },
    { at: addDays(now, -27).toISOString(), ratings: R({ mind: [3, 4], body: [3, 4], surroundings: [3, 4], relationships: [4, 5], food: [3, 4], rest: [3, 4], skills: [3, 4], spirit: [4, 4] }) },
    { at: addDays(now, -6).toISOString(), ratings: R({ mind: [4, 5], body: [4, 4], surroundings: [3, 4], relationships: [4, 5], food: [3, 4], rest: [3, 5], skills: [3, 4], spirit: [4, 5] }) }
  ];
  const base = addDays(now, -10); base.setHours(20, 0, 0, 0);
  s.study = {
    pid: uuid(), consent: { version: CFG.study.consentVersion, at: base.toISOString() },
    gad7: [{ at: base.toISOString(), kind: 'baseline', items: [2, 1, 2, 1, 1, 1, 1], difficulty: 1, score: 9 }],
    sessions: [demoSession(-10, [64, 58, 30], [36, 31, 62], 'some', 81), demoSession(-7, [55, 50, 34], [30, 29, 66], 'some', 77), demoSession(-3, [49, 44, 41], [27, 24, 70], 'strong', 88)],
    queue: [], followupDue: dkey(addDays(base, CFG.study.followupDays))
  };
  s.assessments.forEach(a => { a.wantSet = true; });
  s.lastReflection = s.assessments[s.assessments.length - 1].at; s.onboardPath = 'guided';
  s.focus = { area: 'rest', support: 'So I have the energy to be present with my kids on weekends.', stepId: 'lightslow', stepName: LIB.lightslow.name, at: addDays(now, -6).toISOString() };
  s.focusHistory = [{ area: 'mind', support: 'So stress at work stops following me home.', stepId: 'boxbreath', stepName: LIB.boxbreath.name, at: addDays(now, -54).toISOString() }, Object.assign({}, s.focus)];
  s.roots = { layers: [{ at: addDays(now, -54).toISOString(), q: C.roots.questions[0], a: 'Being present with my kids while they still want me around.' }],
    history: [{ at: addDays(now, -54).toISOString(), text: 'I want to keep up with my kids.' }, { at: addDays(now, -27).toISOString(), text: s.profile.whyText }], nextAt: dkey(now), snoozeUntil: null, done: false };
  return s;
}
function enterDemo(toPath = 'today') {
  saveNow();
  MODE = 'demo'; Store.write(KEYS.mode, 'demo');
  S = buildDemoState(); saveNow();
  Store.remove(KEYS.seen); bloomedToday = false; FLOW = null;
  applyDisplay(); renderShell();
  if (currentPath() === toPath) render(); else go(toPath);
  toast('Reviewer mode on. Sample data loaded.');
}
function exitDemo() {
  saveNow(); stopWatch();
  MODE = 'real'; Store.write(KEYS.mode, 'real');
  S = migrate(Store.read(KEYS.real)); bloomedToday = false; FLOW = null;
  applyDisplay(); renderShell();
  const to = S.onboarded ? 'today' : 'onboarding';
  if (currentPath() === to) render(); else go(to);
  toast('Reviewer mode off');
}

/* ---------- Install ---------- */
let INSTALL_EVT = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL_EVT = e; const b = $('#install-btn'); if (b) b.hidden = false; setText('#install-text', installText()); });
function installText() {
  if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return 'You’re using the installed app.';
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return 'On iPhone or iPad, tap the Share button in Safari, then choose Add to Home Screen.';
  return INSTALL_EVT ? 'Install it for one-tap access, even offline.' : 'In Chrome or Edge, open the browser menu and choose Install app or Add to Home screen.';
}
ACT.install = async () => {
  if (!INSTALL_EVT) return;
  INSTALL_EVT.prompt();
  try { await INSTALL_EVT.userChoice; } catch (e) { /* ignore */ }
  INSTALL_EVT = null; const b = $('#install-btn'); if (b) b.hidden = true;
};

/* ---------- Global events ---------- */
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'A') e.preventDefault();
  fn(el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (IM) closeImmersive(); else if ($('#sheet-root').innerHTML) closeSheet(); return; }
  const t = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('[data-act][role="button"], [data-act][role="link"]') && !/^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/i.test(t.tagName)) {
    e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
window.addEventListener('hashchange', () => render());
window.addEventListener('resize', debounce(renderAside, 250));
window.addEventListener('online', () => flushQueue());
if (window.matchMedia) {
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const onScheme = () => { if (S.settings.theme === 'auto') { applyDisplay(); renderShell(); render({ keepScroll: true }); } };
  if (mq.addEventListener) mq.addEventListener('change', onScheme); else if (mq.addListener) mq.addListener(onScheme);
}

/* ---------- Boot ---------- */
function boot() {
  const q = new URLSearchParams(location.search);
  if ((q.get('demo') === '1' || q.get('reviewer') === '1') && MODE !== 'demo') { MODE = 'demo'; Store.write(KEYS.mode, 'demo'); S = buildDemoState(); saveNow(); Store.remove(KEYS.seen); }
  if (MODE === 'demo' && (S.builtOn !== dkey() || S.profile.name !== CFG.reviewer.demoName)) { S = buildDemoState(); saveNow(); }
  applyDisplay(); renderShell(); render(); flushQueue();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.SCU_PREVIEW) {
    const reg = () => navigator.serviceWorker.register('sw.js').catch(() => {});
    if (document.readyState === 'complete') reg(); else window.addEventListener('load', reg);
  }
}
boot();
