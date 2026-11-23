import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS, getScenario, incidentIndexAt } from '../src/scenarios.js';

const EXPECTED_INCIDENTS = [0, 1, 2, 3, 4, 5, 6, 7];

function assertPermutation(order) {
  assert.deepEqual([...order].sort((a, b) => a - b), EXPECTED_INCIDENTS);
}

test('exports exactly three structurally valid scenarios', () => {
  assert.equal(SCENARIOS.length, 3);
  assert.equal(new Set(SCENARIOS.map(({ id }) => id)).size, 3);

  for (const scenario of SCENARIOS) {
    assert.equal(typeof scenario.id, 'string');
    assert.equal(typeof scenario.title, 'string');
    assert.equal(typeof scenario.description, 'string');
    assert.equal(typeof scenario.goalId, 'string');
    assert.ok(scenario.start && typeof scenario.start === 'object');
    for (const key of ['money', 'flops', 'cooling', 'temperature', 'progress', 'rubins']) {
      assert.equal(typeof scenario.start[key], 'number', `${scenario.id}.start.${key}`);
    }
    assert.deepEqual(scenario.start.levels, [1, 1, 1, 1]);
    assert.equal(scenario.eventOrder.length, 8);
    assertPermutation(scenario.eventOrder);
  }
});

test('classic scenario preserves the original starting state and incident order', () => {
  const classic = getScenario('classic');
  assert.equal(classic.id, 'classic');
  assert.equal(classic.start.money, 1840);
  assert.equal(classic.start.progress, 12);
  assert.deepEqual(classic.start.levels, [1, 1, 1, 1]);
  assert.deepEqual(classic.eventOrder, EXPECTED_INCIDENTS);
});

test('non-classic scenarios have distinct resources, goals, and event orders', () => {
  const nonClassic = SCENARIOS.filter(({ id }) => id !== 'classic');
  assert.equal(nonClassic.length, 2);
  assert.equal(new Set(nonClassic.map(({ goalId }) => goalId)).size, 2);
  assert.equal(new Set(nonClassic.map(({ eventOrder }) => JSON.stringify(eventOrder))).size, 2);

  const signatures = SCENARIOS.map(({ start }) => JSON.stringify(start));
  assert.equal(new Set(signatures).size, 3);
});

test('getScenario returns the matching scenario and falls back to classic', () => {
  for (const scenario of SCENARIOS) {
    assert.strictEqual(getScenario(scenario.id), scenario);
  }
  assert.strictEqual(getScenario('missing-scenario'), SCENARIOS[0]);
  assert.strictEqual(getScenario(undefined), SCENARIOS[0]);
});

test('incidentIndexAt follows each scenario order with zero-based cycling', () => {
  for (const scenario of SCENARIOS) {
    for (let eventNumber = 0; eventNumber < scenario.eventOrder.length; eventNumber += 1) {
      assert.equal(incidentIndexAt(scenario.id, eventNumber), scenario.eventOrder[eventNumber]);
    }
    assert.equal(incidentIndexAt(scenario.id, 8), scenario.eventOrder[0]);
    assert.equal(incidentIndexAt(scenario.id, 9), scenario.eventOrder[1]);
    assert.equal(incidentIndexAt(scenario.id, 16), scenario.eventOrder[0]);
  }
});

test('incidentIndexAt uses the fallback scenario for an unknown scenario id', () => {
  assert.equal(incidentIndexAt('unknown', 0), 0);
  assert.equal(incidentIndexAt('unknown', 8), 0);
  assert.equal(incidentIndexAt('unknown', 7), 7);
});
