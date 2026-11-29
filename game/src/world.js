/* Gobble Dash — world.js: one clear job: the two stages, hazards and pickups. */
'use strict';

/** Falling autumn leaves drifting across the yard (decorative). */
function spawnLeaves(state, count) {
  state.leaves = [];
  for (let i = 0; i < count; i++) {
    state.leaves.push({
      x: Math.random() * GD_WIDTH,
      y: Math.random() * GD_HEIGHT,
      vy: 12 + Math.random() * 22,
      sway: Math.random() * Math.PI * 2,
      color: ['#e07b1f', '#d4a017', '#b3341f', '#e8a33d'][i % 4],
    });
  }
}

/** Corn pickups scattered away from the farmer's start. */
function spawnCorn(state, count) {
  state.corns = [];
  for (let i = 0; i < count; i++) {
    state.corns.push({
      x: 140 + Math.random() * 700,
      y: 130 + Math.random() * 340,
      taken: false,
      bob: Math.random() * Math.PI * 2,
    });
  }
}

/** Hide spots: haystacks in the yard, cupboards in the kitchen. */
function buildHideSpots(state) {
  if (state.stage === 1) {
    state.hideSpots = [
      { x: 210, y: 180, r: 42, label: 'Haystack' },
      { x: 620, y: 430, r: 42, label: 'Haystack' },
      { x: 430, y: 150, r: 38, label: 'Haystack' },
    ];
  } else {
    state.hideSpots = [
      { x: 180, y: 160, r: 40, label: 'Cupboard' },
      { x: 700, y: 440, r: 40, label: 'Cupboard' },
    ];
  }
}

/** (Re)build everything a stage needs: spots, corn, leaves, exit, farmer speed. */
function setupStage(state) {
  buildHideSpots(state);
  spawnCorn(state, state.stage === 1 ? 7 : 6);
  if (state.stage === 1) {
    spawnLeaves(state, 26);
    state.exit = { x: 918, y: 300, w: 26, h: 130 };
    state.farmer.speed = GD_FARMER_SPEED_YARD;
    state.knife.active = false;
  } else {
    spawnLeaves(state, 0);
    state.exit = { x: 918, y: 150, w: 26, h: 110 };
    state.farmer.speed = GD_FARMER_SPEED_KITCHEN;
    state.knife = { x: 480, y: 140, vx: GD_KNIFE_SPEED, active: true };
  }
  state.turkey.x = 90;
  state.turkey.y = 300;
  state.turkey.hiding = false;
  state.farmer.x = 760;
  state.farmer.y = 300;
  state.farmer.mode = 'search';
}

/** The hot oven in the kitchen: a glowing rectangle on the left wall. */
function ovenRect() {
  return { x: 30, y: 180, w: 110, h: 150 };
}

/** Is the turkey inside the oven's scorching zone? */
function turkeyInOven(state) {
  if (state.stage !== 2) return false;
  const o = ovenRect();
  const t = state.turkey;
  return t.x > o.x && t.x < o.x + o.w + GD_OVEN_DAMAGE_RADIUS - 40
    && t.y > o.y - 20 && t.y < o.y + o.h + 20;
}

/** Slide the carving knife back and forth across the kitchen. */
function updateKnife(state, dt) {
  if (!state.knife.active) return;
  state.knife.x += state.knife.vx * dt;
  if (state.knife.x > 880) { state.knife.x = 880; state.knife.vx = -Math.abs(state.knife.vx); }
  if (state.knife.x < 180) { state.knife.x = 180; state.knife.vx = Math.abs(state.knife.vx); }
}

/** True when the carving knife would slash the turkey (jumping hops over it). */
function knifeHitsTurkey(state) {
  if (!state.knife.active) return false;
  const t = state.turkey;
  if (t.invulnerable > 0 || t.jumping > 0 || t.hiding) return false;
  return Math.abs(state.knife.x - t.x) < 34 && Math.abs(state.knife.y - t.y) < 30;
}

/** Collect corn the turkey walks over; returns points earned this frame. */
function collectCorn(state) {
  let earned = 0;
  const t = state.turkey;
  for (const corn of state.corns) {
    if (!corn.taken && distanceBetween(t.x, t.y, corn.x, corn.y) < 34) {
      corn.taken = true;
      earned += GD_CORN_POINTS;
      playCornSound();
    }
  }
  return earned;
}

/** True when the turkey reached the stage exit (gate / window). */
function turkeyAtExit(state) {
  const t = state.turkey;
  const e = state.exit;
  return t.x > e.x - 10 && t.y > e.y - e.h / 2 && t.y < e.y + e.h / 2;
}

/** Nearest hide spot within reach, or null. */
function nearestHideSpot(state) {
  const t = state.turkey;
  for (const spot of state.hideSpots) {
    if (distanceBetween(t.x, t.y, spot.x, spot.y) < spot.r + 14) return spot;
  }
  return null;
}

/** Drift the yard leaves one frame. */
function updateLeaves(state, dt) {
  for (const leaf of state.leaves) {
    leaf.y += leaf.vy * dt;
    leaf.sway += dt * 2;
    leaf.x += Math.sin(leaf.sway) * 18 * dt;
    if (leaf.y > GD_HEIGHT + 10) { leaf.y = -10; leaf.x = Math.random() * GD_WIDTH; }
  }
}
