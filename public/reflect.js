'use strict';
/* SCU Whole Health — the Whole Health Reflection.
   Follows SCU's Whole Health Reflection Tool: settle in, meaning and purpose (peeling back a layer),
   where I am now and want to be, choose an area, how it supports what matters, one small step, share.
   Also: Choose my focus, Roots, the monthly revisit and the Grove preview. */

const ROOTS_Q = C.roots.questions;

/* ---------- Shared state helpers ---------- */
function rootsState() {
  if (!S.roots || typeof S.roots !== 'object') S.roots = { layers: [], history: [], nextAt: null, snoozeUntil: null, done: false };
  return S.roots;
}
function recordWhyVersion(text) {
  const r = rootsState(), t = String(text || '').trim();
  if (!t) return;
  const last = r.history[r.history.length - 1];
  if (last && last.text === t) return;
  r.history.push({ at: new Date().toISOString(), text: t });
}
function focusArea() { return S.focus && AREA[S.focus.area] ? AREA[S.focus.area] : null; }
function listPhrase(arr) { const a = arr.map(s => s.toLowerCase()); return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; }
function snoozed(k) { return !!(S.snooze && S.snooze[k] && dkey() < S.snooze[k]); }
function addPracticeFor(area, libId, name) {
  const now = new Date().toISOString();
  if (libId && LIB[libId]) {
    if (!S.practices.some(p => p.id === libId)) {
      if (S.practices.length >= 8) { toast('You have eight practices. Remove one to add this step.'); return null; }
      S.practices.push({ id: libId, area, name: LIB[libId].name, createdAt: now });
    }
    return libId;
  }
  const n = String(name || '').trim(); if (!n) return null;
  const ex = S.practices.find(p => p.name.toLowerCase() === n.toLowerCase());
  if (ex) return ex.id;
  if (S.practices.length >= 8) { toast('You have eight practices. Remove one to add this step.'); return null; }
  const id = 'c-' + uuid().slice(0, 8);
  S.practices.push({ id, area, name: n, createdAt: now, custom: true });
  return id;
}
function setFocus(area, support, stepId, custom) {
  const name = custom ? custom.trim() : (stepId && LIB[stepId] ? LIB[stepId].name : '');
  const pid = name ? addPracticeFor(area, custom ? null : stepId, name) : null;
  S.focus = { area, support: String(support || '').trim(), stepId: pid, stepName: name, at: new Date().toISOString() };
  S.focusHistory = (S.focusHistory || []).concat([Object.assign({}, S.focus)]);
}
function shareMessage(areaId, stepName, support) {
  const a = AREA[areaId]; if (!a) return '';
  const step = stepName ? ` My first small step: ${stepName.charAt(0).toLowerCase() + stepName.slice(1)}.` : '';
  const why = support ? ` Why it matters to me: ${String(support).trim().replace(/[.!?]?$/, m => m || '.')}` : '';
  return `I’m focusing on ${a.name}.${step}${why} Will you check in with me next week?`;
}
function shareBoxHTML(msg, inOnboarding) {
  return `<div class="share-box"><label class="field"><span>Your message. Edit it however you like.</span><textarea id="share-text">${esc(msg)}</textarea></label>
    <div class="btn-row"><button class="btn primary" data-act="share-now">${icon('share')}Share</button><button class="soon-chip" data-act="${inOnboarding ? 'grove-soon' : 'go'}" data-to="grove">${icon('leaf')}Share to Grove <span>Coming soon</span></button></div>
    <p class="small faint" style="margin-top:10px">The app never sends anything itself. Sharing opens your phone’s own options, like text or email.</p></div>`;
}
ACT['share-now'] = async () => {
  const ta = $('#share-text'), t = ta ? ta.value.trim() : '';
  if (!t) return;
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(t); toast('Message copied. Paste it into a text or email.'); }
  catch (e) { ta.focus(); ta.select(); toast('Select and copy your message to share it.'); }
};
ACT['grove-soon'] = () => toast('Grove is in development. You can preview it from the Care tab.');

/* ---------- Focus pieces (shared by onboarding and Choose my focus) ---------- */
function focusListHTML(sel, now, want, act) {
  const gaps = AREAS.filter(a => now[a.id] && want[a.id]).map(a => want[a.id] - now[a.id]);
  const top = gaps.length ? Math.max(...gaps) : 0;
  return `<div class="focus-list" role="radiogroup" aria-label="Choose my focus">${AREAS.map(a => {
    const n = now[a.id], w = want[a.id], big = top >= 1 && n && w && w - n === top;
    return `<button class="focus-opt" role="radio" aria-checked="${sel === a.id}" data-act="${act}" data-v="${a.id}" style="--pc:${areaColor(a)}">${areaGlyph(a.id, 34)}<span class="fo-main"><b>${esc(a.name)}</b>${n ? `<span class="fo-hint">Now ${n}${w && w !== n ? `, want ${w}` : ''}</span>` : ''}</span>${big ? '<span class="badge light">Biggest gap</span>' : ''}</button>`;
  }).join('')}</div>`;
}
function stepPickerHTML(areaId, selId, custom, act) {
  if (!areaId) return '';
  const items = C.practices.filter(p => p.area === areaId), a = AREA[areaId];
  return `<div class="chips" role="radiogroup" aria-label="Small step suggestions">${items.map(p => `<button class="chip" role="radio" aria-checked="${selId === p.id && !custom}" data-act="${act}" data-v="${p.id}" style="--pc:${areaColor(a)}"><span class="dot"></span>${esc(p.name)}</button>`).join('')}</div>
    <label class="field"><span>Or write your own</span><input type="text" id="step-custom" maxlength="60" value="${esc(custom || '')}" placeholder="For example: a 5-minute stretch after lunch"></label>`;
}
function bindStepCustom(root) {
  const inp = $('#step-custom', root || document);
  if (inp) inp.addEventListener('input', () => { if (inp.value.trim()) $$('[data-act="ob-stepchip"], [data-act="fo-stepchip"]').forEach(b => b.setAttribute('aria-checked', 'false')); });
}
function gapHints() {
  const last = latestAssessment(); if (!last || last.wantSet === false) return [];
  return AREAS.map(a => ({ a, now: last.ratings[a.id].now, want: last.ratings[a.id].want })).filter(g => g.want > g.now).sort((x, y) => (y.want - y.now) - (x.want - x.now));
}
function focusBlock() {
  const fa = focusArea();
  if (!fa) {
    const hint = gapHints()[0];
    return `<h2>My focus</h2><p class="muted">Choose one area to start with.${hint ? ` A hint: your biggest gap is ${esc(hint.a.name)}.` : ''}</p><a class="btn ghost" href="#/focus">Choose my focus</a>`;
  }
  return `<div class="block-head"><h2>My focus</h2><a class="quiet-link" href="#/focus">Change</a></div>
    <div class="focus-panel" style="--pc:${areaColor(fa)}"><b>${esc(fa.name)}</b>${S.focus.stepName ? `<span>Small step: ${esc(S.focus.stepName)}</span>` : ''}${S.focus.support ? `<span class="muted">Why it matters: ${esc(S.focus.support)}</span>` : ''}</div>`;
}

/* ---------- Today pieces: why and focus card, gentle invites, Roots ---------- */
function whyFocusCard() {
  const why = whyLine(), fa = focusArea();
  return `<div class="why-card">
    <a class="why-part" href="#/why"><span class="why-label">My why</span><span class="why-text ${why ? '' : 'is-empty'}">${why ? esc(why) : 'What do you want your health for? Add it here.'}</span></a>
    <a class="focus-part" href="#/focus" style="--pc:${fa ? areaColor(fa) : 'var(--gold)'}"><span class="why-label">My focus</span>${fa
      ? `<span class="focus-text"><span class="dot"></span><b>${esc(fa.name)}</b>${S.focus.stepName ? `<span class="focus-step">Small step: ${esc(S.focus.stepName)}</span>` : ''}</span>`
      : '<span class="focus-text is-empty">Choose one area to start with</span>'}</a>
  </div>`;
}
function invite(k, title, text, href, cta) {
  return `<div class="invite-card"><div><p class="ic-title">${esc(title)}</p><p class="ic-text">${esc(text)}</p></div><div class="btn-row"><a class="btn primary small" href="${href}">${esc(cta)}</a><button class="btn quiet" data-act="invite-later" data-k="${k}">Later</button></div></div>`;
}
function inviteCard() {
  const fu = followupCard(); if (fu) return fu;
  const la = latestAssessment(), lastAt = S.lastReflection || (la && la.at);
  if (lastAt && daysBetween(new Date(lastAt), new Date()) >= 30 && !snoozed('revisit')) return invite('revisit', 'It’s been about a month', 'Revisit your Circle? About 3 minutes, and a good way to notice what has changed.', '#/reflect', 'Revisit');
  if (la && la.wantSet === false && daysBetween(new Date(la.at), new Date()) >= 1 && !snoozed('want')) return invite('want', 'Where would you like to be?', 'Add a second rating to each area. It takes about a minute and helps you see where to focus.', '#/circle/assess', 'Add it');
  return '';
}
ACT['invite-later'] = el => {
  S.snooze = S.snooze || {}; S.snooze[el.dataset.k] = dkey(addDays(new Date(), 3)); save();
  const c = el.closest('.invite-card'); if (c) c.remove();
};
function rootsDue() {
  const r = rootsState();
  if (r.done || !S.onboarded || !whyLine()) return false;
  if (r.snoozeUntil && dkey() < r.snoozeUntil) return false;
  return !r.nextAt || dkey() >= r.nextAt;
}
function rootsCardHTML() {
  const r = rootsState(), n = r.layers.length, prev = n ? r.layers[n - 1].a : whyLine();
  if (!prev) return '';
  if (n >= ROOTS_Q.length) {
    return `<div class="roots-card" id="roots-card"><p class="roots-kicker">${icon('leaf')}Roots</p><label class="roots-lead" for="roots-text">${esc(C.roots.sentence)}</label><textarea id="roots-text">${esc(whyLine())}</textarea><div class="btn-row"><button class="btn primary small" data-act="roots-sentence">Save my why</button><button class="btn quiet" data-act="roots-later">Not now</button></div></div>`;
  }
  return `<div class="roots-card" id="roots-card"><p class="roots-kicker">${icon('leaf')}Roots, layer ${n + 2}</p><p class="roots-quote">“${esc(prev)}”</p><label class="roots-lead" for="roots-text">${esc(ROOTS_Q[n])}</label><textarea id="roots-text" placeholder="A few words is plenty."></textarea><div class="btn-row"><button class="btn primary small" data-act="roots-save">Save</button><button class="btn quiet" data-act="roots-later">Not now</button></div></div>`;
}
function gentleCalmHTML() {
  return `<div class="roots-card is-calm"><p class="roots-lead">Today sounds hard. Be gentle with yourself.</p><p class="muted small" style="margin:4px 0 12px">A minute of slow breathing can help. The Calm tab has more whenever you’re ready.</p><div class="btn-row"><button class="btn primary small" data-act="breathe" data-pattern="gentle">Breathe for a minute</button><a class="btn quiet" href="#/calm">Open Calm</a></div></div>`;
}
function afterRoots(msg) {
  save(); toast(msg);
  if (currentPath() === 'why') { render({ keepScroll: true }); return; }
  const c = $('#roots-card'); if (c) c.outerHTML = `<p class="small muted" style="margin-top:12px">${esc(msg)}</p>`;
}
ACT['roots-save'] = () => {
  const t = ($('#roots-text').value || '').trim();
  if (!t) { toast('Write a few words first, or tap Not now'); return; }
  const r = rootsState();
  r.layers.push({ at: new Date().toISOString(), q: ROOTS_Q[r.layers.length], a: t });
  r.nextAt = dkey(addDays(new Date(), 5)); r.snoozeUntil = null;
  afterRoots('Saved. Your roots go a little deeper.');
};
ACT['roots-sentence'] = () => {
  const t = ($('#roots-text').value || '').trim();
  if (!t) { toast('Write a sentence first, or tap Not now'); return; }
  S.profile.whyText = t; recordWhyVersion(t);
  const r = rootsState(); r.done = true; r.nextAt = null;
  afterRoots('Your why is updated.');
};
ACT['roots-later'] = () => {
  const r = rootsState(); r.snoozeUntil = dkey(addDays(new Date(), 3)); save();
  if (currentPath() === 'why') { toast('Saved for later'); return; }
  const c = $('#roots-card'); if (c) c.remove();
};

/* ---------- Settle in (in-page breath orb) ---------- */
let SETTLE = null;
function settleHTML(first) {
  return `<div class="settle"><div class="settle-orb" id="settle-orb"></div><p class="settle-line" id="settle-line" aria-live="polite">${esc(first)}</p><div class="settle-bar" aria-hidden="true"><span id="settle-prog"></span></div></div>`;
}
function startSettle(sec, lines, onDone) {
  stopSettle();
  const t0 = performance.now(); let li = 0, cyc = -1;
  SETTLE = setInterval(() => {
    const orb = $('#settle-orb'); if (!orb) { stopSettle(); return; }
    const t = (performance.now() - t0) / 1000, c = t % 10, lvl = c < 4 ? ease(c / 4) : 1 - ease((c - 4) / 6);
    const k = Math.floor(t / 10);
    if (k !== cyc && c < 4 && t < sec) { cyc = k; buzzPattern([18, 982, 18, 982, 18, 982, 18]); } // a soft tick each second of the in-breath
    if (!prefersReducedMotion()) orb.style.transform = `scale(${(0.55 + 0.45 * lvl).toFixed(3)})`;
    const idx = Math.min(lines.length - 1, Math.floor(t / (sec / lines.length)));
    if (idx !== li) { li = idx; setText('#settle-line', lines[idx]); }
    const p = $('#settle-prog'); if (p) p.style.width = Math.min(100, t / sec * 100).toFixed(1) + '%';
    if (t >= sec) { stopSettle(); if (onDone) onDone(); }
  }, 80);
}
function stopSettle() { if (SETTLE) { clearInterval(SETTLE); SETTLE = null; try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) { /* ignore */ } } }

/* ================= ONBOARDING: guided (about 5 min) or quick (about 2 min) ================= */
const OB = {};
function resetOB() { Object.assign(OB, { step: 0, path: null, name: '', chips: [], text: '', peel: '', now: {}, want: {}, focus: null, support: '', stepId: null, custom: '' }); }
resetOB();
const OB_STEPS = { guided: ['welcome', 'settle', 'why', 'peel', 'areas', 'focus', 'step', 'share'], quick: ['welcome', 'breath', 'why', 'areas', 'focusstep'] };
function obSteps() { return OB_STEPS[OB.path] || OB_STEPS.guided; }
function obCur() { return OB.step === 0 ? 'welcome' : obSteps()[OB.step]; }
function obWhy() { return OB.text || (OB.chips.length ? 'For ' + listPhrase(OB.chips) : ''); }
function obCapture() {
  const v = id => { const el = document.getElementById(id); return el ? el.value : null; };
  const n = v('ob-name'); if (n != null) OB.name = n.trim();
  const t = v('ob-text'); if (t != null) OB.text = t.trim();
  const p = v('ob-peel'); if (p != null) OB.peel = p.trim();
  const s = v('ob-support'); if (s != null) OB.support = s.trim();
  const c = v('step-custom'); if (c != null) { OB.custom = c.trim(); if (OB.custom) OB.stepId = null; }
}
function viewOnboarding() {
  const cur = obCur(), steps = obSteps(), guided = OB.path === 'guided';
  const total = steps.length - 1;
  const prog = `<div class="ob-steps" aria-hidden="true">${OB.step ? Array.from({ length: total }, (_, i) => `<span class="${i + 1 < OB.step ? 'is-done' : i + 1 === OB.step ? 'is-now' : ''}"></span>`).join('') : ''}</div>`;
  const kicker = t => `<p class="flow-kicker">${esc(t)}</p>`;
  const back = '<button class="btn quiet" data-act="ob-back">Back</button>';
  let body = '', actions = '', sticky = false, mount = null;
  if (cur === 'welcome') {
    body = `${scuLogo('stacked', 'ob-logo')}
      <div class="ob-ros">${rosetteSVG({ values: { mind: .8, body: .7, surroundings: .55, relationships: .9, food: .6, rest: .75, skills: .5, spirit: .85 }, id: 'ob-ros', interactive: false, title: 'The Circle of Health' })}</div>
      <h1 class="display">Whole health starts with what matters to you.</h1>
      <p class="lede">A few minutes a day to notice and care for every part of your well-being: body, mind and spirit.</p>
      <label class="field"><span>What should we call you? (optional)</span><input type="text" id="ob-name" maxlength="40" value="${esc(OB.name)}" placeholder="First name or nickname"></label>
      <p class="path-q">How would you like to begin?</p>
      <div class="path-pick"><button class="path-card is-primary" data-act="ob-path" data-v="guided"><b>Guided reflection</b><span>About 5 minutes. Settle in, reflect on what matters and choose where to start.</span></button>
      <button class="path-card" data-act="ob-path" data-v="quick"><b>Quick start</b><span>About 2 minutes. The essentials now, the rest later.</span></button></div>`;
    actions = '<button class="btn quiet" data-act="enter-demo">Explore with sample data</button>';
    mount = root => bloom($('#ob-ros', root));
  } else if (cur === 'settle' || cur === 'breath') {
    const lines = cur === 'settle' ? C.settle.guided : C.settle.quick, sec = cur === 'settle' ? 30 : 10;
    body = `${kicker(cur === 'settle' ? 'Settle in' : 'One breath')}<h1>${cur === 'settle' ? 'First, a moment for you' : 'One slow breath'}</h1>${settleHTML(lines[0])}`;
    actions = `${back}<span class="btn-row"><button class="btn quiet" data-act="ob-skip" id="settle-skip">Skip</button><button class="btn primary" data-act="ob-next" id="settle-next" disabled>Continue</button></span>`;
    mount = () => startSettle(sec, lines, () => { const n = $('#settle-next'); if (n) { n.disabled = false; n.focus({ preventScroll: true }); } const k = $('#settle-skip'); if (k) k.hidden = true; });
  } else if (cur === 'why') {
    body = `${kicker('Meaning and purpose')}<h1>What do you want your health for?</h1><p class="lede">What matters most to you? What do you live for? Choose any that fit, or write your own.</p>
      <div class="chips">${C.whyChips.map(c => `<button class="chip" aria-pressed="${OB.chips.includes(c)}" data-act="ob-chip" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <label class="field"><span>In your own words</span><textarea id="ob-text" placeholder="For example: I want the energy to keep up with my kids and feel calm at work.">${esc(OB.text)}</textarea></label>`;
    actions = `${back}<button class="btn primary" data-act="ob-next">Continue</button>`;
  } else if (cur === 'peel') {
    body = `${kicker('Peel back a layer')}<h1>What about that matters to you?</h1><p class="roots-quote">“${esc(obWhy())}”</p>
      <p class="lede">The deeper you go, the more meaningful this becomes. A few words is plenty.</p>
      <textarea id="ob-peel" placeholder="For example: being present while my kids are young">${esc(OB.peel)}</textarea>`;
    actions = `${back}<span class="btn-row"><button class="btn quiet" data-act="ob-skip">Skip</button><button class="btn primary" data-act="ob-next">Continue</button></span>`;
  } else if (cur === 'areas') {
    body = `${kicker(guided ? 'Where you are and where you want to be' : 'Where you are now')}<h1>${guided ? 'How are things, and where would you like them to be?' : 'How are things right now?'}</h1>
      <p class="lede">Rate each area from 1, struggling, to 5, thriving. Go with your first thought.</p><p class="nojudge">${esc(C.noJudgment)}</p>
      ${AREAS.map(a => rateArea(a, guided ? [{ kind: 'now', value: OB.now[a.id] || null, act: 'ob-rate' }, { kind: 'want', value: OB.want[a.id] || null, act: 'ob-rate' }] : [{ kind: 'now', value: OB.now[a.id] || null, act: 'ob-rate' }])).join('')}`;
    actions = `${back}<span class="btn-row"><span class="ob-count" id="ob-count" aria-live="polite">${Object.keys(OB.now).length} of 8 rated</span><button class="btn quiet" data-act="ob-skip">Skip</button><button class="btn primary" data-act="ob-next">Continue</button></span>`;
    sticky = true;
  } else if (cur === 'focus') {
    body = `${kicker('Choose my focus')}<h1>Where would you like to start?</h1><p class="lede">A big gap can be a helpful hint, but start wherever you feel drawn. There’s no wrong choice.</p>${focusListHTML(OB.focus, OB.now, OB.want, 'ob-focus')}`;
    actions = `${back}<button class="btn primary" data-act="ob-next">Continue</button>`;
  } else if (cur === 'step') {
    const a = AREA[OB.focus];
    body = `${kicker('My focus: ' + (a ? a.name : ''))}<h1>One small step</h1><p class="lede">A small step beats a big one. Choose something you’re likely to do with the time and energy you have now.</p>
      <label class="field"><span>How could this support what matters most to you?</span><textarea id="ob-support" style="min-height:76px" placeholder="Optional">${esc(OB.support)}</textarea></label>
      <h2 class="step-h">One small step you can take today</h2>${stepPickerHTML(OB.focus, OB.stepId, OB.custom, 'ob-stepchip')}`;
    actions = `${back}<button class="btn primary" data-act="ob-next">Continue</button>`;
  } else if (cur === 'focusstep') {
    body = `${kicker('Choose a focus')}<h1>Where would you like to start?</h1><p class="lede">Pick the area you feel most drawn to, then one small step.</p>${focusListHTML(OB.focus, OB.now, {}, 'ob-focus')}
      <div id="qs-step">${OB.focus ? `<h2 class="step-h">One small step you can take today</h2>${stepPickerHTML(OB.focus, OB.stepId, OB.custom, 'ob-stepchip')}` : ''}</div>`;
    actions = `${back}<button class="btn primary" data-act="ob-next">Start my day</button>`;
  } else if (cur === 'share') {
    const stepName = OB.custom || (LIB[OB.stepId] || {}).name || '';
    body = `${kicker('Share it')}<h1>Share with someone you trust</h1><p class="lede">Saying it out loud helps make it real, and the people you tell often want to join in.</p>${shareBoxHTML(shareMessage(OB.focus, stepName, OB.support), true)}`;
    actions = `${back}<span class="btn-row"><button class="btn quiet" data-act="ob-next">Skip</button><button class="btn primary" data-act="ob-next">Start my day</button></span>`;
  }
  return {
    title: 'Welcome',
    html: `<div class="ob">${prog}${body}<div class="ob-actions${sticky ? ' is-sticky' : ''}">${actions}</div></div>`,
    mount(root) { if (mount) mount(root); bindStepCustom(root); }
  };
}
ACT['ob-path'] = el => { obCapture(); OB.path = el.dataset.v; OB.step = 1; render(); };
ACT['ob-next'] = () => {
  obCapture(); stopSettle();
  const cur = obCur();
  if (cur === 'why' && OB.path === 'guided' && !obWhy()) { OB.step += 2; render(); return; }
  if (cur === 'areas') {
    const n = Object.keys(OB.now).length;
    if (n > 0 && n < 8) {
      const first = AREAS.find(a => !OB.now[a.id]);
      toast(`Rate ${first.name} too, or tap Skip`);
      const el = document.querySelector(`[data-rate-area="${first.id}"]`);
      if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      return;
    }
  }
  if ((cur === 'focus' || cur === 'step' || cur === 'focusstep') && !OB.focus) { toast('Choose an area to start with'); return; }
  if ((cur === 'step' || cur === 'focusstep') && !OB.stepId && !OB.custom) { toast('Pick one small step, or write your own'); return; }
  if (OB.step >= obSteps().length - 1) { finishOnboarding(); return; }
  OB.step++; render();
};
ACT['ob-back'] = () => {
  obCapture(); stopSettle();
  OB.step = Math.max(0, OB.step - 1);
  if (obCur() === 'peel' && !obWhy()) OB.step--;
  render();
};
ACT['ob-skip'] = () => {
  stopSettle();
  const cur = obCur();
  if (cur === 'peel') OB.peel = '';
  if (cur === 'areas') { OB.now = {}; OB.want = {}; }
  OB.step++; render();
};
ACT['ob-chip'] = el => { const v = el.dataset.v, i = OB.chips.indexOf(v); if (i >= 0) OB.chips.splice(i, 1); else OB.chips.push(v); el.setAttribute('aria-pressed', String(i < 0)); };
ACT['ob-rate'] = el => {
  const k = el.dataset.kind === 'want' ? 'want' : 'now';
  OB[k][el.dataset.area] = +el.dataset.v; selectInGroup(el); growTo(el);
  setText('#ob-count', `${Object.keys(OB.now).length} of 8 rated`);
};
ACT['ob-focus'] = el => {
  obCapture();
  OB.focus = el.dataset.v;
  if (OB.stepId && LIB[OB.stepId] && LIB[OB.stepId].area !== OB.focus) OB.stepId = null;
  selectInGroup(el);
  const qs = $('#qs-step');
  if (qs) { qs.innerHTML = `<h2 class="step-h">One small step you can take today</h2>${stepPickerHTML(OB.focus, OB.stepId, OB.custom, 'ob-stepchip')}`; bindStepCustom(qs); }
};
ACT['ob-stepchip'] = el => { OB.stepId = el.dataset.v; OB.custom = ''; const c = $('#step-custom'); if (c) c.value = ''; selectInGroup(el); };
function finishOnboarding() {
  stopSettle();
  const now = new Date().toISOString(), guided = OB.path === 'guided';
  S.onboarded = true; S.createdAt = now; S.onboardPath = OB.path || 'quick';
  S.profile.name = OB.name; S.profile.whyChips = OB.chips.slice(); S.profile.whyText = OB.text;
  recordWhyVersion(whyLine());
  const r = rootsState();
  if (OB.peel) r.layers.push({ at: now, q: ROOTS_Q[0], a: OB.peel });
  r.nextAt = dkey(addDays(new Date(), 3));
  if (AREAS.every(a => OB.now[a.id])) {
    S.assessments.push({ at: now, wantSet: guided, ratings: Object.fromEntries(AREAS.map(a => [a.id, { now: OB.now[a.id], want: guided ? (OB.want[a.id] || OB.now[a.id]) : OB.now[a.id] }])) });
  }
  if (OB.focus) setFocus(OB.focus, OB.support, OB.stepId, OB.custom);
  S.lastReflection = now;
  saveNow(); resetOB(); renderShell(); go('today');
}

/* ================= CHOOSE MY FOCUS ================= */
const FOC = { init: false, area: null, stepId: null, custom: '', support: '' };
function viewFocus() {
  if (!FOC.init) {
    const f = S.focus || {};
    Object.assign(FOC, { init: true, area: f.area || null, stepId: f.stepId && LIB[f.stepId] ? f.stepId : null, custom: f.stepId && !LIB[f.stepId] ? (f.stepName || '') : '', support: f.support || '' });
  }
  const last = latestAssessment(), now = {}, want = {};
  if (last) AREAS.forEach(a => { now[a.id] = last.ratings[a.id].now; if (last.wantSet !== false) want[a.id] = last.ratings[a.id].want; });
  const html = `${backLink('today', 'Today')}${pageHead('Choose my focus', 'A big gap can be a helpful hint, but start wherever you feel drawn. There’s no wrong choice.')}
    ${focusListHTML(FOC.area, now, want, 'fo-area')}
    <div id="fo-step">${focusStepPart()}</div>
    ${S.focus && AREA[S.focus.area] ? `<section class="block"><h2>Share with someone you trust</h2>${shareBoxHTML(shareMessage(S.focus.area, S.focus.stepName, S.focus.support), false)}</section>` : ''}`;
  return { title: 'My focus', html, mount(root) { bindStepCustom(root); } };
}
function focusStepPart() {
  if (!FOC.area) return '';
  return `<section class="block"><h2>One small step you can take today</h2><p class="muted small">A small step beats a big one.</p>${stepPickerHTML(FOC.area, FOC.stepId, FOC.custom, 'fo-stepchip')}
    <label class="field"><span>How could this support what matters most to you?</span><textarea id="fo-support" style="min-height:76px" placeholder="Optional">${esc(FOC.support)}</textarea></label>
    <div class="btn-row"><button class="btn primary" data-act="fo-save">Save my focus</button><a class="btn quiet" href="#/today" data-act="fo-cancel">Cancel</a></div></section>`;
}
function foCapture() {
  const c = $('#step-custom'); if (c) { FOC.custom = c.value.trim(); if (FOC.custom) FOC.stepId = null; }
  const s = $('#fo-support'); if (s) FOC.support = s.value.trim();
}
ACT['fo-area'] = el => {
  foCapture(); FOC.area = el.dataset.v;
  if (FOC.stepId && LIB[FOC.stepId] && LIB[FOC.stepId].area !== FOC.area) FOC.stepId = null;
  selectInGroup(el);
  const w = $('#fo-step'); if (w) { w.innerHTML = focusStepPart(); bindStepCustom(w); }
};
ACT['fo-stepchip'] = el => { FOC.stepId = el.dataset.v; FOC.custom = ''; const c = $('#step-custom'); if (c) c.value = ''; selectInGroup(el); };
ACT['fo-save'] = () => {
  foCapture();
  if (!FOC.area) { toast('Choose an area first'); return; }
  if (!FOC.stepId && !FOC.custom) { toast('Pick one small step, or write your own'); return; }
  setFocus(FOC.area, FOC.support, FOC.stepId, FOC.custom);
  FOC.init = false; save(); toast('Your focus is set'); go('today');
};
ACT['fo-cancel'] = () => { FOC.init = false; go('today'); };

/* ================= MONTHLY REVISIT ================= */
const REV = { active: false };
function viewReflect() {
  if (!REV.active) Object.assign(REV, { active: true, step: 'areas', now: {}, want: {}, whyEdit: false, changeFocus: false, prev: latestAssessment() });
  let body = '';
  if (REV.step === 'areas') {
    body = `${backLink('circle', 'My Circle')}<p class="flow-kicker">Revisit, step 1 of 3</p><h1>Where are you, and where do you want to be?</h1>
      <p class="lede">Rate each area fresh. Go with your first thought.</p><p class="nojudge">${esc(C.noJudgment)}</p>
      ${AREAS.map(a => rateArea(a, [{ kind: 'now', value: REV.now[a.id] || null, act: 'rev-rate' }, { kind: 'want', value: REV.want[a.id] || null, act: 'rev-rate' }])).join('')}
      <div class="ob-actions is-sticky"><a class="btn quiet" href="#/circle" data-act="rev-cancel">Cancel</a><span class="btn-row"><span class="ob-count" id="rev-count">${Object.keys(REV.now).length} of 8 rated</span><button class="btn primary" data-act="rev-next">Continue</button></span></div>`;
  } else if (REV.step === 'why') {
    const w = whyLine();
    body = `<p class="flow-kicker">Revisit, step 2 of 3</p><h1>Does your why still feel true?</h1>${w ? `<p class="roots-quote">“${esc(w)}”</p>` : '<p class="muted">You haven’t written your why yet.</p>'}
      ${REV.whyEdit || !w
        ? `<label class="field"><span>In your own words</span><textarea id="rev-why">${esc(S.profile.whyText || '')}</textarea></label><div class="btn-row"><button class="btn primary" data-act="rev-why-save">Save and continue</button></div>`
        : '<div class="btn-row"><button class="btn primary" data-act="rev-why-keep">Still true</button><button class="btn ghost" data-act="rev-why-edit">Refine it</button></div><p class="small muted" style="margin-top:14px">Your why is allowed to change. Each version is kept in My why.</p>'}`;
  } else if (REV.step === 'focus') {
    const fa = focusArea();
    body = `<p class="flow-kicker">Revisit, step 3 of 3</p><h1>${fa ? 'Keep your focus?' : 'Choose a focus?'}</h1>
      ${fa ? `<div class="focus-panel" style="--pc:${areaColor(fa)}"><b>${esc(fa.name)}</b>${S.focus.stepName ? `<span>Small step: ${esc(S.focus.stepName)}</span>` : ''}</div>` : '<p class="muted">You haven’t chosen a focus yet.</p>'}
      <div class="btn-row" style="margin-top:16px">${fa ? '<button class="btn primary" data-act="rev-focus" data-v="keep">Keep my focus</button>' : ''}<button class="btn ${fa ? 'ghost' : 'primary'}" data-act="rev-focus" data-v="change">Choose a ${fa ? 'new ' : ''}focus</button></div>`;
  } else {
    const cur = latestAssessment(), prev = REV.prev;
    const vals = as => Object.fromEntries(AREAS.map(a => [a.id, as.ratings[a.id].now / 5]));
    const changes = prev ? AREAS.map(a => ({ a, p: prev.ratings[a.id].now, c: cur.ratings[a.id].now })).filter(x => x.p !== x.c).sort((x, y) => Math.abs(y.c - y.p) - Math.abs(x.c - x.p)).slice(0, 4) : [];
    body = `<p class="flow-kicker">Then and now</p><h1>${prev ? 'How your Circle has shifted' : 'Your Circle today'}</h1>
      ${prev ? `<div class="compare"><figure>${rosetteSVG({ values: vals(prev), interactive: false, title: 'Then' })}<figcaption>${esc(fmt.short(new Date(prev.at)))}</figcaption></figure><figure>${rosetteSVG({ values: vals(cur), interactive: false, title: 'Now' })}<figcaption>Today</figcaption></figure></div>
        ${changes.length ? `<ul class="change-list">${changes.map(x => `<li style="--pc:${areaColor(x.a)}"><span><span class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--pc);margin-right:8px"></span>${esc(x.a.name)}</span><span class="${x.c > x.p ? 'delta-good' : 'delta-bad'}">${x.p} to ${x.c}</span></li>`).join('')}</ul>` : '<p class="muted">Every area held steady since last time.</p>'}`
        : `<div class="compare one"><figure>${rosetteSVG({ values: vals(cur), interactive: false, title: 'Now' })}<figcaption>Today</figcaption></figure></div><p class="muted">Next time, you’ll see then and now side by side.</p>`}
      <div class="btn-row"><button class="btn primary" data-act="rev-done">${REV.changeFocus ? 'Choose my new focus' : 'Done'}</button></div>`;
  }
  return { title: 'Revisit my Circle', html: `<div class="flow">${body}</div>` };
}
ACT['rev-rate'] = el => {
  const k = el.dataset.kind === 'want' ? 'want' : 'now';
  REV[k][el.dataset.area] = +el.dataset.v; selectInGroup(el); growTo(el);
  setText('#rev-count', `${Object.keys(REV.now).length} of 8 rated`);
};
ACT['rev-next'] = () => {
  const missing = AREAS.find(a => !REV.now[a.id]);
  if (missing) {
    toast(`Rate ${missing.name} too`);
    const el = document.querySelector(`[data-rate-area="${missing.id}"]`);
    if (el) el.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    return;
  }
  const at = new Date().toISOString();
  S.assessments.push({ at, wantSet: true, ratings: Object.fromEntries(AREAS.map(a => [a.id, { now: REV.now[a.id], want: REV.want[a.id] || REV.now[a.id] }])) });
  S.lastReflection = at; save();
  REV.step = 'why'; render();
};
ACT['rev-why-keep'] = () => { REV.step = 'focus'; render(); };
ACT['rev-why-edit'] = () => { REV.whyEdit = true; render({ keepScroll: true }); };
ACT['rev-why-save'] = () => {
  const t = ($('#rev-why').value || '').trim();
  if (t) { S.profile.whyText = t; recordWhyVersion(t); save(); }
  REV.step = 'focus'; render();
};
ACT['rev-focus'] = el => { REV.changeFocus = el.dataset.v === 'change'; REV.step = 'compare'; render(); };
ACT['rev-done'] = () => { const ch = REV.changeFocus; REV.active = false; if (ch) { FOC.init = false; go('focus'); } else go('circle'); };
ACT['rev-cancel'] = () => { REV.active = false; go('circle'); };

/* ================= GROVE (in development) ================= */
const GROVE_WATER = {};
function groveArt() {
  const trees = [[44, 186, 32, '#86B98A'], [98, 164, 44, '#6FC0BD'], [156, 180, 36, '#FFC730'], [210, 154, 50, '#5FB4E6'], [258, 184, 28, '#B3A6DE']];
  return `<svg viewBox="0 0 300 260" aria-hidden="true"><path d="M0 232 Q150 214 300 232" fill="none" stroke="#4AC1F0" stroke-opacity=".45" stroke-width="3"/>${trees.map(([x, y, r, c]) => `<line x1="${x}" y1="${y + r - 4}" x2="${x}" y2="226" stroke="${c}" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".26" stroke="${c}" stroke-opacity=".75" stroke-width="2"/>`).join('')}</svg>`;
}
function grovePost(p, i) {
  const on = !!GROVE_WATER[i], n = p.water + (on ? 1 : 0);
  const initials = p.name.split(' ').map(x => x[0]).join('').slice(0, 2);
  return `<article class="grove-post${p.pinned ? ' is-pinned' : ''}"><header><span class="avatar" aria-hidden="true">${esc(initials)}</span><span><b>${esc(p.name)}</b><span class="small faint">${esc(p.grove)}, ${esc(p.ago)}</span></span>${p.pinned ? '<span class="badge light">Pinned</span>' : ''}</header>
    <p>${esc(p.text)}</p>${p.link ? `<p><a class="small" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.linkLabel || 'Open link')} ${icon('external')}</a></p>` : ''}
    <button class="water${on ? ' is-on' : ''}" data-act="water" data-i="${i}" aria-pressed="${on}">${icon('drop')}<span>${n} watered</span></button></article>`;
}
function viewGrove() {
  const G = C.grove, email = (CFG.grove || {}).feedbackEmail, t = G.together, ta = AREA[t.area];
  const html = `<section class="study-hero grove-hero"><div class="sh-copy"><span class="badge">${icon('leaf')} In development</span><h1 class="display">Grove</h1>
      <p class="lede">${esc(G.tagline)}</p><p class="status">${esc(G.status)}</p>
      ${G.videosUrl ? `<div class="btn-row"><a class="btn gold" href="${esc(G.videosUrl)}" target="_blank" rel="noopener">Watch The Whole Health Story</a></div>` : ''}</div>
      <div class="sh-art" aria-hidden="true">${groveArt()}</div></section>
    <section class="block"><h2>What Grove will do</h2><ul class="grove-feats">${G.features.map(f => `<li>${icon(f.icon)}<div><b>${esc(f.title)}</b><span>${esc(f.text)}</span></div></li>`).join('')}</ul></section>
    <section class="block"><div class="block-head"><h2>A peek inside</h2><span class="badge light">Sample posts</span></div>
      <div class="together" style="--pc:${areaColor(ta)}"><div class="tg-head"><span class="dot"></span><b>This week together: ${esc(ta.name)}</b></div><div class="tg-bar"><span style="width:${Math.round(t.tended / t.members * 100)}%"></span></div><p class="small muted" style="margin:0">${t.tended} of ${t.members} members tended it this week. Counts only, never names.</p></div>
      ${G.sample.map((p, i) => grovePost(p, i)).join('')}
      <p class="small faint">These examples show how Grove will work. Tap Water to try it. Nothing is posted or saved.</p></section>
    ${email ? `<section class="block"><h2>Help shape Grove</h2><p class="muted">What would make a community space useful for you?</p><a class="btn ghost" href="mailto:${esc(email)}?subject=${encodeURIComponent('Grove feedback')}">${icon('journal')}Send feedback</a></section>` : ''}`;
  return { title: 'Grove', html };
}
ACT.water = el => {
  const i = el.dataset.i, p = C.grove.sample[i]; if (!p) return;
  GROVE_WATER[i] = !GROVE_WATER[i];
  const on = GROVE_WATER[i];
  el.classList.toggle('is-on', on); el.setAttribute('aria-pressed', String(on));
  el.querySelector('span').textContent = `${p.water + (on ? 1 : 0)} watered`;
  if (on) { el.classList.remove('drip'); void el.offsetWidth; el.classList.add('drip'); buzz(15); }
};
