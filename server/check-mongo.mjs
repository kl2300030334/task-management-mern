import 'dotenv/config';
import { MongoClient } from 'mongodb';
import mongoose from 'mongoose';

const uri = (process.env.MONGO_URI || '').trim();
console.log('MONGO_URI present:', Boolean(uri), 'length:', uri.length);
console.log('starts mongodb+srv://', uri.startsWith('mongodb+srv://'));
console.log('starts mongodb://', uri.startsWith('mongodb://'));

// Check for common invisible problems without printing secrets
const afterScheme = uri.replace(/^mongodb(\+srv)?:\/\//, '');
const slash = afterScheme.indexOf('/');
console.log('has db path:', slash > -1 && slash < afterScheme.length - 1);
console.log('has @:', uri.includes('@'));
console.log('has spaces:', uri.includes(' '));
console.log('has quotes:', uri.includes('"') || uri.includes("'"));

try {
  const client = new MongoClient(uri);
  console.log('MongoClient constructed OK');
  await client.close().catch(() => {});
} catch (e) {
  console.log('MongoClient error:', e.message);
}

try {
  const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log('mongoose connect OK host=', conn.connection.host, 'db=', conn.connection.name);
  await mongoose.disconnect();
} catch (e) {
  console.log('mongoose error:', e.message);
}
