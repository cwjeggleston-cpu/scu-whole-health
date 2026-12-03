/* Shared helpers for the Vicarious Massage study functions.
   Collection is OFF unless STUDY_COLLECTION_ENABLED=true AND IRB_PROTOCOL_ID is set. */
import { getStore, getDeployStore } from '@netlify/blobs';
import { timingSafeEqual } from 'node:crypto';

export const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
export const env = k => {
  try { if (globalThis.Netlify && Netlify.env) { const v = Netlify.env.get(k); if (v !== undefined) return v; } } catch (e) { /* fall through */ }
  return process.env[k];
};
export const collectionOn = () => env('STUDY_COLLECTION_ENABLED') === 'true' && !!protocol();
export const protocol = () => String(env('IRB_PROTOCOL_ID') || '').replace(/[^\w.-]/g, '').slice(0, 64);

// Production uses the site-wide store; previews and branch deploys use an isolated deploy store,
// so test traffic never mixes with real participant data.
export function studyStore(context) {
  const ctx = context && context.deploy && context.deploy.context;
  return ctx === 'production' ? getStore({ name: 'vm-study', consistency: 'strong' }) : getDeployStore('vm-study');
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const v100 = x => Number.isInteger(x) && x >= 0 && x <= 100;
const oneOf = (x, list) => (list.includes(x) ? x : null);
export function hourISO(d = Date.now()) { const x = new Date(d); if (isNaN(x)) return new Date(Math.floor(Date.now() / 3600000) * 3600000).toISOString(); x.setUTCMinutes(0, 0, 0); return x.toISOString(); }
export const isUUID = s => UUID.test(String(s || ''));

// Whitelist and validate everything. Unknown fields are dropped; nothing identifying is accepted.
export function cleanRecord(b) {
  if (!b || typeof b !== 'object') return { error: 'Invalid body' };
  if (!isUUID(b.pid)) return { error: 'Invalid participant code' };
  const base = { pid: String(b.pid).toLowerCase(), consentVersion: String(b.consentVersion || '').slice(0, 40), appVersion: String(b.appVersion || '').slice(0, 20) };
  if (b.type === 'gad7') {
    const g = b.gad7 || {};
    if (!Array.isArray(g.items) || g.items.length !== 7 || !g.items.every(i => Number.isInteger(i) && i >= 0 && i <= 3)) return { error: 'Invalid GAD-7 answers' };
    const kind = oneOf(g.kind, ['baseline', 'followup']);
    if (!kind) return { error: 'Invalid GAD-7 kind' };
    const hour = hourISO(g.at || Date.now());
    return { value: { ...base, type: 'gad7', id: `${kind}-${hour.slice(0, 13)}`, gad7: { kind, items: g.items, score: g.items.reduce((a, c) => a + c, 0), difficulty: Number.isInteger(g.difficulty) && g.difficulty >= 0 && g.difficulty <= 3 ? g.difficulty : null, hour } } };
  }
  const s = b.session || {}, pre = s.pre || {}, post = s.post || {};
  if (!isUUID(s.id)) return { error: 'Invalid session id' };
  if (![pre.anx, pre.str, pre.rel, post.anx, post.str, post.rel].every(v100)) return { error: 'Ratings must be whole numbers from 0 to 100' };
  return { value: { ...base, type: 'session', id: String(s.id).toLowerCase(), session: {
    hour: hourISO(s.hour || Date.now()), condition: oneOf(s.condition, ['massage', 'control']),
    pre: { anx: pre.anx, str: pre.str, rel: pre.rel }, post: { anx: post.anx, str: post.str, rel: post.rel, pleasant: v100(post.pleasant) ? post.pleasant : null },
    tingles: oneOf(s.tingles, ['none', 'some', 'strong']), interrupted: oneOf(s.interrupted, ['no', 'brief', 'yes']),
    watchedSec: Number.isInteger(s.watchedSec) ? Math.max(0, Math.min(s.watchedSec, 7200)) : null } } };
}
export function safeEqual(a, b) { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); }
export async function readAll(store, prefix) {
  const { blobs } = await store.list(prefix ? { prefix } : undefined);
  const out = [];
  for (const b of blobs.slice(0, 5000)) { const v = await store.get(b.key, { type: 'json' }); if (v) out.push(v); }
  return out;
}
export function summarize(values) {
  const n = values.length; if (!n) return null;
  const m = values.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(values.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)) : 0;
  const half = n > 1 ? 1.96 * sd / Math.sqrt(n) : 0;
  return { n, mean: +m.toFixed(2), sd: +sd.toFixed(2), lo: +(m - half).toFixed(2), hi: +(m + half).toFixed(2) };
}
