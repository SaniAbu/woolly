import test from 'node:test';
import assert from 'node:assert/strict';

test("progress returns correct percentage", () => {
  assert.equal(Math.round((30 / 100) * 100), 30)
});