// POST /api/study-submit. Refuses everything unless both collection keys are on.
import { json, collectionOn, protocol, studyStore, cleanRecord, hourISO } from '../lib/study.mjs';

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { error: 'Use POST' });
  if (!collectionOn()) return json(403, { error: 'Study data collection is switched off until IRB approval.' });
  if (Number(req.headers.get('content-length') || 0) > 16384) return json(413, { error: 'Payload too large' });
  let body;
  try { body = await req.json(); } catch { return json(400, { error: 'Invalid JSON' }); }
  const r = cleanRecord(body);
  if (r.error) return json(400, { error: r.error });
  const rec = r.value, key = `${protocol()}/${rec.pid}/${rec.type}-${rec.id}`;
  const res = await studyStore(context).setJSON(key, { ...rec, protocol: protocol(), receivedHour: hourISO() }, { onlyIfNew: true });
  if (res && res.modified === false) return json(409, { error: 'Already received' });
  return json(201, { ok: true });
};
export const config = { path: '/api/study-submit' };
