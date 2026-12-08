// Runs automatically before every `firebase deploy` (see "predeploy" in firebase.json).
// Gives app/sw.js a fresh CACHE_NAME so every deploy reaches phones as a new version
// and triggers the "New version available" banner. You never need to bump it by hand.
const fs = require('fs');
const path = require('path');

const swPath = path.join(__dirname, '..', 'app', 'sw.js');
const source = fs.readFileSync(swPath, 'utf8');

const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, ''); // e.g. 20261207T161530
const pattern = /const CACHE_NAME = '[^']*';/;

if (!pattern.test(source)) {
  console.error('stamp-sw-version: could not find "const CACHE_NAME = \'...\';" in app/sw.js');
  process.exit(1);
}

const updated = source.replace(pattern, `const CACHE_NAME = 'gitex-leadedex-${stamp}';`);
fs.writeFileSync(swPath, updated);
console.log(`stamp-sw-version: CACHE_NAME -> gitex-leadedex-${stamp}`);
