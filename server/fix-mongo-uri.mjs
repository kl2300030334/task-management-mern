import { readFileSync, writeFileSync } from 'fs';

const envPath = new URL('./.env', import.meta.url);
const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);

let changed = false;
const out = lines.map((line) => {
  const m = line.match(/^(\s*MONGO_URI\s*=\s*)(.*)$/);
  if (!m) return line;

  const uri = m[2].trim();
  const schemeEnd = uri.indexOf('://');
  const scheme = uri.slice(0, schemeEnd + 3); // mongodb+srv://
  const rest = uri.slice(schemeEnd + 3);
  const slash = rest.indexOf('/');
  const authority = slash === -1 ? rest : rest.slice(0, slash);
  const pathAndQuery = slash === -1 ? '' : rest.slice(slash); // /dbname?query

  // Userinfo ends at the LAST '@' (host follows it)
  const lastAt = authority.lastIndexOf('@');
  if (lastAt === -1) return line;
  const userinfo = authority.slice(0, lastAt);
  const host = authority.slice(lastAt + 1);

  const colon = userinfo.indexOf(':');
  if (colon === -1) return line;
  const username = userinfo.slice(0, colon);
  const password = userinfo.slice(colon + 1);

  const newUri = `${scheme}${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}${pathAndQuery}`;
  if (newUri !== uri) changed = true;
  return m[1] + newUri;
});

writeFileSync(envPath, out.join('\n'));
console.log(changed ? 'MONGO_URI rewritten with URL-encoded credentials.' : 'MONGO_URI unchanged (already encoded).');
