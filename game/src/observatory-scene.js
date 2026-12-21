// observatory-scene.js — the one room, in one frame: ribbed dome with a
// comet slit, torn star chart, keypad cabinet, telescope stamped AZ 7,
// the two-key door, and Mara behind the glass wall with her dial, wall box
// and hatch tray. All three locks are visible in every frame; the priced
// cards and inventory live in signal-lamp.js along the bottom.


const LAYOUT = {
  chart: { x: 22, y: 84, w: 222, h: 176 },
  cabinet: { x: 22, y: 272, w: 222, h: 214 },
  keypadGrid: { x: 120, y: 372, cell: 34, gap: 5 },
  door: { x: 562, y: 164, w: 128, h: 322 },
  glass: { x: 702, y: 92, w: 300, h: 394 },
  yourDial: { x: 430, y: 392, r: 52 },
  herDial: { x: 758, y: 378, r: 46 },
  wallBox: { x: 904, y: 282, w: 86, h: 76 },
  hatch: { x: 716, y: 450, w: 128, h: 34 },
  telescope: { x: 322, y: 330, w: 120, h: 156 },
  crankWheel: { x: 330, y: 444, r: 24 },
  cards: { x: 22, y: 526, w: 318, h: 64, gap: 13 },
  message: { x: 22, y: 492, w: 980, h: 28 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function chip(ctx, x, y, text, fill) {
  ctx.font = 'bold 17px Verdana, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = fill; rr(ctx, x, y, w, 30, 15); ctx.fill();
  ctx.fillStyle = '#141a2b'; ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 21);
  return w;
}

function drawObservatory(ctx, s, t, view) {
  const W = 1024, H = 640;
  const dawn = s.stage === 'won';
  const sealed = s.stage === 'lost';
  // night sky through the dome / dawn wash on escape
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (dawn) { sky.addColorStop(0, '#7fb2d9'); sky.addColorStop(0.5, '#f2c98a'); sky.addColorStop(1, '#e88f5a'); }
  else if (sealed) { sky.addColorStop(0, '#0a0e1c'); sky.addColorStop(1, '#1a1226'); }
  else { sky.addColorStop(0, '#101c3d'); sky.addColorStop(0.55, '#1b2c55'); sky.addColorStop(1, '#2a2a4a'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  drawDomeAndComet(ctx, s, t, dawn, sealed);
  drawFloor(ctx, dawn);
  drawChart(ctx, s, t);
  drawCabinet(ctx, s, t);
  drawTelescope(ctx, s, t);
  drawDoor(ctx, s, t, view);
  drawGlassWall(ctx, s, t);

  // the people, acting their stage
  const pose = dawn ? 'out' : s.stage === 'door' ? 'key'
    : s.stage === 'rim' ? 'crank' : s.stage === 'dial' ? 'signal' : 'keypad';
  drawAstronomer(ctx, dawn ? 600 : 500, 488, t, pose, s.lamp > 0);
  const herPose = dawn ? 'in' : s.stage === 'door' ? 'key'
    : s.stage === 'rim' ? 'box' : s.stage === 'dial' ? 'dial' : s.revealed ? 'corner' : 'wave';
  drawPartner(ctx, dawn ? 716 : 862, 488, t, herPose);
  drawTwinDials(ctx, s, t, LAYOUT);

  drawLockBrackets(ctx, s);
  drawHeadline(ctx, s, dawn, sealed);
  drawChainFooter(ctx, s, view);
  drawDecisionCards(ctx, s, LAYOUT);
  drawInventoryBand(ctx, s);

  if (s.flash > 0.05) { // signal flash wash toward the glass
    ctx.fillStyle = `rgba(255,220,130,${(s.flash * 0.22).toFixed(3)})`;
    ctx.fillRect(560, 60, 464, 430);
  }
  if (s.alarmFlash > 0.05 || view.alarm) {
    ctx.strokeStyle = `rgba(255,70,60,${0.55 + 0.4 * Math.sin(t * 9)})`;
    ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.fillStyle = '#ff5a4e'; ctx.font = 'bold 22px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⚠ ALARM — COMET TIME BURNING', 330, 86);
  }
  if (dawn) drawGradeBanner(ctx, s);
  if (sealed) {
    ctx.fillStyle = 'rgba(8,8,18,0.55)'; ctx.fillRect(0, 60, W, 430);
    ctx.fillStyle = '#ff8a7a'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('THE DOME SEALS', 512, 250);
    ctx.font = 'bold 20px Verdana, sans-serif'; ctx.fillStyle = '#e8e3d3';
    ctx.fillText('The comet crossed. Press R and signal faster.', 512, 288);
  }
}

// Amber corner brackets on exactly three locks: keypad, dial, door.
// Wall box / rim / hatch are furniture, not locks — the count must read 3.
function drawLockBrackets(ctx, s) {
  ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const boxes = [
    { x: 16, y: 266, w: 234, h: 226 },
    { x: 368, y: 330, w: 124, h: 140 },
    { x: 548, y: 150, w: 156, h: 342 },
  ];
  for (const b of boxes) {
    const L = 26;
    for (const [cx, cy, dx, dy] of [[b.x,b.y,1,1],[b.x+b.w,b.y,-1,1],[b.x,b.y+b.h,1,-1],[b.x+b.w,b.y+b.h,-1,-1]]) {
      ctx.beginPath(); ctx.moveTo(cx + dx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * L); ctx.stroke();
    }
  }
}

function drawDomeAndComet(ctx, s, t, dawn, sealed) {
  // stars
  for (let i = 0; i < 90; i++) {
    const x = (i * 137.5) % 1024, y = 66 + ((i * 89.3) % 330);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i * 1.31));
    ctx.fillStyle = dawn ? `rgba(255,255,255,${tw * 0.35})` : `rgba(255,246,214,${tw})`;
    ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
  }
  // dome ribs converging on the slit
  ctx.strokeStyle = dawn ? 'rgba(70,80,110,0.75)' : 'rgba(120,150,210,0.5)';
  ctx.lineWidth = 5;
  for (let i = 0; i <= 8; i++) {
    const x = 30 + i * 120;
    ctx.beginPath(); ctx.moveTo(x, 492);
    ctx.quadraticCurveTo(512 + (x - 512) * 0.35, 40, 512, 64); ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (const r of [150, 250, 350]) {
    ctx.beginPath(); ctx.arc(512, 500, r + 90, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  // the slit: a bright band the comet crosses as the clock runs down
  ctx.save();
  ctx.translate(486, 116); ctx.rotate(0.5);
  const slit = ctx.createLinearGradient(0, -26, 0, 26);
  slit.addColorStop(0, dawn ? '#ffe9b8' : '#0d1730');
  slit.addColorStop(0.5, dawn ? '#fff6d8' : '#33508c');
  slit.addColorStop(1, dawn ? '#ffd9a0' : '#0d1730');
  ctx.fillStyle = slit; rr(ctx, -190, -27, 380, 54, 26); ctx.fill();
  ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 4; rr(ctx, -190, -27, 380, 54, 26); ctx.stroke();
  if (!sealed) {
    const frac = 1 - s.comet / 600;
    const cx = -110 + frac * 250 + Math.sin(t * 0.8) * 4;
    const tail = ctx.createLinearGradient(cx - 120, 0, cx, 0);
    tail.addColorStop(0, 'rgba(150,220,255,0)');
    tail.addColorStop(1, 'rgba(190,235,255,0.9)');
    ctx.fillStyle = tail;
    ctx.beginPath(); ctx.moveTo(cx - 130, -3); ctx.lineTo(cx, -13); ctx.lineTo(cx, 13); ctx.lineTo(cx - 130, 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eaf7ff';
    ctx.beginPath(); ctx.arc(cx, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath(); ctx.arc(cx - 3, -3, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#39415c'; rr(ctx, -190, -27, 380, 54, 26); ctx.fill();
    ctx.strokeStyle = '#141a2b'; ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 48, -27); ctx.lineTo(i * 48, 27); ctx.stroke(); }
  }
  ctx.restore();
  // rim plaque: covered until the dome turns, then 5-2-8 in plain sight
  const px = 360, py = 68;
  ctx.fillStyle = s.domeTurned ? '#f2c14e' : '#3a4566';
  rr(ctx, px, py, 176, 46, 9); ctx.fill();
  ctx.strokeStyle = '#141a2b'; ctx.lineWidth = 3; rr(ctx, px, py, 176, 46, 9); ctx.stroke();
  ctx.fillStyle = s.domeTurned ? '#141a2b' : '#aebadd';
  ctx.font = 'bold 28px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(s.domeTurned ? `RIM ${RIM_CODE.join('-')}` : 'RIM ?-?-?', px + 88, py + 33);
}

function drawFloor(ctx, dawn) {
  const g = ctx.createLinearGradient(0, 486, 0, 640);
  g.addColorStop(0, dawn ? '#8a6a4e' : '#333c5c'); g.addColorStop(1, dawn ? '#6b4f38' : '#1e2542');
  ctx.fillStyle = g; ctx.fillRect(0, 486, 1024, 154);
  ctx.strokeStyle = 'rgba(10,14,28,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.moveTo(i * 96 - 40, 640); ctx.lineTo(512 + (i - 6) * 70, 486); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 522); ctx.lineTo(1024, 522); ctx.stroke();
  // rug under the astronomer
  ctx.fillStyle = dawn ? 'rgba(160,70,50,0.75)' : 'rgba(120,50,60,0.8)';
  ctx.beginPath(); ctx.ellipse(470, 496, 210, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(470, 496, 196, 13, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawChart(ctx, s, t) {
  const { x, y, w, h } = LAYOUT.chart;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 6, y + 8, w, h, 8); ctx.fill();
  const paper = ctx.createLinearGradient(x, y, x + w, y + h);
  paper.addColorStop(0, '#f7ead0'); paper.addColorStop(1, '#e3cd9e');
  ctx.fillStyle = paper; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.fillStyle = '#5a3d16'; ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TORN CHART', x + w / 2, y + 34);
  // constellation thread through the three stars
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(x + 52, y + 82); ctx.lineTo(x + 116, y + 112); ctx.lineTo(x + 178, y + 80); ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(t * 3) * 0.06;
  drawStar(ctx, x + 52, y + 82, 30 * pulse, '#d98a1f');
  drawStar(ctx, x + 116, y + 112, 21 * pulse, '#c46a12');
  if (s.revealed) drawStar(ctx, x + 178, y + 80, 29 * pulse, '#e8a020');
  else {
    // torn hole where the third star was
    ctx.fillStyle = '#2a3352';
    ctx.beginPath();
    ctx.moveTo(x + 148, y + 50); ctx.lineTo(x + w - 4, y + 46); ctx.lineTo(x + w - 4, y + 110);
    ctx.lineTo(x + 184, y + 96); ctx.lineTo(x + 170, y + 114); ctx.lineTo(x + 156, y + 84);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = '#5a3d16'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('3', x + 52, y + 138);
  ctx.fillText('1', x + 116, y + 144);
  ctx.fillStyle = s.revealed ? '#b03a2e' : '#8a8a8a';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(s.revealed ? '4' : '?', x + 178, y + 138);
  ctx.fillStyle = '#7c2d12'; ctx.font = 'bold 18px Verdana, sans-serif';
  ctx.fillText('LARGEST → SMALLEST', x + w / 2, y + h - 12);
}

function drawCabinet(ctx, s, t) {
  const { x, y, w, h } = LAYOUT.cabinet;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 6, y + 8, w, h, 10); ctx.fill();
  const body = ctx.createLinearGradient(x, y, x + w, y);
  body.addColorStop(0, '#4a5a7d'); body.addColorStop(0.5, '#33415f'); body.addColorStop(1, '#232e4a');
  ctx.fillStyle = body; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 10); ctx.stroke();
  chip(ctx, x + 12, y + 10, s.cabinetOpen ? '1 CABINET OPEN ✓' : `1 KEYPAD ${s.entry.length}/3`, '#f2c14e');
  if (s.cabinetOpen) {
    // open door swung left, key + crank on hooks inside
    ctx.fillStyle = '#141d33'; rr(ctx, x + 16, y + 52, w - 32, h - 68, 8); ctx.fill();
    ctx.fillStyle = '#f7ead0'; ctx.font = 'bold 19px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('INSIDE KEY ✓', x + w / 2, y + 88);
    ctx.fillText('CRANK ✓', x + w / 2, y + 118);
    ctx.strokeStyle = '#ffd66e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + 62, y + 158, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 80, y + 158); ctx.lineTo(x + 118, y + 158); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 106, y + 158); ctx.lineTo(x + 106, y + 174); ctx.stroke();
    ctx.strokeStyle = '#c8d4ea'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + 164, y + 158, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 164, y + 136); ctx.lineTo(x + 164, y + 180); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 142, y + 158); ctx.lineTo(x + 186, y + 158); ctx.stroke();
return;
  }
  // display
  ctx.fillStyle = '#0d2b1e'; rr(ctx, x + 14, y + 52, 92, 48, 7); ctx.fill();
  ctx.strokeStyle = '#3fae7a'; ctx.lineWidth = 2; rr(ctx, x + 14, y + 52, 92, 48, 7); ctx.stroke();
  ctx.fillStyle = '#7dffb0'; ctx.font = 'bold 34px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(s.entry.padEnd(3, '–').split('').join(' '), x + 60, y + 88);
  ctx.fillStyle = '#ff8a7a'; ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.fillText('WRONG', x + 60, y + 134);
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('-0:30', x + 60, y + 166);
  // keypad grid 1..9, clickable
  const g = LAYOUT.keypadGrid;
  for (let n = 1; n <= 9; n++) {
    const col = (n - 1) % 3, row = Math.floor((n - 1) / 3);
    const bx = g.x + col * (g.cell + g.gap), by = g.y + row * (g.cell + g.gap);
    const hot = s.revealed && '431'.includes(String(n));
    ctx.fillStyle = hot ? '#f2c14e' : '#1c2745';
    rr(ctx, bx, by, g.cell, g.cell, 7); ctx.fill();
    ctx.strokeStyle = '#8fa5cc'; ctx.lineWidth = 2; rr(ctx, bx, by, g.cell, g.cell, 7); ctx.stroke();
    ctx.fillStyle = hot ? '#141a2b' : '#e8eefc';
    ctx.font = 'bold 23px Verdana, sans-serif';
    ctx.fillText(String(n), bx + g.cell / 2, by + 26);
  }
  ctx.fillStyle = '#ffd66e'; ctx.font = 'bold 17px Verdana, sans-serif';
  ctx.fillText('ENTER', x + 60, y + h - 16);
}

function drawTelescope(ctx, s, t) {
  const mx = 346, my = 404;
  // tripod + mount
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - 52, 488); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 56, 488); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 6, 488); ctx.stroke();
  ctx.fillStyle = '#8a6a34'; ctx.beginPath(); ctx.arc(mx, my, 17, 0, Math.PI * 2); ctx.fill();
  // tube aimed at the slit, slow creep as it tracks the comet
  const creep = Math.sin(t * 0.35) * 0.02;
  ctx.save(); ctx.translate(mx, my - 8); ctx.rotate(-0.72 + creep);
  const tube = ctx.createLinearGradient(0, -20, 0, 20);
  tube.addColorStop(0, '#d9b45c'); tube.addColorStop(0.5, '#a87f2e'); tube.addColorStop(1, '#6e521c');
  ctx.fillStyle = tube; rr(ctx, -34, -19, 236, 38, 16); ctx.fill();
  ctx.fillStyle = '#31456e'; rr(ctx, 168, -23, 40, 46, 8); ctx.fill();
  ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.ellipse(206, 0, 7, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3d16'; rr(ctx, -58, -9, 28, 18, 6); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  for (const bx of [10, 80, 150]) ctx.fillRect(bx, -21, 9, 42);
  ctx.restore();
  // AZ plaque on the mount — the dial answer, in plain sight
  ctx.fillStyle = '#f7ead0'; rr(ctx, mx - 64, my - 72, 128, 48, 9); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 3; rr(ctx, mx - 64, my - 72, 128, 48, 9); ctx.stroke();
  ctx.fillStyle = '#7c2d12'; ctx.font = 'bold 34px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`AZ ${TELESCOPE_AZ}`, mx, my - 38);
  // dynamo crank wheel once the handle is yours
  if (s.hasCrank) {
    const c = LAYOUT.crankWheel;
    ctx.strokeStyle = '#c8d4ea'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.stroke();
    const a = s.stage === 'rim' ? t * 2.4 : 0.7;
    ctx.beginPath();
    ctx.moveTo(c.x - Math.cos(a) * c.r, c.y - Math.sin(a) * c.r);
    ctx.lineTo(c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r, 8, 0, Math.PI * 2); ctx.fill();
  }

}

function drawDoor(ctx, s, t, view) {
  const { x, y, w, h } = LAYOUT.door;
  const open = s.stage === 'won';
  // arch frame
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + h); ctx.lineTo(x - 12, y + 44);
  ctx.arc(x + w / 2, y + 44, w / 2 + 12, Math.PI, 0);
  ctx.lineTo(x + w + 12, y + h); ctx.closePath(); ctx.fill();
  if (open) {
    const dawnG = ctx.createLinearGradient(x, y, x, y + h);
    dawnG.addColorStop(0, '#fff3cf'); dawnG.addColorStop(1, '#f2a65a');
    ctx.fillStyle = dawnG;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 44);
    ctx.arc(x + w / 2, y + 44, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    // swung-open panel
    ctx.fillStyle = '#4a3620';
    ctx.beginPath();
    ctx.moveTo(x + w, y + 60); ctx.lineTo(x + w + 44, y + 96);
    ctx.lineTo(x + w + 44, y + h); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  } else {
    const wood = ctx.createLinearGradient(x, y, x + w, y);
    wood.addColorStop(0, '#7a5636'); wood.addColorStop(0.5, '#5f4128'); wood.addColorStop(1, '#45301d');
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 44);
    ctx.arc(x + w / 2, y + 44, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,8,0.6)'; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y + 30); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
    }
    ctx.fillStyle = '#2c3550'; ctx.fillRect(x, y + 108, w, 14); ctx.fillRect(x, y + 252, w, 14);
    ctx.fillStyle = '#c8a24e';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(x + 14 + i * 26, y + 115, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 14 + i * 26, y + 259, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  chip(ctx, x - 26, y - 36, open ? '3 DOOR OPEN ✓' : `3 TWO-KEY ${(s.hasInsideKey?1:0)+(s.hasOutsideKey?1:0)}/2`, '#ffffff');
  // two keyholes, two sides: yours inside (left), hers outside (right)
  drawKeyhole(ctx, x + 34, y + 210, s.hasInsideKey, '#f2c14e');
  drawKeyhole(ctx, x + w - 34, y + 210, s.hasOutsideKey, '#7dffb0');
  if (view.hover === 'door' && !open) {
    ctx.strokeStyle = '#ffd66e'; ctx.lineWidth = 3; rr(ctx, x - 14, y - 14, w + 28, h + 14, 14); ctx.stroke();
  }
}

function drawKeyhole(ctx, x, y, have, color) {
  ctx.fillStyle = '#1c2433'; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = have ? color : '#5a657f';
  ctx.beginPath(); ctx.arc(x, y - 7, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x + 10, y + 19); ctx.lineTo(x - 10, y + 19);
  ctx.closePath(); ctx.fill();
  if (have) { ctx.font = 'bold 22px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✓', x + 28, y - 20); }
}

function drawGlassWall(ctx, s, t) {
  const { x, y, w, h } = LAYOUT.glass;
  ctx.fillStyle = 'rgba(150,210,235,0.13)'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#9fc6dd'; ctx.lineWidth = 5; rr(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 150); ctx.lineTo(x + w, y + 150); ctx.stroke();
  // reflection streaks so it reads as glass, not a doorway
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(x + 40, y + h); ctx.lineTo(x + 150, y); ctx.lineTo(x + 205, y); ctx.lineTo(x + 95, y + h);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 210, y + h); ctx.lineTo(x + 290, y + 60); ctx.lineTo(x + w, y + 60); ctx.lineTo(x + 248, y + h);
  ctx.closePath(); ctx.fill();
  chip(ctx, x + 14, y + 10, 'MARA · OUTSIDE', '#bfe3ff');
  // her wall box: opens on 5-2-8, outside key inside
  const b = LAYOUT.wallBox;
  ctx.fillStyle = s.hasOutsideKey ? '#1f6f68' : '#33415f';
  rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3; rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillStyle = s.hasOutsideKey ? '#7dffb0' : '#ffd66e';
  ctx.fillText(s.hasOutsideKey ? 'BOX ✓' : `BOX ${s.rimSent}/3`, b.x + b.w / 2, b.y + 48);
  // hatch tray at the glass foot: where the outside key slides through
  const ht = LAYOUT.hatch;
  ctx.fillStyle = '#26314d'; rr(ctx, ht.x, ht.y, ht.w, ht.h, 7); ctx.fill();
  ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 3; rr(ctx, ht.x, ht.y, ht.w, ht.h, 7); ctx.stroke();
  ctx.fillStyle = '#cfe0ff'; ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.fillText(s.hasOutsideKey ? 'HATCH ✓' : 'HATCH', ht.x + ht.w / 2, ht.y + 24);
  if (s.hasOutsideKey && s.stage === 'door') {
    ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ht.x + 26, ht.y + 19, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ht.x + 35, ht.y + 19); ctx.lineTo(ht.x + 58, ht.y + 19); ctx.stroke();
  }
}

function drawHeadline(ctx, s, dawn, sealed) {
  ctx.fillStyle = 'rgba(10,16,34,0.88)'; ctx.fillRect(0, 0, 1024, 62);
  ctx.fillStyle = '#ffd66e'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('SIGNAL HER. TURN BOTH KEYS.', 18, 42);
  drawLampPips(ctx, s, 612, 8);
  // comet counter, giant, with the loss named under it
  const urgent = s.comet <= 120 && s.stage !== 'won';
  ctx.fillStyle = urgent ? '#5c1710' : '#26314d';
  rr(ctx, 776, 4, 238, 56, 10); ctx.fill();
  ctx.strokeStyle = urgent ? '#ff5a4e' : '#c8a24e'; ctx.lineWidth = 3;
  rr(ctx, 776, 4, 238, 56, 10); ctx.stroke();
  ctx.fillStyle = urgent ? '#ffb0a6' : '#ffffff';
  ctx.font = 'bold 33px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`COMET ${formatComet(s.comet)}`, 895, 40);
  ctx.font = 'bold 13px Verdana, sans-serif'; ctx.fillStyle = '#ffd66e';
  ctx.fillText(dawn ? 'DAWN — YOU BEAT IT' : sealed ? 'SEALED' : 'DOME SEALS AT 0:00', 895, 56);
}

// One-line chain footer: the whole route, current step lit, done steps
// ticked. A fresh feedback message takes the line for a few seconds
// (view.chain false), then the chain returns — never both at once.
function drawChainFooter(ctx, s, view) {
  const m = LAYOUT.message;
  ctx.fillStyle = 'rgba(10,16,34,0.92)'; rr(ctx, m.x, m.y, m.w, m.h, 8); ctx.fill();
  ctx.strokeStyle = '#4a5a7d'; ctx.lineWidth = 2; rr(ctx, m.x, m.y, m.w, m.h, 8); ctx.stroke();
  ctx.textAlign = 'left';
  if (!view.chain) {
    ctx.fillStyle = '#f4e6c4'; ctx.font = 'bold 17px Verdana, sans-serif';
    ctx.fillText(s.message, m.x + 16, m.y + 20);
    return;
  }
  const steps = [
    ['CHART 4-3-1', s.cabinetOpen, s.stage === 'chart'],
    ['KEY+CRANK', s.hasInsideKey, false],
    ['DIALS AZ 7', s.domeTurned, s.stage === 'dial'],
    ['RIM 5-2-8', s.hasOutsideKey, s.stage === 'rim'],
    ['HER KEY', s.hasOutsideKey, false],
    ['BOTH KEYS', s.stage === 'won', s.stage === 'door'],
  ];
  ctx.font = 'bold 18px Verdana, sans-serif';
  let x = m.x + 16;
  ctx.fillStyle = '#9fc6dd'; ctx.fillText('CHAIN', x, m.y + 20);
  x += ctx.measureText('CHAIN').width + 18;
  steps.forEach(([label, done, now], i) => {
    const text = (done ? '✓ ' : '') + label;
    ctx.fillStyle = now ? '#ffd66e' : done ? '#7dffb0' : '#8a94ad';
    ctx.fillText(text, x, m.y + 20);
    x += ctx.measureText(text).width;
    if (i < steps.length - 1) {
      ctx.fillStyle = '#4a5a7d'; ctx.fillText(' → ', x, m.y + 20);
      x += ctx.measureText(' → ').width;
    }
  });
}

function drawGradeBanner(ctx, s) {
  ctx.fillStyle = 'rgba(20,26,44,0.92)'; rr(ctx, 322, 92, 380, 96, 14); ctx.fill();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4; rr(ctx, 322, 92, 380, 96, 14); ctx.stroke();
  ctx.fillStyle = '#ffd66e'; ctx.font = 'bold 46px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`GRADE ${s.grade} — OUT`, 512, 142);
  ctx.fillStyle = '#e8e3d3'; ctx.font = 'bold 17px Verdana, sans-serif';
  ctx.fillText(`${formatComet(s.comet)} comet spare · ${s.signals} signals · ${s.cranks} cranks · ${s.alarms} alarms`, 512, 172);
}
