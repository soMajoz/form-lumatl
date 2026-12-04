import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
vm.runInNewContext(readFileSync(new URL('../public/data.js', import.meta.url), 'utf8'), context);
let id = 0;
const normalize = value => JSON.parse(JSON.stringify(context.window.FormDataStore.normalize(value, ['list', 'basket'], () => `generated-${++id}`)));

test('distinguishes missing data from a deliberately empty workspace', () => {
  assert.equal(normalize(null), null);
  assert.equal(normalize({}), null);
  assert.deepEqual(normalize([]), []);
});
test('repairs duplicate list and task identifiers', () => {
  const result = normalize([
    { id: 'same', name: 'One', tasks: [{ id: 't', text: 'A', done: false }, { id: 't', text: 'B', done: true }] },
    { id: 'same', name: 'Two', tasks: [] },
  ]);
  assert.notEqual(result[0].id, result[1].id);
  assert.notEqual(result[0].tasks[0].id, result[0].tasks[1].id);
  assert.deepEqual(result[0].tasks.map(t => t.text), ['A', 'B']);
});
test('keeps valid records while rejecting malformed stored tasks', () => {
  const result = normalize([null, {}, { name: '  Food ', icon: 'unknown', tasks: [
    { text: '  Coffee ', done: false }, { text: '', done: false }, { text: 'Invalid', done: 'yes' }, null,
  ] }]);
  assert.equal(result.length, 1);
  assert.equal(result[0].name, 'Food');
  assert.equal(result[0].icon, 'list');
  assert.equal(result[0].tasks.length, 1);
  assert.equal(result[0].tasks[0].text, 'Coffee');
});
test('bounds persisted text and preserves completion', () => {
  const [list] = normalize([{ name: 'x'.repeat(200), icon: 'basket', tasks: [{ text: 'y'.repeat(1000), done: true }] }]);
  assert.equal(list.name.length, 80);
  assert.equal(list.tasks[0].text.length, 500);
  assert.equal(list.tasks[0].done, true);
  assert.equal(list.icon, 'basket');
});
