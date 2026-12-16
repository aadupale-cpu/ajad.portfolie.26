import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSavedPlannerState } from './savedPlannerState.js';

test('restores a saved plan with no items', () => {
  assert.deepEqual(parseSavedPlannerState('{"items":[]}'), { items: [] });
});

test('ignores saved data without an item array', () => {
  assert.equal(parseSavedPlannerState(null), null);
  assert.equal(parseSavedPlannerState('{"items":"invalid"}'), null);
});

test('surfaces malformed saved JSON to the caller', () => {
  assert.throws(() => parseSavedPlannerState('{'), SyntaxError);
});
