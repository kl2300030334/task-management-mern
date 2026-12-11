import 'dotenv/config';
import mongoose from 'mongoose';

// Import models so collections are registered before listing.
await import('./src/models/User.js');
await import('./src/models/Task.js');

const uri = (process.env.MONGO_URI || '').trim();

// Extract db name from URI path without printing credentials
const afterScheme = uri.slice(uri.indexOf('://') + 3);
const slash = afterScheme.indexOf('/');
const pathAndQuery = slash === -1 ? '' : afterScheme.slice(slash + 1);
const dbFromUri = (pathAndQuery.split('?')[0] || '').trim();

await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
console.log('connected db name:', mongoose.connection.name);
console.log('db name in URI path:', dbFromUri || '(empty -> driver default/name)');

const cols = await mongoose.connection.db.listCollections().toArray();
console.log('collections:', cols.map(c => c.name).join(', ') || '(none yet)');

for (const c of cols) {
  if (!c.name.startsWith('system.')) {
    const count = await mongoose.connection.db.collection(c.name).countDocuments();
    console.log(`  ${c.name}: ${count} document(s)`);
  }
}

await mongoose.disconnect();
console.log('DB CHECK OK');
