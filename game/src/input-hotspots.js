// input-hotspots.js — mouse hotspots over the drawn room plus the keyboard
// map. Clicking the chart, cabinet keypad, dials, glass, door, crank wheel
// or a priced card does what the label says; digits type the keypad, arrows
// turn the dial, S signals, C cranks, H asks the chalk (only when stalled).


function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function near(x, y, c) { return Math.hypot(x - c.x, y - c.y) <= c.r + 8; }

// Returns {action, result} so main-loop can play the right sound.
function clickRoom(s, x, y) {
  const L = LAYOUT;
  // priced cards along the bottom
  for (let i = 0; i < 3; i++) {
    const r = { x: L.cards.x + i * (L.cards.w + L.cards.gap), y: L.cards.y, w: L.cards.w, h: L.cards.h };
    if (inside(x, y, r)) return { action: 'card', result: pressCard(s, i) };
  }
  // cabinet keypad digits
  const g = L.keypadGrid;
  for (let n = 1; n <= 9; n++) {
    const col = (n - 1) % 3, row = Math.floor((n - 1) / 3);
    const r = { x: g.x + col * (g.cell + g.gap), y: g.y + row * (g.cell + g.gap), w: g.cell, h: g.cell };
    if (inside(x, y, r) && !s.cabinetOpen) return { action: 'digit', result: keypadDigit(s, n) };
  }
  if (inside(x, y, L.cabinet)) {
    return { action: 'commit', result: s.entry.length === 3 ? keypadCommit(s) : inspectRoom(s) };
  }
  if (near(x, y, L.yourDial)) {
    // click a notch number to set the dial straight to it
    const a = Math.atan2(y - L.yourDial.y, x - L.yourDial.x) + Math.PI / 2;
    const notch = ((Math.round((a / (Math.PI * 2)) * 10) % 10) + 10) % 10;
    return { action: 'dial', result: setDial(s, notch) };
  }
  if (s.hasCrank && near(x, y, L.crankWheel)) return { action: 'crank', result: crankDynamo(s) };
  if (inside(x, y, L.chart)) return { action: 'inspect', result: inspectRoom(s) };
  if (inside(x, y, L.door)) {
    return { action: 'signal', result: s.stage === 'door' ? signalContext(s) : inspectRoom(s) };
  }
  if (inside(x, y, L.glass) || near(x, y, L.herDial)) {
    return { action: 'signal', result: signalContext(s) };
  }
  if (inside(x, y, L.telescope)) return { action: 'inspect', result: inspectRoom(s) };
  return { action: 'inspect', result: inspectRoom(s) };
}

function pressCard(s, index) {
  if (s.stage === 'won' || s.stage === 'lost') return inspectRoom(s);
  if (index === 2) return inspectRoom(s);
  if (s.stage === 'chart') return index === 0 ? signalHer(s) : readCircles(s);
  if (index === 0) return signalContext(s);
  return crankDynamo(s);
}

function hoverZone(x, y) {
  const L = LAYOUT;
  if (inside(x, y, L.door)) return 'door';
  if (inside(x, y, L.chart)) return 'chart';
  if (inside(x, y, L.cabinet)) return 'cabinet';
  if (inside(x, y, L.glass)) return 'glass';
  return null;
}

// Keyboard: returns {action, result} or null for keys main-loop owns (R, M).
function keyRoom(s, key) {
  if (/^[0-9]$/.test(key)) return { action: 'digit', result: keypadDigit(s, Number(key)) };
  switch (key) {
    case 'Enter': return { action: 'commit', result: s.cabinetOpen ? signalContext(s) : keypadCommit(s) };
    case 'Backspace': return { action: 'digit', result: keypadClear(s) };
    case 'ArrowRight': case 'ArrowUp': return { action: 'dial', result: turnDial(s, 1) };
    case 'ArrowLeft': case 'ArrowDown': return { action: 'dial', result: turnDial(s, -1) };
    case 's': case 'S': return { action: 'signal', result: signalContext(s) };
    case 'c': case 'C': return { action: 'crank', result: crankDynamo(s) };
    case 'h': case 'H': return { action: 'hint', result: askHint(s) };
    case 'i': case 'I': return { action: 'inspect', result: inspectRoom(s) };
    case '1': case '2': case '3':
      return { action: 'card', result: pressCard(s, Number(key) - 1) };
    default: return null;
  }
}
