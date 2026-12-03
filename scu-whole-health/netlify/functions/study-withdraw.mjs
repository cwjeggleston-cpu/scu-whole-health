// POST /api/study-withdraw {pid}. Deletes every record for that participant code. Works even after collection closes.
import { json, studyStore, isUUID } from '../lib/study.mjs';

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { error: 'Use POST' });
  let body;
  try { body = await req.json(); } catch { return json(400, { error: 'Invalid JSON' }); }
  const pid = String((body && body.pid) || '').toLowerCase();
  if (!isUUID(pid)) return json(400, { error: 'Invalid participant code' });
  const store = studyStore(context);
  const { blobs } = await store.list();
  const mine = blobs.filter(b => b.key.split('/')[1] === pid);
  for (const b of mine) await store.delete(b.key);
  return json(200, { ok: true, deleted: mine.length });
};
export const config = { path: '/api/study-withdraw' };
