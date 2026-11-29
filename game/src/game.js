/* Gobble Dash — game.js: one clear job: the main loop, rules, HUD and screens. */
'use strict';

/** The live game state. */
let gdState = createInitialState();
/** Canvas + context, set up in startGobbleDash. */
let gdCanvas = null;
let gdCtx = null;
/** Last frame timestamp, for delta time. */
let gdLastTime = 0;
/** Click-to-move target, or null. */
let gdClickTarget = null;

/** Start a fresh run from the title / end screen. */
function startNewRun() {
  gdState = createInitialState();
  gdState.screen = 'playing';
  setupStage(gdState);
  gdClickTarget = null;
  ensureAudioContext();
  playGobbleSound();
  updateHudDisplay();
}

/** Move to the next stage (yard gate reached) or win (kitchen window reached). */
function advanceStageOrWin() {
  if (gdState.stage === 1) {
    gdState.score += GD_STAGE_CLEAR_BONUS;
    gdState.stage = 2;
    gdState.message = 'Into the kitchen! Dodge the oven & knife!';
    gdState.messageTimer = 2.0;
    setupStage(gdState);
    playGobbleSound();
  } else {
    gdState.score += GD_ESCAPE_BONUS;
    gdState.screen = 'escaped';
    playEscapeSound();
  }
  updateHudDisplay();
}

/** Lose one life; respawn far from the farmer, or end the run when lives run out. */
function loseLife(reason) {
  const s = gdState;
  if (s.turkey.invulnerable > 0) return;
  s.lives -= 1;
  s.shake = 0.35;
  playCaughtSound();
  if (s.lives <= 0) {
    s.screen = 'caught';
    s.message = reason;
  } else {
    s.message = reason + ' — ' + s.lives + (s.lives === 1 ? ' life' : ' lives') + ' left!';
    s.messageTimer = 1.6;
    s.turkey.x = 90;
    s.turkey.y = 300;
    s.turkey.invulnerable = 2.0;
    s.turkey.hiding = false;
    s.farmer.x = 760;
    s.farmer.y = 200;
    s.farmer.mode = 'search';
  }
  updateHudDisplay();
}

/** Move the turkey one frame from keys or a click target. */
function updateTurkeyMovement(dt) {
  const t = gdState.turkey;
  const move = readMoveVector();
  if (gdInputQueue.clickX !== null) {
    gdClickTarget = { x: gdInputQueue.clickX, y: gdInputQueue.clickY };
  }
  let mx = move.x;
  let my = move.y;
  if (mx === 0 && my === 0 && gdClickTarget) {
    const dx = gdClickTarget.x - t.x;
    const dy = gdClickTarget.y - t.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 12) {
      gdClickTarget = null;
    } else {
      mx = dx / d;
      my = dy / d;
    }
  }
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (gdInputQueue.dash && t.dashCooldown <= 0 && (mx !== 0 || my !== 0)) {
    t.dashing = GD_TURKEY_DASH_TIME;
    t.dashCooldown = GD_TURKEY_DASH_COOLDOWN;
    playDashSound();
  }
  if (gdInputQueue.jump && t.jumping <= 0) {
    t.jumping = GD_TURKEY_JUMP_TIME;
    playJumpSound();
  }
  if (gdInputQueue.hide) {
    const spot = nearestHideSpot(gdState);
    if (spot && !t.hiding) {
      t.hiding = true;
      t.hideTimer = 2.5;
      playHideSound();
      gdState.message = 'Hidden! The farmer lost your scent.';
      gdState.messageTimer = 1.4;
    }
  }
  if (t.hiding) {
    t.hideTimer -= dt;
    if (t.hideTimer <= 0 || mx !== 0 || my !== 0) t.hiding = false;
  }
  const speed = t.dashing > 0 ? GD_TURKEY_DASH_SPEED : GD_TURKEY_SPEED;
  if (t.dashing > 0) t.dashing -= dt;
  if (t.jumping > 0) t.jumping -= dt;
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (!t.hiding) {
    const oldX = t.x;
    t.x = clampNumber(t.x + mx * speed * dt, 40, GD_WIDTH - 40);
    t.y = clampNumber(t.y + my * speed * dt, GD_FLOOR_TOP, GD_FLOOR_BOTTOM);
    t.moving = Math.abs(t.x - oldX) > 0.01 || my !== 0;
    if (mx !== 0) t.facing = mx > 0 ? 1 : -1;
    if (mx > 0) gdState.distance += Math.round(speed * dt * 0.12);
  } else {
    t.moving = false;
  }
}

/** One simulation step while playing. */
function updatePlaying(dt) {
  const s = gdState;
  s.time += dt;
  if (s.messageTimer > 0) s.messageTimer -= dt;
  if (s.shake > 0) s.shake -= dt;
  updateTurkeyMovement(dt);
  updateFarmer(s, dt);
  updateKnife(s, dt);
  updateLeaves(s, dt);
  s.score += collectCorn(s);
  s.gobbleTimer -= dt;
  if (s.gobbleTimer <= 0) {
    s.gobbleTimer = 6 + Math.random() * 5;
    if (s.farmer.mode === 'search') playGobbleSound();
  }
  if (farmerHasCaughtTurkey(s)) loseLife('Caught by the farmer!');
  else if (turkeyInOven(s) && s.turkey.invulnerable <= 0) loseLife('Burned by the oven!');
  else if (knifeHitsTurkey(s)) loseLife('Sliced by the carving knife!');
  if (s.screen !== 'playing') return;
  if (turkeyAtExit(s)) advanceStageOrWin();
}

/** Sync the HTML HUD with the state. */
function updateHudDisplay() {
  const s = gdState;
  const set = function (id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('hudScore', 'Score ' + s.score);
  set('hudDistance', 'Distance ' + s.distance + 'm');
  set('hudLives', 'Lives ' + '♥'.repeat(Math.max(0, s.lives)) + '♡'.repeat(Math.max(0, 3 - s.lives)));
  set('hudStage', stageName(s.stage));
  set('hudAlert', farmerStatusText(s));
}

/** The animation-frame loop. */
function gameLoop(timestamp) {
  const dt = Math.min(0.05, gdLastTime ? (timestamp - gdLastTime) / 1000 : 0.016);
  gdLastTime = timestamp;
  if (gdState.screen === 'playing' && !gdState.frozen) {
    updatePlaying(dt);
  } else {
    gdState.time += dt;
    if (gdState.messageTimer > 0) gdState.messageTimer -= dt;
  }
  if (gdInputQueue.start) startNewRun();
  clearInputQueue();
  if (gdCtx) {
    gdCtx.save();
    if (gdState.shake > 0) {
      gdCtx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    }
    renderGame(gdCtx, gdState);
    gdCtx.restore();
  }
  updateHudDisplay();
  window.requestAnimationFrame(gameLoop);
}

/** Boot the game once the DOM is ready. */
function startGobbleDash() {
  gdCanvas = document.getElementById('game');
  if (!gdCanvas) return;
  gdCtx = gdCanvas.getContext('2d');
  setupStage(gdState);
  const shot = readShotParam();
  const posed = applyShotScene(gdState, shot);
  if (!posed) gdState.screen = 'title';
  attachInputHandlers(gdCanvas, {
    onToggleSound: function () {
      const on = toggleSoundEnabled();
      const btn = document.getElementById('btnSound');
      if (btn) btn.textContent = on ? '🔊 Sound: On (M)' : '🔇 Sound: Off (M)';
    },
    onRestart: function () { if (gdState.screen !== 'playing') startNewRun(); },
    onCanvasClick: function (x, y) {
      if (gdState.screen !== 'playing') startNewRun();
    },
  });
  const btnStart = document.getElementById('btnStart');
  if (btnStart) btnStart.addEventListener('click', function () { startNewRun(); });
  const btnSound = document.getElementById('btnSound');
  if (btnSound) btnSound.addEventListener('click', function () {
    const on = toggleSoundEnabled();
    btnSound.textContent = on ? '🔊 Sound: On (M)' : '🔇 Sound: Off (M)';
  });
  const btnHelp = document.getElementById('btnHelp');
  const helpText = document.getElementById('helpText');
  if (btnHelp && helpText) {
    btnHelp.addEventListener('click', function () {
      helpText.hidden = !helpText.hidden;
    });
  }
  gdCanvas.focus();
  updateHudDisplay();
  window.requestAnimationFrame(gameLoop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startGobbleDash);
} else {
  startGobbleDash();
}
