// GET /api/study-stats. Anonymous aggregates, suppressed below 10 participants (and cells below 5).
import { json, collectionOn, protocol, studyStore, readAll, summarize } from '../lib/study.mjs';

export default async (req, context) => {
  if (req.method !== 'GET') return json(405, { error: 'Use GET' });
  if (!collectionOn()) return json(403, { error: 'Study data collection is switched off until IRB approval.' });
  const recs = await readAll(studyStore(context), `${protocol()}/`);
  const sessions = recs.filter(r => r.type === 'session' && r.session);
  const participants = new Set(recs.map(r => r.pid)).size;
  if (participants < 10) return json(200, { suppressed: true, participants, sessions: sessions.length });
  const change = (list, k) => summarize(list.map(r => r.session.post[k] - r.session.pre[k]));
  const cell = list => (list.length < 5 ? { n: list.length, suppressed: true } : { n: list.length, anx: change(list, 'anx'), str: change(list, 'str'), rel: change(list, 'rel') });
  const base = recs.filter(r => r.type === 'gad7' && r.gad7 && r.gad7.kind === 'baseline');
  return json(200, {
    suppressed: false, participants, sessions: sessions.length,
    byCondition: { massage: cell(sessions.filter(r => r.session.condition === 'massage')), control: cell(sessions.filter(r => r.session.condition === 'control')) },
    byTingles: { none: cell(sessions.filter(r => r.session.tingles === 'none')), some: cell(sessions.filter(r => r.session.tingles === 'some')), strong: cell(sessions.filter(r => r.session.tingles === 'strong')) },
    gad7Baseline: base.length >= 5 ? summarize(base.map(r => r.gad7.score)) : null
  });
};
export const config = { path: '/api/study-stats' };
