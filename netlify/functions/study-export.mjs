// GET /api/study-export with header "Authorization: Bearer <STUDY_ADMIN_TOKEN>". CSV for the research team.
import { protocol, studyStore, readAll, safeEqual, env } from '../lib/study.mjs';

export default async (req, context) => {
  const token = env('STUDY_ADMIN_TOKEN') || '';
  const auth = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (token.length < 24 || !safeEqual(auth, token)) return new Response('Unauthorized', { status: 401, headers: { 'cache-control': 'no-store' } });
  if (!protocol()) return new Response('No IRB protocol configured', { status: 409, headers: { 'cache-control': 'no-store' } });
  const recs = await readAll(studyStore(context), `${protocol()}/`);
  const cols = ['protocol', 'pid', 'type', 'id', 'consent_version', 'app_version', 'hour', 'condition', 'pre_anx', 'pre_str', 'pre_rel', 'post_anx', 'post_str', 'post_rel', 'pleasant', 'tingles', 'interrupted', 'watched_sec', 'gad7_kind', 'gad7_score', 'gad7_items', 'gad7_difficulty'];
  const rows = recs.map(r => {
    const s = r.session || {}, g = r.gad7 || {}, pre = s.pre || {}, post = s.post || {};
    return [r.protocol, r.pid, r.type, r.id, r.consentVersion, r.appVersion, s.hour || g.hour, s.condition, pre.anx, pre.str, pre.rel, post.anx, post.str, post.rel, post.pleasant, s.tingles, s.interrupted, s.watchedSec, g.kind, g.score, g.items ? g.items.join(' ') : '', g.difficulty];
  });
  const csv = [cols.join(','), ...rows.map(r => r.map(v => (v == null ? '' : `"${String(v).replace(/"/g, '""')}"`)).join(','))].join('\n');
  return new Response(csv, { status: 200, headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="vm-study-${protocol()}.csv"`, 'cache-control': 'no-store' } });
};
export const config = { path: '/api/study-export' };
