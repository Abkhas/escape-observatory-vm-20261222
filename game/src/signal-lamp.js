// signal-lamp.js — everything the lamp economy touches on screen: lamp
// pips, the twin dials (yours on its pedestal, Mara's on the glass), the
// three priced decision cards, and the inventory band. Prices are always
// printed on the card: lamp flashes or comet minutes, never hidden.


function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawLampPips(ctx, s, x, y) {
  ctx.fillStyle = '#cfe0ff'; ctx.font = 'bold 13px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('SIGNAL LAMP', x, y + 12);
  for (let i = 0; i < LAMP_MAX; i++) {
    const cx = x + 14 + i * 30, cy = y + 32;
    const lit = i < s.lamp;
    if (lit) {
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      glow.addColorStop(0, 'rgba(255,214,110,0.9)'); glow.addColorStop(1, 'rgba(255,214,110,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffd66e' : '#39415c';
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.fillText(`x${s.lamp}`, x + 104, y + 38);
}

function drawOneDial(ctx, cx, cy, r, notch, label, sub, color, answered) {
  // pedestal shadow + brass ring
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(cx, cy + r + 8, r * 0.9, 9, 0, 0, Math.PI * 2); ctx.fill();
  const face = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 6, cx, cy, r);
  face.addColorStop(0, '#f7ead0'); face.addColorStop(1, '#d9bd84');
  ctx.fillStyle = face; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5a3d16'; ctx.font = `bold ${Math.round(r * 0.42)}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  for (let n = 0; n < 10; n++) {
    const a = -Math.PI / 2 + (n / 10) * Math.PI * 2;
    const nx = cx + Math.cos(a) * r * 0.74, ny = cy + Math.sin(a) * r * 0.74;
    if (n === notch) {
      ctx.fillStyle = '#b03a2e';
      ctx.beginPath(); ctx.arc(nx, ny, r * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
    } else ctx.fillStyle = '#5a3d16';
    ctx.fillText(String(n), nx, ny + r * 0.15);
  }
  // needle
  const a = -Math.PI / 2 + (notch / 10) * Math.PI * 2;
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58); ctx.stroke();
  ctx.fillStyle = '#26314d'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 14px Verdana, sans-serif';
  if (label.includes('YOUR')) {
    // label rides the pedestal front: AZ plaque and astronomer own the top
    ctx.fillStyle = '#141a2b'; rr(ctx, cx - 78, cy + r + 12, 156, 24, 8); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; rr(ctx, cx - 78, cy + r + 12, 156, 24, 8); ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(`${label} · ${sub}`, cx, cy + r + 29);
  } else {
    ctx.fillStyle = color;
    ctx.fillText(label, cx, cy - r - 10);
    ctx.fillStyle = '#e8eefc'; ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText(sub, cx, cy + r + 26);
  }
  if (answered) {
    ctx.fillStyle = '#7dffb0'; ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.fillText('✓', cx + r - 2, cy - r + 8);
  }
}

function drawTwinDials(ctx, s, t, layout) {
  const y = layout.yourDial, h = layout.herDial;
  // pedestal for your dial
  ctx.fillStyle = '#26314d'; rr(ctx, y.x - 16, y.y + 30, 32, 48, 6); ctx.fill();
  ctx.fillStyle = '#c8a24e'; rr(ctx, y.x - 24, y.y + 72, 48, 10, 4); ctx.fill();
  const matched = s.domeTurned;
  drawOneDial(ctx, y.x, y.y, y.r, s.dial,
    matched ? '2 YOUR DIAL ✓' : '2 YOUR DIAL',
    s.stage === 'rim' ? `signal ${s.rimSent + 1}/3` : `← → to AZ ${TELESCOPE_AZ}`,
    '#f2c14e', matched);
  drawOneDial(ctx, h.x, h.y, h.r, s.herDial === null ? s.dial : s.herDial,
    matched ? 'HER DIAL ✓' : 'HER DIAL',
    matched ? `matched ${TELESCOPE_AZ}` : 'she copies you',
    '#7dffb0', matched);
  // signal beam between the dials when a flash is in flight
  if (s.flash > 0.05) {
    ctx.strokeStyle = `rgba(255,214,110,${s.flash})`;
    ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(y.x + y.r, y.y - 20);
    ctx.quadraticCurveTo(600, 300, h.x - h.r, h.y - 20); ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawDecisionCards(ctx, s, layout) {
  const cards = decisionCards(s);
  const { x, y, w, h, gap } = layout.cards;
  cards.forEach((card, i) => {
    const cx = x + i * (w + gap);
    const live = card.live;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, cx + 4, y + 5, w, h, 12); ctx.fill();
    const g = ctx.createLinearGradient(cx, y, cx, y + h);
    if (live) { g.addColorStop(0, '#3d5a8a'); g.addColorStop(1, '#263f66'); }
    else { g.addColorStop(0, '#2c3348'); g.addColorStop(1, '#1e2436'); }
    ctx.fillStyle = g; rr(ctx, cx, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = live ? '#ffd66e' : '#4a5570'; ctx.lineWidth = live ? 3 : 2;
    rr(ctx, cx, y, w, h, 12); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = live ? '#ffffff' : '#8a94ad';
    ctx.font = 'bold 21px Verdana, sans-serif';
    ctx.fillText(card.title, cx + 16, y + 27);
    ctx.fillStyle = live ? '#ffd66e' : '#6a748c';
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.fillText(card.price, cx + 16, y + 50);
    ctx.fillStyle = live ? '#cfe0ff' : '#6a748c';
    ctx.font = 'bold 14px Verdana, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(card.note, cx + w - 14, y + 50);
    ctx.fillStyle = live ? '#ffd66e' : '#4a5570';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText('click', cx + w - 14, y + 24);
    if (i === 0 && live && s.stage === 'chart') {
      ctx.strokeStyle = 'rgba(255,214,110,0.9)'; ctx.lineWidth = 4;
      rr(ctx, cx - 4, y - 4, w + 8, h + 8, 14); ctx.stroke();
      // pointer cursor resting on the decision, so playability reads first
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#141a2b'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 196, y + 30); ctx.lineTo(cx + 196, y + 54);
      ctx.lineTo(cx + 204, y + 47); ctx.lineTo(cx + 209, y + 58);
      ctx.lineTo(cx + 214, y + 55); ctx.lineTo(cx + 209, y + 45);
      ctx.lineTo(cx + 217, y + 45); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  });
}

const ICON_COLORS = {
  lamp: '#ffd66e', chalk: '#ffffff', watch: '#9fd8ff', corner: '#f4e6c4',
  'key-in': '#f2c14e', crank: '#c8d4ea', 'key-out': '#7dffb0',
};

function drawInventoryBand(ctx, s) {
  const y = 598, h = 36;
  ctx.fillStyle = 'rgba(10,16,34,0.92)'; rr(ctx, 22, y, 980, h, 9); ctx.fill();
  ctx.strokeStyle = '#4a5a7d'; ctx.lineWidth = 2; rr(ctx, 22, y, 980, h, 9); ctx.stroke();
  ctx.fillStyle = '#9fc6dd'; ctx.font = 'bold 14px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 36, y + 23);
  const items = inventoryOf(s);
  let x = 140;
  for (const item of items) {
    ctx.font = 'bold 15px Verdana, sans-serif';
    const w = ctx.measureText(item.label).width + 48;
    ctx.fillStyle = '#1c2745'; rr(ctx, x, y + 5, w, h - 10, 7); ctx.fill();
    ctx.strokeStyle = ICON_COLORS[item.icon] || '#8fa5cc'; ctx.lineWidth = 2;
    rr(ctx, x, y + 5, w, h - 10, 7); ctx.stroke();
    ctx.save(); ctx.translate(x + 19, y + h / 2); ctx.scale(1.25, 1.25); ctx.translate(-(x + 19), -(y + h / 2));
    drawItemIcon(ctx, item.icon, x + 19, y + h / 2); ctx.restore();
    ctx.fillStyle = '#f4e6c4'; ctx.fillText(item.label, x + 38, y + 24);
    x += w + 9;
  }
  if (items.length <= 4) {
    ctx.fillStyle = '#8a94ad'; ctx.font = 'bold 12px Verdana, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('digits keypad · ←→ dial · S signal · C crank · H hint · R restart', 990, y + 23);
  }
}

function drawItemIcon(ctx, icon, x, y) {
  const c = ICON_COLORS[icon] || '#ffffff';
  ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (icon === 'lamp') { ctx.fillRect(x - 6, y - 9, 12, 16); ctx.beginPath(); ctx.arc(x, y - 11, 5, Math.PI, 0); ctx.stroke(); }
  else if (icon === 'chalk') { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6); ctx.fillRect(-10, -3, 20, 6); ctx.restore(); }
  else if (icon === 'watch') { ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 6); ctx.moveTo(x, y); ctx.lineTo(x + 5, y + 2); ctx.stroke(); }
  else if (icon === 'corner') { ctx.beginPath(); ctx.moveTo(x - 9, y - 9); ctx.lineTo(x + 9, y - 9); ctx.lineTo(x + 9, y + 9); ctx.lineTo(x, y + 3); ctx.lineTo(x - 9, y + 9); ctx.closePath(); ctx.fill(); }
  else if (icon === 'crank') { ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.stroke(); }
  else { // keys
    ctx.beginPath(); ctx.arc(x - 5, y, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.lineTo(x + 12, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y + 6); ctx.stroke();
  }
}
