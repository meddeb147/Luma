import { MongoClient } from 'mongodb';

// Un seul client réutilisé entre les requêtes (important sur Vercel / en dev avec le hot reload).
const g = globalThis;

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI missing (see .env.example)');
  if (!g._lumaClient) {
    g._lumaClient = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 }).connect();
    g._lumaClient.catch(() => { g._lumaClient = null; });
  }
  const client = await g._lumaClient;
  const db = client.db(process.env.MONGODB_DB || 'luma');
  if (!g._lumaIndexes) {
    g._lumaIndexes = Promise.all([
      db.collection('orders').createIndex({ createdAt: -1 }),
      db.collection('orders').createIndex({ status: 1, createdAt: -1 }),
      db.collection('orders').createIndex({ phone: 1 }),
      db.collection('messages').createIndex({ createdAt: -1 }),
      db.collection('orders').createIndex({ ref: 1 }, { unique: true }),
    ]).catch(() => { g._lumaIndexes = null; });
  }
  return db;
}
