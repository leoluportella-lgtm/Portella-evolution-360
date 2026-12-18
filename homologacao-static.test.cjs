const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const read = (file) => fs.readFileSync(file, 'utf8');
const index = read('index.html');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const cloud = read('cloud-sync.js');
const modules = read('modules.js');
const evolution = read('evolution.js');
const social = read('social.js');

function check(name, fn) {
  try { fn(); process.stdout.write('PASS ' + name + '\\n'); }
  catch (error) { process.stderr.write('FAIL ' + name + ': ' + error.message + '\\n'); process.exitCode = 1; }
}

check('inline application script parses before publication', () => {
  const open = index.indexOf('<script>');
  const close = index.indexOf('</script>', open);
  assert.ok(open >= 0 && close > open, 'main inline script is missing');
  new vm.Script(index.slice(open + 8, close), { filename: 'index.html:inline-script' });
});

check('PWA manifest is installable and standalone', () => {
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'pt-BR');
  assert.ok(manifest.start_url && manifest.scope);
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0);
  for (const icon of manifest.icons) assert.ok(fs.existsSync(icon.src), 'missing icon: ' + icon.src);
});

check('service worker is registered and updates clients', () => {
  assert.match(index, /navigator\.serviceWorker\.register\(['"]\.\/sw\.js/);
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /clients\.claim\(\)/);
  assert.match(sw, /caches\.delete\(key\)/);
  const registeredVersion = index.match(/serviceWorker\.register\(['"]\.\/sw\.js\?v=(\d+)/)?.[1];
  const cacheVersion = sw.match(/portella-evolution-360-v(\d+)/)?.[1];
  assert.ok(registeredVersion && cacheVersion, 'service worker versions must be declared');
  assert.equal(registeredVersion, cacheVersion, 'service worker URL and cache version must match');
});

check('every local script loaded by index is present in the PWA cache', () => {
  const refs = [...index.matchAll(/src=["']\.\/([^"']+\.js\?v=\d+)["']/g)].map(m => m[1]);
  assert.ok(refs.length >= 8, 'expected the application modules to be loaded');
  for (const ref of refs) {
    const file = ref.split('?')[0];
    assert.ok(fs.existsSync(file), 'missing script: ' + file);
    assert.ok(sw.includes(ref), 'script version is missing from service-worker cache: ' + ref);
  }
});

check('responsive layouts have mobile breakpoints', () => {
  assert.match(index, /@media\s*\(max-width:\s*850px\)/);
  assert.match(index, /@media\s*\(max-width:\s*480px\)/);
  assert.match(modules, /@media\s*\(max-width:/);
  assert.match(evolution, /@media\s*\(max-width:/);
  assert.match(social, /@media\s*\(max-width:/);
});

check('private media uses authenticated upload and signed display', () => {
  assert.match(cloud, /storage\.from\(mediaBucket\)\.upload\(/);
  assert.match(cloud, /createSignedUrl\(/);
  assert.match(cloud, /async function removeMedia\(/);
  assert.match(cloud, /async function migrateLocalMedia\(/);
  assert.match(cloud, /pe360-private-media/);
});

check('backup and restore have account and size guards', () => {
  assert.match(cloud, /format_version:\s*2/);
  assert.match(cloud, /exportOwnedMedia\(/);
  assert.match(cloud, /backup\.account\?\.id\s*!==\s*uid/);
  assert.match(cloud, /100\s*\*\s*1024\s*\*\s*1024/);
  assert.match(cloud, /30\s*\*\s*1024\s*\*\s*1024/);
  assert.match(cloud, /fetchAll/);
});

check('small profile-header photo is removed while the main photo editor remains', () => {
  assert.doesNotMatch(modules, /photoMarkup\\(photo,'pe-profile-photo-summary'/);
  assert.match(modules, /pe-photo-preview/);
  assert.match(modules, /pe-profile-belt-top[\\s\\S]*?pe-profile-rank-label[\\s\\S]*?pe-profile-full-name/);
});

check('athlete and teacher photo controls remain present', () => {
  assert.match(modules, /pe360_foto_perfil/);
  assert.match(modules, /pe-profile-camera/);
  assert.match(evolution, /pev-teacher-file/);
  assert.match(evolution, /pe360_professor_profile/);
});

check('Social page is populated by the dedicated module', () => {
  assert.match(index, /id=["']page-social["']/);
  assert.match(social, /querySelector\(['"]#page-social['"]\)/);
  assert.match(social, /root\.innerHTML\s*=/);
  assert.match(social, /data-st-tab/);
});

check('no server-only payment or Supabase secret is embedded in browser files', () => {
  const files = ['index.html', 'modules.js', 'advanced.js', 'cloud-sync.js', 'comercial.js',
    'evolution.js', 'evolution-graphs.js', 'layout.js', 'social.js', 'social-cloud.js'];
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(source, /SUPABASE_SERVICE_ROLE_KEY|INFINITEPAY_API_KEY\s*[:=]\s*["'][^"']+["']/,
      'possible server secret in ' + file);
  }
});


const academyMigration = read('supabase/migrations/20261218001000_restrict_academy_membership_mutations_to_rpc.sql');
check('academy membership writes are restricted to validated RPCs', () => {
  assert.match(academyMigration, /drop policy if exists .*invite athletes/i);
  assert.match(academyMigration, /drop policy if exists .*manage memberships/i);
  assert.match(academyMigration, /revoke insert, update, delete .*from anon, authenticated/i);
  assert.match(academyMigration, /grant select .*to authenticated/i);
});


check('calendar defaults and month counters use device local date', () => {
  assert.match(index, /const localDate=\(\)=>/);
  assert.match(index, /const month=localDate\(\)\.slice\(0,7\)/);
  assert.match(index, /const today=localDate\(\)/);
  assert.doesNotMatch(index, /new Date\(\)\.toISOString\(\)\.slice\(0,[107]\)/);
});

if (process.exitCode) process.exit(process.exitCode);
