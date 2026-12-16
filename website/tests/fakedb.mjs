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
        $regex: () => new RegExp(x, v.$options || '').test(String(d ?? '')), $options: () => true,
      })[op]());
    }
    if (v instanceof ObjectId) return String(d) === String(v);
    return d === v;
  });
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
    if (d) Object.assign(d, u.$set);
    return { matchedCount: d ? 1 : 0 };
  }
  async findOneAndUpdate(q, u) {
    const d = this.docs.find((x) => match(x, q)); if (!d) return null;
    Object.assign(d, u.$set); for (const [k, v] of Object.entries(u.$push || {})) (d[k] ||= []).push(v);
    return d;
  }
  find(q) {
    let r = this.docs.filter((d) => match(d, q));
    const c = { sort: (s) => { const [k, dir] = Object.entries(s)[0]; r = [...r].sort((a, b) => (a[k] > b[k] ? dir : -dir)); return c; }, skip: (n) => { r = r.slice(n); return c; }, limit: (n) => { r = r.slice(0, n); return c; }, toArray: async () => r };
    return c;
  }
}
export function installFakeDb() {
  const cols = {};
  const db = { collection: (n) => (cols[n] ||= new Col()) };
  process.env.MONGODB_URI = 'mongodb://fake';
  globalThis._lumaClient = Promise.resolve({ db: () => db });
  globalThis._lumaIndexes = Promise.resolve();
  return db;
}
