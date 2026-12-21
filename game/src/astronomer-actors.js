// astronomer-actors.js — the two people the glass keeps apart.
// You (inside, rust coat, signal lamp in hand) and Mara (outside the glass,
// teal coat) who holds the torn chart corner, answers dials, opens her wall
// box and turns the outside key. Poses follow the stage so the screenshots
// show acting, not mannequins: signaling, cranking, key-turning, escaping.

function limb(ctx, x1, y1, x2, y2, x3, y3, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
}

function head(ctx, x, y, skin, hair, look) {
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(x, y - 6, 21, Math.PI * 1.02, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(x - 21, y - 9, 7, 26);
  ctx.fillStyle = '#1c2433';
  ctx.beginPath(); ctx.arc(x + look * 7, y + 1, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + look * 15, y + 1, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + look * 10, y + 9, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
}

// You, inside the dome. pose: 'signal' | 'keypad' | 'crank' | 'key' | 'out'
function drawAstronomer(ctx, x, groundY, t, pose, lampLit) {
  const bob = Math.sin(t * 2.1) * 2;
  const hipY = groundY - 86 + bob, shY = groundY - 148 + bob;
  // legs + boots, one stepping toward the glass
  limb(ctx, x - 4, hipY, x - 16, groundY - 42, x - 20, groundY - 4, 15, '#2c3550');
  limb(ctx, x + 8, hipY, x + 26, groundY - 46, x + 34, groundY - 4, 15, '#232c44');
  ctx.fillStyle = '#171d2e';
  ctx.fillRect(x - 32, groundY - 8, 26, 8); ctx.fillRect(x + 24, groundY - 8, 28, 8);
  // rust coat with shading + belt + scarf
  const coat = ctx.createLinearGradient(x - 30, shY, x + 34, hipY);
  coat.addColorStop(0, '#c65a35'); coat.addColorStop(0.55, '#a34427'); coat.addColorStop(1, '#7c3018');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 27, shY); ctx.lineTo(x + 29, shY); ctx.lineTo(x + 36, hipY + 26);
  ctx.lineTo(x + 12, hipY + 30); ctx.lineTo(x + 4, hipY - 6); ctx.lineTo(x - 6, hipY + 30);
  ctx.lineTo(x - 34, hipY + 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 28, hipY - 12, 60, 7);
  ctx.fillStyle = '#31456e'; ctx.fillRect(x - 16, shY - 4, 34, 12);
  ctx.fillRect(x + 8, shY + 6, 10, 34 + Math.sin(t * 3) * 3);
  head(ctx, x + 2, shY - 26, '#e8b48c', '#3a2a1e', 1);
  // arms by pose; the lamp arm always carries the signal lamp
  const wave = Math.sin(t * 4) * 4;
  if (pose === 'signal' || pose === 'out') {
    limb(ctx, x + 24, shY + 10, x + 58, shY - 16 + wave, x + 82, shY - 44 + wave, 13, '#a34427');
    drawHandLamp(ctx, x + 88, shY - 52 + wave, lampLit, t);
    limb(ctx, x - 24, shY + 10, x - 44, shY + 44, x - 30, shY + 74, 13, '#8a3a20');
  } else if (pose === 'crank') {
    const a = t * 7;
    limb(ctx, x + 24, shY + 10, x + 52, shY + 40, x + 66 + Math.cos(a) * 13, shY + 62 + Math.sin(a) * 13, 13, '#a34427');
    limb(ctx, x - 24, shY + 10, x - 46, shY + 38, x - 38, shY + 70, 13, '#8a3a20');
    drawHandLamp(ctx, x - 40, shY + 82, lampLit, t);
  } else if (pose === 'key') {
    limb(ctx, x + 24, shY + 10, x + 60, shY + 26, x + 88, shY + 30, 13, '#a34427');
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + 96, shY + 30, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 104, shY + 30); ctx.lineTo(x + 122, shY + 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 116, shY + 30); ctx.lineTo(x + 116, shY + 40); ctx.stroke();
    limb(ctx, x - 24, shY + 10, x - 42, shY - 8 + wave, x - 58, shY - 30 + wave, 13, '#8a3a20');
    drawHandLamp(ctx, x - 62, shY - 40 + wave, lampLit, t);
  } else { // keypad: one hand raised to the cabinet, lamp low
    limb(ctx, x - 24, shY + 10, x - 58, shY + 22, x - 84, shY + 8 + wave * 0.4, 13, '#8a3a20');
    limb(ctx, x + 24, shY + 10, x + 48, shY + 46, x + 42, shY + 78, 13, '#a34427');
    drawHandLamp(ctx, x + 44, shY + 90, lampLit, t);
  }
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x + 2, shY - 2, 6, 0, Math.PI * 2); ctx.fill();
}

function drawHandLamp(ctx, x, y, lit, t) {
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 54 + Math.sin(t * 6) * 5);
    glow.addColorStop(0, 'rgba(255,214,110,0.85)');
    glow.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 58, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#26314d'; ctx.fillRect(x - 11, y - 15, 22, 30);
  ctx.fillStyle = lit ? '#ffd66e' : '#5a657f'; ctx.fillRect(x - 7, y - 10, 14, 19);
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 18, 8, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#171d2e'; ctx.fillRect(x - 13, y + 15, 26, 5);
}

// Mara, outside the glass. pose: 'corner' | 'dial' | 'box' | 'key' | 'in'
function drawPartner(ctx, x, groundY, t, pose) {
  const pace = pose === 'corner' ? Math.sin(t * 0.9) * 10 : 0;
  const px = x + pace, bob = Math.abs(Math.sin(t * 2.4)) * 3;
  const hipY = groundY - 84 - bob, shY = groundY - 146 - bob;
  limb(ctx, px - 4, hipY, px - 18, groundY - 40, px - 22, groundY - 4, 15, '#274b4a');
  limb(ctx, px + 8, hipY, px + 24, groundY - 44, px + 30, groundY - 4, 15, '#1d3a39');
  ctx.fillStyle = '#122625';
  ctx.fillRect(px - 34, groundY - 8, 26, 8); ctx.fillRect(px + 20, groundY - 8, 28, 8);
  const coat = ctx.createLinearGradient(px - 30, shY, px + 32, hipY);
  coat.addColorStop(0, '#2e8f86'); coat.addColorStop(0.6, '#1f6f68'); coat.addColorStop(1, '#144f4b');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(px - 27, shY); ctx.lineTo(px + 28, shY); ctx.lineTo(px + 34, hipY + 28);
  ctx.lineTo(px + 10, hipY + 32); ctx.lineTo(px + 2, hipY - 4); ctx.lineTo(px - 8, hipY + 32);
  ctx.lineTo(px - 33, hipY + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd66e'; ctx.fillRect(px - 27, hipY - 12, 58, 7);
  ctx.fillStyle = '#e8e3d3'; ctx.fillRect(px - 15, shY - 4, 32, 11);
  head(ctx, px, shY - 26, '#c98d64', '#14100e', -1);
  // hair bun + headlamp band
  ctx.fillStyle = '#14100e';
  ctx.beginPath(); ctx.arc(px + 16, shY - 44, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(px - 20, shY - 40, 40, 5);
  const wave = Math.sin(t * 4.2) * 4;
  if (pose === 'wave') {
    // waving for attention, torn corner still in her other hand, face down
    limb(ctx, px - 24, shY + 10, px - 52, shY - 18 + wave, px - 66, shY - 48 + wave, 13, '#1f6f68');
    limb(ctx, px + 24, shY + 10, px + 48, shY + 40, px + 40, shY + 72, 13, '#2e8f86');
    ctx.fillStyle = '#f4e6c4'; ctx.fillRect(px + 28, shY + 70, 30, 24);
    ctx.strokeStyle = '#b89b62'; ctx.lineWidth = 2; ctx.strokeRect(px + 28, shY + 70, 30, 24);
  } else if (pose === 'corner') {
    // both hands press the torn corner to the glass, star 4 facing you
    limb(ctx, px - 24, shY + 10, px - 56, shY - 6, px - 78, shY - 26, 13, '#1f6f68');
    limb(ctx, px + 24, shY + 10, px - 20, shY + 34, px - 66, shY + 22, 13, '#2e8f86');
    drawTornCorner(ctx, px - 126, shY - 88, 1.25);
  } else if (pose === 'dial' || pose === 'box') {
    limb(ctx, px - 24, shY + 10, px - 54, shY + 30, px - 72, shY + 58 + wave * 0.5, 13, '#1f6f68');
    limb(ctx, px + 24, shY + 10, px + 50, shY + 36, px + 62, shY + 66, 13, '#2e8f86');
  } else if (pose === 'key' || pose === 'in') {
    limb(ctx, px - 24, shY + 10, px - 58, shY + 24, px - 86, shY + 28, 13, '#1f6f68');
    ctx.strokeStyle = '#ffd66e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(px - 94, shY + 28, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px - 102, shY + 28); ctx.lineTo(px - 120, shY + 28); ctx.stroke();
    limb(ctx, px + 24, shY + 10, px + 46, shY - 12 + wave, px + 60, shY - 38 + wave, 13, '#2e8f86');
  }
}

// The torn chart corner she holds to the glass: parchment, one big star 4.
function drawTornCorner(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(-0.06);
  ctx.fillStyle = '#f4e6c4';
  ctx.beginPath();
  ctx.moveTo(0, 6); ctx.lineTo(58, 0); ctx.lineTo(64, 52); ctx.lineTo(38, 44);
  ctx.lineTo(30, 62); ctx.lineTo(14, 46); ctx.lineTo(0, 54); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b89b62'; ctx.lineWidth = 2; ctx.stroke();
  drawStar(ctx, 30, 26, 15, '#d98a1f');
  ctx.fillStyle = '#5a3d16'; ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center'; ctx.fillText('4', 30, 58);
  ctx.restore();
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
