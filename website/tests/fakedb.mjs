// Minimal in-memory stand-in for the MongoDB driver (only what the app uses).
import { ObjectId } from 'mongodb';
const get = (o, k) => k.split('.').reduce((a, p) => (a == null ? a : a[p]), o);
function match(doc, q) {
  return Object.entries(q || {}).every(([k, v]) => {
    if (k === '$or') return v.some((x) => match(doc, x));
    const d = get(doc, k);
    if (v && typeof v === 'object' && !(v instanceof Date) && !(v instanceof ObjectId)) {
      return Object.entries(v).every(([op, x]) => ({
        $gt: () => d > x, $gte: () => d >= x, $lte: () => d <= x, $ne: () => d !== x,
        $in: () => x.some((y) => String(y) === String(d)), $exists: () => (d !== undefined) === x,
        $regex: () => new RegExp(x, v.$options || '').test(String(d ?? '')), $options: () => true,
      })[op]());
    }
    if (v instanceof ObjectId) return String(d) === String(v);
    return d === v;
  });
}
const setPath = (o, k, v) => { const ps = k.split('.'); let c = o; for (const p of ps.slice(0, -1)) c = c[p] ??= {}; c[ps.at(-1)] = v; };
function apply(d, u) {
  for (const [k, v] of Object.entries(u.$set || {})) setPath(d, k, v);
  for (const [k, v] of Object.entries(u.$push || {})) (d[k] ||= []).push(v);
}
class Col {
  docs = [];
  async createIndex() {}
  async insertOne(d) { const doc = { _id: new ObjectId(), ...d }; this.docs.push(doc); return { insertedId: doc._id }; }
  async findOne(q) { return this.docs.find((d) => match(d, q)) || null; }
  async countDocuments(q) { return this.docs.filter((d) => match(d, q)).length; }
  async updateOne(q, u, o = {}) {
    let d = this.docs.find((x) => match(x, q));
    if (!d && o.upsert) { d = { _id: q._id ?? new ObjectId(), ...u.$setOnInsert }; this.docs.push(d); }
    if (d) apply(d, u);
    return { matchedCount: d ? 1 : 0 };
  }
  async updateMany(q, u) { const r = this.docs.filter((x) => match(x, q)); r.forEach((d) => apply(d, u)); return { matchedCount: r.length }; }
  async replaceOne(q, r, o = {}) { const i = this.docs.findIndex((x) => match(x, q)); if (i >= 0) this.docs[i] = { _id: this.docs[i]._id, ...r }; else if (o.upsert) this.docs.push({ _id: q._id, ...r }); }
  async deleteOne(q) { const i = this.docs.findIndex((x) => match(x, q)); if (i >= 0) this.docs.splice(i, 1); }
  async bulkWrite(ops) { for (const op of ops) { if (op.replaceOne) await this.replaceOne(op.replaceOne.filter, op.replacement ?? op.replaceOne.replacement, op.replaceOne); else if (op.deleteOne) await this.deleteOne(op.deleteOne.filter); } }
  async deleteMany(q) { const n = this.docs.length; this.docs = this.docs.filter((x) => !match(x, q)); return { deletedCount: n - this.docs.length }; }
  async findOneAndUpdate(q, u, o = {}) {
    let r = this.docs.filter((x) => match(x, q));
    if (o.sort) { const [k, dir] = Object.entries(o.sort)[0]; r = r.sort((a, b) => (get(a, k) > get(b, k) ? dir : -dir)); }
    const d = r[0]; if (!d) return null;
    apply(d, u);
    return d;
  }
  find(q) {
    let r = this.docs.filter((d) => match(d, q));
    const c = { sort: (s) => { const [k, dir] = Object.entries(s)[0]; r = [...r].sort((a, b) => (get(a, k) > get(b, k) ? dir : -dir)); return c; }, skip: (n) => { r = r.slice(n); return c; }, limit: (n) => { r = r.slice(0, n); return c; }, toArray: async () => r };
    return c;
  }
}
export function installFakeDb() {
  if (globalThis.__lumaFakeDb) return globalThis.__lumaFakeDb;
  const cols = {};
  const db = { collection: (n) => (cols[n] ||= new Col()) };
  process.env.MONGODB_URI = 'mongodb://fake';
  globalThis._lumaClient = Promise.resolve({ db: () => db });
  globalThis._lumaIndexes = Promise.resolve();
  globalThis.__lumaFakeDb = db;
  return db;
}
