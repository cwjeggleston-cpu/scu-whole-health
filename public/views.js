'use strict';
/* SCU Whole Health — views. Empower (Today, Circle, My why), Equip (Calm, Learn), Treat (Care). */

/* ---------- Shared helpers ---------- */
function setText(sel, t) { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.textContent !== t) el.textContent = t; }
function selectInGroup(el) {
  const g = el.closest('[role="radiogroup"]');
  if (g) $$('[role="radio"]', g).forEach(b => b.setAttribute('aria-checked', String(b === el)));
}
function pageHead(title, sub = '') {
  return `<header class="page-head"><h1>${esc(title)}</h1>${sub ? `<p class="lede">${sub}</p>` : ''}</header>`;
}
/* Anchored 1-5 rating with growth glyphs, shared by onboarding and My Circle ratings. */
function growthScale(a, { kind = 'now', value = null, act }) {
  return `<div class="gs" role="radiogroup" aria-label="${esc(a.name)}, ${kind === 'want' ? 'where I want to be' : 'now'}">${[1, 2, 3, 4, 5].map(i => `<button role="radio" aria-checked="${value === i}" class="${value && i <= value ? 'is-grown' : ''}" aria-label="${i}, ${C.ratingLabels[i]}" data-act="${act}" data-area="${a.id}" data-kind="${kind}" data-v="${i}">${plantSVG(i)}<span class="gs-num">${i}</span></button>`).join('')}</div>`;
}
function rateArea(a, scales) {
  const two = scales.length > 1;
  return `<section class="rate-area" data-rate-area="${a.id}" style="--pc:${areaColor(a)}" aria-labelledby="ra-${a.id}">
    <div class="ra-head">${areaGlyph(a.id, 40)}<h2 id="ra-${a.id}">${esc(a.name)}</h2></div>
    <p class="ra-explain">${esc(a.explain || a.desc)}</p>
    <p class="ra-q">${esc(a.prompt)}</p>
    ${scales.map((sc, i) => `${two ? `<div class="rate-q">${sc.kind === 'want' ? 'Where I want to be' : 'Now'}</div>` : ''}${growthScale(a, sc)}${i === 0 && a.anchors ? `<div class="gs-anchors"><span><b>Struggling</b>${esc(a.anchors[0])}</span><span><b>Thriving</b>${esc(a.anchors[1])}</span></div>` : ''}`).join('')}
  </section>`;
}
function growTo(el) {
  const g = el.closest('.gs'); if (!g) return;
  const v = +el.dataset.v;
  $$('button', g).forEach(b => { b.classList.toggle('is-grown', +b.dataset.v <= v); b.classList.remove('pop'); });
  void el.offsetWidth; el.classList.add('pop');
}
function backLink(to, label) { return `<a class="back" href="#/${to}">${icon('back')}${esc(label)}</a>`; }
function quoteOfDay(d = new Date()) { const q = C.quotes; return q[(dayOfYear(d) + d.getFullYear()) % q.length]; }
function quoteHTML(q) {
  return `<figure class="quote"><blockquote>${esc(q.text)}</blockquote><figcaption>${esc(q.by)}${q.src ? `, <cite>${esc(q.src)}</cite>` : ''}</figcaption></figure>`;
}
function reflectionPrompt(d = new Date()) { const p = C.reflectionPrompts; return p[dayOfYear(d) % p.length]; }
let PROMPT_IDX = null;
function currentPrompt() { return PROMPT_IDX == null ? reflectionPrompt() : C.reflectionPrompts[PROMPT_IDX]; }
ACT['new-prompt'] = el => {
  const p = C.reflectionPrompts, cur = p.indexOf(currentPrompt());
  let n = cur; while (n === cur && p.length > 1) n = Math.floor(Math.random() * p.length);
  PROMPT_IDX = n; setText('#' + el.dataset.target, p[n]); buzz(10);
};
function deeperList(e) { return (e.deeper || []).length ? `<ol class="roots-list deep-list">${e.deeper.map(d => `<li><span class="small muted">${esc(d.q)}</span><span class="serif">${esc(d.a)}</span></li>`).join('')}</ol>` : ''; }
function deeperControls(e) { return `<div id="deep-${esc(e.id)}"></div><button class="btn quiet small" data-act="jr-deeper" data-id="${esc(e.id)}">${icon('leaf')}Go deeper</button>`; }
ACT['jr-deeper'] = el => {
  const id = el.dataset.id, e = S.journal.find(j => j.id === id), box = document.getElementById('deep-' + id);
  if (!e || !box) return;
  const q = C.deeperQuestions[(e.deeper || []).length % C.deeperQuestions.length];
  box.innerHTML = `<div class="deep-form"><p class="small muted" style="margin:0 0 4px">You wrote: “${esc(e.text.length > 120 ? e.text.slice(0, 117) + '…' : e.text)}”</p><label class="roots-lead" for="deep-text-${esc(id)}">${esc(q)}</label><textarea id="deep-text-${esc(id)}" placeholder="A few words is plenty."></textarea><div class="btn-row"><button class="btn primary small" data-act="jr-deeper-save" data-id="${esc(id)}" data-q="${esc(q)}">Save</button><button class="btn quiet" data-act="jr-deeper-cancel" data-id="${esc(id)}">Cancel</button></div></div>`;
  el.hidden = true; const t = document.getElementById('deep-text-' + id); if (t) t.focus();
};
ACT['jr-deeper-save'] = el => {
  const id = el.dataset.id, e = S.journal.find(j => j.id === id), ta = document.getElementById('deep-text-' + id), t = ta ? ta.value.trim() : '';
  if (!e) return;
  if (!t) { toast('Write a few words first'); return; }
  (e.deeper = e.deeper || []).push({ at: new Date().toISOString(), q: el.dataset.q, a: t });
  save(); toast('Saved. One layer deeper.');
  if (currentPath() === 'today') { const w = $('#rf-wrap'); if (w) w.innerHTML = reflectionBlock(dayLog()); } else render({ keepScroll: true });
};
ACT['jr-deeper-cancel'] = el => {
  const box = document.getElementById('deep-' + el.dataset.id); if (box) box.innerHTML = '';
  const b = $$('[data-act="jr-deeper"]').find(x => x.dataset.id === el.dataset.id); if (b) b.hidden = false;
};
function tendedSentence(t) {
  if (t === 0) return 'Tend one petal to begin. Every practice you finish helps it grow.';
  if (t === 8) return 'All eight areas tended today. Beautifully done.';
  return `${t} of 8 areas tended today.`;
}
function updateTended() { setText('#tended-line', tendedSentence(tendedCount())); }
function suggestionFor(areaId, d = new Date()) {
  const list = C.skills.filter(s => s.area === areaId);
  return list.length ? list[dayOfYear(d) % list.length] : null;
}
function suggestionHTML(areaId, lead) {
  const sk = suggestionFor(areaId); if (!sk) return '';
  const a = AREA[areaId];
  return `<div class="ci-suggest" style="--pc:${areaColor(a)}"><span class="tiny faint">${esc(lead || `A ${sk.minutes}-minute idea for ${a.name}`)}</span><b>${esc(sk.title)}</b><a class="quiet-link" href="#/learn/${sk.id}">Open the skill</a></div>`;
}
function crisisBlock() {
  return `<section class="crisis" aria-labelledby="crisis-h"><h2 id="crisis-h">If you are in crisis</h2><p class="small muted">This app is not emergency care. Reach a person now.</p><ul>${C.crisis.map(r => `<li><a href="${esc(r.href)}">${esc(r.name)}</a><br><span class="small muted">${esc(r.detail)}</span></li>`).join('')}</ul></section>`;
}
function icsDownload({ name, title, start, minutes = 5, rrule = '', desc = '', url = '' }) {
  const pad = n => String(n).padStart(2, '0');
  const local = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const escI = s => String(s).replace(/([,;\\])/g, '\\$1');
  const end = new Date(start.getTime() + minutes * 60000);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SCU//Whole Health//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${uuid()}@scu-whole-health`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${local(start)}`, `DTEND:${local(end)}`, rrule ? `RRULE:${rrule}` : '', `SUMMARY:${escI(title)}`,
    `DESCRIPTION:${escI(desc + (url ? ' ' + url : ''))}`, url ? `URL:${url}` : '',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escI(title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean);
  download(name, lines.join('\r\n'), 'text/calendar');
}
function appUrl(hash = '') { return (CFG.siteUrl || location.href.split('#')[0]) + hash; }
function afterCalm() { const p = currentPath().split('/')[0]; if (p === 'today' || p === 'circle') render({ keepScroll: true }); }

/* ================= TODAY ================= */
const CI = { breath: false, mood: null, stress: null, area: null };
const STRESS_PHRASE = ['and calm', 'and a little stressed', 'and somewhat stressed', 'and quite stressed', 'and overwhelmed'];
let bloomedToday = false;

function viewToday() {
  const k = dkey(), L = peekLog(k), lv = petalLevels(k), t = tendedCount(k), s = streak();
  const why = whyLine();
  const name = S.profile.name ? `, ${esc(S.profile.name)}` : '';
  const html = `
  <section class="today-hero">
    <div class="hero-copy">
      <p class="date">${esc(fmt.long(new Date()))}</p>
      <h1 class="display">${greeting()}${name}</h1>
      <p class="tended" id="tended-line">${tendedSentence(t)}</p>
      <div class="stat-line">${s ? `<span><b>${s}</b> ${s === 1 ? 'day' : 'days'} in a row</span>` : '<span>Start your rhythm today</span>'}<span><b>${S.practices.length}</b> daily ${S.practices.length === 1 ? 'practice' : 'practices'}</span></div>
    </div>
    <div class="hero-ros">${rosetteSVG({ values: lv, id: 'today-ros', title: `Today's care: ${t} of 8 areas tended. Tap a petal for details.` })}</div>
    ${whyFocusCard()}
  </section>
  ${inviteCard()}
  <section class="block" id="ci-wrap">${checkinBlock(L)}</section>
  <section class="block" aria-labelledby="pr-h"><div class="block-head"><h2 id="pr-h">Today’s practices</h2><a class="quiet-link" href="#/practices">Edit</a></div>${practicesList(L)}</section>
  <section class="words" aria-label="Words for today">${quoteHTML(quoteOfDay())}</section>
  <section class="block reflection" id="rf-wrap">${reflectionBlock(L)}</section>
  ${studyFeature()}`;
  return {
    title: 'Today', html,
    mount(root) { if (!bloomedToday) { bloom($('#today-ros', root)); bloomedToday = true; } refreshCI(); }
  };
}

function followupCard() {
  const due = S.study.followupDue;
  if (!due || dkey() < due) return '';
  return `<div class="notice-card">${icon('research')}<div><p><b>Your two-week study check-in is ready.</b> It takes about a minute and shows whether regular viewing changed how the past two weeks felt.</p><a class="btn primary small" href="#/study/session?mode=followup">Start check-in</a></div></div>`;
}

function checkinBlock(L) {
  if (L.checkin) return checkinSummary(L.checkin);
  const chip = (act, v, label, on, extra = '') => `<button class="chip" role="radio" aria-checked="${on}" data-act="${act}" data-v="${v}"${extra}>${label}</button>`;
  return `<div class="well">
    <div class="block-head"><h2 id="ci-h">Pause, notice, choose</h2><span class="hint">About 30 seconds</span></div>
    <ol class="pnc">
      <li class="pnc-step ${CI.breath ? 'is-done' : ''}" id="pnc-pause"><div class="pnc-title">Pause</div>
        <button class="one-breath" data-act="one-breath"><span class="orb"></span><span class="ob-label">${CI.breath ? 'One breath taken' : 'Take one slow breath with me'}</span></button></li>
      <li class="pnc-step ${CI.mood != null ? 'is-done' : ''}" id="pnc-notice"><div class="pnc-title">Notice</div>
        <p class="pnc-q">How are you, really?</p>
        <div class="chips" role="radiogroup" aria-label="Mood">${C.moods.map(m => chip('ci-mood', m.v, m.label, CI.mood === m.v)).join('')}</div>
        <p class="pnc-q">How much stress are you carrying?</p>
        <div class="chips" role="radiogroup" aria-label="Stress">${C.stress.map(m => chip('ci-stress', m.v, m.label, CI.stress === m.v)).join('')}</div>
        <div id="ci-support"></div></li>
      <li class="pnc-step ${CI.area ? 'is-done' : ''}" id="pnc-choose"><div class="pnc-title">Choose</div>
        <p class="pnc-q">Which part of your well-being will you tend today?</p>
        <div class="chips" role="radiogroup" aria-label="Area to tend">${AREAS.map(a => chip('ci-area', a.id, `<span class="dot"></span>${esc(a.short)}`, CI.area === a.id, ` style="--pc:${areaColor(a)}"`)).join('')}</div>
        <div id="ci-suggest"></div></li>
    </ol>
    <div class="ci-actions"><button class="btn primary" data-act="ci-save" id="ci-save" ${CI.mood != null && CI.area ? '' : 'disabled'}>Save check-in</button></div>
  </div>`;
}
function checkinSummary(ci) {
  const mood = (C.moods.find(m => m.v === ci.mood) || { label: '' }).label.toLowerCase();
  const a = AREA[ci.area];
  return `<div class="well ci-summary"><div class="block-head"><h2 id="ci-h">Today’s check-in</h2><button class="btn quiet" data-act="ci-edit">Change</button></div>
    <p>You checked in feeling <b>${esc(mood)}</b>${ci.stress != null ? ' ' + esc(STRESS_PHRASE[ci.stress]) : ''}, and chose to tend <b>${esc(a ? a.name : '')}</b>.</p>${ci.mood === 1 ? gentleCalmHTML() : `${a ? suggestionHTML(a.id) : ''}${rootsDue() ? rootsCardHTML() : ''}`}</div>`;
}
function refreshCI() {
  const set = (id, on) => { const el = $(id); if (el) el.classList.toggle('is-done', on); };
  set('#pnc-pause', CI.breath); set('#pnc-notice', CI.mood != null); set('#pnc-choose', !!CI.area);
  const sb = $('#ci-save'); if (sb) sb.disabled = !(CI.mood != null && CI.area);
  const sup = $('#ci-support');
  if (sup) sup.innerHTML = (CI.mood === 1 || CI.stress === 4)
    ? `<div class="ci-support"><b>That sounds hard.</b> Box breathing can take the edge off in about a minute. <button class="btn quiet" data-act="breathe" data-pattern="box">Breathe now</button><br><span class="faint">If you are in crisis, call or text 988.</span></div>` : '';
  const sg = $('#ci-suggest'); if (sg) sg.innerHTML = CI.area ? suggestionHTML(CI.area) : '';
}
ACT['one-breath'] = el => {
  if (el.classList.contains('is-breathing')) return;
  el.classList.add('is-breathing');
  const lbl = $('.ob-label', el);
  lbl.textContent = 'Breathe in slowly…';
  setTimeout(() => { lbl.textContent = '…and let it go'; }, 2300);
  setTimeout(() => { el.classList.remove('is-breathing'); lbl.textContent = 'One breath taken'; CI.breath = true; refreshCI(); }, 5000);
};
ACT['ci-mood'] = el => { CI.mood = +el.dataset.v; selectInGroup(el); refreshCI(); };
ACT['ci-stress'] = el => { CI.stress = +el.dataset.v; selectInGroup(el); refreshCI(); };
ACT['ci-area'] = el => { CI.area = el.dataset.v; selectInGroup(el); refreshCI(); };
ACT['ci-save'] = () => {
  if (CI.mood == null || !CI.area) return;
  const L = dayLog();
  L.checkin = { mood: CI.mood, stress: CI.stress, area: CI.area, breath: CI.breath, at: new Date().toISOString() };
  save();
  setPetal($('#today-ros'), CI.area, petalLevels()[CI.area]);
  Object.assign(CI, { breath: false, mood: null, stress: null, area: null });
  $('#ci-wrap').innerHTML = checkinBlock(L);
  updateTended(); buzz(); toast('Check-in saved');
};
ACT['ci-edit'] = () => {
  const L = dayLog();
  if (L.checkin) Object.assign(CI, { breath: !!L.checkin.breath, mood: L.checkin.mood, stress: L.checkin.stress, area: L.checkin.area });
  L.checkin = null; save();
  $('#ci-wrap').innerHTML = checkinBlock(L); refreshCI();
};

function practicesList(L) {
  if (!S.practices.length) return `<div class="empty"><p>Pick a few small daily practices. Each one you finish helps a petal grow.</p><a class="btn primary small" href="#/practices">Choose practices</a></div>`;
  return `<ul class="practice-list">${S.practices.map(p => practiceRow(p, !!L.done[p.id])).join('')}</ul>`;
}
function practiceRow(p, done) {
  const a = AREA[p.area] || AREAS[0], st = practiceStreak(p.id);
  return `<li class="practice ${done ? 'is-done' : ''}" style="--pc:${areaColor(a)}" data-pid="${esc(p.id)}">
    <button class="check" role="checkbox" aria-checked="${done}" data-act="toggle-practice" data-id="${esc(p.id)}"><span class="box">${icon('check')}</span><span class="p-name">${esc(p.name)}</span></button>
    ${st > 1 ? `<span class="p-streak">${st} days</span>` : ''}<span class="p-meta"><span class="dot"></span>${esc(a.short)}</span></li>`;
}
ACT['toggle-practice'] = el => {
  const id = el.dataset.id, L = dayLog();
  if (L.done[id]) delete L.done[id]; else L.done[id] = true;
  save();
  const p = S.practices.find(x => x.id === id);
  if (p) $$('.practice').filter(li => li.dataset.pid === id).forEach(li => { li.outerHTML = practiceRow(p, !!L.done[id]); });
  const nb = $$('.practice').find(li => li.dataset.pid === id);
  if (nb && $('#sheet-root').contains(nb) === $('#sheet-root').contains(el)) { const b = $('.check', nb); if (b) b.focus(); }
  if (p) setPetal($('#today-ros'), p.area, petalLevels()[p.area]);
  updateTended();
  if (L.done[id]) buzz(22);
};

function studyFeature() {
  return `<section class="feature-study" aria-labelledby="fs-h"><div class="fs-copy"><span class="badge">${icon('research')} Research preview</span>
    <h2 id="fs-h">Can watching a massage calm your mind?</h2>
    <p>Help SCU explore a 10-minute Ayurvedic massage film. Rate how you feel, watch, then rate again. About 12 minutes.</p>
    <a class="btn gold" href="#/study">See the study</a></div><div class="fs-art" aria-hidden="true">${filmArt()}</div></section>`;
}

function reflectionBlock(L) {
  const head = `<div class="block-head"><h2 id="rf-h">Reflection</h2><a class="quiet-link" href="#/journal">All reflections</a></div>`;
  if (L.reflection) {
    const k = dkey(), e = S.journal.find(j => j.day === k && j.fromToday);
    return `${head}<p class="muted small">${esc(e ? e.prompt : currentPrompt())}</p><div class="reflection-saved">${esc(L.reflection)}</div>${e ? deeperList(e) : ''}
      <div class="btn-row" style="margin-top:10px">${e ? deeperControls(e) : ''}<button class="btn quiet small" data-act="rf-edit">Edit</button></div>`;
  }
  return `${head}<div class="prompt-row"><label for="rf-text" id="rf-prompt">${esc(currentPrompt())}</label><button class="btn quiet small" data-act="new-prompt" data-target="rf-prompt">${icon('refresh')}New prompt</button></div>
    <textarea id="rf-text" placeholder="A sentence or two is plenty."></textarea><button class="btn ghost" data-act="rf-save">Save reflection</button>`;
}
ACT['rf-save'] = () => {
  const t = ($('#rf-text').value || '').trim();
  if (!t) { toast('Write a few words first'); return; }
  const L = dayLog(), k = dkey(), prompt = ($('#rf-prompt') || {}).textContent || currentPrompt();
  L.reflection = t;
  const ex = S.journal.find(j => j.day === k && j.fromToday);
  if (ex) { ex.text = t; ex.at = new Date().toISOString(); ex.prompt = prompt; }
  else S.journal.push({ id: uuid(), day: k, fromToday: true, at: new Date().toISOString(), prompt, text: t });
  save();
  $('#rf-wrap').innerHTML = reflectionBlock(L);
  setPetal($('#today-ros'), 'spirit', petalLevels().spirit); updateTended(); toast('Reflection saved');
};
ACT['rf-edit'] = () => {
  const L = dayLog();
  $('#rf-wrap').innerHTML = `<div class="block-head"><h2 id="rf-h">Reflection</h2></div><div class="prompt-row"><label for="rf-text" id="rf-prompt">${esc(currentPrompt())}</label><button class="btn quiet small" data-act="new-prompt" data-target="rf-prompt">${icon('refresh')}New prompt</button></div><textarea id="rf-text">${esc(L.reflection)}</textarea><button class="btn ghost" data-act="rf-save">Save reflection</button>`;
  $('#rf-text').focus();
};

/* Petal tap on Today: a small sheet for that area */
ACT.petal = el => {
  const id = el.dataset.id, p = currentPath();
  if (p.startsWith('circle')) { go('circle/area/' + id); return; }
  const a = AREA[id], L = peekLog(), mine = S.practices.filter(x => x.area === id);
  openSheet(`<h2>${esc(a.name)}</h2><p class="muted">${esc(a.desc)}</p>
    ${mine.length ? `<ul class="practice-list">${mine.map(x => practiceRow(x, !!L.done[x.id])).join('')}</ul>` : '<p class="small muted">No daily practice in this area yet.</p>'}
    <div style="margin-top:16px">${suggestionHTML(id, 'Try today')}</div>
    <div class="btn-row" style="margin-top:18px"><a class="btn ghost small" href="#/circle/area/${id}">Open ${esc(a.short)} in my Circle</a></div>`, { label: a.name });
};

/* ================= CIRCLE ================= */
function pipsHTML(now, want, color) {
  let s = '';
  for (let i = 1; i <= 5; i++) s += `<span class="pip ${i <= now ? 'is-now' : ''} ${i === want && want > now ? 'is-want' : ''}"></span>`;
  return `<span class="pips" style="--pc:${color}" role="img" aria-label="Now ${now} of 5, hoping for ${want}">${s}</span>`;
}
function areaRow(a, last) {
  const r = last ? last.ratings[a.id] : null;
  return `<li><a class="row" href="#/circle/area/${a.id}">${areaGlyph(a.id)}<span class="row-main"><span class="row-title">${esc(a.name)}</span><span class="row-sub">${esc(a.prompt)}</span></span>${r ? pipsHTML(r.now, r.want, areaColor(a)) : ''}${icon('chev', 'chev')}</a></li>`;
}
/* ---- Your rhythm: six-week calendar, each day a tiny Circle flower ---- */
let RHYTHM_END = null;
function weekEnd(d) { const x = fromKey(dkey(d)); x.setDate(x.getDate() + (6 - x.getDay())); return x; }
function dayFlower(k) {
  const lv = petalLevels(k); let g = '', any = false;
  AREAS.forEach((a, i) => {
    const v = lv[a.id]; if (v >= 0.5) any = true;
    const op = v >= 0.5 ? 0.92 : v > 0 ? 0.38 : 0;
    g += `<path d="${PETAL_D}" transform="translate(150 150) rotate(${i * 45})" style="fill:${op ? areaColor(a) : 'var(--line)'}" fill-opacity="${op || 0.5}"/>`;
  });
  return `<svg class="day-flower" viewBox="0 0 300 300" aria-hidden="true">${g}<circle cx="150" cy="150" r="28" style="fill:${any ? '#FFC730' : 'var(--line)'}"/></svg>`;
}
function rhythmStats() {
  const born = fromKey(dkey(new Date(S.createdAt))), today = fromKey(dkey());
  let days = 0, tended = 0, run = 0, best = 0;
  for (let d = new Date(born); d <= today && days < 4000; d = addDays(d, 1)) {
    days++;
    if (tendedCount(dkey(d)) > 0) { tended++; run++; best = Math.max(best, run); } else run = 0;
  }
  return { days, tended, best };
}
function rhythmBlock() {
  const maxEnd = weekEnd(new Date()), bornK = dkey(new Date(S.createdAt)), todayK = dkey();
  const end = RHYTHM_END && RHYTHM_END <= maxEnd ? RHYTHM_END : maxEnd, start = addDays(end, -41);
  const st = rhythmStats();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const date = addDays(start, i), k = dkey(date);
    const label = (i === 0 || date.getDate() === 1) ? date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : String(date.getDate());
    if (k > todayK || k < bornK) { cells += `<span class="cal-cell is-off" aria-hidden="true"><span class="cal-num">${esc(label)}</span></span>`; continue; }
    const n = tendedCount(k);
    cells += `<button class="cal-cell${k === todayK ? ' is-today' : ''}" data-act="rhythm-day" data-k="${k}" aria-label="${esc(fmt.long(date))}: ${n} of 8 areas tended"><span class="cal-num">${esc(label)}</span>${dayFlower(k)}</button>`;
  }
  const sum = st.days <= 1
    ? 'This is day one. Each day’s flower fills in as you care for different areas.'
    : `You tended at least one area on <b>${st.tended} of ${st.days}</b> days since you started.${st.best > 1 ? ` Longest run: <b>${st.best} days</b> in a row.` : ''}`;
  return `<div class="block-head"><h2>Your rhythm</h2><div class="cal-nav"><button class="icon-btn" data-act="rhythm-shift" data-dir="-1" aria-label="Earlier weeks" ${start > fromKey(bornK) ? '' : 'disabled'}>${icon('back')}</button><span class="cal-title">${esc(fmt.short(start))} – ${esc(fmt.short(end))}</span><button class="icon-btn" data-act="rhythm-shift" data-dir="1" aria-label="Later weeks" ${end < maxEnd ? '' : 'disabled'}>${icon('chev')}</button></div></div>
   <p class="muted rhythm-sum">${sum}</p>
   <div class="cal" role="group" aria-label="Daily rhythm, ${esc(fmt.short(start))} to ${esc(fmt.short(end))}">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => `<span class="cal-wd" aria-hidden="true">${w}</span>`).join('')}${cells}</div>
   <p class="small faint cal-key">Each flower shows the areas you tended that day. Tap a day to see what you did.</p>`;
}
ACT['rhythm-shift'] = el => {
  const maxEnd = weekEnd(new Date()), cur = RHYTHM_END && RHYTHM_END <= maxEnd ? RHYTHM_END : maxEnd;
  RHYTHM_END = addDays(cur, 42 * (+el.dataset.dir || 0)); if (RHYTHM_END > maxEnd) RHYTHM_END = maxEnd;
  const r = $('#rhythm'); if (r) r.innerHTML = rhythmBlock();
};
function calmLabel(c) {
  if (c.type === 'breath') return `${(PATTERNS[c.id] || { name: 'Breathing' }).name}, ${Math.max(1, Math.round(c.sec / 60))} min`;
  if (c.type === 'meditation') return `${(MED[c.id] || { title: 'Guided' }).title} meditation, ${Math.max(1, Math.round(c.sec / 60))} min`;
  if (c.type === 'sounds') return `Nature sounds, ${Math.max(1, Math.round(c.sec / 60))} min`;
  if (c.type === 'grounding') return '5-4-3-2-1 grounding';
  return 'Calm practice';
}
ACT['rhythm-day'] = el => {
  const k = el.dataset.k, L = peekLog(k), lv = petalLevels(k), n = tendedCount(k), date = fromKey(k);
  const li = (color, text) => `<li style="--pc:${color}"><span class="dot"></span>${esc(text)}</li>`;
  const done = Object.keys(L.done || {}).filter(id => L.done[id]).map(id => S.practices.find(x => x.id === id) || LIB[id]).filter(Boolean);
  const sec = (title, body) => body ? `<div class="day-sec"><h3>${title}</h3>${body}</div>` : '';
  let body = '';
  if (L.checkin) {
    const m = (C.moods.find(x => x.v === L.checkin.mood) || { label: '' }).label.toLowerCase(), a = AREA[L.checkin.area];
    body += sec('Check-in', `<p>Felt ${esc(m)}${L.checkin.stress != null ? ' ' + esc(STRESS_PHRASE[L.checkin.stress]) : ''}${a ? `, and chose to tend ${esc(a.name)}` : ''}.</p>`);
  }
  body += sec('Practices', done.length ? `<ul class="day-list">${done.map(p => li(areaColor(AREA[p.area] || AREAS[0]), p.name)).join('')}</ul>` : '');
  body += sec('Calm', (L.calm || []).length ? `<ul class="day-list">${L.calm.map(c => li(areaColor(AREA[c.area] || AREA.mind), calmLabel(c))).join('')}</ul>` : '');
  body += sec('Skills', (L.skills || []).length ? `<ul class="day-list">${L.skills.map(id => SKILL[id]).filter(Boolean).map(s => li(areaColor(AREA[s.area]), s.title)).join('')}</ul>` : '');
  body += sec('Research preview', L.study ? `<ul class="day-list">${li(areaColor(AREA.rest), 'Watched the vicarious massage film')}</ul>` : '');
  body += sec('Reflection', L.reflection ? `<p class="reflection-saved">${esc(L.reflection)}</p>` : '');
  if (!body) body = '<p class="muted">Nothing logged this day. Rest days are part of the rhythm too.</p>';
  openSheet(`<h2>${esc(fmt.long(date))}</h2>
    <div class="day-top"><div class="day-ros">${rosetteSVG({ values: lv, interactive: false, title: `${n} of 8 areas tended` })}</div><p><b>${n ? `${n} of 8 areas tended` : 'A quiet day'}</b><br><span class="small muted">${n ? AREAS.filter(a => lv[a.id] >= 0.5).map(a => a.name).join(', ') : 'No areas tended'}</span></p></div>
    ${body}${k === dkey() ? '<div class="btn-row" style="margin-top:16px"><a class="btn ghost small" href="#/today">Go to Today</a></div>' : ''}`, { label: fmt.long(date) });
};
function viewCircle() {
  const last = latestAssessment(), vals = {}, wants = {}, wantSet = !!last && last.wantSet !== false;
  if (last) AREAS.forEach(a => { const r = last.ratings[a.id] || { now: 3, want: 4 }; vals[a.id] = r.now / 5; wants[a.id] = r.want / 5; });
  const rings = (CFG.circleStyle || 'rings') === 'rings';
  const html = `${pageHead('My Circle of Health', wantSet ? 'Eight areas of self-care surround what matters most to you. The filled petal shows where you are now, and the dashed line shows where you would like to be.' : 'Eight areas of self-care surround what matters most to you. Each filled petal shows where you are now.')}
   <div class="circle-stage">${rosetteSVG({ values: vals, wants: wantSet ? wants : null, labels: true, rings, center: 'label', id: 'circle-ros', title: 'My Circle of Health ratings. Select a petal to open that area.' })}</div>
   ${wantSet ? '<div class="legend"><span><i class="l-now"></i>Where I am now</span><span><i class="l-want"></i>Where I want to be</span></div>' : ''}
   <div class="btn-row" style="justify-content:center"><a class="btn primary" href="#/reflect">${last ? 'Revisit my Circle' : 'Rate each area'}</a><a class="btn ghost" href="#/why">My why</a></div>
   ${last ? `<p class="small faint" style="text-align:center;margin-top:10px">Last reflection ${esc(fmt.medium(new Date(last.at)))}.${wantSet ? '' : ' <a href="#/circle/assess">Add where you want to be</a>'}</p>` : ''}
   <section class="block">${focusBlock()}</section>
   <section class="block" id="rhythm">${rhythmBlock()}</section>
   ${S.assessments.length > 1 ? `<section class="block"><h2>Ratings over time</h2><div class="spark-grid">${AREAS.map(a => `<div class="spark"><b>${esc(a.name)}</b>${sparkline(S.assessments.map(x => x.ratings[a.id].now), areaColor(a))}</div>`).join('')}</div></section>` : ''}
   <section class="block"><h2>All areas</h2><ul class="rows">${AREAS.map(a => areaRow(a, last)).join('')}</ul></section>`;
  return { title: 'My Circle', html, mount(root) { bloom($('#circle-ros', root)); } };
}

function communityNote(id) {
  if (id === 'relationships') return 'Connection is care. Consider a class, a faith or volunteer group, or a walking group, and invite someone along.';
  if (id === 'surroundings') return 'Small changes add up: light, plants, fresh air and one tidy corner. Parks, libraries and trails nearby are part of your surroundings too.';
  if (id === 'skills') return `Learning is part of whole health. SCU offers <a href="${esc(C.programs[1].url)}" target="_blank" rel="noopener">Ayurveda short courses</a> and degree programs across integrative health.`;
  return '';
}
function skillRow(s) {
  const done = (peekLog().skills || []).includes(s.id);
  return `<li><a class="row" href="#/learn/${s.id}">${areaGlyph(s.area)}<span class="row-main"><span class="row-title">${esc(s.title)}</span><span class="row-sub">Rooted in ${esc(s.rooted)}</span></span><span class="row-end">${done ? icon('check') + ' Done' : s.minutes + ' min'}</span></a></li>`;
}
function serviceRow(s) {
  return `<li><a class="row" href="${esc(s.url || CFG.care.servicesUrl)}" target="_blank" rel="noopener"><span class="row-main"><span class="row-title">${esc(s.name)}</span><span class="row-sub">${esc(s.desc)}</span></span>${icon('external', 'chev')}</a></li>`;
}
function viewArea({ id }) {
  const a = AREA[id]; if (!a) return viewCircle();
  const last = latestAssessment(), r = last ? last.ratings[id] : null, L = peekLog();
  const mine = S.practices.filter(p => p.area === id);
  const libs = C.practices.filter(p => p.area === id && !S.practices.some(m => m.id === p.id));
  const skills = C.skills.filter(s => s.area === id);
  const services = C.services.filter(s => s.areas.includes(id));
  const note = communityNote(id);
  const html = `${backLink('circle', 'My Circle')}
   <div class="area-hero">${areaGlyph(id, 84)}<div><h1 style="margin:0 0 6px">${esc(a.name)}</h1><p class="muted" style="margin:0">${esc(a.explain || a.desc)}</p></div></div>
   ${a.examples ? `<p class="ra-examples">${esc(a.examples)}</p>` : ''}
   <section class="rate-block"><h3>${esc(a.prompt)}</h3>${r ? `<p>Your last rating: ${r.now} of 5, ${esc(C.ratingLabels[r.now].toLowerCase())}. Hoping for ${r.want}.</p>` : '<p>You haven’t rated this area yet.</p>'}<a class="btn ghost small" href="#/circle/assess">${r ? 'Update ratings' : 'Rate my areas'}</a></section>
   <section class="block"><h2>My practices here</h2>${mine.length ? `<ul class="practice-list">${mine.map(p => practiceRow(p, !!L.done[p.id])).join('')}</ul>` : '<p class="muted">No daily practices in this area yet.</p>'}
     ${libs.length ? `<h3 style="margin-top:22px">Add a practice</h3><div class="chips">${libs.map(p => `<button class="chip" data-act="add-practice" data-lib="${p.id}">${icon('plus')}${esc(p.name)}</button>`).join('')}</div>` : ''}</section>
   <section class="block"><h2>Skills to try</h2><ul class="rows">${skills.map(skillRow).join('')}</ul></section>
   ${services.length ? `<section class="block"><h2>Professional care at SCU Health</h2><ul class="rows">${services.map(serviceRow).join('')}</ul></section>` : ''}
   ${note ? `<section class="block"><h2>Community</h2><p class="muted">${note}</p></section>` : ''}`;
  return { title: a.name, html };
}
ACT['add-practice'] = el => {
  const lib = LIB[el.dataset.lib]; if (!lib || S.practices.some(p => p.id === lib.id)) return;
  if (S.practices.length >= 8) { toast('Eight practices is plenty. Remove one to add another.'); return; }
  S.practices.push({ id: lib.id, area: lib.area, name: lib.name, createdAt: new Date().toISOString() });
  save(); toast('Added to your daily practices'); render({ keepScroll: true });
};
ACT['remove-practice'] = el => {
  S.practices = S.practices.filter(p => p.id !== el.dataset.id);
  save(); toast('Practice removed'); render({ keepScroll: true });
};

let ASSESS = null;
function segHTML(area, kind, val, first) {
  let s = '';
  for (let i = 1; i <= 5; i++) s += `<button role="radio" aria-checked="${val === i}" aria-label="${i}, ${C.ratingLabels[i]}" data-act="seg" data-area="${area}" data-kind="${kind}" data-v="${i}">${i}</button>`;
  return `<div class="seg" role="radiogroup" aria-label="${esc(AREA[area].name)}: ${kind === 'now' ? 'now' : 'where I want to be'}">${s}</div>${first ? '<div class="seg-labels"><span>Struggling</span><span>Thriving</span></div>' : ''}`;
}
function viewAssess() {
  const last = latestAssessment();
  if (!ASSESS) { ASSESS = {}; AREAS.forEach(a => { const r = last && last.ratings[a.id]; ASSESS[a.id] = { now: r ? r.now : null, want: r && last.wantSet !== false ? r.want : null }; }); }
  const html = `${backLink('circle', 'My Circle')}${pageHead('How are things in each area?', 'There are no right answers. Rate where you are now, then where you would like to be, from 1 (struggling) to 5 (thriving).')}<p class="nojudge">${esc(C.noJudgment)}</p>
   ${AREAS.map(a => rateArea(a, [{ kind: 'now', value: ASSESS[a.id].now, act: 'seg' }, { kind: 'want', value: ASSESS[a.id].want, act: 'seg' }])).join('')}
   <div class="btn-row" style="margin-top:24px"><button class="btn primary" data-act="assess-save">Save my Circle</button><a class="btn quiet" href="#/circle" data-act="assess-cancel">Cancel</a></div>`;
  return { title: 'Rate my areas', html };
}
ACT.seg = el => { const { area, kind } = el.dataset; ASSESS[area][kind] = +el.dataset.v; selectInGroup(el); growTo(el); };
ACT['assess-cancel'] = () => { ASSESS = null; go('circle'); };
ACT['assess-save'] = () => {
  const ratings = {};
  for (const a of AREAS) {
    const r = ASSESS[a.id];
    if (!r.now) { toast(`Rate “now” for ${a.name} to save`); return; }
    ratings[a.id] = { now: r.now, want: r.want || r.now };
  }
  S.assessments.push({ at: new Date().toISOString(), wantSet: true, ratings }); S.lastReflection = new Date().toISOString();
  ASSESS = null; save(); toast('Your Circle is updated'); go('circle');
};

function viewWhy() {
  const p = S.profile, r = rootsState(), hist = r.history.slice().reverse();
  const html = `${pageHead('What do you want your health for?', 'What matters most to you? What do you live for? Your answer sits at the center of your Circle and greets you on Today.')}
   <div class="chips" role="group" aria-label="Things that matter">${C.whyChips.map(c => `<button class="chip" aria-pressed="${p.whyChips.includes(c)}" data-act="why-chip" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
   <label class="field"><span>In your own words</span><textarea id="why-text" placeholder="For example: I want the energy to keep up with my grandkids and feel calm at work.">${esc(p.whyText)}</textarea></label>
   <div class="btn-row"><button class="btn primary" data-act="why-save">Save</button><button class="btn ghost" data-act="meditate" data-id="whatmatters">Reflect with a 7-minute meditation</button></div>
   <section class="block"><h2>Roots</h2><p class="muted">Peel back the layers to find what’s underneath. One layer at a time is plenty.</p>
     ${r.layers.length ? `<ol class="roots-list">${r.layers.map(l => `<li><span class="small muted">${esc(l.q)}</span><span class="serif">${esc(l.a)}</span></li>`).join('')}</ol>` : ''}
     ${whyLine() ? (r.done ? '<p class="small muted">You’ve gone three layers deep. Your why will come up again at your monthly revisit.</p>' : rootsCardHTML()) : '<p class="small muted">Add your why above to begin.</p>'}</section>
   ${hist.length ? `<section class="block"><h2>Your why over time</h2><p class="muted small">Your why is allowed to change. Each version is kept here.</p><ul class="why-history">${hist.map(h => `<li><span class="small faint">${esc(fmt.medium(new Date(h.at)))}</span><span class="serif">${esc(h.text)}</span></li>`).join('')}</ul></section>` : ''}`;
  return { title: 'My why', html };
}

ACT['why-chip'] = el => {
  const v = el.dataset.v, arr = S.profile.whyChips, i = arr.indexOf(v);
  if (i >= 0) arr.splice(i, 1); else arr.push(v);
  el.setAttribute('aria-pressed', String(i < 0)); save();
};
ACT['why-save'] = () => {
  S.profile.whyText = ($('#why-text').value || '').trim();
  S.profile.map = S.profile.map || {};
  $$('[data-map]').forEach(t => { S.profile.map[t.dataset.map] = t.value.trim(); });
  recordWhyVersion(whyLine()); save(); toast('Saved. This is your center.'); go('today');
};

function viewPractices() {
  const html = `${backLink('today', 'Today')}${pageHead('Daily practices', 'Small and repeatable beats big and rare. Most people do best starting with three.')}
   <section class="block"><h2>My practices</h2>${S.practices.length ? `<ul class="rows">${S.practices.map(p => `<li class="row" style="cursor:default">${areaGlyph(p.area)}<span class="row-main"><span class="row-title">${esc(p.name)}</span><span class="row-sub">${esc((AREA[p.area] || {}).name || '')}</span></span><button class="btn quiet" data-act="remove-practice" data-id="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">Remove</button></li>`).join('')}</ul>` : '<p class="muted">None yet. Add one below.</p>'}</section>
   <section class="block"><h2>Add from the library</h2>${AREAS.map(a => {
    const items = C.practices.filter(p => p.area === a.id && !S.practices.some(m => m.id === p.id));
    if (!items.length) return '';
    return `<h3 style="margin:20px 0 8px;display:flex;align-items:center;gap:8px"><span style="width:10px;height:10px;border-radius:50%;background:${areaColor(a)}"></span>${esc(a.name)}</h3><div class="chips">${items.map(p => `<button class="chip" data-act="add-practice" data-lib="${p.id}">${icon('plus')}${esc(p.name)}</button>`).join('')}</div>`;
  }).join('')}</section>
   <section class="block"><h2>Create your own</h2><label class="field"><span>Practice</span><input type="text" id="cp-name" maxlength="60" placeholder="For example: Stretch with my morning coffee"></label>
   <label class="field"><span>Area</span><select id="cp-area">${AREAS.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label><button class="btn primary" data-act="custom-practice">Add practice</button></section>`;
  return { title: 'Daily practices', html };
}
ACT['custom-practice'] = () => {
  const name = ($('#cp-name').value || '').trim();
  if (!name) { toast('Name your practice first'); return; }
  if (S.practices.length >= 8) { toast('Eight practices is plenty. Remove one to add another.'); return; }
  S.practices.push({ id: 'c-' + uuid().slice(0, 8), area: $('#cp-area').value, name, createdAt: new Date().toISOString(), custom: true });
  save(); toast('Practice added'); render({ keepScroll: true });
};

/* ================= CALM ================= */
const PATTERNS = {
  box: { short: 'Box', name: 'Box breathing', shape: 'square', rounds: 4,
    desc: 'Breathe in, hold, breathe out and hold, four counts each. Steady and structured.',
    phases: [{ k: 'in', label: 'Breathe in', cue: 'Breathe in through your nose' }, { k: 'hold', label: 'Hold', cue: 'Hold gently' },
      { k: 'out', label: 'Breathe out', cue: 'Breathe out slowly' }, { k: 'hold2', label: 'Hold', cue: 'Rest before the next breath' }] },
  gentle: { short: 'Longer exhale', name: 'Longer exhale', shape: 'orb', rounds: 6,
    desc: 'In for four, out for six, with no holding. Some people find this easier when anxiety is high.',
    phases: [{ k: 'in', label: 'Breathe in', cue: 'Breathe in through your nose', d: 4 }, { k: 'out', label: 'Breathe out', cue: 'Long, slow breath out', d: 6 }] },
  sigh: { short: 'Cyclic sigh', name: 'Cyclic sighing', shape: 'orb', rounds: 6,
    desc: 'Two inhales through the nose, then a long, slow exhale. Studied for mood in a Stanford trial.',
    phases: [{ k: 'in', label: 'Breathe in', cue: 'Breathe in through your nose', d: 2.5 }, { k: 'in2', label: 'A little more', cue: 'Sip in a little more air', d: 1 },
      { k: 'out', label: 'Breathe out', cue: 'Long, slow sigh out through your mouth', d: 6 }] }
};
function miniSquare() {
  const d = 'M18,78 L18,18 L78,18 L78,78 Z';
  return `<svg viewBox="0 0 96 96" aria-hidden="true"><path d="${d}" fill="rgba(74,193,240,.12)" stroke="rgba(255,255,255,.28)" stroke-width="4" stroke-linejoin="round"/>${prefersReducedMotion() ? '<circle cx="18" cy="78" r="6" fill="#FFC730"/>' : `<circle r="6" fill="#FFC730"><animateMotion dur="16s" repeatCount="indefinite" path="${d}"/></circle>`}</svg>`;
}
function viewCalm() {
  const pat = PATTERNS[S.settings.pattern] ? S.settings.pattern : 'box';
  const html = `${pageHead('Calm', 'Tools for hard moments and quiet ones.')}
   <button class="calm-hero" data-act="breathe" data-pattern="box"><span><span class="ch-title">I need calm now</span><span class="ch-sub">One minute of guided box breathing. No setup, no reading.</span></span>${miniSquare()}</button>
   <div class="calm-sub-row"><button class="btn ghost small" data-act="breathe-learn">Learn how box breathing works</button><button class="btn ghost small" data-act="ground">5-4-3-2-1 grounding</button></div>
   <div class="pattern-pick"><h2>My breathing pattern</h2><div class="seg3" role="radiogroup" aria-label="Breathing pattern">${Object.entries(PATTERNS).map(([k, p]) => `<button role="radio" aria-checked="${pat === k}" data-act="set-pattern" data-v="${k}">${esc(p.short)}</button>`).join('')}</div>
     <p id="pattern-desc">${esc(PATTERNS[pat].desc)}</p><button class="btn quiet" data-act="breathe" data-pattern="${pat}" id="pattern-go">Start ${esc(PATTERNS[pat].name.toLowerCase())}</button></div>
   <section class="block"><h2>Guided meditations</h2><ul class="rows">${C.meditations.map(m => { const a = AREA[m.area]; return `<li><button class="row" data-act="meditate" data-id="${m.id}"><span class="med-glyph" style="--pc:${areaColor(a)}">${icon('leaf')}</span><span class="row-main"><span class="row-title">${esc(m.title)}</span><span class="row-sub">${esc(m.desc)}</span></span><span class="row-end">${m.minutes} min</span></button></li>`; }).join('')}</ul></section>
   <section class="block"><h2>Nature sounds</h2><p class="muted small">Generated live on your device. Pick one and set a timer.</p><div class="chips">${C.sounds.map(s => `<button class="chip" data-act="sounds" data-id="${s.id}">${icon('sound')}${esc(s.name)}</button>`).join('')}</div></section>
   ${studyFeature()}
   ${crisisBlock()}`;
  return { title: 'Calm', html };
}
ACT['set-pattern'] = el => {
  const k = el.dataset.v, P = PATTERNS[k]; if (!P) return;
  S.settings.pattern = k; save(); selectInGroup(el);
  setText('#pattern-desc', P.desc);
  const g = $('#pattern-go'); if (g) { g.dataset.pattern = k; g.textContent = 'Start ' + P.name.toLowerCase(); }
};

/* ---- Breathing overlay: crisis-first, starts immediately ---- */
let BR = null;
const SQ = [[30, 210, 30, 30], [30, 30, 210, 30], [210, 30, 210, 210], [210, 210, 30, 210]];
const ease = k => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k, 0, 1));
function breathFoot() { return 'In danger? Call <a href="tel:911">911</a>. In crisis or thinking about suicide? Call or text <a href="tel:988">988</a>.'; }
function openBreath({ pattern = 'box', learn = false } = {}) {
  Sound.unlock();
  const P = PATTERNS[pattern] || PATTERNS.box;
  const im = openImmersive({ title: P.name, onClose: () => stopBreath(true) });
  BR = { P, pattern, im, running: false, paused: false, elapsed: 0, last: 0, phase: -1, raf: 0, logged: false, extra: false };
  if (learn) breathLearn(); else breathRun();
}
function breathLearn() {
  BR.im.body.innerHTML = `<p class="im-lead">Box breathing steadies your body by slowing your breath into four equal parts.</p>
   <ol class="howto"><li><b>Breathe in</b><span>through your nose for 4</span></li><li><b>Hold</b><span>gently for 4</span></li><li><b>Breathe out</b><span>slowly for 4</span></li><li><b>Hold</b><span>empty for 4</span></li></ol>
   <p class="im-text">Follow the light around the square: breathe in up the left side, hold across the top, breathe out down the right side and hold along the bottom. If holding feels uncomfortable, skip the holds or choose the longer-exhale pattern.</p>
   <div class="im-controls"><button class="im-btn solid big" data-act="br-start">Start practicing</button></div>`;
  BR.im.foot.innerHTML = breathFoot();
}
function squareSVG() {
  return `<svg viewBox="0 0 240 240" aria-hidden="true"><rect class="sq-fill" id="sq-fill" x="30" y="30" width="180" height="180" rx="20"/>
   ${SQ.map((s, i) => `<line class="sq-side" data-side="${i}" x1="${s[0]}" y1="${s[1]}" x2="${s[2]}" y2="${s[3]}"/>`).join('')}
   <text class="sq-label" x="14" y="120" text-anchor="middle" transform="rotate(-90 14 120)">Breathe in</text>
   <text class="sq-label" x="120" y="18" text-anchor="middle">Hold</text>
   <text class="sq-label" x="226" y="120" text-anchor="middle" transform="rotate(90 226 120)">Breathe out</text>
   <text class="sq-label" x="120" y="232" text-anchor="middle">Hold</text>
   <circle class="sq-glow" id="sq-glow" cx="30" cy="210" r="17"/><circle class="sq-dot" id="sq-dot" cx="30" cy="210" r="8"/></svg>`;
}
function orbSVG() {
  return `<svg viewBox="0 0 240 240" aria-hidden="true"><circle class="orb-fill" id="orb" cx="120" cy="120" r="46"/></svg>`;
}
function breathRun(extra = false) {
  if (!BR) return;
  const P = BR.P;
  Voice.preload(P.phases.flatMap(ph => [ph.cue, ph.label]).concat(['Let’s breathe together. Follow the light.', 'Nice work. Notice how you feel.']));
  BR.im.body.innerHTML = `<p class="breath-round" id="br-round">&nbsp;</p>
   <div class="breath-stage">${P.shape === 'square' ? squareSVG() : orbSVG()}<div class="breath-readout"><div><div class="breath-phase" id="br-phase">Get ready</div><div class="breath-count num" id="br-count"></div></div></div></div>
   <p class="breath-cue" id="br-cue">Settle in. We’ll begin in a moment.</p>
   <div class="im-controls">
     <button class="im-btn" data-act="br-pause" id="br-pause">${icon('pause')}Pause</button>
     <button class="im-btn" data-act="br-voice" aria-pressed="${S.settings.voice}">${icon('voice')}Voice</button>
     <button class="im-btn" data-act="br-chime" aria-pressed="${S.settings.chimes}">${icon('sound')}Chimes</button>
     ${P.shape === 'square' ? `<button class="im-btn" data-act="br-pace" id="br-pace">Pace: ${S.settings.pace} counts</button>` : ''}
     ${extra ? '<button class="im-btn" data-act="br-finish">I’m done</button>' : ''}
   </div>`;
  BR.im.foot.innerHTML = breathFoot();
  Object.assign(BR, { running: true, paused: false, elapsed: -3, last: performance.now(), phase: -1, logged: false, extra,
    dot: $('#sq-dot'), glow: $('#sq-glow'), fill: $('#sq-fill'), orb: $('#orb'), sides: $$('.sq-side') });
  Voice.say('Let’s breathe together. Follow the light.');
  cancelAnimationFrame(BR.raf);
  BR.raf = requestAnimationFrame(breathTick);
}
function breathTick(now) {
  if (!BR || !BR.running) return;
  const dt = Math.min(0.25, (now - BR.last) / 1000); BR.last = now;
  if (!BR.paused) BR.elapsed += dt;
  const P = BR.P, durs = P.phases.map(ph => ph.d || S.settings.pace), cycle = durs.reduce((a, b) => a + b, 0);
  if (BR.elapsed < 0) { setText('#br-count', String(Math.ceil(-BR.elapsed))); BR.raf = requestAnimationFrame(breathTick); return; }
  if (!BR.extra && BR.elapsed >= P.rounds * cycle) { finishBreath(); return; }
  const tc = BR.elapsed % cycle, round = Math.floor(BR.elapsed / cycle) + 1;
  let acc = 0, idx = 0;
  while (idx < durs.length - 1 && tc >= acc + durs[idx]) { acc += durs[idx]; idx++; }
  const inPh = tc - acc, frac = clamp(inPh / durs[idx], 0, 1), ph = P.phases[idx];
  const key = round * 10 + idx;
  if (key !== BR.phase) {
    BR.phase = key;
    BR.sides.forEach((l, i) => l.classList.toggle('is-active', i === idx));
    setText('#br-phase', ph.label); setText('#br-cue', ph.cue);
    if (round === 1) Voice.say(ph.cue, 0.95); else if (round === 2) Voice.say(ph.label, 0.95);
    Sound.chime(ph.k); buzz(ph.k === 'in' ? 30 : 14);
  }
  setText('#br-count', String(Math.min(Math.floor(inPh) + 1, Math.ceil(durs[idx]))));
  setText('#br-round', BR.extra ? `Round ${round}` : `Round ${round} of ${P.rounds}`);
  const rm = prefersReducedMotion();
  if (P.shape === 'square' && BR.dot) {
    const s = SQ[idx], x = s[0] + (s[2] - s[0]) * frac, y = s[1] + (s[3] - s[1]) * frac;
    BR.dot.setAttribute('cx', x.toFixed(1)); BR.dot.setAttribute('cy', y.toFixed(1));
    BR.glow.setAttribute('cx', x.toFixed(1)); BR.glow.setAttribute('cy', y.toFixed(1));
    if (!rm) {
      const k = ph.k === 'in' ? frac : ph.k === 'hold' ? 1 : ph.k === 'out' ? 1 - frac : 0;
      BR.fill.setAttribute('transform', `translate(120 120) scale(${(0.82 + 0.18 * ease(k)).toFixed(3)}) translate(-120 -120)`);
    }
  } else if (BR.orb) {
    let lvl;
    if (ph.k === 'in') lvl = frac * (P.phases[idx + 1] && P.phases[idx + 1].k === 'in2' ? 0.8 : 1);
    else if (ph.k === 'in2') lvl = 0.8 + 0.2 * frac;
    else if (ph.k === 'out') lvl = 1 - frac;
    else lvl = ph.k === 'hold' ? 1 : 0;
    BR.orb.setAttribute('r', (rm ? 76 : 46 + 60 * ease(lvl)).toFixed(1));
  }
  BR.raf = requestAnimationFrame(breathTick);
}
function finishBreath() {
  if (!BR) return;
  BR.running = false; cancelAnimationFrame(BR.raf);
  Sound.chime('done'); Voice.say('Nice work. Notice how you feel.');
  if (!BR.logged) { logCalm('breath', 'mind', Math.max(0, BR.elapsed), BR.pattern); BR.logged = true; }
  BR.im.body.innerHTML = `<p class="im-lead">How do you feel now?</p><div class="feel-row">
    <button class="im-btn big" data-act="br-feel" data-v="better">Calmer</button>
    <button class="im-btn big" data-act="br-feel" data-v="same">About the same</button>
    <button class="im-btn big" data-act="br-feel" data-v="worse">Worse, or still overwhelmed</button></div>`;
}
function stopBreath(closing) {
  if (!BR) return;
  BR.running = false; cancelAnimationFrame(BR.raf);
  if (!BR.logged && BR.elapsed > 20) { logCalm('breath', 'mind', BR.elapsed, BR.pattern); BR.logged = true; }
  const logged = BR.logged; BR = null; Voice.stop();
  if (closing && logged) afterCalm();
}
function breathFeel(v) {
  if (!BR) return;
  const body = BR.im.body;
  if (v === 'better') body.innerHTML = `<p class="im-lead">Well done.</p><p class="im-text">You can come back to this anytime with the Calm now button.</p><div class="feel-row"><button class="im-btn solid big" data-act="meditate" data-id="arrive">Go deeper: a 5-minute meditation</button><button class="im-btn big" data-act="br-again" data-extra="1">Keep breathing</button><button class="im-btn big" data-act="im-close">Done</button></div>`;
  else if (v === 'same') body.innerHTML = `<p class="im-lead">That’s okay. Calm often comes in waves.</p><div class="feel-row"><button class="im-btn solid big" data-act="br-again">Four more rounds</button><button class="im-btn big" data-act="br-switch" data-v="gentle">Try a longer exhale</button><button class="im-btn big" data-act="ground">Try 5-4-3-2-1 grounding</button></div>`;
  else body.innerHTML = `<p class="im-lead">You don’t have to handle this alone.</p><p class="im-text">Reaching out to someone now can help. If you are thinking about suicide or are in crisis, the 988 Lifeline is there any time, by call or text.</p><div class="feel-row"><a class="im-btn solid big" href="tel:988">Call 988</a><a class="im-btn big" href="sms:988">Text 988</a><a class="im-btn big" href="tel:911">In danger: call 911</a><button class="im-btn big" data-act="ground">Try 5-4-3-2-1 grounding</button><button class="im-btn big" data-act="br-again" data-extra="1">Keep breathing with me</button></div><p class="im-text">You might also call or text someone you trust and tell them how you’re feeling.</p>`;
}
ACT.breathe = el => openBreath({ pattern: el.dataset.pattern || S.settings.pattern });
ACT['breathe-learn'] = () => openBreath({ pattern: 'box', learn: true });
ACT['br-start'] = () => breathRun();
ACT['br-again'] = el => { if (BR) breathRun(el.dataset.extra === '1'); };
ACT['br-finish'] = () => finishBreath();
ACT['br-feel'] = el => breathFeel(el.dataset.v);
ACT['br-switch'] = el => {
  if (!BR || !PATTERNS[el.dataset.v]) return;
  BR.P = PATTERNS[el.dataset.v]; BR.pattern = el.dataset.v;
  setText($('.im-title', BR.im.el), BR.P.name); breathRun();
};
ACT['br-pause'] = el => {
  if (!BR) return;
  BR.paused = !BR.paused;
  el.innerHTML = BR.paused ? icon('play') + 'Resume' : icon('pause') + 'Pause';
  if (BR.paused) { Voice.stop(); setText('#br-cue', 'Paused. Resume when you’re ready.'); }
};
ACT['br-voice'] = el => { S.settings.voice = !S.settings.voice; save(); el.setAttribute('aria-pressed', String(S.settings.voice)); if (!S.settings.voice) Voice.stop(); };
ACT['br-chime'] = el => { S.settings.chimes = !S.settings.chimes; save(); el.setAttribute('aria-pressed', String(S.settings.chimes)); };
ACT['br-pace'] = el => {
  const opts = [3, 4, 5], i = opts.indexOf(S.settings.pace);
  S.settings.pace = opts[(i + 1) % 3]; save();
  el.textContent = `Pace: ${S.settings.pace} counts`;
  if (BR) { BR.elapsed = Math.min(BR.elapsed, 0); BR.phase = -1; }
};

/* ---- 5-4-3-2-1 grounding ---- */
const GROUND = [
  [5, 'things you can see', 'Look around slowly. Name five things you can see.'],
  [4, 'things you can feel', 'Notice four things you can feel: your feet on the floor, your clothes, the air on your skin.'],
  [3, 'things you can hear', 'Listen for three sounds, near or far.'],
  [2, 'things you can smell', 'Notice two scents, or recall two smells you like.'],
  [1, 'thing you can taste', 'Notice one taste, or take a slow sip of water.']
];
let GR = 0;
function openGrounding() {
  if (BR) stopBreath(false);
  if (!IM) openImmersive({ title: '5-4-3-2-1 grounding' }); else setText($('.im-title', IM.el), '5-4-3-2-1 grounding');
  Voice.preload(GROUND.map(g => g[2]).concat(['You are here, in this moment.']));
  GR = 0; groundStep();
}
function groundStep() {
  if (!IM) return;
  if (GR >= GROUND.length) {
    IM.body.innerHTML = `<p class="im-lead">You’re here, in this moment.</p><p class="im-text">Grounding brings your attention back to your senses. Come back to it anytime.</p><div class="im-controls"><button class="im-btn big" data-act="breathe" data-pattern="gentle">Breathe for a minute</button><button class="im-btn solid big" data-act="im-close">Done</button></div>`;
    logCalm('grounding', 'mind', 60, 'ground'); Voice.say('You are here, in this moment.');
    return;
  }
  const [n, what, cue] = GROUND[GR];
  IM.body.innerHTML = `<div class="ground-dots" aria-hidden="true">${GROUND.map((_, i) => `<i class="${i <= GR ? 'is-on' : ''}"></i>`).join('')}</div>
    <div class="ground-step"><span class="num">${n}</span> ${esc(what)}</div><p class="im-text">${esc(cue)}</p>
    <div class="im-controls"><button class="im-btn solid big" data-act="ground-next">${GR === GROUND.length - 1 ? 'Finish' : 'Next'}</button></div>`;
  IM.foot.innerHTML = breathFoot();
  Voice.say(cue, 0.9);
}
ACT.ground = () => openGrounding();
ACT['ground-next'] = () => { GR++; groundStep(); };

/* ---- Guided meditation player ---- */
let MP = null;
function openMeditation(id) {
  const m = MED[id]; if (!m) return;
  Sound.unlock();
  const im = openImmersive({ title: `${m.title}, ${m.minutes} minutes`, onClose: () => stopMeditation(true) });
  MP = { m, dur: m.minutes * 60, elapsed: 0, last: performance.now(), paused: false, idx: 0, timer: 0, sound: 'none', logged: false, im };
  Voice.preload(m.lines.map(l => l[1]));
  const opts = [['none', 'Silence']].concat(C.sounds.map(s => [s.id, s.name]));
  im.body.innerHTML = `<svg class="med-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="track" cx="60" cy="60" r="54"/><circle class="prog" id="mp-prog" cx="60" cy="60" r="54" stroke-dasharray="339.3" stroke-dashoffset="339.3"/></svg>
   <div class="med-line" id="mp-line" aria-live="polite">${esc(m.lines[0][1])}</div>
   <p class="breath-round num" id="mp-time">${mmss(MP.dur)} remaining</p>
   <div class="im-controls"><button class="im-btn" data-act="mp-pause">${icon('pause')}Pause</button><button class="im-btn" data-act="mp-voice" aria-pressed="${S.settings.voice}">${icon('voice')}Voice</button></div>
   <div class="im-select" role="radiogroup" aria-label="Background sound">${opts.map(([k, n]) => `<button class="im-btn" role="radio" aria-checked="${MP.sound === k}" data-act="mp-sound" data-v="${k}">${esc(n)}</button>`).join('')}</div>`;
  im.foot.innerHTML = 'Your eyes can be open or closed. You can stop at any time.';
  Sound.bell();
  if (MP.sound !== 'none') Sound.startBed(MP.sound, 0.75);
  Voice.say(m.lines[0][1], 0.88);
  MP.timer = setInterval(medTick, 250);
}
function medTick() {
  if (!MP) return;
  const now = performance.now(), dt = Math.min(1, (now - MP.last) / 1000); MP.last = now;
  if (!MP.paused) MP.elapsed += dt;
  const { m, dur } = MP, t = MP.elapsed;
  let idx = 0;
  for (let i = 0; i < m.lines.length; i++) if (t >= m.lines[i][0]) idx = i;
  if (idx !== MP.idx) {
    MP.idx = idx;
    const el = $('#mp-line');
    if (el) { el.classList.add('is-fading'); setTimeout(() => { if (!MP) return; el.textContent = m.lines[idx][1]; el.classList.remove('is-fading'); }, 600); }
    Voice.say(m.lines[idx][1], 0.88);
  }
  const pr = $('#mp-prog'); if (pr) pr.setAttribute('stroke-dashoffset', (339.3 * (1 - clamp(t / dur, 0, 1))).toFixed(1));
  setText('#mp-time', `${mmss(dur - t)} remaining`);
  if (t >= dur) finishMeditation();
}
function finishMeditation() {
  if (!MP) return;
  clearInterval(MP.timer); Sound.bell(); Sound.stopBed(2.5);
  if (!MP.logged) { logCalm('meditation', MP.m.area, MP.elapsed, MP.m.id); MP.logged = true; }
  const m = MP.m;
  MP.im.body.innerHTML = `<p class="im-lead">Session complete.</p><p class="im-text">You gave yourself ${m.minutes} minutes. Notice how you feel.</p><div class="im-controls">${m.id === 'whatmatters' ? '<button class="im-btn solid big" data-act="mp-towhy">Write my why</button>' : ''}<button class="im-btn big" data-act="im-close">Done</button></div>`;
}
function stopMeditation(closing) {
  if (!MP) return;
  clearInterval(MP.timer); Sound.stopBed(0.8); Voice.stop();
  if (!MP.logged && MP.elapsed > 60) { logCalm('meditation', MP.m.area, MP.elapsed, MP.m.id); MP.logged = true; }
  const logged = MP.logged; MP = null;
  if (closing && logged) afterCalm();
}
ACT.meditate = el => openMeditation(el.dataset.id);
ACT['mp-pause'] = el => {
  if (!MP) return;
  MP.paused = !MP.paused;
  el.innerHTML = MP.paused ? icon('play') + 'Resume' : icon('pause') + 'Pause';
  if (MP.paused) { Voice.stop(); Sound.stopBed(0.5); } else if (MP.sound !== 'none') Sound.startBed(MP.sound, 0.75);
};
ACT['mp-voice'] = el => { S.settings.voice = !S.settings.voice; save(); el.setAttribute('aria-pressed', String(S.settings.voice)); if (!S.settings.voice) Voice.stop(); };
ACT['mp-sound'] = el => {
  if (!MP) return;
  MP.sound = el.dataset.v; if (MP.sound !== 'none') { S.settings.sound = MP.sound; save(); }
  selectInGroup(el);
  if (MP.sound === 'none') Sound.stopBed(0.6); else if (!MP.paused) Sound.startBed(MP.sound, 0.75);
};
ACT['mp-towhy'] = () => { closeImmersive(); go('why'); };

/* ---- Nature sounds ---- */
let SP = null;
function openSounds(id) {
  Sound.unlock();
  const s = C.sounds.find(x => x.id === id) || C.sounds[0];
  const im = openImmersive({ title: 'Nature sounds', onClose: () => stopSounds(true) });
  SP = { id: s.id, mins: 10, left: 600, last: performance.now(), timer: 0, elapsed: 0, logged: false, im };
  im.body.innerHTML = `<p class="im-lead" id="sp-name">${esc(s.name)}</p><p class="breath-round num" id="sp-time">10:00 remaining</p>
   <div class="im-select" role="radiogroup" aria-label="Timer">${[5, 10, 20, 30, 0].map(n => `<button class="im-btn" role="radio" aria-checked="${n === 10}" data-act="sp-timer" data-v="${n}">${n ? n + ' min' : 'No timer'}</button>`).join('')}</div>
   <div class="im-select" role="radiogroup" aria-label="Sound">${C.sounds.map(x => `<button class="im-btn" role="radio" aria-checked="${x.id === s.id}" data-act="sp-sound" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
  im.foot.innerHTML = 'Sounds are generated live on your device. Headphones make them richer.';
  Sound.startBed(s.id, 1);
  SP.timer = setInterval(soundTick, 500);
}
function soundTick() {
  if (!SP) return;
  const now = performance.now(), dt = Math.min(1, (now - SP.last) / 1000); SP.last = now;
  if (SP.done) return;
  SP.elapsed += dt;
  if (SP.mins) {
    SP.left -= dt; setText('#sp-time', `${mmss(SP.left)} remaining`);
    if (SP.left <= 0) { SP.done = true; Sound.stopBed(3); setText('#sp-time', 'Timer finished'); if (!SP.logged) { logCalm('sounds', 'rest', SP.elapsed, SP.id); SP.logged = true; } }
  } else setText('#sp-time', `${mmss(SP.elapsed)} elapsed`);
}
function stopSounds(closing) {
  if (!SP) return;
  clearInterval(SP.timer); Sound.stopBed(0.8);
  if (!SP.logged && SP.elapsed > 60) { logCalm('sounds', 'rest', SP.elapsed, SP.id); SP.logged = true; }
  const logged = SP.logged; SP = null;
  if (closing && logged) afterCalm();
}
ACT.sounds = el => openSounds(el.dataset.id);
ACT['sp-timer'] = el => {
  if (!SP) return;
  SP.mins = +el.dataset.v; SP.left = SP.mins * 60; SP.done = false; selectInGroup(el);
  if (!Sound.playing()) Sound.startBed(SP.id, 1);
  soundTick();
};
ACT['sp-sound'] = el => {
  if (!SP) return;
  SP.id = el.dataset.v; selectInGroup(el);
  setText('#sp-name', (C.sounds.find(x => x.id === SP.id) || {}).name || '');
  SP.done = false; Sound.startBed(SP.id, 1);
};

/* ================= LEARN ================= */
function triedMap() {
  const m = {};
  for (const k in S.log) (S.log[k].skills || []).forEach(id => { if (!SKILL[id]) return; if (!m[id]) m[id] = { n: 0, last: k }; m[id].n++; if (k > m[id].last) m[id].last = k; });
  return m;
}
function skillOfDay(d = new Date()) { return C.skills[(dayOfYear(d) * 7 + d.getFullYear()) % C.skills.length]; }
function skillCard(s, t) {
  const a = AREA[s.area];
  return `<a class="skill-card" href="#/learn/${s.id}" style="--pc:${areaColor(a)}"><span class="sc-top"><span class="tag"><span class="dot"></span>${esc(a.short)}</span><span class="sc-min">${s.minutes} min</span></span><b>${esc(s.title)}</b><span class="sc-root">Rooted in ${esc(s.rooted)}</span>${t ? `<span class="sc-tried">${icon('check')}Tried ${t.n === 1 ? 'once' : t.n + ' times'}</span>` : ''}</a>`;
}
function viewLearn() {
  const tried = triedMap(), total = C.skills.length, n = Object.keys(tried).length, sod = skillOfDay(), sa = AREA[sod.area];
  const recent = Object.entries(tried).sort((x, y) => y[1].last.localeCompare(x[1].last)).slice(0, 4).map(([id]) => SKILL[id]);
  const html = `${pageHead('Learn', 'Small skills for every part of your well-being, drawn from the disciplines SCU teaches.')}
   <a class="sod" href="#/learn/${sod.id}" style="--pc:${areaColor(sa)}"><span class="sod-main"><span class="sod-kicker">${icon('sparkle')}Skill of the day</span><span class="sod-title">${esc(sod.title)}</span><span class="sod-meta">${esc(sa.name)}, ${sod.minutes} min${tried[sod.id] ? ', tried before' : ''}</span><span class="sod-step">${esc(sod.steps[0])}</span><span class="btn gold small">Try it</span></span>${areaGlyph(sod.area, 96)}</a>
   <section class="block"><div class="block-head"><h2>Your progress</h2><span class="hint">${n} of ${total} tried</span></div><div class="prog-bar" role="img" aria-label="${n} of ${total} skills tried"><span style="width:${Math.round(n / total * 100)}%"></span></div>
     ${recent.length ? `<div class="chips tried-chips">${recent.map(s => `<a class="chip" href="#/learn/${s.id}" style="--pc:${areaColor(AREA[s.area])}"><span class="dot"></span>${esc(s.title)}</a>`).join('')}</div>` : '<p class="small muted" style="margin-top:10px">Try a skill and it will show up here.</p>'}</section>
   <section class="block"><h2>Browse by area</h2><div class="area-grid">${AREAS.map(ar => { const list = C.skills.filter(s => s.area === ar.id), t = list.filter(s => tried[s.id]).length; return `<a class="area-card" href="#/learn/area/${ar.id}" style="--pc:${areaColor(ar)}">${areaGlyph(ar.id, 44)}<b>${esc(ar.name)}</b><span>${list.length} skills${t ? `, ${t} tried` : ''}</span></a>`; }).join('')}</div>
     <a class="btn ghost" href="#/learn/area/all">See all ${total} skills</a></section>
   <section class="block"><h2>About Whole Health</h2><p class="muted">How SCU defines whole health, and how this app puts the Empower, Equip and Treat model into practice.</p><a class="btn ghost" href="#/about">Read about Whole Health</a></section>`;
  return { title: 'Learn', html };
}
function viewLearnArea({ id }) {
  const all = id === 'all', a = AREA[id];
  if (!all && !a) return viewLearn();
  const list = all ? C.skills : C.skills.filter(s => s.area === id), tried = triedMap();
  const head = all ? pageHead('All skills', `${list.length} small skills across the eight areas of the Circle of Health.`)
    : `<div class="area-hero">${areaGlyph(id, 84)}<div><h1 style="margin:0 0 6px">${esc(a.name)}</h1><p class="muted" style="margin:0">${esc(a.explain || a.desc)}</p></div></div>`;
  return { title: all ? 'All skills' : a.name, html: `${backLink('learn', 'Learn')}${head}<div class="skill-grid">${list.map(s => skillCard(s, tried[s.id])).join('')}</div>` };
}
function viewSkill({ id }) {
  const s = SKILL[id]; if (!s) return viewLearn();
  const a = AREA[s.area], done = (peekLog().skills || []).includes(id), tr = triedMap()[id];
  const html = `${backLink('learn', 'Learn')}
   <div style="--pc:${areaColor(a)}"><p class="tag" style="margin:10px 0 0"><span class="dot"></span>${esc(a.name)}, ${s.minutes} min</p><h1>${esc(s.title)}</h1><p class="muted">Rooted in ${esc(s.rooted)}</p>
   <ol class="skill-steps">${s.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
   <div class="why-box"><h2>Why it helps</h2><p>${esc(s.why)}</p></div>
   ${s.caution ? `<p class="caution"><b>Take care:</b> ${esc(s.caution)}</p>` : ''}
   ${(s.sources || []).length ? `<p class="small muted" style="margin-top:14px">Research: ${s.sources.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>`).join('; ')}</p>` : ''}
   ${tr ? `<p class="small faint">You’ve tried this ${tr.n === 1 ? 'once' : tr.n + ' times'}, most recently ${esc(fmt.short(fromKey(tr.last)))}.</p>` : ''}
   <div class="btn-row" style="margin-top:22px"><button class="btn primary" data-act="skill-done" data-id="${id}" ${done ? 'disabled' : ''}>${done ? 'Done today' : 'I did this today'}</button><button class="btn ghost" data-act="skill-practice" data-id="${id}">Make it a daily practice</button></div>
   <p class="small faint" style="margin-top:24px">General wellness information, not medical advice. Talk with a clinician about symptoms or health conditions.</p>`;
  return { title: s.title, html };
}
ACT['skill-done'] = el => {
  const id = el.dataset.id, L = dayLog();
  if (!L.skills.includes(id)) L.skills.push(id);
  save(); el.disabled = true; el.textContent = 'Done today';
  toast(`${AREA[SKILL[id].area].name} tended`); buzz();
};
ACT['skill-practice'] = el => {
  const s = SKILL[el.dataset.id], pid = 'k-' + s.id;
  if (S.practices.some(p => p.id === pid)) { toast('Already in your daily practices'); return; }
  if (S.practices.length >= 8) { toast('Eight practices is plenty. Remove one first.'); return; }
  S.practices.push({ id: pid, area: s.area, name: s.title, createdAt: new Date().toISOString() });
  save(); toast('Added to your daily practices');
};

/* ================= CARE (Treat) ================= */
function viewCare() {
  const c = CFG.care;
  const html = `${pageHead('Find care', 'Self-care is the center of whole health, and sometimes you need a partner. SCU Health looks at the whole person: your goals, your stressors and your life, not just your symptoms.')}
   <section class="care-card"><h2>${esc(c.name)}</h2><p class="muted">Integrative, whole-person care on SCU’s Whittier campus.</p>
     <ul class="contact-list"><li>${icon('pin')}<span>${esc(c.address)}<br><a href="${esc(c.mapUrl)}" target="_blank" rel="noopener">Get directions</a></span></li>
       <li>${icon('phone')}<a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a></li><li>${icon('clock')}<span>${esc(c.hours)}</span></li></ul>
     <div class="btn-row"><a class="btn primary" href="${esc(c.appointmentUrl)}" target="_blank" rel="noopener">Request an appointment</a><a class="btn ghost" href="#/care/snapshot">Bring my Circle to a visit</a></div></section>
   <section class="block"><h2>Community</h2><a class="grove-teaser" href="#/grove">${icon('leaf')}<span class="row-main"><span class="row-title">Grove <span class="badge light">In development</span></span><span class="row-sub">A small, invite-only space to encourage each other and share what’s helping.</span></span>${icon('chev', 'chev')}</a></section>
   <section class="block"><h2>Services</h2><ul class="rows">${C.services.map(serviceRow).join('')}</ul></section>
   ${crisisBlock()}
   <section class="block"><h2>Learn with SCU</h2><p class="muted">Turn an interest in whole health into a calling.</p><ul class="rows program-list">${C.programs.map(p => `<li><a class="row" href="${esc(p.url)}" target="_blank" rel="noopener"><span class="row-main"><span class="row-title">${esc(p.name)}</span></span>${icon('external', 'chev')}</a></li>`).join('')}</ul></section>`;
  return { title: 'Find care', html };
}
function viewSnapshot() {
  const last = latestAssessment(), days = 14, start = addDays(new Date(), -(days - 1));
  const checkins = []; let doneCount = 0, possible = 0, calmMin = 0;
  for (let i = 0; i < days; i++) {
    const L = peekLog(dkey(addDays(start, i)));
    if (L.checkin) checkins.push(L.checkin);
    possible += S.practices.length; doneCount += S.practices.filter(p => L.done[p.id]).length;
    calmMin += (L.calm || []).reduce((a, c) => a + (c.sec || 0), 0) / 60;
  }
  const avgMood = checkins.length ? round1(checkins.reduce((a, c) => a + c.mood, 0) / checkins.length) : null;
  const html = `<div class="no-print">${backLink('care', 'Find care')}</div>
   <article class="snapshot"><header class="page-head">${scuLogo('tagline', 'snapshot-logo')}<p class="faint small">${esc(CFG.appName)}, prepared ${esc(fmt.medium(new Date()))}</p><h1>${S.profile.name ? esc(S.profile.name) + '’s' : 'My'} whole health snapshot</h1><p class="muted">Share this with your clinician so your visit starts with what matters to you.</p></header>
   <section class="block"><h2>What I want my health for</h2><p class="why-text">${esc(whyLine() || 'Not written yet.')}</p>${C.mapPrompts.map(m => (S.profile.map || {})[m.id] ? `<p><b>${esc(m.label)}</b><br>${esc(S.profile.map[m.id])}</p>` : '').join('')}</section>
   ${S.focus && AREA[S.focus.area] ? `<section class="block"><h2>My focus</h2><p><b>${esc(AREA[S.focus.area].name)}</b>${S.focus.stepName ? `<br>Small step: ${esc(S.focus.stepName)}` : ''}${S.focus.support ? `<br>Why it matters: ${esc(S.focus.support)}` : ''}</p></section>` : ''}
   <section class="block"><h2>My Circle of Health</h2>${last ? `<table class="approach"><thead><tr><th>Area</th><th>Now</th><th>Hoping for</th></tr></thead><tbody>${AREAS.map(a => `<tr><td>${esc(a.name)}</td><td>${last.ratings[a.id].now} of 5</td><td>${last.ratings[a.id].want} of 5</td></tr>`).join('')}</tbody></table><p class="small faint">Rated ${esc(fmt.medium(new Date(last.at)))}</p>` : '<p class="muted">Not rated yet.</p>'}</section>
   <section class="block"><h2>The last two weeks</h2><ul><li>Daily practices completed: ${possible ? Math.round(doneCount / possible * 100) + '%' : 'none set up'}</li><li>Check-ins: ${checkins.length}${avgMood ? `, average mood ${avgMood} of 5` : ''}</li><li>Calm practice: ${Math.round(calmMin)} minutes</li></ul></section>
   <section class="block"><h2>My daily practices</h2>${S.practices.length ? `<ul>${S.practices.map(p => `<li>${esc(p.name)} (${esc((AREA[p.area] || {}).name || '')})</li>`).join('')}</ul>` : '<p class="muted">None yet.</p>'}</section>
   <p class="small faint">Self-reported in ${esc(CFG.appName)}. Not a medical record.</p></article>
   <div class="btn-row no-print"><button class="btn primary" data-act="print">${icon('print')}Print or save as PDF</button></div>`;
  return { title: 'Snapshot', html };
}
ACT.print = () => window.print();

/* ================= JOURNAL ================= */
function viewJournal() {
  const items = S.journal.slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const html = `${pageHead('Reflections', 'A private place for what you notice. Your words stay on this device.')}
   <div class="prompt-row"><label for="jr-text" id="jr-prompt">${esc(currentPrompt())}</label><button class="btn quiet small" data-act="new-prompt" data-target="jr-prompt">${icon('refresh')}New prompt</button></div>
   <textarea id="jr-text" placeholder="Write as much or as little as you like."></textarea><button class="btn primary" data-act="jr-save" style="margin-top:12px">Save reflection</button>
   <section class="block">${items.length ? items.map(j => `<article class="panel journal-entry"><p class="small faint" style="margin:0 0 6px">${esc(fmt.long(new Date(j.at)))}${j.prompt ? `. ${esc(j.prompt)}` : ''}</p><p class="serif" style="font-size:var(--fs-18);margin:0 0 6px">${esc(j.text)}</p>${deeperList(j)}
     <div class="btn-row">${deeperControls(j)}<button class="btn quiet small" data-act="jr-del" data-id="${esc(j.id)}">Delete</button></div></article>`).join('') : '<p class="muted">Your reflections will appear here.</p>'}</section>`;
  return { title: 'Reflections', html };
}
ACT['jr-save'] = () => {
  const t = ($('#jr-text').value || '').trim();
  if (!t) { toast('Write a few words first'); return; }
  S.journal.push({ id: uuid(), day: dkey(), at: new Date().toISOString(), prompt: ($('#jr-prompt') || {}).textContent || currentPrompt(), text: t });
  const L = dayLog(); if (!L.reflection) L.reflection = t;
  save(); toast('Reflection saved'); render();
};
ACT['jr-del'] = el => { S.journal = S.journal.filter(j => j.id !== el.dataset.id); save(); render({ keepScroll: true }); };

/* ================= SETTINGS ================= */
function viewSettings() {
  const st = S.settings;
  const sw = (key, label, sub) => `<div class="switch-row"><span class="sr-text"><b>${esc(label)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span><button class="switch" role="switch" aria-checked="${!!st[key]}" aria-label="${esc(label)}" data-act="toggle-setting" data-key="${key}"></button></div>`;
  const seg = (key, opts, label) => `<div class="switch-row"><span class="sr-text"><b>${esc(label)}</b></span><div class="seg3" role="radiogroup" aria-label="${esc(label)}">${opts.map(([v, n]) => `<button role="radio" aria-checked="${st[key] === v}" data-act="set-setting" data-key="${key}" data-v="${v}">${esc(n)}</button>`).join('')}</div></div>`;
  const html = `${pageHead('Settings')}
   <section class="block"><h2>You</h2><label class="field"><span>What should we call you?</span><input type="text" id="set-name" maxlength="40" value="${esc(S.profile.name)}" placeholder="First name or nickname"></label><button class="btn ghost small" data-act="save-name">Save name</button></section>
   <section class="block"><h2>Display</h2>${seg('theme', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], 'Theme')}${seg('textSize', [['normal', 'Standard'], ['large', 'Large']], 'Text size')}${seg('motion', [['auto', 'Auto'], ['reduce', 'Reduced']], 'Motion')}</section>
   <section class="block"><h2>Guidance</h2>${sw('voice', 'Voice guidance', Voice.available ? 'Spoken cues during breathing and meditation' : 'Not supported in this browser')}${sw('chimes', 'Chimes', 'Soft tones at each breathing phase')}${sw('haptics', 'Vibration', 'Gentle taps on supported phones')}</section>
   <section class="block"><h2>Daily reminder</h2><p class="muted small">Add a recurring reminder to your calendar. It works on every device and needs no notifications.</p><label class="field" style="max-width:220px"><span>Time</span><input type="time" id="rem-time" value="08:00"></label><button class="btn ghost" data-act="reminder">${icon('calendar')}Add to my calendar</button></section>
   <section class="block"><h2>Install the app</h2><p class="muted small" id="install-text">${esc(installText())}</p><button class="btn ghost" data-act="install" id="install-btn" ${INSTALL_EVT ? '' : 'hidden'}>${icon('install')}Install</button></section>
   <section class="block"><h2>Reviewer mode</h2><p class="muted small">Loads a sample profile with eight weeks of history, a guided tour and a fast-forwarded study film, so you can present the app in minutes. Your own data is kept separately and returns when you exit.</p>${MODE === 'demo' ? '<div class="btn-row"><button class="btn primary" data-act="exit-demo">Exit reviewer mode</button><button class="btn quiet" data-act="reset-demo">Reset sample data</button></div>' : `<button class="btn primary" data-act="enter-demo">${icon('sparkle')}Start reviewer mode</button>`}</section>
   <section class="block"><h2>Your data</h2><p class="muted small">${Store.persistent() ? 'Everything is stored only on this device. Nothing is sent anywhere unless you join the study after it is approved and switched on.' : 'This browser is blocking storage, so entries will disappear when you close the page.'}</p>
     <div class="btn-row"><button class="btn ghost" data-act="export">${icon('download')}Export a backup</button><label class="btn ghost" style="position:relative;overflow:hidden">${icon('upload')}Import a backup<input type="file" accept="application/json,.json" id="import-file" style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Import a backup file"></label><button class="btn ghost" data-act="erase">${icon('trash')}Erase everything</button></div>
     ${S.study.pid || S.study.sessions.length ? '<button class="btn quiet" data-act="study-withdraw" style="margin-top:10px">Withdraw from the study and delete my study answers</button>' : ''}</section>
   <section class="block"><h2>About</h2><ul class="rows"><li><a class="row" href="#/about"><span class="row-main"><span class="row-title">About Whole Health</span></span>${icon('chev', 'chev')}</a></li><li><a class="row" href="#/privacy"><span class="row-main"><span class="row-title">Privacy</span></span>${icon('chev', 'chev')}</a></li><li><a class="row" href="#/journal"><span class="row-main"><span class="row-title">Reflections</span></span>${icon('chev', 'chev')}</a></li></ul>
     <p class="small faint" style="margin-top:16px">${esc(CFG.appName)} ${APP_VERSION}. Provided by ${esc(CFG.org)}. General wellness information, not medical advice.</p></section>`;
  return { title: 'Settings', html, mount(root) { const f = $('#import-file', root); if (f) f.addEventListener('change', importBackup); } };
}
ACT['toggle-setting'] = el => { const k = el.dataset.key; S.settings[k] = !S.settings[k]; save(); el.setAttribute('aria-checked', String(S.settings[k])); };
ACT['set-setting'] = el => {
  const k = el.dataset.key; S.settings[k] = el.dataset.v; save(); selectInGroup(el); applyDisplay();
  if (k === 'theme') { renderShell(); render({ keepScroll: true }); }
};
ACT['save-name'] = () => { S.profile.name = ($('#set-name').value || '').trim(); save(); toast('Saved'); };
ACT.reminder = () => {
  const [h, m] = ($('#rem-time').value || '08:00').split(':').map(Number), now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h || 8, m || 0);
  if (start < now) start.setDate(start.getDate() + 1);
  icsDownload({ name: 'scu-whole-health-daily.ics', title: 'Pause, notice, choose', start, rrule: 'FREQ=DAILY', desc: 'Your two-minute whole health check-in.', url: appUrl('#/today') });
  toast('Reminder downloaded. Open it to add it to your calendar.');
};
ACT.export = () => {
  download(`scu-whole-health-backup-${dkey()}.json`, JSON.stringify({ app: 'scu-whole-health', version: APP_VERSION, exportedAt: new Date().toISOString(), mode: MODE, state: S }, null, 2));
  toast('Backup downloaded');
};
function importBackup(e) {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result), st = j.state || j;
      if (!st || typeof st !== 'object' || !st.log || !st.settings) throw new Error('bad file');
      S = migrate(st); saveNow(); applyDisplay(); renderShell(); toast('Backup restored'); render();
    } catch (err) { toast('That file isn’t an SCU Whole Health backup'); }
  };
  r.readAsText(f);
}
ACT.erase = () => openSheet(`<h2>Erase everything?</h2><p class="muted">This deletes your practices, check-ins, ratings, reflections and study answers from this device. Export a backup first if you might want them later.</p><div class="btn-row"><button class="btn primary" data-act="erase-confirm">Erase everything</button><button class="btn ghost" data-act="sheet-close">Cancel</button></div>`, { label: 'Erase data' });
ACT['erase-confirm'] = () => {
  closeSheet();
  if (MODE === 'demo') { S = buildDemoState(); saveNow(); toast('Sample data reset'); go('today'); return; }
  Store.remove(KEYS.real); S = freshState(); saveNow(); bloomedToday = false; resetOB(); toast('Erased'); go('onboarding');
};
ACT['enter-demo'] = () => enterDemo('today');
ACT['exit-demo'] = () => exitDemo();
ACT['reset-demo'] = () => { S = buildDemoState(); saveNow(); bloomedToday = false; Store.remove(KEYS.seen); render(); toast('Sample data reset'); };

/* ================= ABOUT & PRIVACY ================= */
function viewAbout() {
  const html = `${scuLogo('tagline', 'page-logo')}${pageHead('What is Whole Health?', 'Reimagining what healthcare can be.')}
   <div class="measure"><p>Whole health is about comprehensive well-being, not merely the absence of illness. It asks clinicians to consider the physical along with the mental, spiritual, socioeconomic, relational, environmental and systems-level factors that shape a person’s health.</p>
   <p>It starts with what matters most to you and what you want your health <em>for</em>, then engages you in building and pursuing a plan to get there, body, mind and spirit, so you can lead your fullest, most meaningful life.</p>
   <p>The need is urgent. The United States spends more on healthcare than any other developed country, with significantly worse outcomes. Leaders from the U.S. Surgeon General to the National Institutes of Health and the National Academies are calling for a more effective, affordable and humane approach.</p></div>
   <section class="block"><h2>A different approach</h2><table class="approach"><thead><tr><th>Current approach</th><th>Whole health approach</th></tr></thead><tbody>${C.approach.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></section>
   <section class="block"><h2>How this app puts the model to work</h2><div class="model">
     <div class="model-item"><span class="m-word">Empower</span><div><b>Explore what matters most</b><p>My why, the Circle of Health self-ratings and the daily Pause, notice, choose check-in.</p></div></div>
     <div class="model-item"><span class="m-word">Equip</span><div><b>Build skills</b><p>Daily practices, two-minute skills, box breathing, guided meditation and nature sounds.</p></div></div>
     <div class="model-item"><span class="m-word">Treat</span><div><b>Connect to clinical care</b><p>SCU Health services and a printable snapshot that starts the conversation with a clinician.</p></div></div>
   </div><p class="muted">Around all three: connection, community, belonging, healing relationships and healing environments.</p></section>
   <section class="block"><h2>The Circle of Health</h2><p class="muted">Eight areas of self-care surround meaning and purpose at the center: ${AREAS.map(a => esc(a.name)).join(', ')}. Self-care sits within professional care and community.</p><a class="btn ghost" href="#/circle">Open my Circle</a></section>
   <section class="block"><h2>Whole health at SCU</h2><p class="muted">SCU’s Institute for the Advancement of Whole Health and its Division of Whole Health Research advance this work across education, research and care.</p>
     <div class="btn-row"><a class="btn ghost" href="https://www.scuhs.edu/institute/" target="_blank" rel="noopener">The Institute ${icon('external')}</a><a class="btn ghost" href="https://www.scuhs.edu/" target="_blank" rel="noopener">scuhs.edu ${icon('external')}</a></div>
     <p class="small faint" style="margin-top:16px">Further reading: National Academies of Sciences, Engineering, and Medicine (2023), Achieving Whole Health: A New Approach for Veterans and the Nation.</p></section>`;
  return { title: 'About Whole Health', html };
}
function viewPrivacy() {
  const html = `${backLink('settings', 'Settings')}${pageHead('Privacy', 'Plain language, no surprises.')}<div class="measure">
   <h2>Your entries stay on this device</h2><p>Check-ins, practices, ratings, reflections and study answers are saved in this browser’s storage. There are no accounts and no advertising or analytics trackers. Fonts are hosted with the app, so opening it makes no third-party requests.</p>
   <h2>Research data</h2><p>The vicarious massage study is a research preview. Sending anonymous answers to SCU is switched off and stays off until the study is approved by SCU’s Institutional Review Board and you agree to a consent form. If it is switched on, answers are linked only to a random code created on your device, never your name or email.</p>
   <h2>Videos</h2><p>If the study film is hosted on YouTube or Vimeo, playing it is subject to that service’s privacy policy. YouTube films load in privacy-enhanced mode.</p>
   <h2>Your control</h2><p>You can export a backup or erase everything at any time in Settings.</p>
   <h2>Not medical care</h2><p>This app offers general wellness information and is not a substitute for professional care. If you are in crisis, call or text 988. If you are in danger, call 911.</p></div>`;
  return { title: 'Privacy', html };
}

/* Onboarding now lives in reflect.js. */
