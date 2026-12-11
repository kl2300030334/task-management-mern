import 'dotenv/config';

const uri = (process.env.MONGO_URI || '').trim();
const report = (label, value) => console.log(label, value);

// Locate authority (between :// and first /)
const schemeEnd = uri.indexOf('://');
const afterScheme = uri.slice(schemeEnd + 3);
const slashIdx = afterScheme.indexOf('/');
const authority = slashIdx === -1 ? afterScheme : afterScheme.slice(0, slashIdx);
const atCount = (authority.match(/@/g) || []).length;
const lastAt = authority.lastIndexOf('@');
const userinfo = lastAt === -1 ? '' : authority.slice(0, lastAt);
const host = lastAt === -1 ? authority : authority.slice(lastAt + 1);
const colonIdx = userinfo.indexOf(':');
const username = colonIdx === -1 ? userinfo : userinfo.slice(0, colonIdx);
const password = colonIdx === -1 ? '' : userinfo.slice(colonIdx + 1);

report('atCountInAuthority (>1 means unescaped @ in password):', atCount);
report('userinfo colonCount:', (userinfo.match(/:/g) || []).length);
report('username length:', username.length);
report('password length:', password.length);
report('host length:', host.length);
report('host has underscore:', host.includes('_'));
report('host has port colon:', host.includes(':'));
report('host looks like hostname:', /^[a-zA-Z0-9.-]+(:\d+)?$/.test(host));
report('uri has angle brackets < >:', uri.includes('<') || uri.includes('>'));
report('uri has # :', uri.includes('#'));
report('uri has spaces:', uri.includes(' '));
report('uri has non-ascii:', /[^\x00-\x7F]/.test(uri));
report('uri has bad percent-encoding (% not followed by 2 hex):', /%(?![0-9A-Fa-f]{2})/.test(uri));
report('password raw special chars [@ : / ? # %]:', /[@:\/?#%]/.test(password));
report('username raw special chars [@ : / ? # % < >]:', /[@:\/?#%<>]/.test(username));
report('password has % (encoded?):', password.includes('%'));
report('query string present:', uri.includes('?'));
report('db segment empty after slash:', slashIdx === afterScheme.length - 1);
