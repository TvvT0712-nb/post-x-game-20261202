// Tests for Reef Rush pure logic (game/logic.js). Run: node --test test/logic.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../game/logic.js');

// Deterministic rng: always returns 0.5 so spawns are predictable.
const half = () => 0.5;

test('diver stays inside the world when steered hard', () => {
  const s = R.createState(half);
  R.update(s, 5, { dx: -1, dy: -1 });
  assert.ok(s.diver.x >= s.diver.r && s.diver.x <= R.WORLD_W - s.diver.r);
  assert.ok(s.diver.y >= s.diver.r + 60 && s.diver.y <= R.WORLD_H - s.diver.r);
  R.update(s, 5, { dx: 1, dy: 1 });
  assert.equal(s.diver.x, R.WORLD_W - s.diver.r);
  assert.equal(s.diver.y, R.WORLD_H - s.diver.r);
});

test('diver moves at the documented speed', () => {
  const s = R.createState(half);
  const x0 = s.diver.x;
  R.update(s, 0.5, { dx: 1, dy: 0 });
  assert.ok(Math.abs(s.diver.x - x0 - R.DIVER_SPEED * 0.5) < 1);
});

test('collecting a pearl scores 10 and raises the combo', () => {
  const s = R.createState(half);
  s.items.push({ kind: 'pearl', x: s.diver.x, y: s.diver.y, r: R.PEARL_R, vy: 0, wobble: 0, phase: 0 });
  R.update(s, 0.01, { dx: 0, dy: 0 });
  assert.equal(s.score, 10);
  assert.equal(s.combo, 2);
  assert.equal(s.pearlsCollected, 1);
  assert.equal(s.items.length, 0);
});

test('a second pearl inside the combo window scores with the multiplier', () => {
  const s = R.createState(half);
  const drop = () => s.items.push({ kind: 'pearl', x: s.diver.x, y: s.diver.y, r: R.PEARL_R, vy: 0, wobble: 0, phase: 0 });
  drop();
  R.update(s, 0.01, { dx: 0, dy: 0 });
  drop();
  R.update(s, 0.01, { dx: 0, dy: 0 });
  assert.equal(s.score, 10 + 20); // combo x2 on the second pearl
  assert.equal(s.combo, 3);
});

test('combo resets after the window lapses', () => {
  const s = R.createState(half);
  s.items.push({ kind: 'pearl', x: s.diver.x, y: s.diver.y, r: R.PEARL_R, vy: 0, wobble: 0, phase: 0 });
  R.update(s, 0.01, { dx: 0, dy: 0 });
  assert.equal(s.combo, 2);
  R.update(s, R.COMBO_WINDOW_S + 0.1, { dx: 0, dy: 0 });
  assert.equal(s.combo, 1);
});

test('jellyfish costs a life, resets the combo and grants invulnerability', () => {
  const s = R.createState(half);
  s.combo = 4;
  s.items.push({ kind: 'jelly', x: s.diver.x, y: s.diver.y, r: R.JELLY_R, vy: 0, wobble: 0, phase: 0 });
  R.update(s, 0.01, { dx: 0, dy: 0 });
  assert.equal(s.lives, R.START_LIVES - 1);
  assert.equal(s.combo, 1);
  assert.equal(s.jelliesHit, 1);
  assert.ok(s.invuln > 0);
  // A second jellyfish during invulnerability does not cost another life.
  s.items.push({ kind: 'jelly', x: s.diver.x, y: s.diver.y, r: R.JELLY_R, vy: 0, wobble: 0, phase: 0 });
  R.update(s, 0.01, { dx: 0, dy: 0 });
  assert.equal(s.lives, R.START_LIVES - 1);
});

test('losing the last life ends the game', () => {
  const s = R.createState(half);
  s.lives = 1;
  s.items.push({ kind: 'jelly', x: s.diver.x, y: s.diver.y, r: R.JELLY_R, vy: 0, wobble: 0, phase: 0 });
  R.update(s, 0.01, { dx: 0, dy: 0 });
  assert.equal(s.over, true);
  assert.equal(s.won, false);
});

test('the clock ending the game marks a win when lives remain', () => {
  const s = R.createState(half);
  R.update(s, R.GAME_SECONDS + 0.5, { dx: 0, dy: 0 });
  assert.equal(s.over, true);
  assert.equal(s.won, true);
  assert.equal(s.timeLeft, 0);
});

test('spawned items stay inside the world and jellyfish stay rare early', () => {
  const s = R.createState(half);
  for (let i = 0; i < 50; i++) {
    const it = R.spawnItem(s);
    assert.ok(it.x >= it.r && it.x <= R.WORLD_W - it.r);
    assert.ok(it.vy > 0);
  }
  assert.ok(R.jellyChance(0) < 0.25);
  assert.ok(R.jellyChance(55) > R.jellyChance(0));
});

test('items that fall off the bottom are removed', () => {
  const s = R.createState(half);
  s.items.push({ kind: 'pearl', x: 100, y: R.WORLD_H + 39, r: R.PEARL_R, vy: 100, wobble: 0, phase: 0 });
  R.update(s, 0.1, { dx: 0, dy: 0 });
  assert.equal(s.items.length, 0);
});

test('autopilot steers toward a pearl and away from a close jellyfish', () => {
  const s = R.createState(half);
  s.diver.x = 270;
  s.diver.y = 800;
  s.items.push({ kind: 'pearl', x: 400, y: 600, r: R.PEARL_R, vy: 0, wobble: 0, phase: 0 });
  const v = R.autopilot(s);
  assert.ok(v.dx > 0, 'should steer right toward the pearl');
  assert.ok(v.dy < 0, 'should steer up toward the pearl');
  s.items.push({ kind: 'jelly', x: 275, y: 700, r: R.JELLY_R, vy: 0, wobble: 0, phase: 0 });
  const v2 = R.autopilot(s);
  assert.ok(v2.dx !== 0, 'should dodge the jellyfish');
});

test('a full 60s autopilot run scores and finishes', () => {
  const s = R.createState(); // real randomness
  let steps = 0;
  while (!s.over && steps < 4000) {
    R.update(s, 1 / 60, R.autopilot(s));
    steps += 1;
  }
  assert.equal(s.over, true);
  assert.ok(s.score > 0, 'autopilot should collect at least one pearl in 60s, got ' + s.score);
  assert.ok(s.pearlsCollected > 0);
});
