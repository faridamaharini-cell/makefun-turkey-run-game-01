/* Gobble Dash — input.js: one clear job: keyboard + mouse input, nothing else. */
'use strict';

/** Keys currently held down, by KeyboardEvent.key (lowercased). */
const gdKeysHeld = {};
/** One-shot actions queued by keydown / click, consumed by the game loop. */
const gdInputQueue = {
  jump: false,
  dash: false,
  hide: false,
  start: false,
  clickX: null,
  clickY: null,
};

/** Keys that move the turkey. */
function isMoveKey(key) {
  return key === 'arrowup' || key === 'w' || key === 'arrowdown' || key === 's'
    || key === 'arrowleft' || key === 'a' || key === 'arrowright' || key === 'd';
}

/** Current movement vector from held keys, normalized. */
function readMoveVector() {
  let x = 0;
  let y = 0;
  if (gdKeysHeld.arrowleft || gdKeysHeld.a) x -= 1;
  if (gdKeysHeld.arrowright || gdKeysHeld.d) x += 1;
  if (gdKeysHeld.arrowup || gdKeysHeld.w) y -= 1;
  if (gdKeysHeld.arrowdown || gdKeysHeld.s) y += 1;
  if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
  return { x: x, y: y };
}

/** Wire keyboard + mouse listeners onto the canvas and buttons. */
function attachInputHandlers(canvas, callbacks) {
  window.addEventListener('keydown', function (e) {
    const key = (e.key || '').toLowerCase();
    if (isMoveKey(key) || key === ' ') e.preventDefault();
    if (e.repeat) return;
    gdKeysHeld[key] = true;
    if (key === ' ' || key === 'arrowup') gdInputQueue.jump = true;
    if (key === 'shift') gdInputQueue.dash = true;
    if (key === 'h') gdInputQueue.hide = true;
    if (key === 'enter') gdInputQueue.start = true;
    if (key === 'm' && callbacks.onToggleSound) callbacks.onToggleSound();
    if (key === 'r' && callbacks.onRestart) callbacks.onRestart();
  });
  window.addEventListener('keyup', function (e) {
    gdKeysHeld[(e.key || '').toLowerCase()] = false;
  });
  canvas.addEventListener('mousedown', function (e) {
    const rect = canvas.getBoundingClientRect();
    gdInputQueue.clickX = (e.clientX - rect.left) * (GD_WIDTH / rect.width);
    gdInputQueue.clickY = (e.clientY - rect.top) * (GD_HEIGHT / rect.height);
    if (callbacks.onCanvasClick) callbacks.onCanvasClick(gdInputQueue.clickX, gdInputQueue.clickY);
  });
  window.addEventListener('blur', function () {
    for (const k in gdKeysHeld) gdKeysHeld[k] = false;
  });
}

/** Clear one-shot queued actions after the loop consumed them. */
function clearInputQueue() {
  gdInputQueue.jump = false;
  gdInputQueue.dash = false;
  gdInputQueue.hide = false;
  gdInputQueue.start = false;
  gdInputQueue.clickX = null;
  gdInputQueue.clickY = null;
}
