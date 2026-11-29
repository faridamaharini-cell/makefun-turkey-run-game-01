/* Gobble Dash — shots.js: one clear job: deterministic scenes for screenshots.
 * Read ?shot=title|yard|kitchen|end from the URL and pose the game for a still.
 * Normal play never passes ?shot, so players never see this path. */
'use strict';

/** Pose the state for one named screenshot scene; returns true when a shot was applied. */
function applyShotScene(state, shot) {
  if (!shot) return false;
  if (shot === 'title') {
    state.screen = 'title';
    return true;
  }
  if (shot === 'yard') {
    state.screen = 'playing';
    state.stage = 1;
    setupStage(state);
    state.turkey.x = 380;
    state.turkey.y = 320;
    state.turkey.facing = 1;
    state.turkey.moving = true;
    state.farmer.x = 620;
    state.farmer.y = 300;
    state.farmer.mode = 'chase';
    state.score = 350;
    state.distance = 128;
    state.lives = 3;
    state.frozen = true; // still pose: the farmer must not catch the turkey mid-shot
    state.message = 'SPOTTED! Run!';
    state.messageTimer = 99;
    return true;
  }
  if (shot === 'kitchen') {
    state.screen = 'playing';
    state.stage = 2;
    setupStage(state);
    state.turkey.x = 520;
    state.turkey.y = 300;
    state.turkey.facing = 1;
    state.turkey.moving = true;
    state.farmer.x = 300;
    state.farmer.y = 360;
    state.farmer.mode = 'surround';
    state.knife.x = 640;
    state.knife.y = 200;
    state.score = 920;
    state.distance = 312;
    state.lives = 2;
    state.frozen = true; // still pose: the farmer must not catch the turkey mid-shot
    state.message = 'Dodge the knife!';
    state.messageTimer = 99;
    return true;
  }
  if (shot === 'end') {
    state.screen = 'escaped';
    state.stage = 2;
    state.score = 2450;
    state.distance = 486;
    state.lives = 2;
    return true;
  }
  return false;
}

/** Read the ?shot= value from the current URL, or null. */
function readShotParam() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('shot');
  } catch (err) {
    return null;
  }
}
