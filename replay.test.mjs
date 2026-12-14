import assert from 'node:assert/strict';
import { snapshot } from './incident.js';

const lastOnline = snapshot(23)[4];
for (let minute = 24; minute < 48; minute++) {
  assert.deepEqual(snapshot(minute)[4], lastOnline);
}
assert.notDeepEqual(snapshot(48)[4], lastOnline);
assert.deepEqual(snapshot(36)[3], [90, 95, 7]);
assert.deepEqual(snapshot(60), snapshot(0));
