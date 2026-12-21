// escape-state.js — THE TWO-KEY OBSERVATORY rules: three chained locks,
// one signal lamp economy, one comet clock. No drawing, no DOM here, so
// node test-state.mjs can drive the exact rules the browser ships.
//
// The chain, in the order the room teaches it:
//   torn chart (star 3, star 1, star ?) --signal her OR read the circles-->
//   corner star 4 --> cabinet keypad 4-3-1 (largest first) -->
//   inside key + crank handle --> telescope AZ 7 --> twin dials match -->
//   dome turns, rim plaque 5-2-8 --> signal each digit, crank for lamp -->
//   her wall box opens, outside key through the hatch -->
//   counted signal, both keys turn together before the comet seals the dome.

const COMET_START = 600;          // 10:00 of comet light
const LAMP_MAX = 3;               // signal flashes you can hold
const KEYPAD_CODE = '431';        // largest star first: 4, 3, 1
const TELESCOPE_AZ = 7;           // painted on the mount, plain sight
const RIM_CODE = [5, 2, 8];       // revealed when the dome turns
const HINT_STALL_SECONDS = 60;    // hint only once the room stalls

function createObservatory() {
  return {
    stage: 'chart',          // chart | dial | rim | door | won | lost
    comet: COMET_START,
    lamp: LAMP_MAX,
    revealed: false,         // corner star 4 known (signaled or read)
    signaledHer: false,
    readCircles: false,
    entry: '',               // keypad digits typed so far
    cabinetOpen: false,
    hasInsideKey: false,
    hasCrank: false,
    hasCorner: false,
    dial: 0,                 // your dial notch 0..9
    herDial: null,           // her dial once she answers a match
    domeTurned: false,
    rimSent: 0,              // rim digits successfully signaled
    hasOutsideKey: false,
    keysTurned: false,
    alarms: 0,
    cranks: 0,
    signals: 0,
    hintLevel: 0,
    lastProgressAt: 0,       // seconds clock for the stall hint
    clock: 0,
    message: 'The chart is torn. She holds the missing corner — behind glass.',
    flash: 0,                // lamp flash animation timer (view reads it)
    alarmFlash: 0,
    grade: null,
  };
}

function progress(s, message) {
  s.message = message;
  s.lastProgressAt = s.clock;
  s.hintLevel = 0;
  return { ok: true, message };
}

function refuse(s, message) {
  s.message = message;
  return { ok: false, message };
}

function burnComet(s, seconds, why) {
  s.comet = Math.max(0, s.comet - seconds);
  s.alarmFlash = 1;
  if (s.comet <= 0 && s.stage !== 'won') {
    s.stage = 'lost';
    s.message = 'The comet crosses. The dome seals with you inside.';
  }
  return why;
}

// --- priced decision 1: how to learn the torn corner -----------------------
function signalHer(s) {
  if (s.stage !== 'chart' || s.revealed) return refuse(s, 'She already showed you the corner: star 4.');
  if (s.lamp <= 0) return refuse(s, 'Lamp dark. Crank the dynamo first — once you have its handle.');
  s.lamp -= 1; s.signals += 1; s.flash = 1;
  s.signaledHer = true; s.revealed = true; s.hasCorner = true;
  return progress(s, 'One flash. She presses the torn corner to the glass: STAR 4. Largest first — 4, 3, 1.');
}

function readCircles(s) {
  if (s.stage !== 'chart' || s.revealed) return refuse(s, 'The circles already gave up the corner: star 4.');
  s.readCircles = true; s.revealed = true; s.hasCorner = true;
  burnComet(s, 60, 'read');
  if (s.stage === 'lost') return { ok: false, message: s.message };
  return progress(s, 'You read the setting circles instead: the torn star is 4. It cost a comet minute. Lamp kept.');
}

// --- lock 1: cabinet keypad -------------------------------------------------
function keypadDigit(s, d) {
  if (s.cabinetOpen) return refuse(s, 'The cabinet stands open: inside key and crank handle taken.');
  if (s.entry.length >= 3) s.entry = '';
  s.entry += String(d);
  s.message = `Keypad: ${s.entry.padEnd(3, '_').split('').join(' ')} — Enter commits.`;
  return { ok: true, message: s.message };
}

function keypadClear(s) {
  s.entry = '';
  s.message = 'Keypad cleared. The chart still says: largest star first.';
  return { ok: true, message: s.message };
}

function keypadCommit(s) {
  if (s.cabinetOpen) return refuse(s, 'Cabinet already open.');
  if (s.entry.length < 3) return refuse(s, 'Three stars, three digits. Type them all, then Enter.');
  if (s.entry !== KEYPAD_CODE) {
    const typed = s.entry;
    s.entry = ''; s.alarms += 1;
    burnComet(s, 30, 'alarm');
    if (s.stage === 'lost') return { ok: false, message: s.message };
    return refuse(s, `ALARM — ${typed} is wrong. Thirty comet seconds burn. Largest star first.`);
  }
  s.cabinetOpen = true; s.hasInsideKey = true; s.hasCrank = true;
  s.stage = 'dial'; s.entry = '';
  return progress(s, '4-3-1. Cabinet open: INSIDE KEY + CRANK HANDLE. The telescope mount says AZ 7.');
}

// --- lock 2: twin dials -----------------------------------------------------
function turnDial(s, delta) {
  s.dial = ((s.dial + delta) % 10 + 10) % 10;
  s.message = s.stage === 'rim'
    ? `Your dial: ${s.dial}. Signal it if it is rim digit ${s.rimSent + 1} of 3.`
    : `Your dial: ${s.dial}. The telescope says AZ ${TELESCOPE_AZ} — match her to it.`;
  return { ok: true, message: s.message };
}

function setDial(s, notch) {
  s.dial = ((notch % 10) + 10) % 10;
  return turnDial(s, 0);
}

function signalMatch(s) {
  if (s.stage !== 'dial') return refuse(s, 'The dials already match. The dome has turned.');
  if (s.lamp <= 0) return refuse(s, 'Lamp dark. Crank: 30 comet seconds for one flash.');
  s.lamp -= 1; s.signals += 1; s.flash = 1;
  if (s.dial !== TELESCOPE_AZ) {
    s.alarms += 1;
    burnComet(s, 30, 'jam');
    if (s.stage === 'lost') return { ok: false, message: s.message };
    return refuse(s, `JAM — she matched your ${s.dial}, the dome drive seized. AZ is ${TELESCOPE_AZ}.`);
  }
  s.herDial = TELESCOPE_AZ; s.domeTurned = true; s.stage = 'rim';
  return progress(s, 'MATCH 7. Both dials agree, the dome groans round — RIM 5-2-8 uncovered. Signal each digit.');
}

// --- rim digits: signal 5, then 2, then 8 ----------------------------------
function signalRimDigit(s) {
  if (s.stage !== 'rim') return refuse(s, 'No rim code to signal yet.');
  if (s.lamp <= 0) return refuse(s, 'Lamp dark mid-code. Crank for a flash: 30 comet seconds.');
  s.lamp -= 1; s.signals += 1; s.flash = 1;
  const want = RIM_CODE[s.rimSent];
  if (s.dial !== want) {
    s.alarms += 1;
    burnComet(s, 30, 'wrong-digit');
    if (s.stage === 'lost') return { ok: false, message: s.message };
    return refuse(s, `She shakes her head: ${s.dial} is not rim digit ${s.rimSent + 1}. Read the plaque: 5-2-8.`);
  }
  s.rimSent += 1;
  if (s.rimSent < RIM_CODE.length) {
    return progress(s, `Digit ${s.rimSent} of 3 received. She turns her wall-box dial. Next: ${RIM_CODE[s.rimSent]}.`);
  }
  s.hasOutsideKey = true; s.stage = 'door';
  return progress(s, '5-2-8. Her wall box clicks open — OUTSIDE KEY slides through the hatch tray. Two keys, two sides.');
}

// --- the lamp economy: crank ------------------------------------------------
function crankDynamo(s) {
  if (!s.hasCrank) return refuse(s, 'No crank handle yet — it is locked in the cabinet.');
  if (s.lamp >= LAMP_MAX) return refuse(s, 'Lamp already full at 3. Save the comet minutes.');
  s.cranks += 1;
  burnComet(s, 30, 'crank');
  if (s.stage === 'lost') return { ok: false, message: s.message };
  s.lamp = Math.min(LAMP_MAX, s.lamp + 1);
  return progress(s, `Crank, crank — lamp back to ${s.lamp}. Thirty comet seconds for one flash.`);
}

// --- lock 3: the two-key door ----------------------------------------------
function turnBothKeys(s) {
  if (s.stage === 'won') return refuse(s, 'Already out. The comet writes your names in the log.');
  if (!s.hasInsideKey || !s.hasOutsideKey) {
    return refuse(s, 'Two keyholes, two sides of glass. You need the inside key AND her outside key.');
  }
  if (s.lamp <= 0) return refuse(s, 'She cannot hear a dark lamp. Crank one flash for the counted turn.');
  s.lamp -= 1; s.signals += 1; s.flash = 1;
  s.keysTurned = true; s.stage = 'won';
  s.grade = s.comet >= 360 ? 'A' : s.comet >= 210 ? 'B' : 'C';
  return progress(s, `One flash — counted — BOTH KEYS TURN TOGETHER. Out, with ${formatComet(s.comet)} of comet to spare.`);
}

// Context signal: the S key / lamp click does the stage's signal action.
function signalContext(s) {
  if (s.stage === 'chart') return signalHer(s);
  if (s.stage === 'dial') return signalMatch(s);
  if (s.stage === 'rim') return signalRimDigit(s);
  if (s.stage === 'door') return turnBothKeys(s);
  return refuse(s, s.stage === 'won' ? 'Out. R restarts the night.' : 'Sealed. R restarts the night.');
}

function inspectRoom(s) {
  const lines = {
    chart: 'Inspecting is free: torn chart, star 3 and star 1, third star torn away. Largest first.',
    dial: `Inspecting is free: telescope mount stamped AZ ${TELESCOPE_AZ}. Her dial waits behind glass.`,
    rim: 'Inspecting is free: rim plaque 5-2-8, her wall box, your dial, the lamp.',
    door: 'Inspecting is free: two keyholes. Yours inside, hers outside, one counted flash.',
    won: 'Dawn over the dome. Grade ' + (s.grade || '') + '.',
    lost: 'The sealed dome. R restarts.',
  };
  s.message = lines[s.stage] || lines.chart;
  return { ok: true, message: s.message };
}

// Hint only once stalled: chalk writing, three deepening steps per stage.
const HINTS = {
  chart: ['Chalk: she can see the torn corner. The lamp can ask her.',
          'Chalk: SIGNAL HER costs 1 lamp. READ CIRCLES costs 1:00 comet. Pick your price.',
          'Chalk: corner is star 4. Largest first: 4-3-1 on the cabinet keypad.'],
  dial: ['Chalk: the telescope already knows where the dome must point.',
         'Chalk: AZ 7 is stamped on the mount. Turn your dial to 7.',
         'Chalk: dial 7, then SIGNAL MATCH. Wrong notch jams: -0:30.'],
  rim: ['Chalk: the turned dome uncovered a plaque. Read it to her in flashes.',
        'Chalk: set the dial to each rim digit, signal, repeat. Crank if the lamp dies.',
        'Chalk: 5, then 2, then 8. Each flash is 1 lamp; crank is -0:30 for +1.'],
  door: ['Chalk: neither key alone opens it. That is the whole point of the door.',
         'Chalk: counted turn — one flash, both keys at the same moment.',
         'Chalk: TURN BOTH KEYS card, or S. Crank first if the lamp is dark.'],
};

function askHint(s) {
  if (s.stage === 'won' || s.stage === 'lost') return refuse(s, 'No hint needed. R restarts the night.');
  const stalled = s.clock - s.lastProgressAt;
  if (stalled < HINT_STALL_SECONDS) {
    return refuse(s, `No hint yet — the room has not stalled (${Math.ceil(HINT_STALL_SECONDS - stalled)}s). Keep looking.`);
  }
  const steps = HINTS[s.stage] || HINTS.chart;
  const line = steps[Math.min(s.hintLevel, steps.length - 1)];
  s.hintLevel = Math.min(s.hintLevel + 1, steps.length);
  s.message = line;
  return { ok: true, message: line };
}

function tickObservatory(s, dt) {
  if (s.stage === 'won' || s.stage === 'lost') return s;
  s.clock += dt;
  s.comet = Math.max(0, s.comet - dt);
  s.flash = Math.max(0, s.flash - dt * 1.6);
  s.alarmFlash = Math.max(0, s.alarmFlash - dt * 1.2);
  if (s.comet <= 0) {
    s.stage = 'lost';
    s.message = 'The comet crosses. The dome seals with you inside.';
  }
  return s;
}

function inventoryOf(s) {
  const items = [
    { icon: 'lamp', label: `SIGNAL LAMP x${s.lamp}`, held: true },
    { icon: 'chalk', label: 'CHALK (H)', held: true },
    { icon: 'watch', label: `COMET ${formatComet(s.comet)}`, held: true },
  ];
  if (s.hasCorner) items.push({ icon: 'corner', label: 'CORNER star4', held: true });
  if (s.hasInsideKey) items.push({ icon: 'key-in', label: 'INSIDE KEY', held: true });
  if (s.hasCrank) items.push({ icon: 'crank', label: 'CRANK HANDLE', held: true });
  if (s.hasOutsideKey) items.push({ icon: 'key-out', label: 'OUTSIDE KEY', held: true });
  return items;
}

// The three priced decision cards for the current stage. Every card names
// its price in comet minutes or lamp flashes — no free lunch but inspecting.
function decisionCards(s) {
  if (s.stage === 'chart') return [
    { id: 'signal', title: s.revealed ? 'SIGNAL HER ✓' : 'SIGNAL HER', price: 'lamp -1', note: 'she shows star 4', live: !s.revealed },
    { id: 'read', title: s.readCircles ? 'READ CIRCLES ✓' : 'READ CIRCLES', price: 'comet -1:00', note: 'keep the lamp', live: !s.revealed },
    { id: 'inspect', title: 'INSPECT ROOM', price: 'FREE', note: 'chart, glass, door', live: true },
  ];
  if (s.stage === 'dial') return [
    { id: 'signal', title: `SIGNAL MATCH ${s.dial}`, price: 'lamp -1', note: s.dial === TELESCOPE_AZ ? 'AZ 7 agrees' : 'wrong notch jams -0:30', live: true },
    { id: 'crank', title: 'CRANK DYNAMO', price: 'comet -0:30', note: 'lamp +1', live: s.lamp < LAMP_MAX },
    { id: 'inspect', title: 'INSPECT ROOM', price: 'FREE', note: 'mount says AZ 7', live: true },
  ];
  if (s.stage === 'rim') return [
    { id: 'signal', title: `SIGNAL ${s.dial} (${s.rimSent + 1}/3)`, price: 'lamp -1', note: 'rim plaque 5-2-8', live: true },
    { id: 'crank', title: 'CRANK DYNAMO', price: 'comet -0:30', note: 'lamp +1, no dead end', live: s.lamp < LAMP_MAX },
    { id: 'inspect', title: 'INSPECT ROOM', price: 'FREE', note: 'plaque, box, hatch', live: true },
  ];
  if (s.stage === 'door') return [
    { id: 'signal', title: 'TURN BOTH KEYS', price: 'lamp -1', note: 'counted, together', live: true },
    { id: 'crank', title: 'CRANK DYNAMO', price: 'comet -0:30', note: 'lamp +1', live: s.lamp < LAMP_MAX },
    { id: 'inspect', title: 'INSPECT ROOM', price: 'FREE', note: 'two keys, two sides', live: true },
  ];
  return [
    { id: 'restart', title: s.stage === 'won' ? `GRADE ${s.grade} — AGAIN` : 'SEALED — RETRY', price: 'R', note: 'restart the night', live: true },
    { id: 'inspect', title: 'INSPECT ROOM', price: 'FREE', note: 'dawn / sealed dome', live: true },
    { id: 'inspect2', title: 'THE LOG', price: `${s.signals} signals`, note: `${s.cranks} cranks, ${s.alarms} alarms`, live: true },
  ];
}

function formatComet(seconds) {
  const t = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
