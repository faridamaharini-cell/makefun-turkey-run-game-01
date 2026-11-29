/* Gobble Dash — farmer.js: one clear job: the farmer AI (chase, search, surround). */
'use strict';

/**
 * Decide the farmer's mode from what he can see.
 * chase: turkey visible and close — run straight at it.
 * surround: turkey visible but far — cut ahead of its escape route toward the exit.
 * search: turkey hidden or lost — wander to the last place it was seen.
 */
function updateFarmerMode(state) {
  const farmer = state.farmer;
  const turkey = state.turkey;
  const dist = distanceBetween(farmer.x, farmer.y, turkey.x, turkey.y);
  const canSee = !turkey.hiding && dist < GD_FARMER_SPOT_RADIUS;
  if (canSee) {
    farmer.lastSeenX = turkey.x;
    farmer.lastSeenY = turkey.y;
    farmer.searchTimer = GD_FARMER_SEARCH_TIME;
    if (farmer.mode !== 'chase' && dist < 190) {
      farmer.mode = 'chase';
      state.message = 'SPOTTED! Run!';
      state.messageTimer = 1.2;
      playSpottedSound();
    } else if (farmer.mode !== 'chase' && dist >= 190) {
      farmer.mode = 'surround';
    } else if (farmer.mode === 'chase' && dist >= 190) {
      farmer.mode = 'surround';
    }
  } else if (farmer.mode === 'chase' || farmer.mode === 'surround') {
    farmer.mode = 'search';
    farmer.searchTimer = GD_FARMER_SEARCH_TIME;
  }
  if (farmer.mode === 'search') {
    farmer.searchTimer -= 1 / 60;
    if (farmer.searchTimer <= 0) {
      farmer.lastSeenX = 120 + Math.random() * 700;
      farmer.lastSeenY = 140 + Math.random() * 320;
      farmer.searchTimer = GD_FARMER_SEARCH_TIME;
    }
  }
}

/** Move the farmer one step toward his current target point. */
function moveFarmerToward(state, targetX, targetY, dt) {
  const farmer = state.farmer;
  const dx = targetX - farmer.x;
  const dy = targetY - farmer.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 4) return;
  const step = farmer.speed * dt;
  farmer.x += (dx / dist) * step;
  farmer.y += (dy / dist) * step;
  farmer.x = clampNumber(farmer.x, 30, GD_WIDTH - 30);
  farmer.y = clampNumber(farmer.y, GD_FLOOR_TOP, GD_FLOOR_BOTTOM);
}

/** Advance the farmer AI by one frame. */
function updateFarmer(state, dt) {
  const farmer = state.farmer;
  const turkey = state.turkey;
  updateFarmerMode(state);
  if (farmer.mode === 'chase') {
    moveFarmerToward(state, turkey.x, turkey.y, dt);
  } else if (farmer.mode === 'surround') {
    // Cut off the escape: aim ahead of the turkey, between it and the exit.
    const cutX = turkey.x + (state.exit.x - turkey.x) * 0.45;
    const cutY = turkey.y + (state.exit.y - turkey.y) * 0.45;
    moveFarmerToward(state, cutX, cutY, dt);
  } else {
    moveFarmerToward(state, farmer.lastSeenX, farmer.lastSeenY, dt * 0.55);
  }
}

/** Human-readable farmer status for the HUD. */
function farmerStatusText(state) {
  if (state.farmer.mode === 'chase') return 'Farmer: CHASING!';
  if (state.farmer.mode === 'surround') return 'Farmer: cutting you off!';
  return 'Farmer: searching…';
}

/** True when the farmer is close enough to grab the turkey. */
function farmerHasCaughtTurkey(state) {
  const t = state.turkey;
  if (t.invulnerable > 0 || t.hiding || t.jumping > 0) return false;
  return distanceBetween(state.farmer.x, state.farmer.y, t.x, t.y) < GD_FARMER_CATCH_RADIUS;
}
