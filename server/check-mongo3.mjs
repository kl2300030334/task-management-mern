import 'dotenv/config';
import mongoose from 'mongoose';

const uri = (process.env.MONGO_URI || '').trim();

const schemeEnd = uri.indexOf('://');
const scheme = uri.slice(0, schemeEnd + 3);
const rest = uri.slice(schemeEnd + 3);
const slashIdx = rest.indexOf('/');
const authority = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
const pathAndQuery = slashIdx === -1 ? '' : rest.slice(slashIdx);

const qIdx = pathAndQuery.indexOf('?');
const dbPart = qIdx === -1 ? pathAndQuery : pathAndQuery.slice(0, qIdx);
const queryPart = qIdx === -1 ? '' : pathAndQuery.slice(qIdx + 1);
const params = new URLSearchParams(queryPart);

console.log('scheme:', scheme === 'mongodb+srv://' ? 'mongodb+srv' : 'mongodb');
console.log('has slash after host:', slashIdx !== -1);
console.log('db segment (value):', JSON.stringify(dbPart.slice(1)));
console.log('query keys:', [...params.keys()].join(', ') || '(none)');
console.log('authSource in query:', params.get('authSource') || '(none)');
console.log('atCount in authority:', (authority.match(/@/g) || []).length);
console.log('authority length:', authority.length);

// Try 1: as-is
async function attempt(label, connectUri, opts) {
  try {
    await mongoose.connect(connectUri, { serverSelectionTimeoutMS: 8000, ...opts });
    console.log(label, 'OK host=', mongoose.connection.host, 'db=', mongoose.connection.name);
    await mongoose.disconnect();
    return true;
  } catch (e) {
    console.log(label, 'FAILED:', e.message);
    await mongoose.disconnect().catch(() => {});
    return false;
  }
}

console.log('\n--- Attempt 1: as-is ---');
await attempt('as-is', uri, {});

console.log('\n--- Attempt 2: authSource=admin (option, .env unchanged) ---');
await attempt('authSource=admin', uri, { authSource: 'admin' });

console.log('\n--- Attempt 3: authSource=admin + dbName=task-manager ---');
await attempt('admin+dbName', uri, { authSource: 'admin', dbName: 'task-manager' });
