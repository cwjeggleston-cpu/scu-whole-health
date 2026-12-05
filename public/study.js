'use strict';
/* SCU Whole Health — Vicarious massage research preview.
   GAD-7 at enrollment and day 14 (its valid two-week window); momentary 0–100 scales
   before and after every film (primary outcome). Data stays on the device unless both
   collection keys are on (see config.js and the Netlify environment). */

const COLORS = { anx: '#5A6DAF', str: '#BF6A75', rel: '#5A8A5E', massage: '#C28C2C', control: '#5A6DAF', yes: '#8474B3', no: '#3A8A88', dots: '#2F8FC4' };

function filmArt() {
  let r = '';
  for (let i = 0; i < 6; i++) r += `<circle cx="130" cy="130" r="${22 + i * 20}" fill="none" stroke="#FFC730" stroke-opacity="${(0.6 - i * 0.09).toFixed(2)}" stroke-width="${(2.6 - i * 0.3).toFixed(1)}"/>`;
  return `<svg viewBox="0 0 260 260" aria-hidden="true">${r}<path d="M18 172 C 80 120, 172 120, 242 162" fill="none" stroke="#4AC1F0" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M28 198 C 90 152, 182 152, 238 190" fill="none" stroke="#4AC1F0" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/><circle cx="130" cy="130" r="9" fill="#FFC730"/></svg>`;
}
function placeholderFilm() {
  const rm = prefersReducedMotion();
  const ripples = rm ? '' : [0, 1, 2, 3].map(i => `<circle cx="320" cy="196" r="20" fill="none" stroke="#FFC730" stroke-width="2"><animate attributeName="r" from="20" to="240" dur="12s" begin="${i * 3}s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" from=".6" to="0" dur="12s" begin="${i * 3}s" repeatCount="indefinite"/></circle>`).join('');
  const path = 'M90 252 C 220 182, 420 182, 560 242';
  const hand = rm ? '<circle cx="325" cy="200" r="7" fill="#FFE39A"/>' : `<circle r="7" fill="#FFE39A"><animateMotion dur="7s" repeatCount="indefinite" path="${path}" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear"/></circle>`;
  return `<div class="film-ph"><svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="warm" cx="50%" cy="58%" r="72%"><stop offset="0" stop-color="#3B2A17"/><stop offset=".55" stop-color="#1A2433"/><stop offset="1" stop-color="#0B1826"/></radialGradient></defs><rect width="640" height="360" fill="url(#warm)"/>${ripples}<path d="${path}" fill="none" stroke="#4AC1F0" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>${hand}</svg></div>
   <div class="film-caption"><b>SCU Ayurvedic massage film, in production.</b> This placeholder runs the session timer with a synthesized soundscape of slow, warm-oil strokes.</div>`;
}
function mediaEmbed(url) {
  let m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  if (m) return `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1&playsinline=1" title="SCU Ayurvedic massage film" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return `<iframe src="https://player.vimeo.com/video/${m[1]}?dnt=1" title="SCU Ayurvedic massage film" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  return `<video id="film-video" src="${esc(url)}" controls playsinline preload="metadata"></video>`;
}
function sessionChart(s) {
  return slopeChart({ series: [
    { label: 'Anxiety', color: COLORS.anx, a: s.pre.anx, b: s.post.anx },
    { label: 'Stress', color: COLORS.str, a: s.pre.str, b: s.post.str },
    { label: 'Relaxation', color: COLORS.rel, a: s.pre.rel, b: s.post.rel }], w: chartW() });
}
function chartW() { const v = $('#view'); const w = v && v.clientWidth ? v.clientWidth - parseFloat(getComputedStyle(v).paddingLeft) * 2 - 38 : 340; return Math.round(clamp(w, 300, 640)); }
function signed(n) { n = round1(n); return n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'; }

/* ---------- Portal ---------- */
function viewStudy() {
  const done = S.study.sessions.filter(x => x.completed);
  const title = CFG.study.title.charAt(0).toUpperCase() + CFG.study.title.slice(1);
  const html = `<section class="study-hero"><div class="sh-copy"><span class="badge">${icon('research')} Research preview</span>
    <h1 class="display">${esc(title)}</h1>
    <p class="lede">Can watching a 10-minute SCU Ayurvedic massage film ease anxiety in the moment, and does a regular viewing habit help over two weeks?</p>
    <p class="status">${esc(CFG.study.status)}${CFG.study.irbProtocol ? ` Protocol ${esc(CFG.study.irbProtocol)}.` : ''}</p>
    <div class="btn-row"><button class="btn gold" data-act="study-start">${done.length ? 'Start another session' : 'Start a session'}</button>${MODE === 'demo' ? '<button class="btn on-dark" data-act="study-walkthrough">Reviewer walkthrough</button>' : '<a class="btn on-dark" href="#/study/brief/question">Read the science</a>'}</div></div>
    <div class="sh-art" aria-hidden="true">${filmArt()}</div></section>
   <ol class="protocol">
     <li><div><b>Check in</b><span>Three quick sliders: anxiety, stress and relaxation right now</span></div><span class="dur">1 min</span></li>
     <li><div><b>Watch</b><span>A calm, close-up Ayurvedic massage film. Headphones help.</span></div><span class="dur">10 min</span></li>
     <li><div><b>Check out</b><span>The same sliders, plus a few questions about the film</span></div><span class="dur">1 min</span></li></ol>
   <p class="small muted">First time? A one-minute questionnaire about the past two weeks comes first, and again at day ${CFG.study.followupDays}.</p>
   ${done.length ? mySessions(done) : ''}
   ${briefTabs('question')}<div class="brief">${briefSection('question')}</div>`;
  return { title: 'Research preview', html };
}
function mySessions(done) {
  const last = done[done.length - 1];
  const avg = done.reduce((a, s) => a + (s.post.anx - s.pre.anx), 0) / done.length;
  return `<section class="block"><div class="block-head"><h2>My sessions</h2><span class="hint">${plural(done.length, 'session')}</span></div>
    <div class="chart-card"><h3>Latest session, ${esc(fmt.short(new Date(last.at)))}</h3><p>Before and after the film, 0 to 100.</p>${sessionChart(last)}</div>
    <ul class="history">${done.slice().reverse().map(s => { const d = s.post.anx - s.pre.anx; return `<li><span>${esc(fmt.short(new Date(s.at)))}${s.condition === 'control' ? ', comparison film' : ''}</span><span>Anxiety ${s.pre.anx} to ${s.post.anx} <span class="${d <= 0 ? 'delta-good' : 'delta-bad'}">${signed(d)}</span></span></li>`; }).join('')}</ul>
    <p class="small muted" style="margin-top:10px">Average anxiety change across your sessions: ${signed(avg)} points.</p></section>`;
}
ACT['study-start'] = () => { if (!FLOW || FLOW.finished) FLOW = newFlow('session'); go('study/session'); };
ACT['study-walkthrough'] = () => {
  FLOW = newFlow('session');
  FLOW.steps = ['consent', 'gadintro', 'gad', 'gaddiff', 'gadresult', 'pre', 'watch', 'post', 'result'];
  FLOW.ff = true; FLOW.walkthrough = true;
  go('study/session');
};

/* ---------- Reviewer brief ---------- */
const BRIEF_TABS = [['question', 'Overview'], ['measures', 'Measures'], ['design', 'Design'], ['safety', 'Safety and data'], ['film', 'Film spec'], ['evidence', 'Evidence'], ['dashboard', 'Simulated results']];
function briefTabs(cur) {
  return `<nav class="tabs" aria-label="Reviewer brief">${BRIEF_TABS.map(([k, n]) => `<a href="#/study/${k === 'dashboard' ? 'dashboard' : 'brief/' + k}"${k === cur ? ' aria-current="page"' : ''}>${esc(n)}</a>`).join('')}</nav>`;
}
function refLink(key) {
  const r = C.references[key]; if (!r) return '';
  return `${esc(r.cite)}${r.url ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener">Source</a>` : ''}`;
}
function briefSection(tab) {
  if (tab === 'measures') return `<h2>Measures</h2><p>Two time scales, each with the instrument designed for it.</p>
    <table class="measure-table"><thead><tr><th>Measure</th><th>When</th><th>What it tells us</th></tr></thead><tbody>${C.measures.map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.when)}</td><td>${esc(m.role)}</td></tr>`).join('')}</tbody></table>
    <div class="callout"><p class="callout-title">Why not the GAD-7 alone?</p><p>The GAD-7 is a screening and monitoring tool that asks about the past two weeks (Spitzer et al., 2006). In treatment research it is tracked over weeks, with about 4 points as the minimal clinically important difference (Toussaint et al., 2020). A ten-minute film cannot honestly move a two-week recall, so in-the-moment change calls for state measures. A computerized anxiety visual analog scale tracks the STAI state scale and detects change within a single stress task (Abend et al., 2014; Facco et al., 2013).</p></div>
    <h3>Details that protect data quality</h3><ul><li>Sliders start empty, so no default value anchors the answer.</li><li>Numbers stay hidden while rating and appear only in the results.</li><li>The same three sliders run before and after, in the same order.</li><li>Watch time and interruptions are recorded so incomplete viewings can be excluded.</li></ul>
    <h3>Precedent</h3><p>A Stanford trial measured state anxiety before and after each daily five-minute breathing session for a month. Trait anxiety, measured only at the start and end, did not change in any group (Balban et al., 2023). Memorial Sloan Kettering routinely collects 0–10 symptom ratings before and after massage (Cassileth &amp; Vickers, 2004). This study uses the same nested approach.</p>`;
  if (tab === 'design') return `<h2>Design</h2><h3>Randomized within-person crossover</h3>
    <p>Each participant watches the SCU massage film and a matched comparison film on different days, at least 24 hours apart, in randomized order. Each person serves as their own comparison, which shrinks the sample needed and controls for individual differences.</p>
    <p>The comparison film matches length, setting, practitioner, lighting and audio approach but contains no touch, for example the practitioner preparing oils and the treatment room. A comparison is essential: without one, before-and-after improvement can’t be separated from rest, expectation or regression to the mean (Moyer et al., 2004). Calm walking-tour videos have already served as a comparison condition in ASMR research (Lohaus et al., 2023).</p>
    <h3>Primary analysis</h3><p>A linear mixed model of change in momentary anxiety (after minus before), with condition, period and sequence as fixed effects and a random intercept for each participant. ASMR tingles and baseline GAD-7 are tested as moderators.</p>
    <h3>Sample size, planning estimate</h3><p>Detecting a within-person difference of d<sub>z</sub> = 0.4 between films at 80% power (two-sided α = .05) takes about 52 completers. Enrolling about 65 allows for 20% attrition. Confirm with the study statistician.</p>
    <h3>Phases</h3><ol class="phase-list">
      <li class="is-now"><span class="ph-name">Now<small>Phase 0</small></span><div>In-app prototype for review, with collection off. Film production and content review by SCU Ayurveda faculty.</div></li>
      <li><span class="ph-name">Next<small>Phase 1</small></span><div>SCU IRB submission, then an online crossover pilot with about 65 adults.</div></li>
      <li><span class="ph-name">Lab<small>Phase 2</small></span><div>An on-campus sub-study adding heart rate and HRV (chest strap, 5-minute windows) and the STAI state scale.</div></li>
      <li><span class="ph-name">Scale<small>Phase 3</small></span><div>If effective, offer the film in SCU Health waiting rooms and to the public, with ongoing outcome tracking.</div></li></ol>`;
  if (tab === 'safety') return `<h2>Safety and ethics</h2><ul>
      <li><b>Eligibility.</b> Adults 18 and older who are not in crisis, self-attested at consent.</li>
      <li><b>Consent.</b> A versioned consent screen covers purpose, procedures, risks, benefits, privacy and the right to stop at any time.</li>
      <li><b>Escalation.</b> A GAD-7 score of 10 or more suggests checking in with a clinician. A score of 15 or more shows supportive resources, including 988 and SCU Health, before the participant chooses whether to continue.</li>
      <li><b>Suicide risk.</b> The GAD-7 does not ask about suicidal thoughts, so crisis resources stay visible throughout the app.</li>
      <li><b>Distress during the film.</b> An “I’m feeling uncomfortable” button pauses the session and offers breathing or stopping.</li>
      <li><b>Not treatment.</b> Results are framed as personal observations, never diagnoses.</li></ul>
    <h2>Data and privacy</h2><ul>
      <li><b>Default.</b> Answers stay on the participant’s device. No accounts, names or emails.</li>
      <li><b>Two-key switch.</b> Anonymous collection requires an app setting and server environment variables carrying the approved IRB protocol number. Until both are on, the server refuses every submission.</li>
      <li><b>Pseudonymous code.</b> A random code generated on the device links one person’s sessions. Session times are rounded to the hour.</li>
      <li><b>Storage.</b> Netlify Functions write records to Netlify Blobs. Aggregate statistics stay suppressed until at least 10 participants contribute.</li>
      <li><b>Access and withdrawal.</b> Researcher export requires a secret token. Participants can withdraw at any time, which deletes their records.</li>
      <li><b>Reviewer sessions.</b> Fast-forwarded walkthrough sessions are never submitted.</li></ul>`;
  if (tab === 'film') return `<h2>Film production spec</h2><p>For SCU Ayurveda faculty and the media team. Each choice traces back to the evidence.</p><ul>
      <li><b>Length.</b> Exactly 10:00 of continuous massage. Any introduction comes before the timed portion.</li>
      <li><b>Technique.</b> Abhyanga with long, even strokes on the back, arms and legs, and circular strokes at the joints.</li>
      <li><b>Stroke speed.</b> Slow, around 3 cm per second, inside the 1–10 cm/s range that drives the C-tactile fibers linked to pleasant touch. Watching touch at this speed engaged the observer’s posterior insula much like felt touch (Löken et al., 2009; Morrison et al., 2011). Recent studies confirm that filmed touch at these speeds is rated most pleasant and engages the viewer’s somatosensory processing (2024; Pereira et al., 2025).</li>
      <li><b>Framing.</b> Close on hands, oil and skin. Faces are optional, which protects privacy and helps viewers place themselves in the scene.</li>
      <li><b>Sound.</b> A binaural microphone near the hands, natural sound only and no music. Close, soft sound is a common ASMR trigger.</li>
      <li><b>Light.</b> Warm, soft and steady, with no cuts or camera movement.</li>
      <li><b>Comparison film.</b> Same room, practitioner, lighting, audio approach and length, with no touch.</li>
      <li><b>Access and releases.</b> Captions or an audio-description track, plus signed releases from the practitioner and recipient.</li></ul>`;
  if (tab === 'evidence') return `<h2>Evidence</h2><p>What the literature supports today, in plain language.</p>
    <div class="evidence-list">${C.evidence.map(e => `<article class="ev">${e.year ? `<span class="ev-year">${esc(e.year)}</span>` : ''}<h3>${esc(e.title)}</h3><p>${esc(e.body)}</p><p class="ref">${(e.refs || [e.ref]).map(refLink).join('<br>')}</p></article>`).join('')}</div>
    <h2>References</h2><ol class="refs">${Object.values(C.references).map(r => `<li>${esc(r.cite)}${r.url ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener">Source</a>` : ''}</li>`).join('')}</ol>`;
  return `<h2>The question</h2><p>Can watching a 10-minute film of SCU Ayurvedic massage reduce momentary anxiety more than a matched comparison film? And does a regular viewing habit over two weeks change anxiety symptoms?</p>
    <h3>Hypotheses</h3><ol><li>The massage film lowers momentary anxiety more than a matched comparison film. This is the primary outcome.</li><li>The effect is larger in people who feel ASMR tingles.</li><li>Among people with at least mild baseline anxiety, regular viewing is associated with a GAD-7 drop of 4 points or more by day 14. This one is exploratory.</li></ol>
    <h3>Why it matters</h3><ul><li><b>Scalable.</b> Hands-on care has a ceiling. A film can reach thousands of people at almost no added cost.</li><li><b>Distinctively SCU.</b> It showcases SCU’s Ayurveda program and connects viewers to SCU Health.</li><li><b>Bridges self-care and clinical care.</b> The same film could ease pre-treatment anxiety in clinic waiting rooms.</li></ul>
    <div class="callout"><p class="callout-title">On measuring change in ten minutes</p><p>The GAD-7 asks about the past two weeks, so it cannot register a ten-minute change. The study uses it where it is valid, at enrollment and day 14, and measures the in-the-moment effect with validated state-anxiety scales before and after every film.</p><p><a href="#/study/brief/measures">See the measures</a></p></div>`;
}
function viewBrief({ tab }) {
  if (!BRIEF_TABS.some(t => t[0] === tab) || tab === 'dashboard') tab = 'question';
  const html = `${backLink('study', 'Research preview')}<h1>Reviewer brief</h1><p class="lede">Vicarious massage study, prepared for the SCU Whole Health Council.</p>${briefTabs(tab)}<div class="brief">${briefSection(tab)}</div>`;
  return { title: 'Reviewer brief', html };
}

/* ---------- Simulated results dashboard ---------- */
function tcrit(df) { return df >= 60 ? 2.0 : df >= 40 ? 2.02 : df >= 30 ? 2.04 : df >= 20 ? 2.09 : df >= 10 ? 2.23 : 2.57; }
function stats(arr) {
  const n = arr.length, m = arr.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, n - 1)), half = tcrit(n - 1) * sd / Math.sqrt(n);
  return { n, mean: m, sd, lo: m - half, hi: m + half };
}
function simulateCohort() {
  const rnd = mulberry32(20271), N = normalFrom(rnd), rows = [];
  for (let i = 0; i < 52; i++) {
    const asmr = rnd() < 0.42, gad = clamp(Math.round(7 + 4.5 * N()), 0, 21), base = 34 + gad * 1.6 + 12 * N();
    const preM = clamp(Math.round(base + 6 * N()), 2, 98), preC = clamp(Math.round(base + 6 * N()), 2, 98);
    const dropM = (asmr ? 19 : 10) + 9 * N(), dropC = 6 + 8 * N();
    rows.push({ asmr, gad, preM, postM: clamp(Math.round(preM - dropM), 0, 100), preC, postC: clamp(Math.round(preC - dropC), 0, 100) });
  }
  return rows;
}
function viewDashboard() {
  const rows = simulateCohort();
  const chM = rows.map(r => r.postM - r.preM), chC = rows.map(r => r.postC - r.preC), diff = rows.map((r, i) => chM[i] - chC[i]);
  const sM = stats(chM), sC = stats(chC), sD = stats(diff), dz = sD.mean / sD.sd;
  const pM = stats(rows.map(r => r.preM)), qM = stats(rows.map(r => r.postM)), pC = stats(rows.map(r => r.preC)), qC = stats(rows.map(r => r.postC));
  const yes = rows.filter(r => r.asmr), no = rows.filter(r => !r.asmr);
  const dOf = r => (r.postM - r.preM) - (r.postC - r.preC);
  const sY = stats(yes.map(dOf)), sN = stats(no.map(dOf));
  const html = `${backLink('study', 'Research preview')}<h1>Simulated results</h1><p class="lede">What the Phase 1 dashboard will look like once real data arrives.</p>${briefTabs('dashboard')}
   <div id="live-slot"></div>
   <div class="sim-note">${icon('info')}<div><b>Simulated data for demonstration. These are not study results.</b>Generated from stated assumptions: 52 completers; the comparison film lowers anxiety about 6 points through rest and expectation; the massage film about 10 points, or 19 for people who feel tingles. The sample-size plan assumes an effect half this size, so the study stays powered if the real effect is smaller.</div></div>
   <div class="stat-grid"><div class="stat"><b>${rows.length}</b><span>simulated completers</span></div><div class="stat"><b>${signed(sD.mean)}</b><span>points, massage film beyond the comparison</span></div><div class="stat"><b>${round1(Math.abs(dz))}</b><span>within-person effect size, d<sub>z</sub></span></div></div>
   <div class="chart-card"><h3>Momentary anxiety, before and after</h3><p>Mean on the 0–100 scale, with approximate 95% confidence intervals.</p>${slopeChart({ series: [
      { label: 'Massage film', color: COLORS.massage, a: pM.mean, b: qM.mean, aLo: pM.lo, aHi: pM.hi, bLo: qM.lo, bHi: qM.hi, fmt: v => Math.round(v) },
      { label: 'Comparison', color: COLORS.control, a: pC.mean, b: qC.mean, aLo: pC.lo, aHi: pC.hi, bLo: qC.lo, bHi: qC.hi, dash: true }], ci: true, min: 0, max: 80, w: chartW() })}</div>
   <div class="chart-card"><h3>Change in anxiety by film</h3><p>Negative numbers mean less anxiety after the film.</p>${ciChart({ rows: [
      { label: 'Massage film', mean: sM.mean, lo: sM.lo, hi: sM.hi, color: COLORS.massage },
      { label: 'Comparison film', mean: sC.mean, lo: sC.lo, hi: sC.hi, color: COLORS.control }], min: -25, max: 5, label: 'Change in anxiety by film', w: chartW() })}</div>
   <div class="chart-card"><h3>Who benefits most</h3><p>Extra reduction from the massage film beyond the comparison film, by whether people felt ASMR tingles.</p>${ciChart({ rows: [
      { label: `Tingles (n = ${yes.length})`, mean: sY.mean, lo: sY.lo, hi: sY.hi, color: COLORS.yes },
      { label: `No tingles (n = ${no.length})`, mean: sN.mean, lo: sN.lo, hi: sN.hi, color: COLORS.no }], min: -25, max: 5, label: 'Extra reduction by tingles', w: chartW() })}</div>
   <div class="chart-card"><h3>Every participant</h3><p>Each dot is one simulated person: massage-film change minus comparison-film change.</p>${dotStrip({ values: diff, color: COLORS.dots, mean: sD.mean, min: -40, max: 25, w: chartW() })}</div>
   <p class="small muted">When collection is approved and switched on, this page reads live, anonymized aggregates from the study server, suppressed until at least 10 participants contribute.</p>`;
  return { title: 'Simulated results', html, mount(root) { loadLiveStats(root); } };
}
async function loadLiveStats(root) {
  if (!CFG.study.collectionEnabled) return;
  try {
    const r = await fetch(CFG.study.statsEndpoint, { headers: { accept: 'application/json' } });
    if (!r.ok) return;
    const j = await r.json(), slot = $('#live-slot', root);
    if (!slot) return;
    if (j.suppressed) { slot.innerHTML = `<div class="callout"><p class="callout-title">Live pilot data</p><p>${j.participants || 0} participants so far. Results appear once at least 10 have contributed.</p></div>`; return; }
    const m = j.byCondition && j.byCondition.massage, c = j.byCondition && j.byCondition.control;
    slot.innerHTML = `<div class="callout"><p class="callout-title">Live pilot data, ${j.participants} participants, ${j.sessions} sessions</p><p>Mean anxiety change: massage film ${m ? signed(m.anx.mean) : 'n/a'}${c ? `, comparison film ${signed(c.anx.mean)}` : ''}.</p></div>`;
  } catch (e) { /* offline or not deployed */ }
}

/* ---------- Participant flow ---------- */
let FLOW = null, WATCH = null;
const STEP = {}, MOUNT = {};
function pickCondition() {
  if (!CFG.study.controlVideoUrl) return 'massage';
  const done = S.study.sessions.filter(s => s.completed);
  if (!done.length) return Math.random() < 0.5 ? 'massage' : 'control';
  return done[done.length - 1].condition === 'massage' ? 'control' : 'massage';
}
function newFlow(mode) {
  const st = S.study, steps = [];
  if (!st.consent) steps.push('consent');
  if (mode === 'followup') steps.push('gadintro', 'gad', 'gaddiff', 'gadresult', 'fudone');
  else {
    if (!st.gad7.some(g => g.kind === 'baseline')) steps.push('gadintro', 'gad', 'gaddiff', 'gadresult');
    steps.push('pre', 'watch', 'post', 'result');
  }
  return { mode: mode || 'session', steps, i: 0, gi: 0, gad: [], diff: null, pre: {}, post: {}, tingles: null, interrupted: null,
    watched: 0, condition: pickCondition(), ff: MODE === 'demo', startedAt: new Date().toISOString(), id: uuid(), finished: false };
}
function viewStudySession() {
  const q = currentQuery(), mode = q.mode === 'followup' ? 'followup' : 'session';
  if (!FLOW || FLOW.finished || FLOW.mode !== mode) FLOW = newFlow(mode);
  return { title: 'Study session', html: '<div class="flow" id="flow"></div>', mount() { renderFlow(); } };
}
function renderFlow() {
  const el = $('#flow'); if (!el || !FLOW) return;
  const step = FLOW.steps[FLOW.i];
  const prog = `<div class="flow-progress" aria-hidden="true">${FLOW.steps.map((s, i) => `<span class="${i < FLOW.i ? 'is-done' : i === FLOW.i ? 'is-now' : ''}"></span>`).join('')}</div>`;
  const top = `<div class="block-head" style="margin:0"><a class="back" href="#/study" data-act="flow-exit">${icon('back')}${FLOW.finished ? 'Research preview' : 'Exit session'}</a>${FLOW.ff ? '<span class="badge light">Reviewer fast-forward</span>' : ''}</div>`;
  el.innerHTML = top + prog + (STEP[step] ? STEP[step]() : '');
  const h = el.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  window.scrollTo(0, 0);
  if (MOUNT[step]) MOUNT[step](el);
}
function nextStep() { if (!FLOW) return; FLOW.i = Math.min(FLOW.i + 1, FLOW.steps.length - 1); renderFlow(); }
ACT.next = () => nextStep();
ACT['flow-exit'] = () => { stopWatch(); if (FLOW && FLOW.finished) FLOW = null; else FLOW = null; go('study'); };

STEP.consent = () => `<p class="flow-kicker">Before you begin</p><h1>About this research preview</h1>
  <div class="consent-text"><p>SCU is exploring whether watching a calm, close-up Ayurvedic massage film can ease anxiety. This preview shows how the study will work.</p>
  <h2>What you’ll do</h2><p>Rate how you feel, watch a 10-minute film, then rate again. The first time, you’ll also answer seven questions about the past two weeks, and again after ${CFG.study.followupDays} days.</p>
  <h2>Risks and benefits</h2><p>Risks are minimal. Some people find questions about anxiety uncomfortable, and you can stop at any time. You may feel calmer, but there’s no guarantee. This is not treatment.</p>
  <h2>Your privacy</h2><p>${CFG.study.collectionEnabled ? 'Your answers are sent to SCU’s research team linked only to a random code, never your name or email. You can withdraw and delete them at any time.' : 'Data collection is switched off until the study is approved by SCU’s Institutional Review Board. For now, your answers stay on this device.'}</p></div>
  <label class="check-row"><input type="checkbox" class="cs"><span>I am 18 or older.</span></label>
  <label class="check-row"><input type="checkbox" class="cs"><span>I understand this is a research preview, not treatment, and that I can stop at any time.</span></label>
  <label class="check-row"><input type="checkbox" class="cs"><span>I am not in crisis right now. If I am, I will call or text 988.</span></label>
  <div class="btn-row" style="margin-top:22px"><button class="btn primary" data-act="consent-ok" id="consent-ok" disabled>I agree, continue</button><a class="btn quiet" href="#/study" data-act="flow-exit">Not now</a></div>
  <p class="small faint" style="margin-top:14px">Consent version ${esc(CFG.study.consentVersion)}.</p>`;
MOUNT.consent = el => { const boxes = $$('.cs', el), b = $('#consent-ok', el); boxes.forEach(x => x.addEventListener('change', () => { b.disabled = !boxes.every(y => y.checked); })); };
ACT['consent-ok'] = () => { S.study.consent = { version: CFG.study.consentVersion, at: new Date().toISOString() }; if (!S.study.pid) S.study.pid = uuid(); save(); nextStep(); };

STEP.gadintro = () => `<p class="flow-kicker">${FLOW.mode === 'followup' ? `Day ${CFG.study.followupDays} check-in` : 'Baseline'}</p><h1>Seven questions about the past two weeks</h1>
  <p class="lede">This is the GAD-7, a widely used anxiety questionnaire. ${FLOW.mode === 'followup' ? 'Comparing it with your first answers shows whether anything changed.' : 'It gives a starting point, so we can see whether anything changes over two weeks of viewing.'}</p>
  <p class="muted">It takes about a minute. It is a screening tool, not a diagnosis.</p><button class="btn primary" data-act="next">Begin</button>`;
STEP.gad = () => {
  const g = C.gad7, i = FLOW.gi;
  return `<p class="flow-kicker">Question ${i + 1} of 7</p><p class="gad-stem">${esc(g.stem)}</p><h1 class="gad-q">${esc(g.items[i])}</h1>
    <div class="options" role="radiogroup" aria-label="${esc(g.items[i])}">${g.options.map((o, v) => `<button class="option" role="radio" aria-checked="${FLOW.gad[i] === v}" data-act="gad-answer" data-v="${v}">${esc(o)}</button>`).join('')}</div>
    ${i > 0 ? '<div style="margin-top:16px"><button class="btn quiet" data-act="gad-back">Previous question</button></div>' : ''}`;
};
ACT['gad-answer'] = el => {
  if (!FLOW) return;
  FLOW.gad[FLOW.gi] = +el.dataset.v; selectInGroup(el);
  setTimeout(() => { if (!FLOW) return; if (FLOW.gi < 6) { FLOW.gi++; renderFlow(); } else nextStep(); }, 200);
};
ACT['gad-back'] = () => { FLOW.gi = Math.max(0, FLOW.gi - 1); renderFlow(); };
STEP.gaddiff = () => {
  const d = C.gad7.difficulty;
  return `<p class="flow-kicker">One more, optional</p><h1 class="gad-q">${esc(d.q)}</h1><div class="options" role="radiogroup" aria-label="Difficulty">${d.options.map((o, v) => `<button class="option" role="radio" aria-checked="${FLOW.diff === v}" data-act="gad-diff" data-v="${v}">${esc(o)}</button>`).join('')}</div><div style="margin-top:16px"><button class="btn quiet" data-act="next">Skip</button></div>`;
};
ACT['gad-diff'] = el => { FLOW.diff = +el.dataset.v; selectInGroup(el); setTimeout(() => { if (FLOW) nextStep(); }, 200); };
function gadScore(items) { return items.reduce((a, b) => a + (b || 0), 0); }
function gadBand(score) { return (C.gad7.bands.find(b => score <= b.max) || C.gad7.bands[3]).label; }
STEP.gadresult = () => {
  const score = gadScore(FLOW.gad), band = gadBand(score);
  if (!FLOW.gadSaved) {
    const rec = { at: new Date().toISOString(), kind: FLOW.mode === 'followup' ? 'followup' : 'baseline', items: FLOW.gad.slice(), difficulty: FLOW.diff, score };
    S.study.gad7.push(rec);
    S.study.followupDue = rec.kind === 'baseline' ? dkey(addDays(new Date(), CFG.study.followupDays)) : null;
    FLOW.gadSaved = true; save();
    if (!FLOW.ff) queueRecord({ type: 'gad7', gad7: { kind: rec.kind, items: rec.items, difficulty: rec.difficulty, at: rec.at } });
  }
  let msg = '';
  if (score >= 15) msg = `<div class="callout"><p class="callout-title">Thank you for being honest.</p><p>Your answers suggest anxiety has been hard lately. This study isn’t treatment, and you deserve support. A clinician can help, at SCU Health or with your own doctor.</p><p>If you are in crisis, call or text <a href="tel:988">988</a>. If you are in danger, call <a href="tel:911">911</a>.</p><div class="btn-row"><a class="btn ghost small" href="#/care">Find care</a><button class="btn ghost small" data-act="breathe" data-pattern="gentle">Breathe for a minute</button></div></div><p class="muted">You can still continue with the session if you’d like.</p>`;
  else if (score >= 10) msg = `<div class="callout"><p>Scores in this range are a good reason to check in with a clinician. You can still continue.</p><a class="btn ghost small" href="#/care">Find care at SCU Health</a></div>`;
  const nextLabel = FLOW.steps[FLOW.i + 1] === 'fudone' ? 'See my comparison' : 'Continue to the session';
  return `<p class="flow-kicker">Your result</p><h1>The past two weeks</h1><div class="score-wrap"><span class="score-big num">${score}</span><span class="score-band">${esc(band)}<br><span class="small muted">out of 21</span></span></div>
    <p class="muted">Ranges: 0–4 minimal, 5–9 mild, 10–14 moderate, 15–21 severe. A screening result, not a diagnosis.</p>${msg}
    <button class="btn primary" data-act="next">${nextLabel}</button><p class="tiny faint" style="margin-top:22px">${esc(C.gad7.attribution)}</p>`;
};
STEP.fudone = () => {
  FLOW.finished = true;
  const base = S.study.gad7.find(g => g.kind === 'baseline'), fu = S.study.gad7[S.study.gad7.length - 1];
  const ch = base ? fu.score - base.score : null;
  const n = base ? S.study.sessions.filter(s => s.completed && s.at >= base.at).length : 0;
  const head = ch == null ? 'Check-in saved' : ch <= -4 ? 'A meaningful change' : ch < 0 ? 'A small change' : 'About the same';
  return `<p class="flow-kicker">Two-week comparison</p><h1>${head}</h1>
    ${base ? `<div class="stat-grid"><div class="stat"><b>${base.score}</b><span>at the start</span></div><div class="stat"><b>${fu.score}</b><span>today</span></div><div class="stat"><b>${signed(ch)}</b><span>points</span></div></div><p>In clinical research, a drop of 4 points or more on the GAD-7 is considered meaningful. You completed ${plural(n, 'session')} in between.</p>` : ''}
    <p class="muted">Many things affect anxiety over two weeks, so this is one observation, not proof of what caused it.</p><div class="btn-row"><a class="btn primary" href="#/study" data-act="flow-exit">Done</a></div>`;
};

STEP.pre = () => `<p class="flow-kicker">Before you watch</p><h1>How do you feel right now?</h1><p class="muted">Go with your first instinct. There are no right answers.</p>
  ${C.vas.map(v => vasHTML({ id: v.id, q: v.q, lo: v.lo, hi: v.hi, value: FLOW.pre[v.id] })).join('')}
  <div class="panel small" style="display:flex;gap:12px;align-items:center;margin:8px 0 22px">${icon('headphones')}<span>Find a quiet spot. Headphones make the film’s sound richer.</span></div>
  <button class="btn primary" data-act="pre-ok" id="pre-ok" ${C.vas.every(v => FLOW.pre[v.id] != null) ? '' : 'disabled'}>Start the film</button>`;
MOUNT.pre = el => mountVAS(el, (id, val) => { FLOW.pre[id] = val; const b = $('#pre-ok'); if (b) b.disabled = !C.vas.every(v => FLOW.pre[v.id] != null); });
ACT['pre-ok'] = () => { Sound.unlock(); nextStep(); };

function filmUrl() { return FLOW && FLOW.condition === 'control' ? CFG.study.controlVideoUrl : CFG.study.videoUrl; }
STEP.watch = () => {
  const url = filmUrl();
  return `<p class="flow-kicker">${FLOW.condition === 'control' ? 'Comparison film' : 'SCU Ayurvedic massage film'}</p><h1 class="sr-only">Watch the film</h1>
    <div class="film">${url ? mediaEmbed(url) : placeholderFilm()}</div>
    <div class="watch-bar"><span class="timer" id="w-time">${mmss(CFG.study.durationSec - (FLOW.watched || 0))}</span><div class="progress"><span id="w-prog"></span></div></div>
    <p class="small muted" id="w-msg">${url ? 'Press play on the film. The session timer runs alongside it.' : 'Settle in. The timer is running.'}</p>
    ${FLOW.ff ? `<p class="ff-note">Reviewer fast-forward is on: the 10-minute session plays in ${CFG.reviewer.fastForwardSec} seconds.</p>` : ''}
    <div class="btn-row" style="margin-top:14px"><button class="btn ghost" data-act="w-pause" id="w-pause">${icon('pause')}Pause</button><button class="btn quiet" data-act="w-uncomfortable">I’m feeling uncomfortable</button><button class="btn primary" data-act="w-finish" id="w-finish" disabled>Continue</button></div>`;
};
MOUNT.watch = el => {
  const url = filmUrl();
  WATCH = { elapsed: FLOW.watched || 0, last: performance.now(), paused: false, done: false, total: CFG.study.durationSec,
    speed: FLOW.ff ? CFG.study.durationSec / Math.max(1, CFG.reviewer.fastForwardSec) : 1, video: $('#film-video', el), timer: 0, synth: !url };
  if (WATCH.synth) Sound.startBed('film', 0.9);
  if (WATCH.video) WATCH.video.addEventListener('ended', watchComplete);
  WATCH.timer = setInterval(watchTick, 250); watchTick();
};
function watchTick() {
  if (!WATCH) return;
  const now = performance.now(), dt = Math.min(1, (now - WATCH.last) / 1000); WATCH.last = now;
  if (!WATCH.paused && !WATCH.done) WATCH.elapsed += dt * WATCH.speed;
  if (FLOW) FLOW.watched = Math.min(WATCH.elapsed, WATCH.total);
  setText('#w-time', mmss(WATCH.total - WATCH.elapsed));
  const p = $('#w-prog'); if (p) p.style.width = (clamp(WATCH.elapsed / WATCH.total, 0, 1) * 100).toFixed(1) + '%';
  if (WATCH.elapsed >= WATCH.total && !WATCH.done) watchComplete();
}
function watchComplete() {
  if (!WATCH || WATCH.done) return;
  WATCH.done = true; if (FLOW) FLOW.watched = WATCH.total;
  Sound.chime('done'); Sound.stopBed(4);
  const f = $('#w-finish'); if (f) f.disabled = false;
  setText('#w-msg', 'The session is complete. Take a breath, then continue.'); setText('#w-time', '0:00');
}
function stopWatch() { if (WATCH) { clearInterval(WATCH.timer); if (WATCH.video) try { WATCH.video.pause(); } catch (e) { /* ignore */ } WATCH = null; Sound.stopBed(0.6); } }
ACT['w-pause'] = el => {
  if (!WATCH) return;
  WATCH.paused = !WATCH.paused;
  el.innerHTML = WATCH.paused ? icon('play') + 'Resume' : icon('pause') + 'Pause';
  if (WATCH.synth) { if (WATCH.paused) Sound.stopBed(0.5); else if (!WATCH.done) Sound.startBed('film', 0.9); }
  if (WATCH.video && WATCH.paused) try { WATCH.video.pause(); } catch (e) { /* ignore */ }
};
ACT['w-uncomfortable'] = () => {
  if (WATCH && !WATCH.paused) { const b = $('#w-pause'); if (b) ACT['w-pause'](b); }
  openSheet(`<h2>That’s okay.</h2><p class="muted">You can stop at any time, and that’s useful information too.</p><div class="btn-row" style="flex-direction:column;align-items:stretch"><button class="btn primary" data-act="w-breathe">Try a minute of breathing</button><button class="btn ghost" data-act="w-stop">Stop the session</button><button class="btn quiet" data-act="w-resume">Keep watching</button></div>`, { label: 'Feeling uncomfortable' });
};
ACT['w-breathe'] = () => { closeSheet(); openBreath({ pattern: 'gentle' }); };
ACT['w-resume'] = () => { closeSheet(); const b = $('#w-pause'); if (WATCH && WATCH.paused && b) ACT['w-pause'](b); };
ACT['w-stop'] = () => {
  closeSheet();
  S.study.sessions.push({ id: FLOW.id, at: FLOW.startedAt, condition: FLOW.condition, pre: { ...FLOW.pre }, post: null, watchedSec: Math.round(FLOW.watched), completed: false, stoppedEarly: true, ff: FLOW.ff });
  save(); stopWatch(); FLOW = null; toast('Session stopped. Thank you.'); go('study');
};
ACT['w-finish'] = () => { stopWatch(); nextStep(); };

STEP.post = () => `<p class="flow-kicker">After watching</p><h1>How do you feel now?</h1><p class="muted">Rate each one fresh, without trying to remember your earlier answers.</p>
  ${C.vas.map(v => vasHTML({ id: v.id, q: v.q, lo: v.lo, hi: v.hi, value: FLOW.post[v.id] })).join('')}
  <div class="vas-q">Did you notice any tingling sensations, for example on your scalp or neck?</div>
  <div class="chips" role="radiogroup" aria-label="Tingles">${[['none', 'None'], ['some', 'A little'], ['strong', 'A lot']].map(([k, n]) => `<button class="chip" role="radio" aria-checked="${FLOW.tingles === k}" data-act="post-tingles" data-v="${k}">${n}</button>`).join('')}</div>
  ${vasHTML({ id: 'pleasant', q: 'How pleasant was the film?', lo: 'Not at all pleasant', hi: 'Extremely pleasant', value: FLOW.post.pleasant })}
  <div class="vas-q">Were you interrupted while watching?</div>
  <div class="chips" role="radiogroup" aria-label="Interruptions">${[['no', 'No'], ['brief', 'Briefly'], ['yes', 'Yes, a lot']].map(([k, n]) => `<button class="chip" role="radio" aria-checked="${FLOW.interrupted === k}" data-act="post-int" data-v="${k}">${n}</button>`).join('')}</div>
  <div style="margin-top:28px"><button class="btn primary" data-act="post-ok" id="post-ok" disabled>See my results</button><p class="small faint" id="post-hint" style="margin-top:10px">Answer each question to see your results.</p></div>`;
function postReady() { const b = $('#post-ok'); if (b && FLOW) { b.disabled = !(C.vas.every(v => FLOW.post[v.id] != null) && FLOW.tingles && FLOW.post.pleasant != null && FLOW.interrupted); const h = $('#post-hint'); if (h) h.hidden = !b.disabled; } }
MOUNT.post = el => { mountVAS(el, (id, val) => { FLOW.post[id] = val; postReady(); }); postReady(); };
ACT['post-tingles'] = el => { FLOW.tingles = el.dataset.v; selectInGroup(el); postReady(); };
ACT['post-int'] = el => { FLOW.interrupted = el.dataset.v; selectInGroup(el); postReady(); };
ACT['post-ok'] = () => {
  const s = { id: FLOW.id, at: FLOW.startedAt, condition: FLOW.condition, pre: { ...FLOW.pre },
    post: { anx: FLOW.post.anx, str: FLOW.post.str, rel: FLOW.post.rel, pleasant: FLOW.post.pleasant },
    tingles: FLOW.tingles, interrupted: FLOW.interrupted, watchedSec: Math.round(FLOW.watched), completed: true, ff: FLOW.ff };
  S.study.sessions.push(s);
  const L = dayLog(); L.study = (L.study || 0) + 1;
  save();
  if (!s.ff) { const at = new Date(s.at); at.setMinutes(0, 0, 0); queueRecord({ type: 'session', session: { id: s.id, hour: at.toISOString(), condition: s.condition, pre: s.pre, post: s.post, tingles: s.tingles, interrupted: s.interrupted, watchedSec: s.watchedSec } }); }
  nextStep();
};
STEP.result = () => {
  FLOW.finished = true;
  const s = S.study.sessions[S.study.sessions.length - 1];
  if (!s || !s.post) return '<h1>Session complete</h1>';
  const d = s.pre.anx - s.post.anx;
  const lead = d >= 10 ? `Your anxiety rating dropped ${d} points.` : d > 0 ? `Your anxiety rating eased by ${d} points.` : d === 0 ? 'Your anxiety rating stayed the same.' : `Your anxiety rating rose ${-d} points.`;
  const due = S.study.followupDue;
  return `<p class="flow-kicker">Your results</p><h1>Session complete</h1><p class="result-lead">${lead}</p>
    <div class="chart-card"><p>Before and after the film, on the 0–100 scales.</p>${sessionChart(s)}</div>
    ${d < 0 ? '<p class="muted">That happens sometimes, and it’s valuable to know. If you’re still feeling tense, a minute of breathing can help.</p><button class="btn ghost" data-act="breathe" data-pattern="gentle">Breathe for a minute</button>' : ''}
    <p class="muted">${CFG.study.collectionEnabled && !s.ff ? 'Your anonymous answers are on their way to the SCU research team.' : 'Saved on this device. Data collection stays off until IRB approval.'}</p>
    ${due ? `<p class="muted">Your two-week check-in opens on ${esc(fmt.long(fromKey(due)))}. Watching a few times before then gives the best picture.</p>` : ''}
    <div class="btn-row"><a class="btn primary" href="#/study" data-act="flow-exit">Done</a>${due ? `<button class="btn ghost" data-act="study-reminder">${icon('calendar')}Remind me</button>` : ''}</div>`;
};
ACT['study-reminder'] = () => {
  const due = S.study.followupDue; if (!due) return;
  const start = fromKey(due); start.setHours(9, 0, 0, 0);
  icsDownload({ name: 'scu-study-checkin.ics', title: 'SCU study: two-week check-in', start, desc: 'Your one-minute vicarious massage study check-in.', url: appUrl('#/study/session?mode=followup') });
  toast('Reminder downloaded');
};

/* ---------- Data queue (inactive until both keys are on) ---------- */
function queueRecord(rec) {
  if (!CFG.study.collectionEnabled || !S.study.consent || !S.study.pid) return;
  S.study.queue.push(Object.assign({ pid: S.study.pid, consentVersion: S.study.consent.version, appVersion: APP_VERSION }, rec));
  save(); flushQueue();
}
async function flushQueue() {
  if (!CFG.study.collectionEnabled || !S.study.queue.length || (navigator.onLine === false)) return;
  for (const rec of S.study.queue.slice()) {
    try {
      const r = await fetch(CFG.study.endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rec) });
      if (r.ok || r.status === 400 || r.status === 403 || r.status === 409) S.study.queue = S.study.queue.filter(x => x !== rec);
      else break;
    } catch (e) { break; }
  }
  save();
}
ACT['study-withdraw'] = () => openSheet(`<h2>Withdraw from the study?</h2><p class="muted">This deletes your study answers from this device${CFG.study.collectionEnabled ? ' and asks the study server to delete anything it received' : ''}. Your daily practices and reflections are not affected.</p><div class="btn-row"><button class="btn primary" data-act="study-withdraw-ok">Withdraw and delete</button><button class="btn ghost" data-act="sheet-close">Cancel</button></div>`, { label: 'Withdraw from study' });
ACT['study-withdraw-ok'] = async () => {
  const pid = S.study.pid;
  if (pid && CFG.study.collectionEnabled) { try { await fetch(CFG.study.withdrawEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pid }) }); } catch (e) { /* offline */ } }
  S.study = freshState().study; FLOW = null; save(); closeSheet(); toast('Withdrawn. Your study answers are deleted.'); render({ keepScroll: true });
};
