/* Gobble Dash — config.js: one clear job: every tunable number and the fresh state. */
'use strict';

/** Canvas size in game pixels. */
const GD_WIDTH = 960;
const GD_HEIGHT = 540;
/** Playfield bounds the turkey and farmer may walk in. */
const GD_FLOOR_TOP = 84;
const GD_FLOOR_BOTTOM = 500;

/** Turkey movement. */
const GD_TURKEY_SPEED = 235;
const GD_TURKEY_DASH_SPEED = 520;
const GD_TURKEY_DASH_TIME = 0.16;
const GD_TURKEY_DASH_COOLDOWN = 0.9;
const GD_TURKEY_JUMP_TIME = 0.45;
const GD_TURKEY_RADIUS = 20;

/** Farmer chase tuning. */
const GD_FARMER_SPEED_YARD = 148;
const GD_FARMER_SPEED_KITCHEN = 178;
const GD_FARMER_CATCH_RADIUS = 30;
const GD_FARMER_SPOT_RADIUS = 260;
const GD_FARMER_SEARCH_TIME = 4.0;

/** Hazards and pickups. */
const GD_OVEN_DAMAGE_RADIUS = 62;
const GD_KNIFE_SPEED = 150;
const GD_CORN_POINTS = 50;
const GD_ESCAPE_BONUS = 1000;
const GD_STAGE_CLEAR_BONUS = 400;

/** Build a brand-new game state (title screen). */
function createInitialState() {
  return {
    screen: 'title', // 'title' | 'playing' | 'caught' | 'escaped'
    stage: 1, // 1 = farmyard, 2 = kitchen
    score: 0,
    distance: 0,
    lives: 3,
    time: 0,
    message: '',
    messageTimer: 0,
    turkey: {
      x: 90, y: 300, vx: 0, vy: 0, facing: 1,
      jumping: 0, dashing: 0, dashCooldown: 0,
      hiding: false, hideTimer: 0, invulnerable: 0, moving: false,
    },
    farmer: {
      x: 760, y: 300, mode: 'search', // 'chase' | 'search' | 'surround'
      lastSeenX: 90, lastSeenY: 300, searchTimer: 0, speed: GD_FARMER_SPEED_YARD,
    },
    knife: { x: 480, y: 140, vx: GD_KNIFE_SPEED, active: false },
    corns: [],
    leaves: [],
    hideSpots: [],
    exit: { x: 918, y: 300, w: 26, h: 120 },
    shake: 0,
    gobbleTimer: 0,
    bestDistance: 0,
    frozen: false, // true only for ?shot= stills: render, never simulate
  };
}

/** Stage names shown in the HUD. */
function stageName(stage) {
  return stage === 1 ? 'Stage 1 · Farmyard' : 'Stage 2 · Kitchen';
}

/** Clamp a number into [lo, hi]. */
function clampNumber(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Euclidean distance between two points. */
function distanceBetween(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}
