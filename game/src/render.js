/* Gobble Dash — render.js: one clear job: draw everything on the canvas. */
'use strict';

/** Draw the farmyard ground: grass, fence, pumpkin patch and falling leaves. */
function drawYardBackground(ctx, state) {
  ctx.fillStyle = '#7fae4e';
  ctx.fillRect(0, 0, GD_WIDTH, GD_HEIGHT);
  ctx.fillStyle = '#8fbf5a';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse((i * 173) % GD_WIDTH, 120 + (i % 4) * 95, 130, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wooden fence along the top.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, 62, GD_WIDTH, 10);
  for (let x = 20; x < GD_WIDTH; x += 64) ctx.fillRect(x, 44, 12, 40);
  // Pumpkin patch, bottom-left.
  drawPumpkin(ctx, 70, 470, 26);
  drawPumpkin(ctx, 120, 482, 20);
  drawPumpkin(ctx, 150, 462, 16);
  // Gate / exit on the right.
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(state.exit.x - 6, state.exit.y - state.exit.h / 2, 14, state.exit.h);
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GATE →', state.exit.x - 52, state.exit.y - state.exit.h / 2 - 10);
  // Falling leaves.
  for (const leaf of state.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(leaf.sway) * 0.8);
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Draw the kitchen: tiled floor, oven, table and the window exit. */
function drawKitchenBackground(ctx, state) {
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(0, 0, GD_WIDTH, GD_HEIGHT);
  ctx.strokeStyle = '#a87f4e';
  ctx.lineWidth = 2;
  for (let x = 0; x < GD_WIDTH; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GD_HEIGHT); ctx.stroke();
  }
  for (let y = 0; y < GD_HEIGHT; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(GD_WIDTH, y); ctx.stroke();
  }
  // Hot oven on the left wall, glowing.
  const o = ovenRect();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(o.x + 14, o.y + 30, o.w - 28, 70);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 16px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN!', o.x + o.w / 2, o.y + 66);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.fillText('HOT — keep away!', o.x + o.w / 2, o.y + o.h + 18);
  // Kitchen table with a pie.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(420, 430, 220, 18);
  ctx.fillRect(440, 448, 14, 40);
  ctx.fillRect(606, 448, 14, 40);
  ctx.fillStyle = '#d98e32';
  ctx.beginPath(); ctx.arc(530, 424, 26, Math.PI, 0); ctx.fill();
  // Window exit on the right.
  ctx.fillStyle = '#9fd8ff';
  ctx.fillRect(state.exit.x - 6, state.exit.y - state.exit.h / 2, 16, state.exit.h);
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 4;
  ctx.strokeRect(state.exit.x - 6, state.exit.y - state.exit.h / 2, 16, state.exit.h);
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.fillText('WINDOW →', state.exit.x - 62, state.exit.y - state.exit.h / 2 - 10);
}

/** One pumpkin: orange body, ridges, stem. */
function drawPumpkin(ctx, x, y, r) {
  ctx.fillStyle = '#e07b1f';
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b85c10';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.55, r * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#4a7a23';
  ctx.fillRect(x - 3, y - r - 6, 6, 12);
}

/** A haystack / cupboard hide spot. */
function drawHideSpot(ctx, spot, stage) {
  if (stage === 1) {
    ctx.fillStyle = '#e8c33d';
    ctx.beginPath(); ctx.arc(spot.x, spot.y, spot.r, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#b8931f';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(spot.x + i * 12, spot.y - 6);
      ctx.lineTo(spot.x + i * 14, spot.y - spot.r + 8);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(spot.x - 30, spot.y - 36, 60, 72);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(spot.x - 24, spot.y - 30, 48, 60);
    ctx.fillStyle = '#f2b705';
    ctx.beginPath(); ctx.arc(spot.x + 18, spot.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(spot.label + ' — press H', spot.x, spot.y + spot.r + 16);
}

/** A corn pickup, bobbing gently. */
function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 3 + corn.bob) * 3;
  ctx.fillStyle = '#f2c531';
  ctx.beginPath(); ctx.ellipse(corn.x, corn.y + bob, 10, 16, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a7a23';
  ctx.fillRect(corn.x - 8, corn.y + bob + 12, 16, 5);
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 11px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('+50', corn.x, corn.y + bob - 22);
}

/** The turkey: brown body, fanned tail, red wattle, beak — drawn facing left/right. */
function drawTurkey(ctx, turkey, time) {
  const t = turkey;
  const hop = t.jumping > 0 ? Math.sin((1 - t.jumping / GD_TURKEY_JUMP_TIME) * Math.PI) * 26 : 0;
  const x = t.x;
  const y = t.y - hop;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(t.facing, 1);
  if (t.hiding) ctx.globalAlpha = 0.35;
  if (t.invulnerable > 0 && Math.floor(time * 10) % 2 === 0) ctx.globalAlpha = 0.45;
  // Fanned tail feathers.
  const tailColors = ['#b3341f', '#e07b1f', '#d4a017', '#7a2e2e', '#c96a1e'];
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate(-0.9 + i * 0.45);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath(); ctx.ellipse(-26, 0, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.ellipse(2, 4, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
  // Neck + head.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(12, -26, 9, 22);
  ctx.fillStyle = '#c98a4a';
  ctx.beginPath(); ctx.arc(17, -30, 10, 0, Math.PI * 2); ctx.fill();
  // Beak + wattle.
  ctx.fillStyle = '#f2b705';
  ctx.beginPath(); ctx.moveTo(26, -32); ctx.lineTo(36, -28); ctx.lineTo(26, -25); ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath(); ctx.arc(20, -20, 4, 0, Math.PI * 2); ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(20, -32, 2.5, 0, Math.PI * 2); ctx.fill();
  // Legs, stepping when moving.
  const step = t.moving ? Math.sin(time * 14) * 6 : 0;
  ctx.strokeStyle = '#f2b705';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(-6 + step, 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 14); ctx.lineTo(8 - step, 26); ctx.stroke();
  ctx.restore();
  // "HIDE" prompt bubble when near a spot is drawn by the caller.
}

/** The farmer: overalls, straw hat, angry brows — red when chasing. */
function drawFarmer(ctx, farmer, time) {
  const chasing = farmer.mode === 'chase';
  const x = farmer.x;
  const y = farmer.y;
  const bob = Math.sin(time * 10) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Legs.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-10, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(10, 30); ctx.stroke();
  // Overalls body.
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-16, -12, 32, 26);
  // Shirt.
  ctx.fillStyle = chasing ? '#c0392b' : '#d94f3d';
  ctx.fillRect(-16, -26, 32, 16);
  // Arms reaching forward.
  ctx.strokeStyle = '#d94f3d';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(-26, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -20); ctx.lineTo(26, 2); ctx.stroke();
  // Head.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath(); ctx.arc(0, -36, 13, 0, Math.PI * 2); ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c33d';
  ctx.beginPath(); ctx.ellipse(0, -44, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d4a017';
  ctx.fillRect(-10, -56, 20, 12);
  // Angry brows + eyes.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-9, -40); ctx.lineTo(-3, -37); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -40); ctx.lineTo(3, -37); ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(-5, -35, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -35, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Mode label.
  ctx.fillStyle = chasing ? '#ff4444' : '#fff3d6';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  const label = farmer.mode === 'chase' ? 'FARMER: GOTCHA!' : farmer.mode === 'surround' ? 'FARMER: cutting off!' : 'farmer searching…';
  ctx.fillText(label, x, y - 66);
}

/** The sliding carving knife in the kitchen. */
function drawKnife(ctx, knife, time) {
  if (!knife.active) return;
  const wobble = Math.sin(time * 6) * 4;
  ctx.save();
  ctx.translate(knife.x, knife.y + wobble);
  ctx.rotate(knife.vx > 0 ? 0.5 : -0.5);
  ctx.fillStyle = '#cfd6dd';
  ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(18, -6); ctx.lineTo(34, 0); ctx.lineTo(18, 6); ctx.lineTo(-34, 6); ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-52, -7, 20, 14);
  ctx.restore();
  ctx.fillStyle = '#ff4444';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CARVING KNIFE!', knife.x, knife.y - 26);
}

/** Top banner inside the canvas: stage + alert message. */
function drawCanvasBanner(ctx, state) {
  ctx.fillStyle = 'rgba(36, 21, 5, 0.85)';
  ctx.fillRect(0, 0, GD_WIDTH, 40);
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GOBBLE DASH — ' + stageName(state.stage), 14, 26);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'right';
  ctx.fillText('Score ' + state.score + '   ·   ' + state.distance + 'm   ·   ' + '♥'.repeat(state.lives), GD_WIDTH - 14, 26);
  if (state.messageTimer > 0) {
    ctx.fillStyle = '#ffdd55';
    ctx.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, GD_WIDTH / 2, 84);
  }
}

/** Title screen: big turkey, title, story, controls. */
function drawTitleScreen(ctx, time) {
  ctx.fillStyle = '#7fae4e';
  ctx.fillRect(0, 0, GD_WIDTH, GD_HEIGHT);
  ctx.fillStyle = '#f2b705';
  ctx.beginPath(); ctx.arc(140, 90, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', GD_WIDTH / 2, 130);
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.fillText('The turkey is NOT becoming Thanksgiving dinner!', GD_WIDTH / 2, 170);
  const fakeTurkey = { x: GD_WIDTH / 2, y: 300, facing: 1, jumping: 0, hiding: false, invulnerable: 0, moving: true };
  drawTurkey(ctx, fakeTurkey, time);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px Trebuchet MS, sans-serif';
  ctx.fillText('Outrun the farmer from the farmyard into the kitchen,', GD_WIDTH / 2, 400);
  ctx.fillText('dodge the oven and the carving knife — and escape!', GD_WIDTH / 2, 428);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#f2b705';
    ctx.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx.fillText('Press ENTER or click START to play', GD_WIDTH / 2, 478);
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = '15px Trebuchet MS, sans-serif';
  ctx.fillText('WASD / Arrows move · Space jump · Shift dash · H hide · M mute', GD_WIDTH / 2, 512);
}

/** End screen: caught or escaped, with score and restart prompt. */
function drawEndScreen(ctx, state, time) {
  const escaped = state.screen === 'escaped';
  ctx.fillStyle = escaped ? '#2e7a3a' : '#5b1a1a';
  ctx.fillRect(0, 0, GD_WIDTH, GD_HEIGHT);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 58px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', GD_WIDTH / 2, 150);
  ctx.font = '22px Trebuchet MS, sans-serif';
  ctx.fillText(
    escaped
      ? 'The turkey slipped out the window — Thanksgiving is saved!'
      : 'The farmer got the turkey… better luck next Thanksgiving!',
    GD_WIDTH / 2, 200);
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#f2b705';
  ctx.fillText('Final score: ' + state.score + '   ·   Distance: ' + state.distance + 'm', GD_WIDTH / 2, 260);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px Trebuchet MS, sans-serif';
  ctx.fillText('Corn collected and narrow escapes add to your score.', GD_WIDTH / 2, 300);
  const fakeTurkey = { x: GD_WIDTH / 2, y: 380, facing: escaped ? 1 : -1, jumping: 0, hiding: false, invulnerable: 0, moving: escaped };
  drawTurkey(ctx, fakeTurkey, time);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#f2b705';
    ctx.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx.fillText('Press ENTER / R or click START to run again', GD_WIDTH / 2, 500);
  }
}

/** Draw one frame for the current screen. */
function renderGame(ctx, state) {
  ctx.clearRect(0, 0, GD_WIDTH, GD_HEIGHT);
  if (state.screen === 'title') { drawTitleScreen(ctx, state.time); return; }
  if (state.screen === 'caught' || state.screen === 'escaped') { drawEndScreen(ctx, state, state.time); return; }
  if (state.stage === 1) drawYardBackground(ctx, state);
  else drawKitchenBackground(ctx, state);
  for (const spot of state.hideSpots) drawHideSpot(ctx, spot, state.stage);
  for (const corn of state.corns) if (!corn.taken) drawCorn(ctx, corn, state.time);
  drawKnife(ctx, state.knife, state.time);
  drawTurkey(ctx, state.turkey, state.time);
  drawFarmer(ctx, state.farmer, state.time);
  drawCanvasBanner(ctx, state);
  if (state.turkey.hiding) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 18px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN — hold still…', state.turkey.x, state.turkey.y - 48);
  }
}
