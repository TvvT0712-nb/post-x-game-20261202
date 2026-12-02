// Reef Rush — pure game logic (no DOM, no network, no randomness outside rng).
// The browser page (index.html) loads this file and drives it with requestAnimationFrame;
// the Node tests require it directly. Deterministic when an rng is injected.

const WORLD_W = 540;
const WORLD_H = 960;
const DIVER_R = 26;
const DIVER_SPEED = 340;
const GAME_SECONDS = 60;
const PEARL_R = 16;
const JELLY_R = 24;
const PEARL_POINTS = 10;
const START_LIVES = 3;
const COMBO_WINDOW_S = 4; // seconds to keep a combo alive between pearls
const INVULN_S = 1.2; // seconds of protection after a jellyfish hit

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function dist2(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function createState(rng) {
  return {
    rng: rng || Math.random,
    t: 0, // elapsed seconds
    timeLeft: GAME_SECONDS,
    score: 0,
    combo: 1,
    comboTimer: 0,
    lives: START_LIVES,
    invuln: 0,
    over: false,
    won: false,
    diver: { x: WORLD_W / 2, y: WORLD_H - 140, r: DIVER_R },
    items: [], // { kind: 'pearl' | 'jelly', x, y, r, vy, wobble, phase }
    spawnTimer: 0.4,
    pearlsCollected: 0,
    jelliesHit: 0,
  };
}

// Jellyfish get more common as the clock runs down.
function jellyChance(elapsed) {
  return Math.min(0.45, 0.18 + elapsed * 0.006);
}

function spawnItem(state) {
  const r = state.rng();
  const kind = r < jellyChance(state.t) ? 'jelly' : 'pearl';
  const margin = 30;
  const x = margin + state.rng() * (WORLD_W - margin * 2);
  const item = {
    kind,
    x,
    y: -30,
    r: kind === 'jelly' ? JELLY_R : PEARL_R,
    vy: (kind === 'jelly' ? 95 : 70) + state.rng() * 55 + state.t * 0.7,
    wobble: kind === 'jelly' ? 34 : 10,
    phase: state.rng() * Math.PI * 2,
  };
  state.items.push(item);
  return item;
}

// input: { dx, dy } each in [-1, 1]. dt in seconds.
function update(state, dt, input) {
  if (state.over || dt <= 0) return state;

  state.t += dt;
  state.timeLeft -= dt;
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 1;
  }
  if (state.invuln > 0) state.invuln -= dt;

  // Move the diver.
  const d = state.diver;
  const ix = clamp(input && input.dx ? input.dx : 0, -1, 1);
  const iy = clamp(input && input.dy ? input.dy : 0, -1, 1);
  d.x = clamp(d.x + ix * DIVER_SPEED * dt, d.r, WORLD_W - d.r);
  d.y = clamp(d.y + iy * DIVER_SPEED * dt, d.r + 60, WORLD_H - d.r);

  // Spawn new items.
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnItem(state);
    state.spawnTimer = Math.max(0.34, 0.75 - state.t * 0.004);
  }

  // Move items, wobble jellyfish, drop what fell off-screen.
  for (let i = state.items.length - 1; i >= 0; i--) {
    const it = state.items[i];
    it.y += it.vy * dt;
    it.phase += dt * 2;
    it.x += Math.sin(it.phase) * it.wobble * dt;
    it.x = clamp(it.x, it.r, WORLD_W - it.r);
    if (it.y > WORLD_H + 40) state.items.splice(i, 1);
  }

  // Collisions.
  for (let i = state.items.length - 1; i >= 0; i--) {
    const it = state.items[i];
    const rr = d.r + it.r;
    if (dist2(d.x, d.y, it.x, it.y) < rr * rr) {
      if (it.kind === 'pearl') {
        state.score += PEARL_POINTS * state.combo;
        state.pearlsCollected += 1;
        state.combo = Math.min(8, state.combo + 1);
        state.comboTimer = COMBO_WINDOW_S;
        state.items.splice(i, 1);
      } else if (state.invuln <= 0) {
        state.lives -= 1;
        state.jelliesHit += 1;
        state.combo = 1;
        state.comboTimer = 0;
        state.invuln = INVULN_S;
        state.items.splice(i, 1);
        if (state.lives <= 0) {
          state.over = true;
          state.won = false;
        }
      }
    }
  }

  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.over = true;
    state.won = state.lives > 0;
  }
  return state;
}

// Autopilot used by the demo / recording mode (?auto=1): steer toward the
// nearest pearl, dodge the nearest jellyfish. Pure function of state.
function autopilot(state) {
  const d = state.diver;
  let target = null;
  let best = Infinity;
  for (const it of state.items) {
    if (it.kind !== 'pearl' || it.y < d.y - 420) continue;
    const dd = Math.abs(it.x - d.x) + Math.abs(it.y - d.y);
    if (dd < best) {
      best = dd;
      target = it;
    }
  }
  let dx = 0;
  let dy = 0;
  if (target) {
    dx = clamp((target.x - d.x) / 60, -1, 1);
    dy = clamp((target.y - d.y) / 120, -1, 1);
  }
  // Dodge a jellyfish that is close and roughly above us.
  for (const it of state.items) {
    if (it.kind !== 'jelly') continue;
    const dyJ = d.y - it.y;
    if (dyJ > 0 && dyJ < 150 && Math.abs(it.x - d.x) < 70) {
      dx = it.x < d.x ? 1 : -1;
      break;
    }
  }
  return { dx, dy };
}

const api = {
  WORLD_W,
  WORLD_H,
  DIVER_R,
  DIVER_SPEED,
  GAME_SECONDS,
  PEARL_R,
  JELLY_R,
  PEARL_POINTS,
  START_LIVES,
  COMBO_WINDOW_S,
  INVULN_S,
  clamp,
  createState,
  jellyChance,
  spawnItem,
  update,
  autopilot,
};

if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof window !== 'undefined') window.ReefRush = api;
