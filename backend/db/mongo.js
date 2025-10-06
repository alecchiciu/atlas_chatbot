import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'atlas_cnb';

if (!uri) {
  console.warn('MONGODB_URI not set. MongoDB will not be connected.');
}

let client;
let db;

export async function getDb() {
  if (!uri) throw new Error('MONGODB_URI not configured');
  if (db) return db;
  client = new MongoClient(uri, { minPoolSize: 1, maxPoolSize: 5 });
  await client.connect();
  db = client.db(dbName);
  return db;
}

export async function closeMongo() {
  if (client) await client.close();
  client = undefined;
  db = undefined;
}

