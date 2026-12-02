const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '../../app/static/app.js'), 'utf8');
function configuration() {
  const end = source.indexOf('const filters=');
  assert.ok(end > 0);
  const context = { document: { querySelector: () => ({ value: 'de' }) } };
  return vm.runInNewContext(source.slice(0, end) + '\n({ fields, cols })', context);
}

test('results omit Fraktion but retain other columns and faction filter', () => {
  const { fields, cols } = configuration();
  assert.equal(fields.fraktion, 'Fraktion');
  assert.deepEqual(Object.keys(cols), [
    'name', 'rat', 'partei', 'kanton', 'geschlecht', 'email',
    'socialmedia', 'social_parliament', 'social_party', 'social_personal'
  ]);
});

test('full CSV export retains faction header and value', () => {
  const start = source.indexOf('function exportAllMembers()');
  const end = source.indexOf('document.querySelector("#export-all")', start);
  assert.ok(start >= 0 && end > start);
  let csv;
  const context = {
    all: [{ id: 1, name: 'Example', rat: 'Nationalrat', fraktion: 'Example faction' }],
    councilLabel: m => m.rat,
    language: { value: 'de' },
    Blob: class { constructor(parts) { csv = parts.join(''); } },
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    document: { createElement: () => ({ click() {}, remove() {} }), body: { append() {} } },
    setTimeout() {},
    debug() {}
  };
  vm.runInNewContext(source.slice(start, end) + '\nexportAllMembers();', context);
  assert.match(csv.split('\r\n')[0], /"Fraktion"/);
  assert.match(csv.split('\r\n')[1], /"Example faction"/);
});
