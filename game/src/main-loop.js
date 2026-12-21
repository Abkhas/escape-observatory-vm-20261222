// main-loop.js — boots THE TWO-KEY OBSERVATORY: canvas, comet clock,
// animation, input wiring, and the staged states the maker screenshots
// (?shot=cover|dial|rim|escape). file:// safe: classic scripts from disk,
// zero network, everything drawn in code.


const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let game = createObservatory();
const view = { hover: null, alarm: false, chain: true };
let animT = 2.4; // a lively pose from the first frame

// Maker screenshot staging: real states reached by real rules, frozen clock.
function stageShot(name) {
  const s = createObservatory();
  if (name === 'cover') {
    // the priced decision, live: signal her (lamp -1) or read (-1:00)
    s.comet = 527;              // COMET 8:47
    s.message = 'Chart torn: star 3, star 1, star ?. Signal Mara (lamp -1) or read the circles (-1:00)?';
  } else if (name === 'dial') {
    signalHer(s);
    s.cabinetOpen = true; s.hasInsideKey = true; s.hasCrank = true; s.stage = 'dial';
    s.dial = 7; s.comet = 462;  // COMET 7:42
    s.message = 'Cabinet open: inside key + crank. Dial at 7 — SIGNAL MATCH, or jam for -0:30.';
  } else if (name === 'rim') {
    signalHer(s);
    s.cabinetOpen = true; s.hasInsideKey = true; s.hasCrank = true;
    s.domeTurned = true; s.herDial = 7; s.stage = 'rim';
    s.dial = 2; s.rimSent = 1; s.lamp = 1; s.comet = 318; // COMET 5:18
    s.alarmFlash = 0.9; view.alarm = true;
    s.message = 'RIM 5 sent ✓. Dial 2 next — lamp 1 left, crank costs -0:30. No dead end.';
  } else if (name === 'escape') {
    signalHer(s);
    s.cabinetOpen = true; s.hasInsideKey = true; s.hasCrank = true;
    s.domeTurned = true; s.herDial = 7; s.rimSent = 3; s.hasOutsideKey = true;
    s.keysTurned = true; s.stage = 'won'; s.grade = 'A';
    s.comet = 402; s.lamp = 1; s.signals = 6; s.cranks = 2; s.alarms = 1;
    s.message = 'One flash — counted — BOTH KEYS TURN TOGETHER. Out at dawn, grade A.';
  }
  s.lastProgressAt = 0;
  s.flash = (name === 'dial' || name === 'rim') ? 0.9 : 0;
  return s;
}
if (shot) game = stageShot(shot);

function soundFor(action, result, before) {
  if (!result) return;
  if (game.stage === 'won' && before !== 'won') return playAnswer('win');
  if (game.stage === 'lost' && before !== 'lost') return playAnswer('lose');
  if (!result.ok) return playAnswer(game.alarmFlash > 0.4 ? 'alarm' : 'refuse');
  if (action === 'digit') playAnswer('digit');
  else if (action === 'dial') playAnswer('dial');
  else if (action === 'crank') playAnswer('crank');
  else if (action === 'commit') playAnswer('open');
  else if (action === 'signal' || action === 'card') {
    playAnswer(game.domeTurned && before === 'dial' ? 'dome' : 'signal');
  } else playAnswer('inspect');
}

function act(outcome) {
  if (!outcome) return;
  const before = game.stage;
  // outcome.result already applied by input layer; stage before is post-hoc
  // for win/lose detection we compare against the recorded pre-stage.
  soundFor(outcome.action, outcome.result, outcome.beforeStage ?? before);
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
  const beforeStage = game.stage;
  const outcome = clickRoom(game, x, y);
  act({ ...outcome, beforeStage });
});
canvas.addEventListener('mousemove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
  view.hover = hoverZone(x, y);
  canvas.style.cursor = view.hover ? 'pointer' : 'default';
});
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'r' || ev.key === 'R') {
    game = createObservatory(); view.alarm = false; playAnswer('inspect'); return;
  }
  if (ev.key === 'm' || ev.key === 'M') {
    setMuted(!isMuted());
    game.message = isMuted() ? 'Sound off. The lamp still speaks.' : 'Sound on.';
    return;
  }
  const beforeStage = game.stage;
  const outcome = keyRoom(game, ev.key);
  if (outcome) { ev.preventDefault(); act({ ...outcome, beforeStage }); }
});

let last = performance.now();
let lastMessage = game.message;
let messageAt = -10000;
function frame(now) {
  // feedback message holds the footer line 5s, then the chain returns
  if (game.message !== lastMessage) { lastMessage = game.message; messageAt = now; }
  view.chain = shot ? true : now - messageAt > 5000;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  animT += dt;
  if (!shot) tickObservatory(game, dt);
  else { game.flash = Math.max(0, game.flash - dt * 0.4); }
  drawObservatory(ctx, game, animT, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: capture.mjs drives real mouse/keyboard and reads state here.
window.__observatory = { get game() { return game; }, view };
