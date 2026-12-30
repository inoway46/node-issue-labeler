const assert = require('node:assert/strict');
const fs = require('node:fs');
const resolve = require(process.argv[2]);
const before = fs.readFileSync('checks/before.yml', 'utf8');
const after = fs.readFileSync('.github/label-pr-config.yml', 'utf8');
const cases = [
  [['lib/fs.js'], ['fs', 'needs-ci']],
  [['lib/worker_threads.js'], ['needs-ci', 'worker']],
  [['lib/test.js'], ['needs-ci', 'test_runner']],
  [['lib/http2.js', 'lib/stream.js'], ['http2', 'needs-ci', 'stream']],
  [['doc/api/fs.md'], ['doc', 'fs']],
  [['doc/api/fs.md', 'doc/api/http.md'], ['doc']],
  [['.github/workflows/example.yml'], ['meta']],
];
const report = ['| Files | Before | After |', '|---|---|---|'];
for (const [paths, expected] of cases) {
  const a = resolve(paths, 'main', before).sort();
  const b = resolve(paths, 'main', after).sort();
  report.push('| ' + [paths, a, b].map(items => items.join(', ')).join(' | ') + ' |');
  assert.deepEqual(a, expected, paths.join());
  assert.deepEqual(b, a, paths.join());
}
console.log(report.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.join('\n') + '\n');
